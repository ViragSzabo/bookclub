import { Client } from 'pg';
import dotenv from 'dotenv';
import { READ_BOOKS } from '../src/data/read_books';
import { BACKLOG_BOOKS } from '../src/data/backlog_books';
import { TRAVELING_BOOK } from '../src/data/traveling_book';

// Load environment variables from .env.local
dotenv.config({ path: '.env.local' });

async function seed() {
    const connectionString = process.env.DIRECT_URL;
    
    if (!connectionString) {
        console.error("Error: DIRECT_URL is not set in .env.local");
        process.exit(1);
    }

    console.log("Connecting to Supabase...");
    const client = new Client({
        connectionString,
        ssl: { rejectUnauthorized: false }
    });

    await client.connect();
    console.log("Connected successfully!");

    try {
        console.log("Dropping existing tables if they exist...");
        await client.query(`DROP TABLE IF EXISTS traveling_history;`);
        await client.query(`DROP TABLE IF EXISTS books;`);

        console.log("Creating books table...");
        await client.query(`
            CREATE TABLE books (
                id SERIAL PRIMARY KEY,
                title VARCHAR(255) NOT NULL,
                author VARCHAR(255) NOT NULL,
                pages INTEGER NOT NULL,
                genre VARCHAR(255) NOT NULL,
                suggester VARCHAR(255),
                rating DECIMAL(3, 2),
                status VARCHAR(20) NOT NULL CHECK (status IN ('READ', 'BACKLOG'))
            );
        `);

        console.log("Creating traveling_history table...");
        await client.query(`
            CREATE TABLE traveling_history (
                id SERIAL PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                date VARCHAR(255) NOT NULL,
                is_current BOOLEAN NOT NULL DEFAULT false
            );
        `);

        console.log(`Inserting ${READ_BOOKS.length} read books...`);
        for (const book of READ_BOOKS) {
            await client.query(`
                INSERT INTO books (title, author, pages, genre, suggester, rating, status)
                VALUES ($1, $2, $3, $4, $5, $6, 'READ')
            `, [book.title, book.author, book.pages, book.genre, book.suggester || null, book.rating || null]);
        }

        console.log(`Inserting ${BACKLOG_BOOKS.length} backlog books...`);
        for (const book of BACKLOG_BOOKS) {
            await client.query(`
                INSERT INTO books (title, author, pages, genre, suggester, status)
                VALUES ($1, $2, $3, $4, $5, 'BACKLOG')
            `, [book.title, book.author, book.pages, book.genre, book.suggester || null]);
        }

        console.log(`Inserting traveling book history...`);
        for (const entry of TRAVELING_BOOK.history) {
            await client.query(`
                INSERT INTO traveling_history (name, date, is_current)
                VALUES ($1, $2, $3)
            `, [entry.name, entry.date, entry.current]);
        }

        console.log("🎉 Database seeded successfully!");

    } catch (error) {
        console.error("❌ Error during seeding:", error);
    } finally {
        await client.end();
        console.log("Connection closed.");
    }
}

seed();
