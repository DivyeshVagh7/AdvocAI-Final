# AdvocAI API Endpoints

This document provides an overview of all available API endpoints in the AdvocAI project.

## Base URL
- **Development**: `http://localhost:8000/api`
- **Production**: `https://your-production-url.com/api`

---

## 🆕 Chat Endpoints (`/api/chat/`)

### Get Chat Conversations
- **Endpoint**: `GET /api/chat/conversations/`
- **Description**: Get all chat conversations for the authenticated user
- **Authentication**: Required
- **Response**: List of chat conversations between lawyer and client

### Get/Send Chat Messages
- **Endpoint**: `GET/POST /api/chat/conversations/<conversation_id>/messages/`
- **Description**: Get all messages in a conversation or send a new message
- **Authentication**: Required
- **Parameters**:
  - `conversation_id`: ID of the chat conversation
- **Request Body (POST)**:
  ```json
  {
    "message": "Your message here",
    "message_type": "text|document|system",
    "document_id": "optional_document_id",
    "document_title": "optional_document_title"
  }
  ```

---

## 🆕 Lawyer Endpoints (`/api/lawyers/`)

### List All Lawyers
- **Endpoint**: `GET /api/lawyers/`
- **Description**: Get a list of all verified lawyers
- **Authentication**: Required
- **Query Parameters**:
  - `specialization`: Filter by specialization
  - `search`: Search by name or firm

### Get Lawyer Details
- **Endpoint**: `GET /api/lawyers/<lawyer_id>/`
- **Description**: Get detailed information about a specific lawyer
- **Authentication**: Required
- **Parameters**:
  - `lawyer_id`: ID of the lawyer

### Connect with Lawyer
- **Endpoint**: `POST /api/lawyers/<lawyer_id>/connect/`
- **Description**: Send a connection request to a lawyer
- **Authentication**: Required (Client only)
- **Request Body**:
  ```json
  {
    "message": "Your message to the lawyer",
    "preferred_contact_method": "email|phone|video",
    "preferred_contact_value": "your_email@example.com",
    "preferred_time": "2025-11-28T10:00:00Z"
  }
  ```

### Lawyer Dashboard
- **Endpoint**: `GET /api/lawyers/dashboard/`
- **Description**: Get lawyer's dashboard with connection requests and statistics
- **Authentication**: Required (Lawyer only)

### Get Connection Requests
- **Endpoint**: `GET /api/lawyers/connections/`
- **Description**: Get all connection requests for the authenticated user
- **Authentication**: Required
- **Query Parameters**:
  - `status`: Filter by status (pending, accepted, declined, withdrawn)

### Update Connection Request
- **Endpoint**: `PATCH /api/lawyers/connections/<connection_id>/`
- **Description**: Update a connection request (accept/decline)
- **Authentication**: Required (Lawyer only)
- **Request Body**:
  ```json
  {
    "status": "accepted|declined",
    "meeting_link": "https://meet.google.com/xyz"
  }
  ```

### Withdraw Connection Request
- **Endpoint**: `DELETE /api/lawyers/connections/<connection_id>/withdraw/`
- **Description**: Withdraw a connection request
- **Authentication**: Required (Client only)

### Admin: Get Pending Lawyers
- **Endpoint**: `GET /api/lawyers/admin/pending/`
- **Description**: Get all lawyers pending verification
- **Authentication**: Required (Admin only)

### Admin: Verify Lawyer
- **Endpoint**: `POST /api/lawyers/admin/verify/<lawyer_id>/`
- **Description**: Approve or reject a lawyer's verification
- **Authentication**: Required (Admin only)
- **Request Body**:
  ```json
  {
    "verification_status": "approved|rejected",
    "verification_notes": "Optional notes"
  }
  ```

---

## Authentication Endpoints (`/api/auth/`)

### Register
- **Endpoint**: `POST /api/auth/register/`
- **Description**: Register a new user (client or lawyer)

### Login
- **Endpoint**: `POST /api/auth/login/`
- **Description**: Login and get JWT tokens

### Refresh Token
- **Endpoint**: `POST /api/auth/token/refresh/`
- **Description**: Refresh access token

### Google OAuth
- **Endpoint**: `POST /api/auth/google/`
- **Description**: Login/Register with Google

---

## Document Endpoints (`/api/documents/`)

### Create Document
- **Endpoint**: `POST /api/documents/`
- **Description**: Create a new legal document

### List Documents
- **Endpoint**: `GET /api/documents/`
- **Description**: Get all documents for the authenticated user

### Get Document
- **Endpoint**: `GET /api/documents/<document_id>/`
- **Description**: Get a specific document

### Update Document
- **Endpoint**: `PUT/PATCH /api/documents/<document_id>/`
- **Description**: Update a document

### Delete Document
- **Endpoint**: `DELETE /api/documents/<document_id>/`
- **Description**: Delete a document

---

## AI Generator Endpoints (`/api/ai-generator/`)

### Generate Document
- **Endpoint**: `POST /api/ai-generator/generate/`
- **Description**: Generate a legal document using AI

### Chat with AI
- **Endpoint**: `POST /api/ai-generator/chat/`
- **Description**: Chat with AI for document assistance

---

## Document Summarizer Endpoints (`/api/summarizer/`)

### Summarize Document
- **Endpoint**: `POST /api/summarizer/summarize/`
- **Description**: Summarize a legal document

---

## Support Tickets Endpoints (`/api/support/`)

### Create Ticket
- **Endpoint**: `POST /api/support/tickets/`
- **Description**: Create a new support ticket

### List Tickets
- **Endpoint**: `GET /api/support/tickets/`
- **Description**: Get all support tickets for the authenticated user

### Get Ticket
- **Endpoint**: `GET /api/support/tickets/<ticket_id>/`
- **Description**: Get a specific support ticket

### Update Ticket
- **Endpoint**: `PATCH /api/support/tickets/<ticket_id>/`
- **Description**: Update a support ticket

---

## Utility Endpoints (`/api/utils/`)

### Health Check
- **Endpoint**: `GET /api/utils/health/`
- **Description**: Check API health status

---

## Notes

### Authentication
Most endpoints require authentication using JWT tokens. Include the token in the Authorization header:
```
Authorization: Bearer <your_access_token>
```

### User Roles
- **Client**: Regular users who can create documents and connect with lawyers
- **Lawyer**: Verified legal professionals who can accept connection requests
- **Admin**: Can verify lawyers and manage the platform

### MongoDB Collections
The chat and lawyer apps use MongoDB with the following collections:
- `chat_conversations`: Stores chat conversations
- `chat_messages`: Stores individual chat messages
- `lawyer_profiles`: Stores lawyer profile information
- `lawyer_connection_requests`: Stores connection requests between clients and lawyers
