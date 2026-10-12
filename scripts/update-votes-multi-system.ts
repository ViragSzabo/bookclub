import { Client } from 'pg';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

async function updateVotesSystem() {
    const connectionString = process.env.DIRECT_URL;
    if (!connectionString) {
        console.error("DIRECT_URL not set");
        process.exit(1);
    }
    const client = new Client({
        connectionString,
        ssl: { rejectUnauthorized: false }
    });

    await client.connect();
    console.log("Connected to database successfully!");

    try {
        console.log("1. Dropping old UNIQUE(poll_id, user_id) constraint...");
        await client.query(`
            ALTER TABLE votes 
            DROP CONSTRAINT IF EXISTS votes_poll_id_user_id_key;
        `);

        console.log("2. Adding UNIQUE(poll_id, user_id, option_name) constraint...");
        await client.query(`
            ALTER TABLE votes 
            DROP CONSTRAINT IF EXISTS votes_poll_user_option_key;
        `);
        await client.query(`
            ALTER TABLE votes 
            ADD CONSTRAINT votes_poll_user_option_key UNIQUE (poll_id, user_id, option_name);
        `);

        console.log("3. Setting up DELETE policies on votes table...");
        await client.query(`
            DROP POLICY IF EXISTS "Users can delete their own votes" ON votes;
        `);
        await client.query(`
            CREATE POLICY "Users can delete their own votes" 
            ON votes FOR DELETE 
            USING (auth.uid() = user_id);
        `);

        await client.query(`
            DROP POLICY IF EXISTS "Admins can delete any votes" ON votes;
        `);
        await client.query(`
            CREATE POLICY "Admins can delete any votes" 
            ON votes FOR DELETE 
            USING (
                EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'ADMIN')
            );
        `);

        console.log("4. Setting REPLICA IDENTITY FULL on votes for Realtime delete events...");
        await client.query(`ALTER TABLE votes REPLICA IDENTITY FULL;`);

        console.log("5. Adding database trigger to enforce max 3 votes per user per poll...");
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

        console.log("✅ Votes database schema, trigger, and RLS successfully updated for multi-voting!");
    } catch (error) {
        console.error("❌ Error updating database:", error);
    } finally {
        await client.end();
    }
}

updateVotesSystem();
