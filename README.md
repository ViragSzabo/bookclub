# 📖 Book Club Dashboard & Tracker

Welcome to our Book Club's digital headquarters! This dashboard is designed to track the books we've read, vote on upcoming genres/vibes, manage our active wishlist (backlog), and track our physical traveling book as it passes between members.

## ✨ Features

- **📚 Read Archive**: A beautiful grid displaying every book our club has read, complete with club ratings, page counts, and the member who suggested it.
- **💡 Active Backlog**: Our ongoing wishlist of candidates for future reading sessions. Easily filter by genre or page length to find the perfect next read.
- **🗳️ Interactive Polls**: A simulated voting dashboard that groups our backlog into overarching genres (Historical, Fantasy, Mystery, etc.), allowing members to cast votes for the vibe of the next session.
- **🎒 Traveling Book Tracker**: A dedicated timeline to track our physical traveling short novel (*The Apple Pie Ice Cream Parlor*), showing exactly who holds it currently.
- **📊 Dynamic Statistics**: Real-time calculations of our club's reading habits, average ratings, and top-rated picks based on our historical data.

## 🚀 Tech Stack

This project was recently migrated from a Vanilla JavaScript application to an enterprise-grade architecture:
- **React 18** (UI Component Library)
- **TypeScript** (Static Typing for robust data structures)
- **Vite** (Lightning-fast Build Tool & Dev Server)
- **Vanilla CSS** (Custom styling with CSS Variables, Flexbox, Grid, and Glassmorphism aesthetics)

## 🛠️ How to Run Locally

Since this is a modern React application, it requires a build step. You will need [Node.js](https://nodejs.org/) installed on your machine.

1. **Open your terminal** and navigate to the project folder.
2. **Install dependencies** (only required the first time):
   ```bash
   npm install
   ```
3. **Start the development server**:
   ```bash
   npm run dev
   ```
4. **Open your browser** and visit the local URL provided in the terminal (usually `http://localhost:5173`). The app will automatically hot-reload anytime you save a file!

## 🔮 Future Plans & Roadmap

While the application is currently fully functional, here is the vision for its future evolution:

1. **Cloud Database Integration (Firebase / Supabase)**
   - Move `read_books.ts` and `backlog_books.ts` to a real-time database.
   - Allow members to add new book suggestions directly from the UI instead of editing code.
2. **Live Multiplayer Polling**
   - Hook the Interactive Poll up to the database so members can vote from their own phones and see live, real-time results.
3. **User Accounts & Authentication**
   - Allow members to log in, track their own personal ratings for the books we read, and leave reviews or discussion notes.
4. **Interactive Traveling Book Passing**
   - Add a "Pass to next member" button in the UI that updates the database, rather than manually updating the timeline history array.

---
*Built with ❤️ for the best Book Club ever.*