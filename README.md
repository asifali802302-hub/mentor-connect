# 🚀 MentorConnect — 1-on-1 Live Mentor–Student Collaboration Platform (Java Stack)

[![Spring Boot](https://img.shields.io/badge/Backend-Spring%20Boot%203.4%20+%20Java%2021-6DB33F?style=for-the-badge&logo=springboot&logoColor=white)](https://spring.io/projects/spring-boot)
[![Next.js](https://img.shields.io/badge/Frontend-Next.js%2015%20+%20TypeScript-black?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org)
[![WebSockets](https://img.shields.io/badge/Real--Time-STOMP%20+%20SockJS-blue?style=for-the-badge)](https://spring.io/guides/gs/messaging-stomp-websocket)
[![WebRTC](https://img.shields.io/badge/Video-WebRTC%20Peer--to--Peer-emerald?style=for-the-badge)](https://webrtc.org)
[![PostgreSQL](https://img.shields.io/badge/Database-PostgreSQL%20/%20H2%20JPA-336791?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org)

An industry-grade, real-time **1-on-1 Mentorship & Collaborative Coding Platform** built with **Java 21 + Spring Boot**, **Spring Security (JWT)**, **Spring WebSocket (STOMP + SockJS)**, **WebRTC Video Calling**, **Next.js (TypeScript)**, **Tailwind CSS**, and **Monaco Editor**.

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
