# CohortX — Complete Resume & Portfolio Project Info

Use this file either directly to copy-paste bullets into your resume, or paste the **Full Resume Prompt** in Section 1 into any resume builder / AI tool to tailor **CohortX** for your exact target job description.

---

## 1. Copy-Pasteable Full Prompt (Use This to Generate Your Resume Section)

```text
I am updating my software engineering resume. Below are the verified technical details of my flagship full-stack project, CohortX. Please write a concise, high-impact, ATS-optimized project section tailored for a [Full-Stack / Backend / Frontend / Software Engineer] role. Keep it to 3–5 strong action-verb bullet points highlighting real-time systems (WebRTC + Socket.IO), relational database modeling (PostgreSQL + Prisma), authentication/security, third-party APIs, and production deployment.

PROJECT DETAILS:
- Name: CohortX — Developer Proof-of-Work Network & Live Collaboration Platform
- Live Frontend: https://cohort-x-five.vercel.app (Vercel)
- Live Backend API: https://cohortx.onrender.com (Render)
- GitHub: https://github.com/manish-3d/CohortX
- Core Stack: React 19, Vite 8, Tailwind CSS 4, Framer Motion, Node.js, Express 5, PostgreSQL (Neon), Prisma 6 (@prisma/adapter-pg), Socket.IO 4.8, WebRTC (RTCPeerConnection + STUN), Passport.js (Local + GitHub OAuth 2.0), JWT, bcrypt, Cloudinary, Zoom Meetings API.

KEY ENGINEERING WORK:
1. Full-Stack Architecture & Database:
   - Built a decoupled React 19 SPA and Express 5 REST + Socket.IO server backed by a 10-model PostgreSQL schema in Prisma (User, Project, Comment, Like, Follow, Story, Conversation, ConversationParticipant, Message, Notification, Live).
   - Enforced structural uniqueness using composite primary keys on Like ([userId, projectId]), Follow ([followerId, followingId]), and ConversationParticipant ([conversationId, userId]).
   - Configured @prisma/adapter-pg connection pooling with Neon serverless Postgres and a custom DNS lookup fallback for resilient local/cloud connectivity.

2. Authentication & Security:
   - Implemented hybrid authentication combining Passport.js (Local email/password with bcrypt hashing + GitHub OAuth 2.0) and 30-day JWT Bearer tokens for stateless cross-origin requests.
   - Added centralized JSON error-handling middleware, CORS origin allowlisting, and sanitized user DTOs (stripping password hashes).

3. Real-Time WebRTC Live Streaming & Interactive Stage (YouTube Live + IG-Live Style):
   - Engineered multi-viewer browser-to-browser live video/screen-share streaming using WebRTC (RTCPeerConnection + STUN ICE servers) and custom Socket.IO signaling (join-stream, viewer-joined, offer, answer, candidate, leave-stream).
   - Built ICE candidate queuing before remote SDP description setup to prevent dropped connections for late-joining viewers.
   - Implemented an interactive IG-Live style speaker stage: viewers can request mic access (request-mic), hosts can approve or revoke mic permissions in real time (grant-mic / revoke-mic), and approved viewers stream live audio back to the host via WebRTC renegotiation alongside a real-time audience chat (stream-chat).
   - Also integrated Zoom Server-to-Server OAuth & Meetings API with webhook lifecycle tracking for scheduled live rooms.

4. Real-Time Direct Messaging & Proof-of-Work Analytics:
   - Built 1-on-1 persistent direct messaging backed by PostgreSQL Conversation/Message tables and Socket.IO room broadcasting (join-conversation, chat-message).
   - Integrated GitHub and LeetCode backend services to fetch and render contribution heatmaps and problem-solving difficulty breakdowns on developer profiles.
   - Offloaded user avatars, project demos, and ephemeral stories to Cloudinary.

5. UI/UX & Motion Engineering:
   - Designed a responsive Light/Dark design system using CSS custom properties, Tailwind CSS 4, and Framer Motion (scroll-driven AnimatePresence workflow stepper, staggered clipPath logo cloud, and interactive ASCII hero components).
```

---

## 2. Project Header (Ready for Resume)

**CohortX — Developer Proof-of-Work & Live Collaboration Network** | *React 19, Node.js, Express 5, PostgreSQL, Prisma, WebRTC, Socket.IO*  
Live: `https://cohort-x-five.vercel.app` · API: `https://cohortx.onrender.com` · GitHub: `https://github.com/manish-3d/CohortX`

---

## 3. Ready-to-Use Resume Bullets (By Role)

### Full-Stack Developer (Recommended — 4 Bullets)
- Architected and deployed **CohortX**, a full-stack developer network using **React 19, Express 5, PostgreSQL (Prisma ORM), Socket.IO, and WebRTC**, hosted across **Vercel**, **Render**, and **Neon**.
- Engineered multi-viewer **WebRTC** live video/screen-share streaming with custom **Socket.IO** signaling, ICE candidate queuing, and an interactive **host-approved audio stage** (mic request/grant/revoke + live audience chat).
- Designed a **10-model PostgreSQL schema** with composite-key constraints for project launches, upvotes, comments, follower graphs, expiring stories, and persistent 1-on-1 **Socket.IO** chat rooms.
- Implemented hybrid **Passport.js** (Local + **GitHub OAuth 2.0**) and **JWT** authentication, **Cloudinary** media uploads, **Zoom Meetings API** rooms, and **GitHub/LeetCode** proof-of-work heatmaps.

### Backend / Systems Focus (3 Bullets)
- Built a REST + WebSocket backend in **Node.js, Express 5, and Socket.IO** backed by **PostgreSQL (Neon)** and **Prisma 6** (`@prisma/adapter-pg` pooling), modeling 10 relational entities with composite primary keys.
- Implemented **WebRTC** signaling (`offer`, `answer`, `candidate`, `viewer-joined`) supporting concurrent viewers, late-joiner handshakes, and live speaker mic permissions (`request-mic`, `grant-mic`, `revoke-mic`).
- Secured endpoints with **bcrypt**, **JWT Bearer** auth, **Passport GitHub OAuth 2.0**, centralized JSON error middleware, and integrated **Cloudinary**, **Zoom Server-to-Server OAuth**, **GitHub**, and **LeetCode** APIs.

### Frontend / Product Focus (3 Bullets)
- Built a responsive Light/Dark developer platform in **React 19, Vite 8, Tailwind CSS 4, and Framer Motion**, featuring a scroll-driven workflow stepper (`AnimatePresence`), staggered logo cloud, and interactive project showcase.
- Developed a **YouTube Live + IG-Live** inspired broadcasting studio and viewer theater with **WebRTC** camera/screen-share, real-time audience chat, reaction chips, and live mic-request controls.
- Created interactive **GitHub** and **LeetCode** contribution heatmaps, real-time **Socket.IO** direct messaging, and optimistic project upvoting/commenting workflows.

---

## 4. Technical Interview Q&A Cheat Sheet

- **Q: How does your WebRTC live streaming handle late joiners and multiple viewers?**  
  *A:* The host maintains a `Map` of `viewerId -> RTCPeerConnection`. Whenever a viewer opens `/watch/:room`, the Socket.IO server emits `viewer-joined` to the host, who creates a dedicated `RTCPeerConnection` with public STUN `iceServers` and sends a fresh `offer` targeted to that viewer's socket ID. Viewers also queue incoming ICE candidates until `setRemoteDescription` finishes so no candidates are dropped.
- **Q: How does the host-approved viewer mic ("IG Live" style) work?**  
  *A:* Viewers emit `request-mic` to the host; when the host clicks **Allow Mic**, the server emits `grant-mic` to that viewer. The viewer captures `getUserMedia({ audio: true })`, attaches the audio track to the existing `RTCPeerConnection`, and sends a renegotiation `offer` back to the host, who plays the remote audio stream live.
- **Q: How does real-time chat persist messages across refreshes?**  
  *A:* Direct messages are saved to PostgreSQL (`Conversation` and `Message` tables) via REST and simultaneously broadcast to connected participants via Socket.IO rooms (`join-conversation`, `chat-message`).
- **Q: Why use both JWT and Passport.js?**  
  *A:* Passport handles local password verification (`bcrypt`) and GitHub OAuth callbacks, while issuing a 30-day JWT on login/register allows the decoupled Vercel frontend to authenticate cleanly across origins via `Authorization: Bearer` headers.
