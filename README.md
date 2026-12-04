# CohortX — The Developer Proof-of-Work & Project Network

CohortX is a full-stack developer network and project launchpad where builders share shipped projects, sync verified proof-of-work from **GitHub** and **LeetCode**, collaborate in **Zoom-backed Live Rooms**, and message peers in real time via **Socket.IO**.

- **Live Frontend (Vercel):** [https://cohort-x-five.vercel.app](https://cohort-x-five.vercel.app)
- **Live Backend API (Render):** [https://cohortx.onrender.com](https://cohortx.onrender.com)

---

## Key Features

- **Editorial Landing & Interactive Walkthrough:**
  - Dot-grid paper canvas, ASCII *Creation of Adam* hero artwork with interactive energy spark and terminal view ([AsciiAdamHands.jsx](client/src/components/AsciiAdamHands.jsx)), `framer-motion` tech stack logo cloud ([logo-clouds.jsx](client/src/components/ui/logo-clouds.jsx)), and a scroll-driven 5-step workflow showcase ([RealShowcaseDemos.jsx](client/src/components/RealShowcaseDemos.jsx)).
- **Scroll Feed & Launchpad:**
  - Browse builder launches on **Scroll** (`/feed`) and discover trending builds on **Launchpad** (`/explore`).
  - Publish projects with title, description, GitHub repository link, live demo link, and Cloudinary image/video uploads (`/create`, `/projects/:id`, `/project/edit/:id`).
  - Upvote builds (`▲`), comment in discussion threads, and bookmark/share launches.
- **Verified Proof-of-Work Profiles:**
  - Developer profiles (`/profile/:username`) with **GitHub contribution heatmaps & stats**, **LeetCode solved difficulty breakdowns & activity heatmaps**, social links, and follower/following graphs.
- **Real-Time Direct Inbox (`/chat`):**
  - 1-on-1 conversations with persistent PostgreSQL message history and instant delivery over **Socket.IO** room channels (`join-conversation`, `leave-conversation`, `chat-message`).
- **Zoom-Backed Live Rooms (`/live`, `/watch/:room`):**
  - Host and join live builder/coding sessions powered by **Zoom Server-to-Server OAuth & Meetings API**, with viewer tracking, webhook lifecycle updates, and recording links.
- **Stories & Notifications:**
  - Share expiring image/video builder stories (`/story/create`) and receive activity notifications (`/notifications`).
- **Light & Dark Themes:**
  - Peerlist-inspired design system (`#00AA45` emerald accent, `Instrument Serif`, `Inter`, `JetBrains Mono`) with persistent Light/Dark mode toggle.

---

## Tech Stack

### Frontend (`client/`)
| Category | Technologies |
| --- | --- |
| **Framework & Routing** | React `19.2`, Vite `8.0`, React Router DOM `7.16` |
| **Styling & Design** | Tailwind CSS `4.3` (`@tailwindcss/vite`), Custom CSS Design Tokens (`twitter.css`), Devicon `2.17`, Lucide React `1.18` |
| **Motion & Graphics** | Framer Motion `12.40`, GSAP `3.15`, Lenis `1.3`, Three.js / React Three Fiber |
| **Networking & Realtime** | Axios `1.16` (JWT Bearer interceptor + credentials), Socket.IO Client `4.8` |

### Backend (`server/`)
| Category | Technologies |
| --- | --- |
| **Runtime & Framework** | Node.js, Express `5.2` (CommonJS) |
| **Database & ORM** | PostgreSQL (Neon Serverless), Prisma `6.19`, `@prisma/adapter-pg` + `pg` connection pool |
| **Authentication & Security** | Passport.js (`passport-local`, `passport-github2`), JSON Web Tokens (`jsonwebtoken` `9.0`), `bcrypt` `6.0`, `express-session` |
| **Real-Time & Integrations** | Socket.IO `4.8`, Cloudinary `2.10` (`multer` / `express-fileupload`), Zoom Server-to-Server OAuth API |

### Infrastructure & Deployment
| Service | Role |
| --- | --- |
| **Vercel** | Production hosting & CI/CD for the React/Vite client (`client/vercel.json` SPA rewrites) |
| **Render** | Production Node.js + Socket.IO web service hosting (`cohortx.onrender.com`) |
| **Neon** | Managed serverless PostgreSQL database |
| **Cloudinary** | Media storage & CDN for avatars, project previews, and stories |

---

## System Architecture

```mermaid
flowchart LR
  Client["React 19 + Vite Client (Vercel)"]
  API["Express 5 + Socket.IO Server (Render)"]
  DB[("Neon PostgreSQL (Prisma + pg)")]
  Cloud["Cloudinary Media CDN"]
  Zoom["Zoom Meetings API"]
  GH["GitHub OAuth & Stats API"]
  LC["LeetCode Stats API"]

  Client -- "REST (Axios + JWT)" --> API
  Client -- "WebSockets (Socket.IO)" --> API
  API -- "Prisma Adapter PG" --> DB
  API -- "Upload / Media" --> Cloud
  API -- "Meetings / Webhooks" --> Zoom
  API -- "OAuth + Graph/Contrib" --> GH
  API -- "Profile & Heatmap" --> LC
```

---

## Database Schema (`server/prisma/schema.prisma`)

10 relational models managed by Prisma:
- `User` — Accounts, credentials/GitHub OAuth ID, bio, avatar, GitHub/LinkedIn/X/LeetCode links
- `Project` — Title, description, `githubUrl`, `demoUrl`, `mediaUrl`, `mediaType`, author relation
- `Comment` & `Like` — Project feedback threads and composite-key upvotes (`[userId, projectId]`)
- `Follow` — Self-referential follower/following graph (`[followerId, followingId]`)
- `Story` — Ephemeral media stories with `expiresAt`
- `Conversation`, `ConversationParticipant`, `Message` — Multi-participant chat rooms & persisted messages
- `Notification` — Read/unread activity alerts with deep links
- `Live` — Live rooms with `zoomMeetingId`, `zoomJoinUrl`, `recordingUrl`, `viewerCount`, `isLive`

---

## API Routes (`server/src/app.js`)

| Prefix | Module | Purpose |
| --- | --- | --- |
| `/auth` | `authRoutes.js` | Register, Login, `/me`, Logout, GitHub OAuth & callback |
| `/users` | `userRoutes.js`, `followRoutes.js` | Profiles, search, avatar/bio updates, follow/unfollow |
| `/projects` | `projectRoutes.js`, `likeRoutes.js`, `commentRoutes.js` | CRUD, explore, upvote toggle, comments |
| `/feed` | `feedRoutes.js` | Personalized & community project feed |
| `/stories` | `storyRoutes.js` | Create & fetch active builder stories |
| `/conversations`, `/messages` | `ConversationRoutes.js`, `messageRoutes.js` | Direct message threads & history |
| `/live`, `/webhooks` | `liveRoutes.js`, `webhookRoutes.js` | Zoom live sessions & Zoom webhook events |
| `/github`, `/leetcode` | `githubRoutes.js`, `leetcodeRoutes.js` | Contribution heatmaps & coding stats |
| `/upload` | `uploadRoutes.js` | Cloudinary image/video uploads |
| `/notifications` | `notificationRoutes.js` | Activity notification feed & read state |

---

## Repository Structure

```text
cohortX/
├── client/                     # React 19 + Vite frontend
│   ├── public/                 # Static assets & project thumbnails
│   ├── src/
│   │   ├── components/         # Reusable UI, AsciiAdamHands, LogoCloudSwap, RealShowcaseDemos, Heatmaps
│   │   ├── context/            # AuthContext, ThemeContext
│   │   ├── layout/             # AppLayout, LeftSidebar, RightSidebar, MobileNav, TopBar
│   │   ├── pages/              # Login, RedirectLogin, Register, Feed, Explore, Profile, Chat, Live, etc.
│   │   ├── services/           # Axios client (api.js) & GitHub service
│   │   └── styles/             # Peerlist design system tokens (twitter.css)
│   └── vercel.json             # Vercel SPA routing config
├── server/                     # Express 5 + Socket.IO backend
│   ├── prisma/
│   │   ├── schema.prisma       # PostgreSQL schema
│   │   └── seed.js             # Community seed script
│   └── src/
│       ├── config/             # db.js (pg pool + Neon DNS fallback), passport.js, cloudinary.js
│       ├── controllers/        # Route business logic
│       ├── middleware/         # JWT + session authMiddleware.js
│       ├── routes/             # Express route definitions
│       ├── services/           # GitHub, LeetCode, Zoom integrations
│       ├── app.js              # Express middleware & route mounting
│       └── server.js           # HTTP + Socket.IO server entry point
└── start-dev.bat               # Windows local dev launcher
```

---

## Local Development Setup

### Prerequisites
- **Node.js** `v18+` (tested on `v24.12`)
- **PostgreSQL** (local or [Neon](https://neon.tech))

### 1. Backend Setup (`server/`)
```bash
cd server
npm install
```

Create `server/.env` (see `server/.env.example`):
```env
DATABASE_URL="postgresql://user:password@host/cohortx?sslmode=require"
PORT=10000
SESSION_SECRET=your_session_secret
JWT_SECRET=your_jwt_secret
CLIENT_URL=http://localhost:5173

# Optional Integrations
GITHUB_CLIENT_ID=...
GITHUB_CLIENT_SECRET=...
GITHUB_CALLBACK_URL=http://localhost:10000/auth/github/callback
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
ZOOM_ACCOUNT_ID=...
ZOOM_CLIENT_ID=...
ZOOM_CLIENT_SECRET=...
ZOOM_WEBHOOK_SECRET=...
```

Push the Prisma schema and start the server:
```bash
npx prisma generate
npx prisma db push
node src/server.js
```

### 2. Frontend Setup (`client/`)
```bash
cd client
npm install
```

Create `client/.env.local`:
```env
VITE_API_URL=http://localhost:10000
```

Start Vite:
```bash
npm run dev
```

Open **[http://localhost:5173](http://localhost:5173)** in your browser.
