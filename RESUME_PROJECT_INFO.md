# CohortX — Resume & Interview Reference Guide

Use this document to copy-paste accurate technical details, quantified architecture highlights, ATS-friendly bullet points, and interview talking points into your resume or portfolio.

---

## 1. Project Header (For Resume / Portfolio)

- **Project Name:** CohortX — Developer Proof-of-Work & Project Launchpad
- **Role:** Full-Stack Developer / Sole Architect
- **Live App:** `https://cohort-x-five.vercel.app`
- **Backend API:** `https://cohortx.onrender.com`
- **GitHub Repo:** `https://github.com/manish-3d/CohortX`
- **Tech Stack Line (ATS Keywords):**
  `React 19, Vite, JavaScript (ES6+), Tailwind CSS, Framer Motion, Node.js, Express 5, PostgreSQL, Prisma ORM, Socket.IO, Passport.js, JWT, GitHub OAuth, Cloudinary, Zoom API, Vercel, Render, Neon`

---

## 2. One-Line & Short Descriptions

- **1-Liner (Portfolio / LinkedIn):**  
  Full-stack developer network and project launchpad featuring verified GitHub/LeetCode proof-of-work profiles, real-time Socket.IO chat, and Zoom-integrated live coding rooms.
- **2-Liner (Resume Summary):**  
  Built and deployed CohortX, a full-stack developer community platform using React 19, Express 5, PostgreSQL (Prisma), and Socket.IO. Features project launches with upvoting/comments, GitHub & LeetCode analytics heatmaps, hybrid JWT/OAuth authentication, and live Zoom collaboration rooms.

---

## 3. Ready-to-Use Resume Bullet Points

### Option A: Compact (3 Bullets — Best for 1-Page Resume)
- Architected and deployed **CohortX**, a full-stack developer network using **React 19, Express 5, PostgreSQL (Prisma ORM), and Socket.IO**, hosting the frontend on **Vercel** and API/WebSockets on **Render**.
- Engineered a **10-model relational schema** supporting project launches, composite-key upvoting, nested comments, expiring media stories, follower graphs, and persistent real-time messaging rooms via **Socket.IO**.
- Integrated **Passport.js** (Local + **GitHub OAuth 2.0**) with stateless **JWT** auth, **Cloudinary** media pipelines, **Zoom Server-to-Server OAuth** live rooms, and **GitHub/LeetCode** contribution heatmaps.

### Option B: Detailed (5 Bullets — Best for Full-Stack / SDE Roles)
- **Full-Stack Architecture:** Built a decoupled SPA and REST + WebSocket API using **React 19, Vite 8, Node.js, Express 5, and PostgreSQL (Neon)** with **Prisma 6** and `@prisma/adapter-pg` connection pooling.
- **Authentication & Security:** Implemented hybrid authentication supporting **bcrypt** password hashing, **JWT Bearer** tokens, **express-session**, and **GitHub OAuth 2.0** via **Passport.js**, with centralized JSON error middleware and CORS origin allowlisting.
- **Real-Time Communication:** Built 1-on-1 builder messaging with **Socket.IO** (`join-conversation`, `chat-message` room broadcasting) backed by persistent PostgreSQL `Conversation` and `Message` tables, alongside **Zoom Meetings API** + webhook integration for live coding rooms.
- **Proof-of-Work Analytics:** Created backend service integrations for **GitHub** and **LeetCode** APIs to fetch and visualize contribution heatmaps and problem-solving breakdowns directly on developer profiles.
- **UI/UX & Motion Engineering:** Designed a responsive Light/Dark design system with CSS custom properties, **Tailwind CSS 4**, and **Framer Motion** (`AnimatePresence` scroll-driven workflow stepper, staggered `clipPath` logo cloud, and interactive ASCII hero components).

---

## 4. Technical Architecture Highlights (For Deep-Dive / Portfolio Case Study)

1. **Relational Data Modeling (Prisma + PostgreSQL):**
   - Designed 10 normalized models (`User`, `Project`, `Comment`, `Like`, `Follow`, `Story`, `Conversation`, `ConversationParticipant`, `Message`, `Notification`, `Live`).
   - Enforced data integrity with composite primary keys on `Like` (`@@id([userId, projectId])`), `Follow` (`@@id([followerId, followingId])`), and `ConversationParticipant` (`@@id([conversationId, userId])`), plus indexed lookups on `userId`.
2. **Reliable Serverless Postgres Connectivity:**
   - Configured `@prisma/adapter-pg` with `pg.Pool` and a custom DNS lookup fallback (`8.8.8.8` / `1.1.1.1`) for `*.neon.tech` hosts in [db.js](server/src/config/db.js) to prevent ISP DNS resolution failures during local development while preserving seamless TLS connections in production.
3. **Hybrid Auth Strategy (JWT + Session + OAuth):**
   - Supported both `Authorization: Bearer <token>` (for stateless API calls from the React Axios interceptor) and Passport session/GitHub OAuth callbacks, stripping password hashes via `safeUser()` before returning payloads.
4. **Media & Live Session Pipelines:**
   - Offloaded user avatars, project screenshots/videos, and ephemeral stories to **Cloudinary** (`multer` / `express-fileupload`).
   - Automated **Zoom** meeting creation and live status tracking via Server-to-Server OAuth and webhook endpoints (`/webhooks`).

---

## 5. Interview Q&A Cheat Sheet

- **Q: How does real-time chat work without losing messages on refresh?**  
  *A:* Messages are persisted to PostgreSQL via REST (`POST /messages`) and simultaneously broadcast over Socket.IO rooms (`socket.to(conversationId).emit("chat-message", message)`). On page load, the React client fetches conversation history from PostgreSQL and joins the corresponding Socket.IO room.
- **Q: Why did you use both JWT and Passport.js?**  
  *A:* Passport handles local email/password verification (`passport-local`) and GitHub OAuth (`passport-github2`), while signing a 30-day JWT (`jsonwebtoken`) on login/register lets the decoupled Vercel frontend authenticate seamlessly across origins via `Authorization: Bearer` headers without relying solely on third-party cookies.
- **Q: How did you prevent duplicate likes or follows at the database level?**  
  *A:* Both `Like` and `Follow` use composite primary keys (`@@id([userId, projectId])` and `@@id([followerId, followingId])`) in PostgreSQL, making duplicate upvotes or follows structurally impossible even under concurrent requests.
- **Q: How did you structure the frontend design system?**  
  *A:* Built a token-driven Light/Dark theme system using CSS variables (`--pl-bg`, `--pl-green`, `--pl-border`, etc.) persisted via `ThemeContext`, paired with `framer-motion` transitions and responsive layouts (`LeftSidebar`, `RightSidebar`, `MobileNav`).
