# VoteMate AI 🗳️

> **Intelligent Electoral Assistance, Real-Time AI Guidance & Automated Document Verification for Indian Democratic Processes.**

---

## 📌 Project Overview

**VoteMate AI** is a full-stack web application designed to simplify election procedures, voter registration guidance, and document verification for citizens. 

Powered by a hybrid intelligence core combining **Groq-accelerated Llama 3.3 (70B)** and a deterministic heuristic expert system, VoteMate AI assists voters with statutory election requirements, Form 6/8 guidance, polling procedures, and client-side document OCR.

---

## ✨ Features

- **🤖 Neural Core AI Chatbot:**
  - Specialized assistance on Indian electoral procedures, voter registration (Form 6), corrections (Form 8), and eligibility.
  - **Normal Mode:** Crisp, structured, multi-point guidance.
  - **Agent Mode:** In-depth, exhaustive, step-by-step assistance with official portal references.
  - **Offline/Heuristic Fallback:** Deterministic rule engine ensures responses even if third-party AI APIs are unreachable.
- **🎙️ Voice Assistant:** Speech-to-text input and bilingual text-to-speech voice playback in English and Hindi.
- **📄 Client-Side OCR Document Verification:**
  - In-browser document analysis using **Tesseract.js** (WebAssembly).
  - Validates document authenticity (Aadhaar Card, Voter ID / EPIC, PAN Card, Passbook, etc.).
  - Extracts cardholder names in both uppercase and title-case formats while filtering out official government headers.
  - **Zero Server Uploads:** Document images are processed entirely within the user's browser sandbox and never stored or transmitted to external servers.
- **🗳️ Live Voting Simulation:** Interactive cryptographic terminal demonstrating ballot recording and real-time vote aggregation.
- **🔐 User Authentication & Roles:**
  - Secure JWT-based sessions with `bcryptjs` password hashing (minimum 8-character enforcement).
  - Normalized email storage and validation.
  - Administrative role assignment for the first registered account with protected user management endpoints.
- **📚 Electoral Resources & FAQs:** Interactive guides for required documents, voter ID updates, and searchable procedural FAQs.

---

## 🛠️ Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite 8, Framer Motion, Lucide Icons, Axios, Tesseract.js |
| **Backend** | Node.js (CommonJS), Express 5, Mongoose 7, Groq SDK, JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, CORS |
| **Database** | MongoDB Atlas (Cloud Replica Set) |
| **AI Model** | `llama-3.3-70b-versatile` via Groq Cloud API |

---

## 📁 Repository Structure

```text
VoteMate AI/
├── client/                     # Vite + React Frontend
│   ├── public/                 # Static assets and icons
│   ├── src/                    # React components, pages, and styles
│   │   ├── pages/              # Additional section components (OCR, FAQs, Documents)
│   │   ├── App.jsx             # Core consolidated application
│   │   └── main.jsx            # Frontend entry point
│   ├── .env.example            # Sample frontend environment file
│   ├── package.json            # Client dependencies and scripts
│   └── vite.config.js          # Vite configuration
├── server/                     # Express + Node.js Backend
│   ├── middleware/             # Authentication guards
│   ├── models/                 # Mongoose schemas (User, Conversation, Session)
│   ├── routes/                 # Express API routes (authRoutes, chatRoutes)
│   ├── services/               # AI heuristic engine & Groq conversation engine
│   ├── .env.example            # Sample backend environment file
│   ├── package.json            # Server dependencies and scripts
│   └── server.js               # Backend entry point and MongoDB connection
├── .gitignore                  # Git exclusion rules
└── README.md                   # Project documentation
```

---

## 🚀 Getting Started Locally

### Prerequisites
- **Node.js:** v18.0.0 or higher (v20+ recommended)
- **npm:** v9.0.0 or higher
- **MongoDB:** Active MongoDB Atlas cluster connection string
- **Groq API Key:** Free API key from [Groq Cloud Console](https://console.groq.com)

---

### 1. Clone the Repository
```bash
git clone <your-repository-url>
cd "VoteMate AI"
```

---

### 2. Configure Backend Environment

Navigate to the `server` directory and copy the environment template:
```bash
cd server
copy .env.example .env     # On Windows (PowerShell/CMD)
# cp .env.example .env     # On macOS/Linux
```

Open `server/.env` and configure your credentials:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-host>/VoteMateAI?retryWrites=true&w=majority
GROQ_API_KEY=gsk_your_groq_api_key_here
JWT_SECRET=your_super_secret_jwt_key_here
```

> **Important Notes:**
> - If your MongoDB Atlas password contains special characters like `@`, encode them using percent-encoding (e.g., `@` becomes `%40`).
> - Ensure your database name does not contain spaces (use `/VoteMateAI` or `/votemate`).
> - Ensure your machine's public IP is added to **MongoDB Atlas $\rightarrow$ Network Access**.

---

### 3. Install Dependencies & Start the Backend

```bash
cd server
npm install
npm run dev      # Runs with Node's native file watcher
# or: npm start
```

When connected, the terminal will confirm:
```text
Server running on port 5000
Environment: development
MongoDB Connected
```

---

### 4. Configure & Start Frontend

Open a new terminal window:
```bash
cd client
copy .env.example .env     # Optional: configure VITE_API_BASE_URL
npm install
npm run dev
```

The Vite dev server will initialize:
```text
  VITE v8.0.9  ready in 400 ms

  ➜  Local:   http://localhost:5173/
```

Open `http://localhost:5173/` in your browser.

---

## 🧪 Verified API Endpoints

All endpoints have been tested and verified locally:

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | Public | System status and neural core greeting |
| `GET` | `/health` | Public | Real-time service uptime and MongoDB connection state |
| `POST` | `/api/auth/signup` | Public | Registers a user (validates min 8-char password; first user is admin) |
| `POST` | `/api/auth/login` | Public | Authenticates user and returns JWT token |
| `GET` | `/api/auth/users` | Protected (Admin) | Returns list of all registered users (passwords omitted) |
| `PUT` | `/api/auth/users/:id/role`| Protected (Admin) | Updates role (`user` / `admin`) of target account |
| `DELETE` | `/api/auth/users/:id` | Protected (Admin) | Deletes a user account (prevents self-deletion) |
| `POST` | `/api/chat` | Public / Guest / User | Process query through AI core; stores to DB if authenticated |
| `GET` | `/api/chat/history` | Protected (User) | Retrieves conversation history for the authenticated user |
| `GET` | `/api/chat/:id` | Protected (User) | Fetches a specific conversation by ID |
| `DELETE`| `/api/chat/:id` | Protected (User) | Deletes a specific conversation |

---

## 🏗️ Production Build

To build the client application for production:
```bash
cd client
npm run build
```
Optimized assets will be generated in `client/dist/`.

---

## ☁️ Deployment Guide

VoteMate AI is structured for separation of concerns between static frontend hosting and dynamic API hosting.

### 1. MongoDB Atlas Preparation
Before deploying to cloud environments:
1. Navigate to **MongoDB Atlas $\rightarrow$ Security $\rightarrow$ Network Access**.
2. Add your cloud provider's static egress IP or add `0.0.0.0/0` (Allow Access from Anywhere) to permit connections from dynamic cloud hosting instances (Render/Vercel).

---

### 2. Backend Deployment ([Render.com](https://render.com))
1. Create a new **Web Service** on Render and connect your GitHub repository.
2. Configure settings:
   - **Root Directory:** `server`
   - **Runtime:** `Node`
   - **Build Command:** `npm install`
   - **Start Command:** `node server.js`
3. Add the following **Environment Variables** in the Render Dashboard:
   - `NODE_ENV` = `production`
   - `MONGODB_URI` = `<your-mongodb-atlas-uri>`
   - `GROQ_API_KEY` = `<your-groq-api-key>`
   - `JWT_SECRET` = `<a-strong-random-64-character-secret>`
   - `RENDER_EXTERNAL_URL` = `https://<your-service-name>.onrender.com`
4. Deploy the service and copy the generated public URL (e.g., `https://votemate-api.onrender.com`).

---

### 3. Frontend Deployment ([Vercel.com](https://vercel.com))
1. Create a new project on Vercel and import your repository.
2. Configure settings:
   - **Framework Preset:** `Vite`
   - **Root Directory:** `client`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. Under **Environment Variables**, add:
   - `VITE_API_BASE_URL` = `https://votemate-api.onrender.com` *(your deployed Render backend URL)*
4. Click **Deploy**.

---

## 🛡️ Security Best Practices

- **Never Commit Secrets:** Real credentials, `.env` files, API keys, and connection strings are strictly excluded by `.gitignore`.
- **Stateless Tokens:** Authentication relies on signed JSON Web Tokens (JWT) verified against `process.env.JWT_SECRET`.
- **Zero Document Retention:** Identity documents scanned via the OCR verification module are processed in client-side memory using WebAssembly and are never stored or transmitted over the network.
- **Fail-Safe Startup:** In production (`NODE_ENV=production`), the backend will abort immediately if `JWT_SECRET` is missing rather than falling back to an insecure default.

---

## 📄 License
This project is licensed under the ISC License.

