import { Client } from 'pg';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

async function main() {
    const client = new Client({
        connectionString: process.env.DIRECT_URL,
        ssl: { rejectUnauthorized: false },
    });
    await client.connect();

    try {
        await client.query(`
            ALTER TABLE books ADD COLUMN IF NOT EXISTS discussion_notes TEXT;
            ALTER TABLE books ADD COLUMN IF NOT EXISTS read_at TIMESTAMPTZ;
        `);

        const notes =
            'Unfortunately no one loved the book. We found it very simple and predictable. ' +
            'We felt that there were a lot of topics that could have been explored to add depth to the book.\n\n' +
            'The book got a 1.6/5\n\n' +
            "Today's book club discussion ended on this note.";

        const result = await client.query(
            `UPDATE books
             SET status = 'READ',
                 rating = 1.60,
                 discussion_notes = $1,
                 read_at = '2026-11-17T22:41:11+01:00'
             WHERE title ILIKE '%housemaid%'
             RETURNING id, title, author, status, rating, discussion_notes, read_at`,
            [notes],
        );

        if (result.rowCount === 0) {
            console.warn('No book matching "Housemaid" found.');
        } else {
            console.table(result.rows);
        }
    } finally {
        await client.end();
    }
}

main().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
