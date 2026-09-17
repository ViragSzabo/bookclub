# 📖 Book Club Dashboard & Tracker

Welcome to our Book Club's digital headquarters! This dashboard is designed to track the books we've read, vote on upcoming genres/vibes, manage our active wishlist (backlog), and track our physical traveling book as it passes between members.

## ✨ Features

- **📚 Read Archive**: A beautiful grid displaying every book our club has read, complete with club ratings, page counts, and the member who suggested it.
- **💡 Active Backlog**: Our ongoing wishlist of candidates for future reading sessions.
- **🎛️ Advanced Filtering & Sorting**: Dynamically search, filter by genre, and sort by page length or rating. The app features isolated memory states, so filtering your backlog won't ruin your read archive view!
- **🗳️ Two-Stage Interactive Polls**: A dynamic voting dashboard! First, vote on the overarching genre. When a winner is declared, the poll transforms to let you vote on the exact books belonging to that winning genre.
- **🎒 Traveling Book Tracker**: A dedicated timeline to track our physical traveling short novel (*The Apple Pie Ice Cream Parlor*), showing exactly who holds it currently.
- **📊 Dynamic Statistics**: Real-time calculations of our club's reading habits, average ratings, and top-rated picks.

## 🚀 Tech Stack

This project is an enterprise-grade cloud application:
- **React 18** (UI Component Library)
- **TypeScript** (Static Typing for robust data structures)
- **Vite** (Lightning-fast Build Tool & Dev Server)
- **Supabase / PostgreSQL** (Live Cloud Database powering all the books and timelines)
- **Vanilla CSS** (Custom styling with CSS Variables, Flexbox, Grid, and Glassmorphism aesthetics)

## 🛠️ How to Run Locally

Since this is a modern React application connected to Supabase, you will need [Node.js](https://nodejs.org/) installed on your machine.

1. **Open your terminal** and navigate to the project folder.
2. **Install dependencies** (only required the first time):
   ```bash
   npm install
   ```
3. Ensure you have your `.env.local` file configured with your Supabase API keys.
4. **Start the development server**:
   ```bash
   npm run dev
   ```
5. **Open your browser** and visit the local URL provided in the terminal (usually `http://localhost:5173`). 

## 🔮 Future Plans & Roadmap

Now that we have successfully migrated to a live Supabase database, here is the vision for the next evolution of the dashboard:

1. **User Accounts & Authentication (Login / Logout)**
   - Allow members to log in to their own accounts using Supabase Auth.
   - Members will be able to track their own personal ratings for the books we read, and leave reviews or discussion notes.
2. **Live Multiplayer Polling**
   - Hook the Interactive Poll up to the database so members can vote from their own phones and see live, real-time results rather than simulated votes.
3. **Interactive Traveling Book Passing**
   - Add a "Pass to next member" button in the UI that updates the database timeline automatically, rather than manually updating the database via the Supabase Table Editor.
4. **Submit New Books via UI**
   - Provide a form for authenticated members to submit new book recommendations directly into the Active Backlog.

---
*Built with ❤️ for the best Book Club ever.*