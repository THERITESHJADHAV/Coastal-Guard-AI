# 🌊 CoastalGuard AI

> **A comprehensive full-stack environmental gamification and monitoring platform designed for the Mumbai Coastal Road Project.**

![Dashboard Preview](docs/my_impact_page_1774281590313.png)

## 📌 Project Overview

**CoastalGuard AI** is a modern, responsive web application that empowers citizens to actively participate in maintaining the ecological balance of the Mumbai coastline. By leveraging community gamification, AI-powered waste classification, and live environmental tracking, it connects citizens to real sustainability actions.

The application has been built with a **Node.js/Express** backend and a **React + Vite** frontend, fully integrated with a seamless API.

## 🚀 Key Features

*   **📊 Live Environmental Dashboard:** View real-time (simulated) data on Air Quality Index (AQI), Water Quality, Tide Status, and Plastic Alerts across the Mumbai coastal zone.
*   **🤖 AI Waste Scanner:** Upload images of waste found along the coastal road. Integrating the **Gemini Vision AI**, the platform instantly categorizes the waste, identifies if it's recyclable, provides disposal instructions, and awards points.
*   **📍 Recycling Locator:** An interactive map identifying nearby e-waste, plastic, and glass recycling drop-off centers.
*   **📅 Community Events:** Browse, create, and join local clean-up drives and mangrove surveys. Real-time capacity tracking ensures events don't get overcrowded.
*   **🏅 Gamified Impact Tracking:** Earn impact points and Badges (e.g., *Wave Watcher*, *Eco Legend*) for every scan and event joined. Compete on the **Global Leaderboard**.

## 🛠 Tech Stack

| Category | Technologies |
| :--- | :--- |
| **Frontend** | React 18, Vite, Context API, CSS (Custom Design System) |
| **Backend** | Node.js, Express.js |
| **Database** | Pure JSON File Store (`coastalguard.json`) - *Zero external dependencies for instant setup* |
| **Authentication**| JSON Web Tokens (JWT), `bcryptjs` for secure password hashing |
| **AI Integration**| Google Gemini 2.0 Flash API (`@google/generative-ai`) |

---

## 💻 Installation & Setup

You can run this full-stack project effortlessly on your local machine with just a few steps.

### Prerequisites
*   [Node.js](https://nodejs.org/) (v18 or higher recommended)
*   npm (comes with Node.js)

### 1. Clone the repository
\`\`\`bash
git clone https://github.com/your-username/Coastal-Guard-AI.git
cd Coastal-Guard-AI
\`\`\`

### 2. Install dependencies
This single command installs everything needed for *both* the frontend client and the backend server.
\`\`\`bash
npm install
\`\`\`

### 3. Environment Variables
Create a `.env` file in the root directory and add the following:
\`\`\`env
JWT_SECRET=your_super_secret_jwt_key
PORT=3001
GEMINI_API_KEY=your_gemini_api_key_here
\`\`\`
*(Note: If you don't have a Gemini API key yet, the application will cleanly fallback to keyword-based demo scans, so you can still test it!)*

### 4. Seed the Database
Generate demo users, locations, events, and scans:
\`\`\`bash
npm run seed
\`\`\`

### 5. Run the Application!
Start both the React frontend and the Node API server simultaneously:
\`\`\`bash
npm run dev
\`\`\`

*   **Frontend Client:** \`http://localhost:5173\`
*   **Backend API:** \`http://localhost:3001/api\`

> **Demo Login Credentials:**
> **Email:** `priya@example.com`
> **Password:** `pass123`

---

## 📸 Screenshots

### AI Waste Scanner
![Waste Scanner](docs/waste_scanner_page_1774281573288.png)
*Upload images or use one-click demo items to test the Gemini AI categorization.*

### Recycling Locator
![Recycling Locator](docs/recycling_locator_page_1774281577163.png)
*Interactive plotting of Mumbai eco-stations.*

### Community Events
![Community Events](docs/community_events_page_1774281581227.png)
*Join local drives with live progress bars filling up as citizens register.*

### Leaderboard
![Leaderboard](docs/leaderboard_page_1774281594239.png)
*Dynamic podium rankings driven by your real API activity.*

## 📂 Project Structure

\`\`\`text
Coastal Road AI/
├── index.html
├── package.json                 # Shared dependencies and run scripts
├── vite.config.js               # Frontend Config + API Proxy logic
├── server/
│   ├── index.js                 # Express Application Entry
│   ├── config/
│   │   └── database.js          # JSON Read/Write Data Layer
│   ├── middleware/
│   │   └── auth.js              # JWT Protection Logic
│   ├── routes/                  # API Controllers
│   │   ├── auth.js              
│   │   ├── events.js            
│   │   ├── scans.js             
│   │   ├── recycling.js         
│   │   ├── leaderboard.js       
│   │   └── environment.js       
│   └── seed.js                  # Database generation script
└── src/
    ├── main.jsx                 # React Entry
    ├── App.jsx                  # Main Layout & Routing
    ├── styles/                  # Global CSS Design System
    ├── components/              # Reusable UI (Sidebar, Toast)
    ├── context/                 # AuthContext (React Global State)
    ├── services/                # api.js (All fetch() calls to Express)
    └── pages/                   # Auth, Dashboard, Locator, Scanner, etc.
\`\`\`

## 📝 License
This project was developed for the Mumbai Coastal Road initiative.
