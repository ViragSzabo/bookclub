# Zwolle Expats Book Club 📖

Welcome to the ultimate **Zwolle Expats Book Club** web application! What started as a simple static dashboard has evolved into a fully functional, real-time, multiplayer web application powered by React and Supabase.

## 🌟 Features

### 🔐 Secure Authentication & Profiles
- **Member Login**: The dashboard is completely private. Users must create an account and log in to view the club's reading history or vote.
- **Custom Profiles**: Members can upload custom profile pictures (stored securely in a Supabase cloud bucket) and set their display names.
- **Role-Based Access**: The first registered user is automatically crowned the **ADMIN**. Admins have special privileges to manage polls and see exactly how members are voting.

### 🗳️ Live Multiplayer Polling
- **Multi-Choice Voting**: Members can now vote for up to 3 options (genres in Stage 1 and books in Stage 2). Each option can be tapped to vote and tapped again to remove or change a pick.
- **Vote Budget & Real-Time Sync**: A live indicator shows how many of your 3 votes you have cast, and percentages update on every member's screen in real-time as votes are added or removed!
- **Admin Controls**: Admins see a special control panel allowing them to "Close Voting" and "Proceed to Stage 2". 
- **Voter Tracking**: Admins can see the avatars of the exact members who voted for each specific option, while regular users only see anonymous percentages.

### 🎒 The Traveling Book Tracker
- **Dynamic Timeline**: The club's physical traveling book has a gorgeous, interactive timeline showing its journey across Zwolle.
- **Log Handoffs**: The current holder of the book can log into the dashboard, click "Pass the Book", and officially record the handoff to the next member. The timeline automatically updates with the new holder's name and date.

### 📚 Active Backlog & Submissions
- **Book Submissions**: Members can submit new book recommendations directly from the UI. The books are immediately saved to the cloud database and instantly appear in the backlog for the next voting cycle.
- **Advanced Filtering**: Sort and filter the archive and backlog by Genre, Page Count, Alphabetical Order, or Rating. The dashboard independently remembers your filter settings for each tab.

## 🛠️ Tech Stack

This project is built with a modern, enterprise-grade technology stack:

- **Frontend**: React 18, TypeScript, Vite
- **Styling**: Pure, artisanal Vanilla CSS (with modern CSS variables and glassmorphism)
- **Backend & Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth (Email/Password)
- **Storage**: Supabase Storage Buckets
- **Real-Time Engine**: Supabase Realtime (Postgres Changes)

## 🚀 Getting Started (Development)

If you are cloning this repository to work on it locally:

1. **Install Dependencies**:
   ```bash
   npm install
   ```
2. **Environment Variables**:
   Create a `.env.local` file in the root directory and add your Supabase keys:
   ```env
   VITE_SUPABASE_URL=your_project_url
   VITE_SUPABASE_ANON_KEY=your_anon_key
   DIRECT_URL=your_database_connection_string
   ```
3. **Run the Development Server**:
   ```bash
   npm run dev
   ```

## ☁️ Database Architecture

The backend consists of five highly secure, interconnected PostgreSQL tables:

1. `books`: Stores all read books and active backlog candidates.
2. `profiles`: Automatically created when a user signs up. Stores their role (`ADMIN`/`USER`), display name, and avatar URL.
3. `polls`: Manages the state of the active voting session (Stage 1 or Stage 2) and the winning genre.
4. `votes`: Tracks exactly who voted for what, tied to the `polls` and `profiles` tables.
5. `traveling_history`: Logs the chronological journey of the physical traveling book.

*All tables are strictly protected by Row Level Security (RLS) policies to ensure data privacy and integrity.*

## 🔮 Future Roadmap

Even though the dashboard is fully functional, here are a few ideas for future expansion:
- **Google Books API Integration**: Automatically fetch book descriptions and cover images when a user clicks on a book in the backlog, saving members from manually typing descriptions.
- **Member Reviews**: Add a feature for members to leave personal ratings and written reviews on books in the "Read Archive".

---

Created with ❤️ for the Expats Zwolle Book Club!