# Cover Page

| Field | Detail |
|---|---|
| **Unit Code** | HF2M |
| **Unit Name** | Handheld Device Programming I |
| **Assessment Type** | Cross-Platform App Development Project, Recorded Solution Demonstration, and Live Viva Voce Examination with Scenario-Based Coding Challenge |
| **Project Title** | Chat Application |
| **Student Name** | [Student Name] |
| **Student ID** | [Student ID] |
| **Branch** | [Branch] |
| **Batch** | [Batch] |

*Replace the bracketed fields above with your actual details before submission.*

---

## Table of Contents

1. Introduction
2. Requirements Analysis
3. Application Planning
4. User Interface Design
5. React Native Development
6. Navigation and State Management
7. Backend Development
8. Database Design
9. Authentication
10. Chat Functionality
11. AsyncStorage Implementation
12. AJAX and Fetch API
13. Error Handling and Validation
14. Conclusion
Appendices

---

## 1. Introduction

This report documents the design, development, and implementation of **Chat Application**, a cross-platform mobile messaging application built to satisfy the HF2M assessment scenario: a modern messaging platform that enables secure communication between users through user registration, authentication, chat management, and real-time message exchange, backed by a server-side API and a relational database.

The solution is split into two independently deployable projects:

- **Frontend** — a React Native application built with **Expo SDK 54** and **Expo Router** (file-based navigation), written in TypeScript.
- **Backend** — a **Node.js / Express 5** REST API, written in TypeScript, connected to a **MySQL** database via `mysql2`, with a co-located **WebSocket** server (`ws`) for real-time features (live messages, typing indicators, presence, delivery/seen receipts).

Beyond the baseline scenario (registration, login, chat list, messaging), the implementation also includes group chats, image and voice-note messages, message editing/deletion/reactions, user blocking, online-presence and typing indicators, and user-configurable app settings (theme, notification preview, wallpaper, font size) — all persisted locally with AsyncStorage and synchronised with the backend where applicable.

---

## 2. Requirements Analysis

### 2.1 Users

| User type | Description |
|---|---|
| **Registered user** | Any person who creates an account with full name, mobile number, email, and password. Can browse contacts, start private or group chats, send/receive messages, and manage their profile and settings. |
| **Unauthenticated visitor** | Anyone opening the app without a stored session; restricted to the Login and Register screens until authenticated. |

### 2.2 Functional Requirements

- FR1 — A user shall be able to register with full name, mobile number, email, and password.
- FR2 — A user shall be able to log in with email and password and receive a session token.
- FR3 — The app shall persist the session so a logged-in user is not asked to log in again on app restart.
- FR4 — A user shall be able to view a list of contacts (all other registered users, excluding blocked relationships).
- FR5 — A user shall be able to start a private (1-to-1) chat, or create a named group chat with multiple members.
- FR6 — A user shall be able to view a chat list (recent conversations) showing last message, timestamp, and unread count.
- FR7 — A user shall be able to send and receive text messages, images, and voice notes in real time.
- FR8 — A user shall be able to see delivery/seen status, typing indicators, and online presence of other users.
- FR9 — A user shall be able to edit or delete their own messages, and react to any message with an emoji.
- FR10 — A user shall be able to forward a message to another chat.
- FR11 — A user shall be able to view and edit their profile (name, mobile, about, profile photo).
- FR12 — A user shall be able to change their password, block/unblock other users, and delete their account.
- FR13 — A user shall be able to configure app preferences (dark/light theme, notification toggle and preview, chat wallpaper, message font size).

### 2.3 Non-Functional Requirements

- NFR1 — **Usability**: the interface must follow standard mobile chat-app conventions (tab bar, chat bubbles, familiar iconography) and respond within normal interaction latency (\<300 ms UI feedback).
- NFR2 — **Security**: passwords must never be stored or transmitted in plaintext; protected endpoints must require a valid session token.
- NFR3 — **Availability of real-time features**: message delivery and presence updates should propagate to an online recipient within a second under normal network conditions.
- NFR4 — **Portability**: the client must run on Android, iOS, and Web from a single codebase (Expo/React Native requirement).
- NFR5 — **Maintainability**: the codebase should separate concerns — UI (screens/components), API access (`api/`), local persistence (`services/storage.ts`), and cross-cutting state (`contexts/`) — to keep future changes isolated.

### 2.4 Assumptions

- A.1 — Users authenticate with email + password only; no third-party/social login or phone-OTP verification is required by the scenario, so it was not implemented.
- A.2 — "Secure communication" is interpreted as authenticated, token-gated API access and hashed password storage, not end-to-end message encryption (messages are stored as plaintext rows in MySQL, transmitted over the app's existing HTTP/WebSocket channel).
- A.3 — Voice/video calling ("Calls" tab) is out of scope for this assessment cycle; the Calls tab exists as a UI placeholder to reflect the app's intended information architecture, with `chat.tsx` explicitly telling the user via a "Coming Soon" dialog when a call icon is tapped.
- A.4 — A single backend server instance and a single MySQL instance are assumed (no horizontal scaling, load balancing, or message queue), which is appropriate for an academic/demo deployment on a local network (`EXPO_PUBLIC_API_URL` points at a LAN IP).
- A.5 — "AJAX / Fetch API" in the assessment brief is satisfied using **axios**, a widely used Promise-based HTTP client that performs the same AJAX-style request/response cycle as `fetch()`; this substitution is documented here as required by the brief.

---

## 3. Application Planning

### 3.1 Technology Stack

| Layer | Technology | Justification |
|---|---|---|
| Mobile client | React Native 0.81 (Expo SDK 54), TypeScript | Cross-platform (Android/iOS/Web) from one codebase; Expo Router gives file-based navigation and fast iteration. |
| Client state | React Hooks (`useState`, `useEffect`, `useFocusEffect`) + React Context | Meets the assessment's explicit `useState` requirement; Context used only for genuinely global, cross-screen concerns (theme, settings) to avoid prop-drilling without introducing a heavier state library. |
| Client networking | `axios` over a shared `apiClient` instance | Centralises base URL, timeout, and JWT header injection via an interceptor instead of repeating logic per call. |
| Client local storage | `@react-native-async-storage/async-storage` | Persists the auth token, cached user object, and UI preferences across app restarts. |
| Backend | Node.js, Express 5, TypeScript | Matches one of the assessment's permitted backend stacks (PHP / Java EE / **Node.js**); Express is lightweight and pairs naturally with a raw `http.Server` shared by both REST and WebSocket traffic. |
| Real-time layer | `ws` (WebSocket) library, attached to the same HTTP server as Express | Chat apps need push-style delivery (new messages, typing, presence) that plain request/response REST cannot provide efficiently; a single shared server/port keeps deployment simple. |
| Database | MySQL, accessed via `mysql2` (promise API) | Matches the assessment's mandated database; relational structure suits the naturally relational chat/user/message domain (see §8). |
| Auth | `jsonwebtoken` (JWT) + `bcrypt` | Stateless token-based auth suits a mobile client (no server-side session store needed); bcrypt provides industry-standard salted password hashing. |
| File uploads | `multer` (disk storage) | Handles multipart profile/chat image and voice-note uploads, serving them back out via Express's static file middleware. |

### 3.2 High-Level Architecture

```
┌─────────────────────────┐        HTTPS/JSON (axios, JWT bearer)      ┌──────────────────────────┐
│   React Native Client    │ ─────────────────────────────────────────▶ │  Express REST API         │
│  (Expo Router, TS)       │ ◀───────────────────────────────────────── │  /user/*   /chat/*         │
│  screens / components /  │                                             │  (src/routes, controllers) │
│  api / services / ctx    │        WebSocket (ws://, JSON events)      │                            │
│                           │ ═══════════════════════════════════════▶  │  ws WebSocketServer        │
│                           │ ◀═══════════════════════════════════════  │  (src/websocket)           │
└─────────────────────────┘                                             └────────────┬─────────────┘
        │  AsyncStorage                                                              │ mysql2 (promise)
        ▼  (token, user, theme, settings)                                            ▼
   Local device storage                                                        MySQL: chat_app_db
                                                                          (users, chat, chat_members,
                                                                       messages, message_reactions,
                                                                              blocked_users)
```

The frontend and backend are deliberately decoupled: the client only knows the backend's base URL (`EXPO_PUBLIC_API_URL`, `.env`) and never touches MySQL directly. All persistent chat/user data lives in MySQL; the client's AsyncStorage only holds the current session (token + user snapshot) and locally-scoped UI preferences.

### 3.3 Navigation Flow

```
app/index.tsx (redirect)
        │
        ▼
   app/splash.tsx  ── checks stored token ──┬── no token ──▶ (auth)/login ──▶ (auth)/register
        │                                    │
        └── has token ──▶ (tabs) group ◀─────┘
                              │
             ┌────────────────┼────────────────┬───────────────┬───────────────┐
             ▼                ▼                ▼               ▼               ▼
        (tabs)/index    (tabs)/contacts   (tabs)/calls   (tabs)/profile   (tabs)/settings
     (Chats list)         │                                    │               │
             │             ▼                                    ▼               ▼
             │      (chat)/chat.tsx  ◀── create-group.tsx  edit-profile.tsx  blocked-users.tsx
             └────────────▶ (private or group, via params)                  change-password.tsx
```

Screens outside the tab bar (`create-group`, `edit-profile`, `change-password`, `blocked-users`, `(chat)/chat`) are pushed on top of the tab navigator as stack screens and dismissed with `router.back()`, keeping the five-tab structure as the app's persistent "home" while still allowing deep, linear flows (e.g. Contacts → start chat → chat screen).

### 3.4 Backend Architecture

`src/index.ts` wires together: `cors()` + `express.json()` global middleware → `/user` routes (`src/routes/user.ts`) → `/chat` routes (`src/routes/chat.ts`) → `express.static("public")` for serving uploaded media → an `http.Server` wrapping the Express app, which is also handed to `startWebSocket(server)` so REST and WebSocket traffic share a single port (3000). Each route group delegates to a **controller** (`src/controllers/*.ts`) which in turn calls a **model** (`src/models/*.ts`) that owns the raw parameterized SQL — a simple three-layer (route → controller → model) separation of concerns.

---

## 4. User Interface Design

### 4.1 Screen Inventory

| Screen | Route | Purpose |
|---|---|---|
| Splash | `app/splash.tsx` | Branded loading screen; silently checks for a stored session and routes to Login or the tab bar. |
| Login | `app/(auth)/login.tsx` | Email + password sign-in. |
| Register | `app/(auth)/register.tsx` | Full name, mobile, email, password sign-up. |
| Chats (Home) | `app/(tabs)/index.tsx` | List of recent conversations with search, unread badges, live typing/online indicators. |
| Contacts | `app/(tabs)/contacts.tsx` | Directory of all other users; tap to start/open a private chat, long-press to block. |
| Calls | `app/(tabs)/calls.tsx` | Placeholder tab reserved for future call history. |
| Profile | `app/(tabs)/profile.tsx` | View own profile, change photo, log out. |
| Settings | `app/(tabs)/settings.tsx` | Theme, notification, wallpaper, font-size preferences; links to Blocked Users, Change Password, Delete Account. |
| Chat | `app/(chat)/chat.tsx` | Single conversation view (private or group) — message list, composer, attachments. |
| Create Group | `app/create-group.tsx` | Pick a name and members to start a group chat. |
| Edit Profile | `app/edit-profile.tsx` | Edit name, mobile, about, and photo. |
| Change Password | `app/change-password.tsx` | Current/new password form. |
| Blocked Users | `app/blocked-users.tsx` | List and unblock previously blocked users. |

### 4.2 Design Principles Applied

- **Bottom tab bar** for the five primary destinations (Chats, Contacts, Calls, Profile, Settings) — the standard mental model for a messaging app, implemented with `@react-navigation/bottom-tabs` via Expo Router's `<Tabs>`.
- **Flexbox-first layouts** throughout (`StyleSheet.create` + `flexDirection`, `justifyContent`, `alignItems`) for layouts that adapt to different screen sizes and orientations, satisfying the "responsive layouts" requirement.
- **Themeable design system** — `hooks/useAppStyles.ts` resolves a `Colors` palette (`constants/colors.ts`) based on the active theme (`ThemeContext`), so every screen and component reads colours from one source instead of hardcoding hex values, keeping light/dark mode consistent app-wide.
- **Reusable primitives** — `components/button.tsx`, `input.tsx`, `passwordInput.tsx`, `searchbar.tsx`, `header.tsx` are shared across screens instead of re-implemented, reducing UI drift.
- **Feedback affordances** — loading spinners on buttons during async calls, pull-to-refresh on list screens, an animated global `Toast` (`components/Toast.tsx`) for incoming-message notifications, and native `Alert.alert` dialogs for confirmations/errors.
- **Iconography** via `@expo/vector-icons` (Ionicons) for tab icons, message ticks, and action buttons, giving a native, recognisable feel on both platforms.

---

## 5. React Native Development

All screens are **functional components** using **React Hooks** exclusively — there are no class components anywhere in the codebase, in line with the assessment's requirement to "implement screens using functional components and React Hooks."

### 5.1 Representative Component Breakdown

| Component | Responsibility |
|---|---|
| `components/MessageBubble.tsx` | Renders one message (text/image/audio), timestamp, delivery ticks, "edited" flag, and grouped emoji-reaction pills; scales its font size from `AppSettingsContext`. |
| `components/MessageInput.tsx` | Composer bar — text field with typing-start/stop debounce, emoji row, image picker (`expo-image-picker`), voice recorder (`expo-audio`'s `useAudioRecorder`), and an edit-mode banner. |
| `components/VoiceMessage.tsx` | Audio bubble player using `expo-audio`'s `useAudioPlayer`/`useAudioPlayerStatus` with play/pause and a progress bar. |
| `components/ForwardModal.tsx` | Bottom-sheet listing recent chats to forward a message into. |
| `components/MessageActionsModal.tsx` | Bottom-sheet with reactions and Copy/Edit/Forward/Delete actions, conditioned on message ownership and type. |
| `components/chat-card.tsx` / `chat-header.tsx` | Chat-list row and chat-screen header respectively (avatar, name, status line). |
| `components/storycard.tsx`, `floatingbutton.tsx`, `searchbar.tsx`, `Toast.tsx` | Supporting UI: "active now" strip, floating action button, search field, global toast notification. |

### 5.2 Hooks Usage

Every interactive screen uses `useState` for local UI state (form fields, loading flags, fetched lists) and `useEffect`/`useFocusEffect` for lifecycle concerns (fetch-on-mount, fetch-on-tab-focus, WebSocket subscribe/unsubscribe cleanup). Custom hooks were written for cross-cutting concerns: `hooks/useAppStyles.ts` (theme-aware style/colour resolution) and the context-consumer hooks `useAppTheme()` / `useAppSettings()`.

### 5.3 Styling

Styling is implemented with React Native's `StyleSheet.create` and Flexbox exclusively — no CSS-in-JS or UI kit is used, keeping bundle size and behaviour predictable across platforms. Colours are never hardcoded per-screen; they are pulled from `constants/colors.ts` through `useAppStyles()`, which also exposes `toggleTheme` for the dark/light switch surfaced in Settings.

---

## 6. Navigation and State Management

### 6.1 Navigation Stack

Navigation is implemented with **Expo Router** (file-based routing, built on `@react-navigation/native` and `@react-navigation/bottom-tabs` underneath), satisfying the "Implement React Navigation" requirement:

- `app/_layout.tsx` — root `<Stack>` navigator, wraps the app in `ThemeProvider` and `AppSettingsProvider`, and hosts a global WebSocket listener that raises the `Toast` for background chat notifications.
- `app/(tabs)/_layout.tsx` — the five-tab `<Tabs>` navigator (Chats, Contacts, Calls, Profile, Settings).
- `app/(auth)/*`, `app/(chat)/*`, and top-level screens (`create-group`, `edit-profile`, `change-password`, `blocked-users`) are pushed/replaced on the stack as needed.

**Data passing between screens** uses Expo Router's typed params: callers invoke `router.push({ pathname, params })`, and destinations read them with `useLocalSearchParams<T>()`. For example, opening a private chat passes `{ id, name, image }`; opening a group chat passes `{ mode: "group", chatId, name }`; `(chat)/chat.tsx` branches its entire behaviour (header rendering, socket event `type`, whether seen-receipts apply) on whether `mode === "group"`.

### 6.2 State Management (`useState`)

Per the assessment's explicit requirement, dynamic data handling is implemented with `useState` throughout — for example: `login.tsx` (`email`, `password`, `loading`), `(tabs)/index.tsx` (`chats`, `loading`, `refreshing`, `search`, `onlineUsers`, `typingUsers`), and `(chat)/chat.tsx` (`messages`, `currentUser`, `online`, `typing`, `members`, `forwardMessage`, `actionsMessage`, `editingMessage`). No external state management library (Redux, Zustand, MobX) is used — state is deliberately kept local to the screen that owns it wherever possible.

### 6.3 Global State via Context

Two pieces of state are genuinely global and are lifted into React Context to avoid prop-drilling:

- **`contexts/ThemeContext.tsx`** — `{ theme, toggleTheme }`, persisted to AsyncStorage (`APP_THEME`).
- **`contexts/AppSettingsContext.tsx`** — `{ notifEnabled, notifPreview, wallpaper, fontSize }` + setters, each persisted to AsyncStorage individually and bulk-loaded with `AsyncStorage.multiGet` on startup.

Two further cross-cutting concerns are handled with plain module-level state rather than Context, since they don't need to trigger component re-renders broadly: `services/activeChat.ts` (which chat screen is currently open, used to suppress duplicate toast notifications) and `services/userCache.ts` (an in-memory `Map` caching user display info for incoming socket events).

---

## 7. Backend Development

The backend is a REST API built with **Express 5** and TypeScript, organised into `routes → controllers → models`.

### 7.1 API Endpoints

**User routes (`src/routes/user.ts`, mounted at `/user`)**

| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| POST | `/user/register` | – | Create a new account |
| POST | `/user/login` | – | Authenticate and receive a JWT |
| GET | `/user/all` | JWT | List all other (non-blocked) users |
| GET | `/user/profile` | JWT | Fetch own profile |
| PUT | `/user/profile` | JWT | Update name/mobile/about |
| POST | `/user/profile-image` | JWT | Upload/replace profile photo |
| POST | `/user/block/:userId` | JWT | Block a user |
| DELETE | `/user/block/:userId` | JWT | Unblock a user |
| GET | `/user/blocked` | JWT | List blocked users |
| PUT | `/user/password` | JWT | Change password |
| DELETE | `/user/account` | JWT | Delete own account (cascading) |

**Chat routes (`src/routes/chat.ts`, mounted at `/chat`)**

| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| POST | `/chat/create` | JWT | Create/find a private chat with another user |
| POST | `/chat/create-group` | JWT | Create a group chat |
| GET | `/chat/recent` | JWT | List the current user's recent conversations (private + group, unified) |
| GET | `/chat/history/:chatId` | JWT | Fetch full message history for a chat |
| GET | `/chat/group/:chatId/members` | JWT | List a group's members |
| POST | `/chat/upload-image` | JWT | Upload a chat image attachment |
| POST | `/chat/upload-audio` | JWT | Upload a voice-note attachment |

Every protected route explicitly lists the `verifyUser` middleware before its handler (§9), rather than a single global auth gate — this keeps `/user/register` and `/user/login` intentionally public while everything else requires a valid token.

### 7.2 Real-Time Layer

Because REST is request/response only, live features (instant message delivery, typing indicators, online presence, delivery/seen ticks, live edit/delete/reaction propagation) are implemented over a **WebSocket** server (`src/websocket/websocket.ts`) attached to the same HTTP server instance as Express. A `Map<user_id, WebSocket>` connection registry lets the server target messages at specific recipients instead of broadcasting to everyone. Section 10 documents the full event protocol.

### 7.3 File Handling

`multer` disk storage is configured twice (`src/config/upload.ts` for profile photos, `src/config/chatUpload.ts` for chat images/voice notes), each writing into `public/profile/` or `public/chat/` with a timestamp-based filename. `express.static("public")` then serves these files back out over plain HTTP so the client can render `<Image>`/`<Audio>` directly from the returned path.

### 7.4 REST Response Convention

Every endpoint responds with a consistent JSON envelope — `{ success: boolean, message?: string, ...data }` — which the frontend relies on uniformly to branch success/error handling (`if (response.success) { ... }`), rather than each screen having to special-case each endpoint's shape.

---

## 8. Database Design

The database (`chat_app_db`, MySQL) is accessed through raw parameterized queries in `src/models/user.ts` and `src/models/chat.ts` via `mysql2`'s promise API — no ORM or migration tool is used, so the schema below has been reverse-engineered from the query column lists (see note at the end of this section).

### 8.1 Entity-Relationship Overview

```
 users ──< blocked_users >── users        (self-referencing, many-to-many "block" relation)
 users ──< chat_members >── chat          (many-to-many: supports 1-to-1 private chats and N-member groups)
 chat  ──< messages                       (one chat has many messages)
 users ──< messages                       (one user sends many messages)
 messages ──< message_reactions >── users (many-to-many: many users react to many messages)
```

### 8.2 Tables

**`users`**
| Column | Type (inferred) | Notes |
|---|---|---|
| `user_id` | INT, PK, auto-increment | |
| `full_name` | VARCHAR | |
| `mobile` | VARCHAR | |
| `email` | VARCHAR, unique | checked on registration and used for login |
| `password` | VARCHAR | bcrypt hash, never returned to the client |
| `profile_image` | VARCHAR, nullable | relative path, e.g. `/profile/169...jpg` |
| `about` | TEXT, nullable | bio |
| `is_online` | TINYINT/BOOLEAN | flipped by the WebSocket layer on connect/disconnect |
| `last_seen` | DATETIME | set to `NOW()` on disconnect |

**`blocked_users`**
| Column | Notes |
|---|---|
| `blocker_id` | FK → `users.user_id` |
| `blocked_id` | FK → `users.user_id` |
| *(unique on `blocker_id, blocked_id`)* | enforced implicitly via `INSERT IGNORE` |

**`chat`**
| Column | Notes |
|---|---|
| `chat_id` | PK, auto-increment |
| `chat_type` | `'private'` \| `'group'` |
| `chat_name` | nullable, set only for groups |
| `created_by` | FK → `users.user_id`, set only for groups |

**`chat_members`** (junction table)
| Column | Notes |
|---|---|
| `chat_id` | FK → `chat.chat_id` |
| `user_id` | FK → `users.user_id` |

**`messages`**
| Column | Notes |
|---|---|
| `message_id` | PK, auto-increment |
| `chat_id` | FK → `chat.chat_id` |
| `sender_id` | FK → `users.user_id` |
| `message` | text content, or the file path for image/audio messages |
| `message_type` | `'text'` \| `'image'` \| `'audio'` |
| `status_id` | `1` = sent, `2` = delivered, `3` = seen |
| `is_edited` | boolean flag |
| `is_deleted` | boolean flag (soft delete) |
| `created_at` | DATETIME, used for ordering |

**`message_reactions`**
| Column | Notes |
|---|---|
| `message_id` | FK → `messages.message_id` |
| `user_id` | FK → `users.user_id` |
| `emoji` | reaction string; unique on `(message_id, user_id)` via `ON DUPLICATE KEY UPDATE` |

### 8.3 Design Notes

- Using a single `chat` + `chat_members` junction table for **both** private and group conversations (rather than separate schemas) keeps message history, unread counts, and real-time fan-out logic uniform regardless of chat type — a private chat is simply a group with exactly two members.
- Messages are **soft-deleted** (`is_deleted`) rather than physically removed, preserving conversation integrity for the other participant(s) while hiding the message from the deleter; full account deletion, by contrast, performs a genuine cascading hard-delete across all related tables inside a transaction.
- **Limitation to note in the report/viva**: no `.sql` schema file or migration tooling is checked into the backend repository — the schema exists only as the live MySQL database. A recommended improvement is to add a versioned `schema.sql` (or a migration tool such as `knex`/`prisma migrate`) so the database structure is reproducible from source control.

---

## 9. Authentication

Authentication is implemented with **JWT** (JSON Web Tokens) and **bcrypt** password hashing.

### 9.1 Registration & Login Flow

1. **Register** (`POST /user/register`) — the controller validates all four fields are present, checks `users` for an existing row with that email (rejecting duplicates with `400`), hashes the password with `bcrypt.hash(password, 10)`, and inserts the new row.
2. **Login** (`POST /user/login`) — the controller looks up the user by email (`404` if not found), compares the submitted password against the stored hash with `bcrypt.compare()` (`401` on mismatch), and on success calls `generateToken(user.user_id)` to sign a JWT (`jsonwebtoken`, 7-day expiry) containing `{ user_id }`.
3. The client (`api/authApi.ts` → `login.tsx`) receives `{ token, user }`, and persists both via `services/storage.ts` (`saveToken`, `saveUser`) into AsyncStorage.

### 9.2 Authenticated Requests

`api/apiClient.ts` registers an axios **request interceptor** that reads the stored token via `getToken()` and, if present, sets `Authorization: Bearer <token>` on every outgoing request automatically — individual API functions never need to attach the header manually.

On the server, `src/middleware/auth.ts` (`verifyUser`) is applied per-route to every protected endpoint: it extracts the bearer token, returns `401 Token Missing` if absent, verifies it with `jwt.verify`, attaches the decoded `{ user_id }` payload to `req.user`, and returns `401 Invalid Token` on verification failure. Controllers and models then use `req.user.user_id` to scope queries to the authenticated user (e.g. excluding self from `/user/all`, checking message ownership before edit/delete).

### 9.3 Session Persistence & Logout

`app/splash.tsx` checks `getToken()` on every app launch and routes straight to the tab bar if a token exists, or to Login otherwise — this is what makes the session "remembered" across app restarts. `logout()` (`services/storage.ts`) clears both `chat_app_token` and `chat_app_user` from AsyncStorage in one call (`AsyncStorage.multiRemove`), used from the Profile, Settings, and header dropdown logout actions.

### 9.4 Account Security Features

Beyond login/registration, the app implements **change password** (verifies the current password with `bcrypt.compare` before re-hashing and storing the new one) and **delete account** (a transactional cascading delete across all tables referencing the user).

### 9.5 Known Limitation (documented for transparency)

The WebSocket layer's `register` handshake (§10) trusts a client-supplied `userId` without independently verifying the JWT on that channel — the mobile client always sends its own authenticated user's id, but the server does not cross-check it against a token on the socket connection itself. This is flagged here as a design limitation appropriate to discuss in the viva, alongside two other hardcoded-secret issues (the MySQL password in `src/config/db.ts` and the JWT signing secret fallback in `src/middleware/auth.ts` / `src/utils/jwt.ts`, both of which should be sourced from environment variables via the already-installed `dotenv` package rather than literals in source).

---

## 10. Chat Functionality

### 10.1 Starting a Conversation

- **Private chat**: tapping a contact calls `POST /chat/create` with `{ receiverId }`. The backend first checks `isBlocked()` (rejecting with `403` if either party has blocked the other), then looks for an existing private chat between the two users (`findPrivateChat`, a self-join on `chat_members`); if none exists it creates a new `chat` row (`chat_type='private'`) and two `chat_members` rows.
- **Group chat**: `app/create-group.tsx` collects a name and a member selection, then calls `POST /chat/create-group` with `{ name, memberIds }`; the backend inserts a `chat` row (`chat_type='group'`, `created_by`) and a `chat_members` row for the creator plus every selected member.

### 10.2 Chat List ("Recent Chats")

`GET /chat/recent` runs a single `UNION ALL` query combining the user's private chats (other participant's name/photo, last message, unread count where `status_id != 3`) and group chats (group name, member count, unread count where `sender_id != self`), ordered by most recent activity — giving the client one unified, chronologically-sorted list to render in `(tabs)/index.tsx`.

### 10.3 Message History

`GET /chat/history/:chatId` joins `messages` with `users` (sender info) and `message_reactions` (aggregated via `GROUP_CONCAT`), filters out soft-deleted rows, and orders by `created_at ASC`; the controller then parses the aggregated reaction string into a structured array per message before returning it.

### 10.4 Real-Time Message Exchange (WebSocket protocol)

| Client → Server | Effect |
|---|---|
| `register` | Binds the socket to a `user_id`; server sets `is_online=1` and broadcasts a `presence` event to everyone. |
| `chat` | Sends a private message: blocked-check → insert row → if the recipient's socket is connected, mark `status_id=2` (delivered) and push a `chat` event to them, plus a `status` acknowledgement back to the sender; otherwise the message stays `status_id=1` (sent). |
| `group_chat` | Sends a group message: insert row → fan out a `chat` event to every other member's connected socket. |
| `typing` / `stop_typing` | Forwarded directly to the relevant recipient(s) to drive the "typing…" indicator. |
| `seen` | Marks a message `status_id=3` and notifies the original sender so their tick icon updates. |
| `delete_message` / `edit_message` | Ownership-checked in the SQL `WHERE` clause, then `message_deleted`/`message_edited` events are pushed to all affected sockets. |
| `reaction` | Toggles a row in `message_reactions` and pushes a `message_reaction` event with the refreshed reaction list. |

On the client, `services/websocket.ts` maintains a single shared socket per app session; any screen can subscribe to the incoming event stream via `addSocketListener()` without opening its own connection. `(chat)/chat.tsx` is the primary consumer, updating its `messages` state in response to `chat`, `status`, `message_deleted`, `message_edited`, `message_reaction`, `typing`, and `presence` events as they arrive — this is what gives the app instant, no-refresh message delivery.

### 10.5 Rich Message Types & Actions

- **Image and voice messages**: the file is first uploaded via REST (`POST /chat/upload-image` or `/chat/upload-audio`, `multipart/form-data`), and the returned server path is then sent as the message body over the `chat`/`group_chat` socket event — decoupling large binary upload (REST, resumable/cacheable) from lightweight real-time signalling (WebSocket).
- **Edit / delete / react / forward** are all available per-message via `components/MessageActionsModal.tsx`, gated by message ownership and type where relevant (e.g. only text messages can be edited).
- **Typing indicators** and **online presence** are shown per-contact on the Chats and Contacts screens, and per-conversation in the chat header, all driven by the WebSocket `typing`/`stop_typing`/`presence` events.

---

## 11. AsyncStorage Implementation

`@react-native-async-storage/async-storage` is used for all on-device persistence, centralised primarily through `services/storage.ts`, with two additional keys owned by their respective Context providers:

| Key | Stores | Written by | Read by |
|---|---|---|---|
| `chat_app_token` | JWT auth token | `saveToken()` after login | `apiClient`'s request interceptor (every request), `splash.tsx` boot check |
| `chat_app_user` | JSON-stringified `{ user_id, full_name, email, profile_image }` | `saveUser()` after login | Chat list / chat screen (to know "who am I" for socket registration and message alignment) |
| `APP_THEME` | `"dark"` \| `"light"` | `ThemeContext.toggleTheme()` | `ThemeProvider` on mount |
| `SETTINGS_NOTIF_ENABLED`, `SETTINGS_NOTIF_PREVIEW`, `SETTINGS_WALLPAPER`, `SETTINGS_FONT_SIZE` | user preference values | `AppSettingsContext` setters | `AppSettingsProvider` on mount (bulk-loaded with `AsyncStorage.multiGet`) |

`logout()` removes the two session keys in a single `AsyncStorage.multiRemove(["chat_app_token", "chat_app_user"])` call, ensuring no stale session survives a sign-out. This satisfies the assessment's requirement to "store authentication information and application data using AsyncStorage" — the token/user pair covers authentication, while the theme/settings keys cover general application data.

---

## 12. AJAX and Fetch API

Server communication is implemented with **axios** (a Promise-based HTTP client providing the same asynchronous request/response model as the Fetch API) rather than the raw `fetch()` global — documented here as the assessment's assumption-disclosure requirement.

- **`api/apiClient.ts`** creates one shared axios instance (`baseURL` from `EXPO_PUBLIC_API_URL`, `timeout: 10000`) and attaches a request interceptor that injects the JWT bearer token from AsyncStorage into every call.
- **`api/authApi.ts`**, **`api/userApi.ts`**, **`api/chatApi.ts`** each export small async functions wrapping one endpoint (e.g. `login()`, `getRecentChats()`, `uploadChatImage()`), all built on `async/await` over `apiClient.get/post/put/delete(...)`, so every network call is a `Promise` resolved/rejected in the standard async fashion.
- File uploads (`uploadChatImage`, `uploadChatAudio`, `uploadProfileImage`) construct a `FormData` object with React Native's `{ uri, name, type }` file convention and override the `Content-Type` header to `multipart/form-data` for that call only.
- Every screen calls these functions inside an `async` handler wrapped in `try/catch`, awaiting the response and branching on the backend's `{ success }` envelope — this is the concrete implementation of the "Handle asynchronous programming using Promises and async/await" requirement, exercised consistently across every screen that talks to the server (login, register, profile, chat, settings, etc.).

---

## 13. Error Handling and Validation

### 13.1 Frontend Validation

Form validation is implemented client-side with plain conditional checks (no external form library), surfaced via `Alert.alert`:

- Login/Register — required-field checks before submission.
- Change Password — both fields required, plus a client-side minimum length of 6 characters on the new password.
- Create Group — group name required (trimmed), at least one member selected.
- Edit Profile — full name required.

### 13.2 Frontend Error Handling

Every API call site follows the same `try { await api(...) } catch (error: any) { ... }` pattern, branching on whether the server responded at all:

```ts
} catch (error: any) {
  if (error.response) {
    Alert.alert("Error", error.response.data.message);   // server-side validation/auth error
  } else {
    Alert.alert("Connection Error", "Please check your internet or backend server.");  // network failure
  }
}
```

This distinguishes a handled backend error (e.g. wrong password, `401`) from a network/connectivity failure, and surfaces an appropriate message in both cases rather than crashing or failing silently.

### 13.3 Backend Validation

Each controller performs manual validation before touching the database — for example: `register`/`login` require all fields (`400` if missing) and reject duplicate emails (`400`); `createPrivateChat` requires `receiverId` and blocks the request (`403`) if either user has blocked the other; `createGroup` requires a non-blank name and a non-empty `memberIds` array; every upload endpoint checks `req.file` is present (`400` if Multer found nothing to attach).

### 13.4 Backend Error Handling & HTTP Status Codes

Every controller wraps its logic in `try/catch`, logging the error and returning `500 { success:false, message:"Internal Server Error" }` on unexpected failure. Status codes are used meaningfully throughout: `400` (validation), `401` (missing/invalid token, wrong password), `403` (blocked-user access), `404` (user/resource not found), `500` (catch-all). The `verifyUser` auth middleware is the one piece of centralised, cross-cutting error handling (`401 Token Missing` / `401 Invalid Token`); all other error handling is local to each handler rather than a single global Express error middleware.

### 13.5 Data Sanitisation

All SQL access uses **parameterized queries** (`?` placeholders via `mysql2`) rather than string concatenation, which is the primary defence against SQL injection throughout `src/models/user.ts` and `src/models/chat.ts`.

### 13.6 Known Gaps (for transparency / viva discussion)

- Multer upload endpoints have no server-side file-type or size restriction — validation of uploaded content is currently advisory (client-set `type` field) rather than enforced.
- The new-password minimum-length rule exists only on the client; the backend `changePassword` handler does not independently re-check it.
- Secrets (MySQL password, JWT signing key) are hardcoded in source rather than loaded from `.env`, despite `dotenv` being an installed dependency — flagged as a security-hardening item for future iterations.

---

## 14. Conclusion

The delivered Chat Application satisfies every functional pillar of the HF2M assessment scenario: a cross-platform React Native client (Expo Router, functional components, Hooks, `useState`, Flexbox styling), backed by a Node.js/Express REST API connected to MySQL, with JWT-based authentication, AsyncStorage-backed session/preference persistence, axios-based asynchronous API communication, and complete chat management (private and group conversations, message history, and real-time delivery). The implementation goes beyond the minimum scenario by adding a WebSocket layer for live typing/presence/delivery indicators, rich message types (image, voice note), message editing/deletion/reactions/forwarding, and user-blocking — while this report has also transparently documented the assumptions made (§2.4) and the concrete security/validation limitations identified during development (§9.5, §13.6), which are natural next steps for hardening the application beyond this assessment's scope.

---

## Appendices

*(Insert supporting evidence here before final submission.)*

### Appendix A — Source Code Screenshots
- [ ] Frontend project structure (`app/`, `components/`, `api/`, `services/`, `contexts/`)
- [ ] Backend project structure (`src/routes`, `src/controllers`, `src/models`, `src/websocket`)
- [ ] Key screens' code (login, register, chat)

### Appendix B — Database Screenshots
- [ ] `chat_app_db` table list (`SHOW TABLES;`)
- [ ] `users`, `chat`, `chat_members`, `messages`, `message_reactions`, `blocked_users` structure (`DESCRIBE <table>;`)
- [ ] Sample data from `users` and `messages`

### Appendix C — API Screenshots
- [ ] Postman/Thunder Client calls for `/user/register`, `/user/login`, `/chat/create`, `/chat/recent`, `/chat/history/:chatId`
- [ ] Running app screenshots: Login, Register, Chats list, Chat screen, Contacts, Profile, Settings
