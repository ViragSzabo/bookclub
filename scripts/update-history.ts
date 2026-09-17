import { Client } from 'pg';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

async function updateTravelingHistory() {
    const connectionString = process.env.DIRECT_URL;
    const client = new Client({ connectionString, ssl: { rejectUnauthorized: false } });
    await client.connect();

    try {
        // Mark Virag as not current
        await client.query(`UPDATE traveling_history SET is_current = false WHERE name = 'Virág'`);

        // Insert Sjoukje
        await client.query(`
            INSERT INTO traveling_history (name, date, is_current)
            VALUES ('Sjoukje', '2026-06-09', false)
        `);

        // Insert Ioana
        await client.query(`
            INSERT INTO traveling_history (name, date, is_current)
            VALUES ('Ioana', '2026-09-16', true)
        `);

        console.log("Timeline updated successfully!");
    } catch (e) {
        console.error(e);
    } finally {
        await client.end();
    }
}

updateTravelingHistory();
