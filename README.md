<p align="center">
  <img width="1536" height="798" alt="Screenshot 2026-07-19 222032" src="https://github.com/user-attachments/assets/65079737-91e2-4ebc-a22c-fcc152162c11" />
</p>

<h1 align="center">🌌 humanOS</h1>

<p align="center">
  <strong>An elegant, gamified "Operating System for your Life" that helps you translate long-term aspirations into daily habits.</strong>
</p>

<p align="center">
  <a href="https://react.dev/"><img src="https://img.shields.io/badge/React-19.0-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React" /></a>
  <a href="https://vite.dev/"><img src="https://img.shields.io/badge/Vite-7.0-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite" /></a>
  <a href="https://tailwindcss.com/"><img src="https://img.shields.io/badge/Tailwind_CSS-3.4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" alt="TailwindCSS" /></a>
  <a href="https://threejs.org/"><img src="https://img.shields.io/badge/Three.js-r183-black?style=for-the-badge&logo=three.js&logoColor=white" alt="Three.js" /></a>
  <a href="https://nodejs.org/"><img src="https://img.shields.io/badge/Node.js-Express-339933?style=for-the-badge&logo=node.js&logoColor=white" alt="Node.js" /></a>
  <a href="https://mongodb.com/"><img src="https://img.shields.io/badge/MongoDB-Mongoose-47A248?style=for-the-badge&logo=mongodb&logoColor=white" alt="MongoDB" /></a>
  <a href="https://ai.google.dev/"><img src="https://img.shields.io/badge/Gemini_AI-API-4285F4?style=for-the-badge&logo=google-gemini&logoColor=white" alt="Gemini AI" /></a>
</p>

---

## 📖 Overview

**humanOS** is a comprehensive, interactive application designed to help you track your goals, build consistent habits, maintain focus, and reflect on your emotional well-being. By integrating an interactive 3D physics-based mood tracking scene, an elegant 2D orbiting goal universe, and LLM-powered planning, humanOS turns self-improvement into an immersive, interconnected journey.

Rather than running isolated trackers for mood, goals, or time, humanOS connects them all: your Pomodoro sessions feed into specific goals, your daily journal entries automatically link to active projects, and the backend dynamically rebalances your focus areas based on your real-world performance.

---

## ✨ Core Pillars & Features

### 🌌 1. The Goal Universe (Orbital Dashboard)
*   **Interactive Orbit System:** Track and navigate your active goals visualized as interactive, glossy CSS orbs orbiting your core metrics on rotating rings powered by **Framer Motion**.
*   **Action Systems:** Drill down into any goal to view AI-generated daily tasks, habits, and timeline tracking.
*   **Subtask Progress:** Monitor completion percentages with progress indicators on each orbital node.

### 🧠 2. AI-Powered Intent Engine
*   **Gemini Integrations:** Let Google's Gemini AI break down quarterly or yearly objectives into actionable templates and daily micro-tasks.
*   **Intelligent Refinement:** Ensure you never suffer from "blank page syndrome" with automated suggestion models.

### ⚡ 3. Adaptive Attention Rebalancing
*   **Dynamic Weight Engine (`adaptiveEngine.js`):** An algorithm that automatically tracks your completion rates, streaks, and focus metrics.
*   **Burnout Prevention:** Reallocates attention weights across different departments to suggest optimal focus areas based on recent skips or inactivity.
*   **Momentum Score:** Computes a continuous momentum rating representing your consistency over time.

### ⏱️ 4. Focus Mode (Pomodoro Tracker)
*   **Custom Timer:** Tailor work intervals, break times, and session categories.
*   **Goal Association:** Associate active deep-work sessions directly with goals to accumulate focus points and log hours.
*   **Analytics:** Review weekly session completion counts and total focus minutes on a unified dashboard.

### 📝 5. 3D Mood Jar & Journaling
*   **3D Physics Jar:** Drag and drop physical mood marbles into a virtual jar rendered in real-time 3D using **React Three Fiber**, **Rapier Physics**, and **Drei**.
*   **Journal Retrieval:** Click on any physical marble inside the 3D jar to instantly view and read its associated journal entry.
*   **Mood & Focus Correlation:** Discover how achieving focus milestones or completing tasks correlates with your average mood over time.

---

## 🛠️ Technology Stack

```
   ┌─────────────────────────────────────────────────────────────┐
   │                          FRONTEND                           │
   │   React 19  •  Vite  •  Tailwind CSS  •  Framer Motion      │
   │     React Three Fiber  •  Three.js  •  Rapier (3D Mood Jar) │
   └───────────────┬─────────────────────────────▲───────────────┘
                   │ HTTPS                       │ WebSockets
                   │ Requests                    │ Events
   ┌───────────────▼─────────────────────────────┴───────────────┐
   │                          BACKEND                            │
   │          Node.js  •  Express  •  Mongoose  •  JWT          │
   └───────────────┬─────────────────────────────▲───────────────┘
                   │ Mongoose Queries            │ APIs
   ┌───────────────▼─────────────────────────────┴───────────────┐
   │                    DATABASES & SERVICES                     │
   │      MongoDB  •  Google Gemini API  •  Firebase Auth        │
   └─────────────────────────────────────────────────────────────┘
```

*   **Frontend core:** React 19 (Hooks, Context API), React Router DOM (v7), Vite.
*   **UI/UX:** Tailwind CSS for layout, Framer Motion for premium transitions, Lucide React for modern iconography.
*   **Visualizations:** Three.js, React Three Fiber, `@react-three/drei`, `@react-three/rapier` (physics for 3D Mood Jar), Framer Motion for UI-based orbit simulation.
*   **Authentication:** Firebase Authentication, Google OAuth, cookie-based session tokens.
*   **Backend engine:** Express, Mongoose (MongoDB ORM), Helmet (security), Express Rate Limit.
*   **AI Integration:** `@google/genai` (Gemini API) for task/template generation.

---

## 📂 Project Structure

```
humanOS/
├── public/                 # Static assets (logos, banner)
├── server/                 # Backend Node.js codebase
│   ├── middleware/         # Auth, Rate limiting & validation middlewares
│   ├── models/             # Mongoose schemas (Goals, Mood, Intents, Actions)
│   ├── routes/             # REST API routers (Gemini, Auth, Goals, etc.)
│   └── server.js           # Server bootstrapper & configuration
├── src/                    # Frontend React codebase
│   ├── assets/             # Images, static vectors
│   ├── components/         # Global widgets (Sidebar, Navigation, Loaders)
│   ├── context/            # Context Providers (Theme, Toast, User)
│   ├── features/           # Modular components (2D orbit system, 3D mood jar)
│   ├── pages/              # Routing views (Dashboard, Mood, Focus, Vision, etc.)
│   ├── utils/              # Adaptive engines, auth helpers, API clients
│   ├── App.jsx             # Main routing component
│   └── main.jsx            # Application entrypoint
├── tailwind.config.js      # CSS styling tokens
└── vite.config.js          # Vite build pipeline
```

---

## 🚀 Getting Started

To run humanOS locally, follow these steps:

### Prerequisites
*   [Node.js](https://nodejs.org/) (v18+ recommended)
*   [MongoDB Database](https://www.mongodb.com/) (Local or Atlas instance)
*   [Google Gemini API Key](https://ai.google.dev/)
*   [Google OAuth Client Credentials](https://console.cloud.google.com/)

---

### Step 1: Clone and Install Dependencies

```bash
# Clone the repository
git clone https://github.com/yourusername/humanOS.git
cd humanOS

# Install Frontend dependencies
npm install

# Install Backend dependencies
cd server
npm install
cd ..
```

---

### Step 2: Set Up Environment Variables

#### Backend (`server/.env`)
Create a `.env` file inside the `server/` directory and populate it:
```env
# MongoDB connection string
MONGO_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/humanos

# JWT secrets (Generate with: node -e "console.log(require('crypto').randomBytes(64).toString('hex'))")
JWT_ACCESS_SECRET=your_jwt_access_secret_key
JWT_REFRESH_SECRET=your_jwt_refresh_secret_key

# Google OAuth
GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com

# Gemini AI Key
GEMINI_API_KEY=your_gemini_api_key
GEMINI_DAILY_TASK_API_KEY=your_gemini_api_key

# Frontend origin (for CORS)
CLIENT_URL=http://localhost:5173

# Server config
PORT=5000
NODE_ENV=development
```

#### Frontend (`.env`)
Create a `.env` file in the root directory:
```env
VITE_API_BASE=http://localhost:5000/api
VITE_SERVER_URL=http://localhost:5000
VITE_GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
```

---

### Step 3: Run the Application

Start the backend and frontend servers in separate terminal instances:

#### Launch the Backend
```bash
cd server
npm start
```
*The server will boot on port `5000`.*

#### Launch the Frontend
```bash
# In the project root directory
npm run dev
```
*Vite will start the client interface on `http://localhost:5173`.*

---

## ⌨️ Global Shortcuts

Enhance your productivity with fast keyboard navigation:
*   **Double Click on empty space**: Enter / Exit Fullscreen Mode.
*   **Esc**: Closes active fullscreen modals or drawers.

---

## 📬 Contact

**Gargi Bhardwaj**
*   Email: [gargibhardwaj2430@gmail.com](mailto:gargibhardwaj2430@gmail.com)
*   GitHub: [@gargibhardwaj24](https://github.com/gargibhardwaj24)

---



<p align="center">
  Made with 🌌 by  Gargi Bhardwaj
</p>

<img width="1536" height="798" alt="Screenshot 2026-07-19 222032" src="https://github.com/user-attachments/assets/e0c3e826-ac8b-4878-8862-5a3c624ea208" />
