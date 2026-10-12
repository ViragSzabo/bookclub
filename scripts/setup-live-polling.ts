import { Client } from 'pg';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

async function setupDatabase() {
    const connectionString = process.env.DIRECT_URL;

    if (!connectionString) {
        console.error("Error: DIRECT_URL is not set");
        process.exit(1);
    }

    const client = new Client({
        connectionString,
        ssl: { rejectUnauthorized: false }
    });

    await client.connect();
    console.log("Connected successfully!");

    try {
        console.log("Creating tables...");

        // 1. Profiles Table
        await client.query(`
            CREATE TABLE IF NOT EXISTS profiles (
                id UUID REFERENCES auth.users(id) PRIMARY KEY,
                role VARCHAR(20) NOT NULL DEFAULT 'USER' CHECK (role IN ('ADMIN', 'USER')),
                display_name VARCHAR(255),
                avatar_url TEXT,
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
            );
        `);

        // 2. Polls Table
        await client.query(`
            CREATE TABLE IF NOT EXISTS polls (
                id SERIAL PRIMARY KEY,
                stage INTEGER NOT NULL DEFAULT 1 CHECK (stage IN (1, 2)),
                status VARCHAR(20) NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN', 'CLOSED')),
                winning_genre VARCHAR(255),
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
            );
        `);

        // 3. Votes Table
        await client.query(`
            CREATE TABLE IF NOT EXISTS votes (
                id SERIAL PRIMARY KEY,
                poll_id INTEGER REFERENCES polls(id) ON DELETE CASCADE,
                user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
                option_name VARCHAR(255) NOT NULL,
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                UNIQUE(poll_id, user_id, option_name) -- Up to one vote per option per user
            );
        `);

        console.log("Setting up automatic profile creation trigger...");
        // Drop trigger if exists
        await client.query(`DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;`);
        await client.query(`DROP FUNCTION IF EXISTS public.handle_new_user();`);

        // Function that automatically creates a profile when a user signs up.
        // The first user to ever sign up automatically becomes an ADMIN.
        await client.query(`
            CREATE FUNCTION public.handle_new_user()
            RETURNS trigger AS $$
            DECLARE
                user_count INT;
                assigned_role VARCHAR(20);
            BEGIN
                SELECT count(*) INTO user_count FROM auth.users;
                
                IF user_count = 1 THEN
                    assigned_role := 'ADMIN';
                ELSE
                    assigned_role := 'USER';
                END IF;

                INSERT INTO public.profiles (id, role, display_name)
                VALUES (new.id, assigned_role, split_part(new.email, '@', 1));
                
                RETURN new;
            END;
            $$ LANGUAGE plpgsql SECURITY DEFINER;
        `);

        await client.query(`
            CREATE TRIGGER on_auth_user_created
            AFTER INSERT ON auth.users
            FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();
        `);

        console.log("Setting up Row Level Security (RLS)...");

        // Enable RLS
        await client.query(`ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;`);
        await client.query(`ALTER TABLE polls ENABLE ROW LEVEL SECURITY;`);
        await client.query(`ALTER TABLE votes ENABLE ROW LEVEL SECURITY;`);

        // Profiles RLS: Everyone can read profiles, but users can only update their own
        await client.query(`DROP POLICY IF EXISTS "Public profiles are viewable by everyone" ON profiles;`);
        await client.query(`CREATE POLICY "Public profiles are viewable by everyone" ON profiles FOR SELECT USING (true);`);

        await client.query(`DROP POLICY IF EXISTS "Users can insert their own profile" ON profiles;`);
        await client.query(`CREATE POLICY "Users can insert their own profile" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);`);

        await client.query(`DROP POLICY IF EXISTS "Users can update own profile" ON profiles;`);
        await client.query(`CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);`);

        // Polls RLS: Everyone can read polls. Only admins can insert/update polls.
        await client.query(`DROP POLICY IF EXISTS "Polls are viewable by everyone" ON polls;`);
        await client.query(`CREATE POLICY "Polls are viewable by everyone" ON polls FOR SELECT USING (true);`);

        await client.query(`DROP POLICY IF EXISTS "Admins can insert polls" ON polls;`);
        await client.query(`CREATE POLICY "Admins can insert polls" ON polls FOR INSERT WITH CHECK (
            EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'ADMIN')
        );`);

        await client.query(`DROP POLICY IF EXISTS "Admins can update polls" ON polls;`);
        await client.query(`CREATE POLICY "Admins can update polls" ON polls FOR UPDATE USING (
            EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'ADMIN')
        );`);

        // Votes RLS: Everyone can read votes. Authenticated users can insert their own votes.
        await client.query(`DROP POLICY IF EXISTS "Votes are viewable by everyone" ON votes;`);
        await client.query(`CREATE POLICY "Votes are viewable by everyone" ON votes FOR SELECT USING (true);`);

        await client.query(`DROP POLICY IF EXISTS "Users can vote" ON votes;`);
        await client.query(`CREATE POLICY "Users can vote" ON votes FOR INSERT WITH CHECK (auth.uid() = user_id);`);

        await client.query(`DROP POLICY IF EXISTS "Users can delete their own votes" ON votes;`);
        await client.query(`CREATE POLICY "Users can delete their own votes" ON votes FOR DELETE USING (auth.uid() = user_id);`);

        // Database Trigger: Enforce max 3 votes per user per poll
        await client.query(`
            CREATE OR REPLACE FUNCTION check_max_votes_per_user()
            RETURNS TRIGGER AS $$
            BEGIN
                IF (SELECT COUNT(*) FROM votes WHERE poll_id = NEW.poll_id AND user_id = NEW.user_id) >= 3 THEN
                    RAISE EXCEPTION 'User cannot cast more than 3 votes per poll';
                END IF;
                RETURN NEW;
            END;
            $$ LANGUAGE plpgsql;

            DROP TRIGGER IF EXISTS trigger_check_max_votes ON votes;
            CREATE TRIGGER trigger_check_max_votes
            BEFORE INSERT ON votes
            FOR EACH ROW
            EXECUTE FUNCTION check_max_votes_per_user();
        `);

        // Insert an initial open poll if none exists
        console.log("Creating initial poll...");
        await client.query(`
            INSERT INTO polls (stage, status)
            SELECT 1, 'OPEN'
            WHERE NOT EXISTS (SELECT 1 FROM polls LIMIT 1);
        `);

        // Create Storage Bucket for avatars (Wait, creating a bucket via SQL requires inserting into storage.buckets)
        console.log("Creating storage bucket for avatars...");
        await client.query(`
            INSERT INTO storage.buckets (id, name, public)
            VALUES ('avatars', 'avatars', true)
            ON CONFLICT (id) DO NOTHING;
        `);

        await client.query(`DROP POLICY IF EXISTS "Avatar images are publicly accessible" ON storage.objects;`);
        await client.query(`
            CREATE POLICY "Avatar images are publicly accessible" ON storage.objects
            FOR SELECT USING (bucket_id = 'avatars');
        `);

        await client.query(`DROP POLICY IF EXISTS "Users can upload their own avatar" ON storage.objects;`);
        await client.query(`
            CREATE POLICY "Users can upload their own avatar" ON storage.objects
            FOR INSERT WITH CHECK (bucket_id = 'avatars' AND auth.role() = 'authenticated');
        `);

        await client.query(`DROP POLICY IF EXISTS "Users can update their own avatar" ON storage.objects;`);
        await client.query(`
            CREATE POLICY "Users can update their own avatar" ON storage.objects
            FOR UPDATE USING (bucket_id = 'avatars' AND auth.role() = 'authenticated');
        `);

        console.log("✅ Database Infrastructure completely set up!");
    } catch (error) {
        console.error("❌ Error:", error);
    } finally {
        await client.end();
    }
}

setupDatabase();
