import { Client } from 'pg';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

async function fixPermissions() {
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
        console.log("Granting permissions to anon role and enabling RLS...");
        
        // Grant usage on public schema and select on all tables
        await client.query(`GRANT USAGE ON SCHEMA public TO anon;`);
        await client.query(`GRANT SELECT ON ALL TABLES IN SCHEMA public TO anon;`);
        await client.query(`GRANT SELECT ON ALL SEQUENCES IN SCHEMA public TO anon;`);

        // Enable RLS and create public read policies
        await client.query(`ALTER TABLE books ENABLE ROW LEVEL SECURITY;`);
        await client.query(`ALTER TABLE traveling_history ENABLE ROW LEVEL SECURITY;`);

        // Drop policies if they exist so we can recreate them
        await client.query(`DROP POLICY IF EXISTS "Public Read Access Books" ON books;`);
        await client.query(`DROP POLICY IF EXISTS "Public Read Access History" ON traveling_history;`);

        await client.query(`
            CREATE POLICY "Public Read Access Books" 
            ON books FOR SELECT 
            USING (true);
        `);

        await client.query(`
            CREATE POLICY "Public Read Access History" 
            ON traveling_history FOR SELECT 
            USING (true);
        `);

        console.log("✅ Permissions fixed and RLS policies created!");
    } catch (error) {
        console.error("❌ Error:", error);
    } finally {
        await client.end();
    }
}

fixPermissions();
