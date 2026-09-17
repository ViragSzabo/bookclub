import { Client } from 'pg';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

async function fixTimeline() {
    const connectionString = process.env.DIRECT_URL;
    const client = new Client({ connectionString, ssl: { rejectUnauthorized: false } });
    await client.connect();

    try {
        console.log("Cleaning up traveling_history...");
        // Delete all rows to remove duplicates
        await client.query(`DELETE FROM traveling_history`);

        // Insert clean sequence
        await client.query(`
            INSERT INTO traveling_history (name, date, is_current)
            VALUES 
                ('Virág', '2026-01-05', false),
                ('Sjoukje', '2026-06-09', false),
                ('Ioana', '2026-09-16', true)
        `);

        console.log("Timeline perfectly fixed!");
    } catch (e) {
        console.error(e);
    } finally {
        await client.end();
    }
}

fixTimeline();
