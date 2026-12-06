# 🚀 MentorConnect — 1-on-1 Live Mentor–Student Collaboration Platform (Java Stack)

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Vercel-black?style=for-the-badge&logo=vercel)](https://mentor-connect-alpha-pearl.vercel.app)
[![Backend API](https://img.shields.io/badge/API%20Live-Render-46E3B7?style=for-the-badge&logo=render&logoColor=white)](https://mentor-connect-api-jxth.onrender.com)
[![Swagger Docs](https://img.shields.io/badge/API%20Docs-Swagger%20OpenAPI%203-85EA2D?style=for-the-badge&logo=swagger&logoColor=black)](https://mentor-connect-api-jxth.onrender.com/swagger-ui/index.html)
[![Spring Boot](https://img.shields.io/badge/Backend-Spring%20Boot%203.4%20+%20Java%2021-6DB33F?style=for-the-badge&logo=springboot&logoColor=white)](https://spring.io/projects/spring-boot)
[![Next.js](https://img.shields.io/badge/Frontend-Next.js%2015%20+%20TypeScript-black?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org)

An industry-grade, real-time **1-on-1 Mentorship & Collaborative Coding Platform** built with **Java 21 + Spring Boot**, **Spring Security (JWT)**, **Spring WebSocket (STOMP + SockJS)**, **WebRTC Video Calling**, **Next.js (TypeScript)**, **Tailwind CSS**, and **Monaco Editor**.

---

## 🌐 Live Production Links

* **🚀 Live Frontend App (Vercel):** [https://mentor-connect-alpha-pearl.vercel.app](https://mentor-connect-alpha-pearl.vercel.app)
* **⚙️ Backend REST & STOMP WebSocket API (Render):** [https://mentor-connect-api-jxth.onrender.com](https://mentor-connect-api-jxth.onrender.com)
* **📖 Swagger OpenAPI 3 Documentation:** [https://mentor-connect-api-jxth.onrender.com/swagger-ui/index.html](https://mentor-connect-api-jxth.onrender.com/swagger-ui/index.html)
* **💻 GitHub Repository:** [https://github.com/asifali802302-hub/mentor-connect](https://github.com/asifali802302-hub/mentor-connect)

---

## 🎯 Key Features

1. **🔐 JWT Role-Based Authentication (`MENTOR` / `STUDENT`):**
   * Stateless JWT signup, login, and protected API endpoints powered by Spring Security.
2. **🤝 1-on-1 Session Management:**
   * Create private mentorship rooms with unique invite codes (e.g., `JAVA-101`, `MC-4821`).
   * Join via code or direct link, track session lifecycle (`WAITING` ➔ `ACTIVE` ➔ `ENDED`), and auto-reconnect on disconnects.
3. **💻 Collaborative Shared Code Editor (Monaco + STOMP):**
   * VS Code Monaco Editor with multi-language switching (`Java`, `JavaScript`, `TypeScript`, `Python`, `C++`).
   * Throttled WebSocket STOMP sync (`/app/code/{sessionId}` ➔ `/topic/session/{sessionId}/code`) with `last-write-wins` database snapshot persistence.
4. **💬 Real-Time Persisted Session Chat:**
   * Live messaging over `/app/chat/{sessionId}` ➔ `/topic/session/{sessionId}/chat`, persisted cleanly via Spring Data JPA.
5. **🎥 Real-Time WebRTC Video Call & Screen Share:**
   * Peer-to-peer WebRTC media connection with mic mute, camera toggle, screen sharing, and SDP/ICE signaling over Spring WebSocket (`/app/signal/{sessionId}`).
6. **📖 OpenAPI 3 / Swagger & Docker Ready:**
   * Interactive API docs at `/swagger-ui.html` and multi-stage `server/Dockerfile` for Render/Railway deployment.

---

## 🧰 Architecture & Tech Stack

```text
mentor-connect/
├── client/                         # Next.js 15 (React + TypeScript + Tailwind CSS)
│   ├── src/
│   │   ├── app/
│   │   │   ├── page.tsx            # Auth & Mentorship Lobby Dashboard
│   │   │   └── session/[id]/       # Live 1-on-1 Collaboration Room
│   │   ├── components/             # CollaborativeEditor (Monaco), VideoCallPanel (WebRTC), ChatPanel
│   │   ├── context/                # AuthContext (JWT session persistence)
│   │   ├── services/               # Axios REST client & STOMP/SockJS client
│   │   └── types/                  # TypeScript DTO interfaces
│   └── package.json
│
└── server/                         # Java 21 + Spring Boot 3.4 Backend
    ├── src/main/java/com/mentor/
    │   ├── config/                 # WebSocketConfig (STOMP), OpenApiConfig, DataInitializer
    │   ├── controller/             # AuthController, SessionController, WsCollaborationController
    │   ├── dto/                    # Validation & WebSocket/REST DTOs
    │   ├── model/                  # JPA Entities (User, Session, Message, CodeSnapshot)
    │   ├── repository/             # Spring Data JPA Repositories
    │   ├── security/               # JwtUtils, AuthTokenFilter, SecurityConfig
    │   └── service/                # AuthService, SessionService
    ├── Dockerfile
    └── pom.xml
```

---

## 🔑 Pre-Seeded Demo Accounts & Live Room

On startup, `DataInitializer` automatically seeds two ready-to-test accounts and an active session (`JAVA-101`):

| Role | Email | Password |
| :--- | :--- | :--- |
| **Mentor** | `mentor@mentorconnect.dev` | `password123` |
| **Student** | `student@mentorconnect.dev` | `password123` |

---

## 🚀 Running Locally

### 1. Backend (`server/`)
```bash
cd server
mvn spring-boot:run
```
* Server: `http://localhost:8080`
* Swagger UI: `http://localhost:8080/swagger-ui.html`
* WebSocket STOMP: `http://localhost:8080/ws`

### 2. Frontend (`client/`)
```bash
cd client
npm install
npm run dev
```
* App opens at `http://localhost:3000`.
