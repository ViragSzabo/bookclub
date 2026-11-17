import { Client } from 'pg';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

async function fixPolicies() {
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
        console.log("Updating RLS policies...");

        // Books Table Policies
        await client.query(`DROP POLICY IF EXISTS "Users can insert books" ON books;`);
        await client.query(`
            CREATE POLICY "Users can insert books" ON books 
            FOR INSERT TO authenticated
            WITH CHECK (submitted_by = (SELECT auth.uid()));
        `);

        // Traveling History Table Policies
        await client.query(`DROP POLICY IF EXISTS "Users can insert traveling history" ON traveling_history;`);
        await client.query(`
            CREATE POLICY "Users can insert traveling history" ON traveling_history 
            FOR INSERT WITH CHECK (auth.role() = 'authenticated');
        `);

        await client.query(`DROP POLICY IF EXISTS "Users can update traveling history" ON traveling_history;`);
        await client.query(`
            CREATE POLICY "Users can update traveling history" ON traveling_history 
            FOR UPDATE USING (auth.role() = 'authenticated');
        `);

        console.log("✅ RLS policies updated successfully!");
    } catch (error) {
        console.error("❌ Error:", error);
    } finally {
        await client.end();
    }
}

fixPolicies();
