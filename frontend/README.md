# HireMatrix AI — React Frontend

> Beautiful, modern, and high-performance React frontend for the HireMatrix AI Career Preparation Platform. Built using React, Vite, Tailwind CSS, Zustand, and Tabler Icons.

---

## 🎨 Design System

The frontend is styled strictly according to a clean, modern SaaS design system:
- **Primary Color:** `#185FA5` (deep corporate blue)
- **Accent/CTA Color:** `#1D9E75` (emerald/teal)
- **Neutral Dark:** `#2C2C2A` (off-black)
- **Surface Light:** `#F8F9FC` (soft slate grey)
- **Dark Mode Background:** `#14181F`
- **Dark Mode Card:** `#1E2330`
- **Typography:** Inter (via Google Fonts)
- **Borders:** 0.5px subtle gray borders with soft shadows

---

## 🚀 Features

The dashboard includes full, high-fidelity implementations of all HireMatrix modules:
1. **Landing Page** — 9-section high-converting SaaS landing page with dark/light mode
2. **Dashboard** — Statistics overview (average ATS, resumes uploaded, recent activity, quick actions)
3. **Resume Analysis** — Drag-and-drop resume upload (.pdf, .docx), ATS scoring with SVG progress rings, formatting checks, and strengths/weaknesses breakdown
4. **Job Description Matcher** — Real-time comparative analysis against any pasted Job Description, showing match percentage, keywords found, missing keywords, and skill gaps
5. **Resume Builder** — Multi-step guided builder (Personal info, Summary, Experience, Education, Skills, Projects, Certifications) with real-time preview and export
6. **AI Recommendations** — Personal improvement plans, customized project suggestions with tech stacks, recommended online courses, and certifications
7. **Role Predictor** — Compatibility scores against top job profiles based on parsed resume content
8. **Self-Intro Generator** — Custom elevator pitch generator with experience level presets (Fresher, 1-2 years, etc.)
9. **Interview Prep** — Accordion Q&A cards for HR, Technical, and Company-specific FAQs (e.g., Google, Amazon)

---

## 🛠 Prerequisites

Ensure you have the following installed:
- **Node.js:** v18.0 or newer
- **npm:** v9.0 or newer

---

## 💻 Get Started

### 1. Install dependencies
From the frontend directory:
```bash
npm install
```

### 2. Configure API Client
The frontend is pre-wired to speak with the backend API at `http://localhost:8000`. You can change this base URL in:
[src/services/api.js](file:///d:/Hirematrix/frontend/src/services/api.js)

### 3. Run Development Server
```bash
npm run dev
```
The client will start, typically on [http://localhost:5173](http://localhost:5173).

### 4. Build for Production
```bash
npm run build
```
This generates compiled, production-ready static assets in the `dist/` directory.

---

## 📂 Project Structure

```
frontend/
├── public/                    # Static assets
├── src/
│   ├── assets/                # Images & logos
│   ├── components/            # Reusable UI components
│   │   ├── DashboardLayout.jsx # Collapsible sidebar shell
│   │   ├── Navbar.jsx         # Landing page header
│   │   ├── ScoreRing.jsx      # SVG animated circular progress
│   │   ├── Spinner.jsx        # Loading indicator
│   │   └── ErrorMessage.jsx   # Error banner
│   ├── pages/                 # Full screen view components
│   │   ├── Landing.jsx        # Marketing home
│   │   ├── Login.jsx          # Login form
│   │   ├── Register.jsx       # Register form
│   │   ├── ForgotPassword.jsx # Recovery email request
│   │   ├── ResetPassword.jsx  # New password entry
│   │   ├── Dashboard.jsx      # Portal home
│   │   ├── AnalyzePage.jsx    # Upload / JD matcher
│   │   ├── BuilderPage.jsx    # Guided CV creator
│   │   ├── RecommendationsPage.jsx # AI suggestions
│   │   ├── RolesPage.jsx      # Career fit predictor
│   │   ├── IntroPage.jsx      # Pitch builder
│   │   ├── InterviewPage.jsx  # Mock questions
│   │   └── ProfilePage.jsx    # Settings page
│   ├── services/
│   │   └── api.js             # Axios API client setup
│   ├── store/
│   │   └── useStore.js        # Zustand global state (Auth, DarkMode)
│   ├── App.jsx                # Router config
│   ├── index.css              # Global styles & Tailwind layers
│   └── main.jsx               # App entry
├── tailwind.config.js         # Theme custom colors & fonts
├── vite.config.js             # Vite configuration
└── package.json               # Scripts & dependencies
```
