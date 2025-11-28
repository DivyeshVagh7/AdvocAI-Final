# AdvocAI Architecture - Chat & Lawyer Integration

## System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                         FRONTEND (React)                         │
│                     http://localhost:5173                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │   Lawyer     │  │  Connection  │  │     Chat     │          │
│  │  Directory   │  │   Requests   │  │  Interface   │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
│                                                                  │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │   Lawyer     │  │    Lawyer    │  │   Document   │          │
│  │   Profile    │  │  Dashboard   │  │  Generation  │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
│                                                                  │
└────────────────────────┬────────────────────────────────────────┘
                         │
                         │ HTTP/REST API
                         │ JWT Authentication
                         │
┌────────────────────────▼────────────────────────────────────────┐
│                    BACKEND (Django)                              │
│                  http://localhost:8000                           │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  API Routes:                                                     │
│  ┌────────────────────────────────────────────────────────┐    │
│  │  /api/lawyers/          → Lawyer App                   │    │
│  │  /api/chat/             → Chat App                     │    │
│  │  /api/auth/             → Authentication               │    │
│  │  /api/documents/        → Document Management          │    │
│  │  /api/ai-generator/     → AI Document Generation       │    │
│  │  /api/summarizer/       → Document Summarization       │    │
│  │  /api/support/          → Support Tickets              │    │
│  └────────────────────────────────────────────────────────┘    │
│                                                                  │
│  Django Apps:                                                    │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │ 🆕 Lawyer    │  │ 🆕 Chat      │  │     Auth     │          │
│  │    App       │  │    App       │  │     App      │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
│                                                                  │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │  Documents   │  │ AI Generator │  │  Summarizer  │          │
│  │     App      │  │     App      │  │     App      │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
│                                                                  │
└────────────────────────┬────────────────────────────────────────┘
                         │
                         │ MongoEngine ORM
                         │
┌────────────────────────▼────────────────────────────────────────┐
│                    DATABASE (MongoDB)                            │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  Collections:                                                    │
│  ┌────────────────────────────────────────────────────────┐    │
│  │  🆕 chat_conversations                                 │    │
│  │  🆕 chat_messages                                      │    │
│  │  🆕 lawyer_profiles                                    │    │
│  │  🆕 lawyer_connection_requests                         │    │
│  │     users                                              │    │
│  │     documents                                          │    │
│  │     sessions                                           │    │
│  │     support_tickets                                    │    │
│  └────────────────────────────────────────────────────────┘    │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

## Data Flow Diagrams

### 1. Client Connects with Lawyer

```
┌─────────┐                ┌─────────┐                ┌──────────┐
│ Client  │                │ Backend │                │ MongoDB  │
└────┬────┘                └────┬────┘                └────┬─────┘
     │                          │                          │
     │ POST /api/lawyers/       │                          │
     │ {lawyer_id}/connect/     │                          │
     ├─────────────────────────>│                          │
     │                          │                          │
     │                          │ Create Connection Request│
     │                          ├─────────────────────────>│
     │                          │                          │
     │                          │ Connection Request ID    │
     │                          │<─────────────────────────┤
     │                          │                          │
     │ Connection Request Data  │                          │
     │<─────────────────────────┤                          │
     │                          │                          │
```

### 2. Lawyer Accepts Connection & Chat Begins

```
┌─────────┐                ┌─────────┐                ┌──────────┐
│ Lawyer  │                │ Backend │                │ MongoDB  │
└────┬────┘                └────┬────┘                └────┬─────┘
     │                          │                          │
     │ PATCH /api/lawyers/      │                          │
     │ connections/{id}/        │                          │
     │ {status: "accepted"}     │                          │
     ├─────────────────────────>│                          │
     │                          │                          │
     │                          │ Update Request Status    │
     │                          ├─────────────────────────>│
     │                          │                          │
     │                          │ Create Chat Conversation │
     │                          ├─────────────────────────>│
     │                          │                          │
     │                          │ Conversation ID          │
     │                          │<─────────────────────────┤
     │                          │                          │
     │ Updated Request + Chat   │                          │
     │<─────────────────────────┤                          │
     │                          │                          │
```

### 3. Sending Messages in Chat

```
┌─────────┐                ┌─────────┐                ┌──────────┐
│  User   │                │ Backend │                │ MongoDB  │
└────┬────┘                └────┬────┘                └────┬─────┘
     │                          │                          │
     │ POST /api/chat/          │                          │
     │ conversations/{id}/      │                          │
     │ messages/                │                          │
     ├─────────────────────────>│                          │
     │                          │                          │
     │                          │ Validate Conversation    │
     │                          ├─────────────────────────>│
     │                          │                          │
     │                          │ Create Message           │
     │                          ├─────────────────────────>│
     │                          │                          │
     │                          │ Update Conversation      │
     │                          ├─────────────────────────>│
     │                          │                          │
     │                          │ Message Data             │
     │                          │<─────────────────────────┤
     │                          │                          │
     │ Message Sent             │                          │
     │<─────────────────────────┤                          │
     │                          │                          │
```

## User Roles & Permissions

```
┌──────────────────────────────────────────────────────────────┐
│                         USER ROLES                            │
├──────────────────────────────────────────────────────────────┤
│                                                               │
│  CLIENT                                                       │
│  ├─ Browse lawyers                                           │
│  ├─ View lawyer profiles                                     │
│  ├─ Send connection requests                                 │
│  ├─ Withdraw pending requests                                │
│  ├─ Chat with connected lawyers                              │
│  ├─ Share documents in chat                                  │
│  └─ Create/manage documents                                  │
│                                                               │
│  LAWYER                                                       │
│  ├─ Create/update profile                                    │
│  ├─ View connection requests                                 │
│  ├─ Accept/decline requests                                  │
│  ├─ Chat with clients                                        │
│  ├─ View dashboard                                           │
│  ├─ Set meeting links                                        │
│  └─ All client permissions                                   │
│                                                               │
│  ADMIN                                                        │
│  ├─ View pending lawyer verifications                        │
│  ├─ Approve/reject lawyer profiles                           │
│  ├─ Add verification notes                                   │
│  └─ All lawyer & client permissions                          │
│                                                               │
└──────────────────────────────────────────────────────────────┘
```

## Connection Request Lifecycle

```
┌─────────────────────────────────────────────────────────────┐
│                  CONNECTION REQUEST STATES                   │
└─────────────────────────────────────────────────────────────┘

    ┌──────────┐
    │ PENDING  │ ◄─── Client sends request
    └────┬─────┘
         │
         ├─────────────┬─────────────┬──────────────┐
         │             │             │              │
         ▼             ▼             ▼              ▼
    ┌─────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐
    │ACCEPTED │  │ DECLINED │  │WITHDRAWN │  │ EXPIRED  │
    └────┬────┘  └──────────┘  └──────────┘  └──────────┘
         │
         │ (Chat conversation created)
         │
         ▼
    ┌──────────────┐
    │ CHAT ACTIVE  │
    └──────────────┘
```

## Chat Message Types

```
┌─────────────────────────────────────────────────────────────┐
│                     MESSAGE TYPES                            │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  TEXT                                                        │
│  ├─ Regular text messages                                   │
│  └─ Default message type                                    │
│                                                              │
│  DOCUMENT                                                    │
│  ├─ Shared legal documents                                  │
│  ├─ Includes document_id                                    │
│  └─ Includes document_title                                 │
│                                                              │
│  SYSTEM                                                      │
│  ├─ Automated messages                                      │
│  ├─ "Conversation started"                                  │
│  └─ Connection status updates                               │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

## Integration Points

```
┌─────────────────────────────────────────────────────────────┐
│              INTEGRATION WITH EXISTING FEATURES              │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  Documents App ◄──────────► Chat App                        │
│  │                          │                               │
│  └─ Share documents ────────┘                               │
│     in chat messages                                        │
│                                                              │
│  Authentication ◄──────────► All Apps                       │
│  │                          │                               │
│  └─ JWT tokens ─────────────┘                               │
│     User roles                                              │
│                                                              │
│  Lawyer App ◄──────────────► Chat App                       │
│  │                          │                               │
│  └─ Connection accepted ────┘                               │
│     Creates conversation                                    │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

## Technology Stack

```
┌─────────────────────────────────────────────────────────────┐
│                     TECHNOLOGY STACK                         │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  Frontend:                                                   │
│  ├─ React.js                                                │
│  ├─ React Router                                            │
│  ├─ Axios / Fetch API                                       │
│  └─ Context API / Redux (state management)                  │
│                                                              │
│  Backend:                                                    │
│  ├─ Django 5.2.7                                            │
│  ├─ Django REST Framework                                   │
│  ├─ Django Channels (WebSocket support)                     │
│  └─ MongoEngine (ODM)                                       │
│                                                              │
│  Database:                                                   │
│  ├─ MongoDB (primary)                                       │
│  └─ SQLite (Django admin)                                   │
│                                                              │
│  Authentication:                                             │
│  ├─ JWT (JSON Web Tokens)                                   │
│  ├─ Google OAuth                                            │
│  └─ Email/Password                                          │
│                                                              │
│  APIs:                                                       │
│  ├─ Google Gemini AI                                        │
│  ├─ OpenAI                                                  │
│  ├─ Groq                                                    │
│  └─ DeepSeek                                                │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```
