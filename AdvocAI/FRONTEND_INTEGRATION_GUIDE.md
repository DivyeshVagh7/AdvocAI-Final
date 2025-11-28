# Frontend Integration Guide for Chat & Lawyer Features

This guide explains how to integrate the new Chat and Lawyer features into the AdvocAI frontend.

## 🎯 Overview

Two new backend apps have been added:
1. **Chat App**: Real-time messaging between lawyers and clients
2. **Lawyer App**: Lawyer profiles, verification, and connection management

## 📋 Prerequisites

Make sure you have:
- JWT authentication token in your requests
- User role information (client/lawyer/admin)

## 🔌 API Integration

### 1. Lawyer Features

#### A. List All Lawyers
```javascript
// Get all verified lawyers
const fetchLawyers = async (specialization = '') => {
  try {
    const response = await fetch(
      `http://localhost:8000/api/lawyers/?specialization=${specialization}`,
      {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        }
      }
    );
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching lawyers:', error);
  }
};
```

#### B. Get Lawyer Details
```javascript
const fetchLawyerDetails = async (lawyerId) => {
  try {
    const response = await fetch(
      `http://localhost:8000/api/lawyers/${lawyerId}/`,
      {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        }
      }
    );
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching lawyer details:', error);
  }
};
```

#### C. Connect with a Lawyer
```javascript
const connectWithLawyer = async (lawyerId, connectionData) => {
  try {
    const response = await fetch(
      `http://localhost:8000/api/lawyers/${lawyerId}/connect/`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          message: connectionData.message,
          preferred_contact_method: connectionData.contactMethod, // 'email', 'phone', 'video'
          preferred_contact_value: connectionData.contactValue,
          preferred_time: connectionData.preferredTime // ISO format
        })
      }
    );
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error connecting with lawyer:', error);
  }
};
```

#### D. Lawyer Dashboard (Lawyer Only)
```javascript
const fetchLawyerDashboard = async () => {
  try {
    const response = await fetch(
      'http://localhost:8000/api/lawyers/dashboard/',
      {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        }
      }
    );
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching lawyer dashboard:', error);
  }
};
```

#### E. Get Connection Requests
```javascript
const fetchConnectionRequests = async (status = '') => {
  try {
    const response = await fetch(
      `http://localhost:8000/api/lawyers/connections/?status=${status}`,
      {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        }
      }
    );
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching connection requests:', error);
  }
};
```

#### F. Accept/Decline Connection Request (Lawyer Only)
```javascript
const updateConnectionRequest = async (connectionId, status, meetingLink = '') => {
  try {
    const response = await fetch(
      `http://localhost:8000/api/lawyers/connections/${connectionId}/`,
      {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          status: status, // 'accepted' or 'declined'
          meeting_link: meetingLink
        })
      }
    );
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error updating connection request:', error);
  }
};
```

#### G. Withdraw Connection Request (Client Only)
```javascript
const withdrawConnectionRequest = async (connectionId) => {
  try {
    const response = await fetch(
      `http://localhost:8000/api/lawyers/connections/${connectionId}/withdraw/`,
      {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        }
      }
    );
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error withdrawing connection request:', error);
  }
};
```

### 2. Chat Features

#### A. Get All Conversations
```javascript
const fetchConversations = async () => {
  try {
    const response = await fetch(
      'http://localhost:8000/api/chat/conversations/',
      {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        }
      }
    );
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching conversations:', error);
  }
};
```

#### B. Get Conversation by Connection Request
```javascript
const fetchConversationByConnectionRequest = async (connectionRequestId) => {
  try {
    const response = await fetch(
      `http://localhost:8000/api/chat/conversations/?connection_request_id=${connectionRequestId}`,
      {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        }
      }
    );
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching conversation:', error);
  }
};
```

#### C. Get Messages in a Conversation
```javascript
const fetchMessages = async (conversationId) => {
  try {
    const response = await fetch(
      `http://localhost:8000/api/chat/conversations/${conversationId}/messages/`,
      {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        }
      }
    );
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching messages:', error);
  }
};
```

#### D. Send a Message
```javascript
const sendMessage = async (conversationId, messageData) => {
  try {
    const response = await fetch(
      `http://localhost:8000/api/chat/conversations/${conversationId}/messages/`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          message: messageData.text,
          message_type: messageData.type || 'text', // 'text', 'document', 'system'
          document_id: messageData.documentId || '',
          document_title: messageData.documentTitle || ''
        })
      }
    );
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error sending message:', error);
  }
};
```

#### E. Share a Document in Chat
```javascript
const shareDocument = async (conversationId, documentId, documentTitle) => {
  try {
    const response = await fetch(
      `http://localhost:8000/api/chat/conversations/${conversationId}/messages/`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          message: `Shared document: ${documentTitle}`,
          message_type: 'document',
          document_id: documentId,
          document_title: documentTitle
        })
      }
    );
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error sharing document:', error);
  }
};
```

## 🎨 Suggested UI Components

### 1. Lawyer Directory Page
- **Path**: `/lawyers`
- **Features**:
  - List of verified lawyers with cards
  - Filter by specialization
  - Search functionality
  - "Connect" button for each lawyer

### 2. Lawyer Profile Page
- **Path**: `/lawyers/:lawyerId`
- **Features**:
  - Detailed lawyer information
  - Specializations, experience, education
  - Reviews/ratings (if implemented)
  - "Connect with Lawyer" form

### 3. Connection Requests Page
- **Path**: `/connections`
- **Features**:
  - List of sent/received connection requests
  - Status badges (pending, accepted, declined)
  - Actions: Accept, Decline (for lawyers), Withdraw (for clients)
  - "Start Chat" button for accepted connections

### 4. Chat Interface
- **Path**: `/chat` or `/chat/:conversationId`
- **Features**:
  - Conversation list sidebar
  - Message thread
  - Message input with document sharing
  - Real-time updates (consider WebSocket for production)
  - Unread message indicators

### 5. Lawyer Dashboard (Lawyer Only)
- **Path**: `/lawyer/dashboard`
- **Features**:
  - Pending connection requests
  - Active conversations
  - Statistics (total connections, pending requests)
  - Quick actions

## 🔄 State Management Suggestions

```javascript
// Example using React Context or Redux

// Lawyer Context
const LawyerContext = createContext();

export const LawyerProvider = ({ children }) => {
  const [lawyers, setLawyers] = useState([]);
  const [connectionRequests, setConnectionRequests] = useState([]);
  const [loading, setLoading] = useState(false);

  const loadLawyers = async (specialization = '') => {
    setLoading(true);
    const data = await fetchLawyers(specialization);
    setLawyers(data);
    setLoading(false);
  };

  const loadConnectionRequests = async () => {
    setLoading(true);
    const data = await fetchConnectionRequests();
    setConnectionRequests(data);
    setLoading(false);
  };

  return (
    <LawyerContext.Provider value={{
      lawyers,
      connectionRequests,
      loading,
      loadLawyers,
      loadConnectionRequests
    }}>
      {children}
    </LawyerContext.Provider>
  );
};

// Chat Context
const ChatContext = createContext();

export const ChatProvider = ({ children }) => {
  const [conversations, setConversations] = useState([]);
  const [currentConversation, setCurrentConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  const loadConversations = async () => {
    setLoading(true);
    const data = await fetchConversations();
    setConversations(data.results || data);
    setLoading(false);
  };

  const loadMessages = async (conversationId) => {
    setLoading(true);
    const data = await fetchMessages(conversationId);
    setMessages(data);
    setLoading(false);
  };

  const sendNewMessage = async (conversationId, messageData) => {
    const newMessage = await sendMessage(conversationId, messageData);
    setMessages([...messages, newMessage]);
    return newMessage;
  };

  return (
    <ChatContext.Provider value={{
      conversations,
      currentConversation,
      messages,
      loading,
      loadConversations,
      loadMessages,
      sendNewMessage,
      setCurrentConversation
    }}>
      {children}
    </ChatContext.Provider>
  );
};
```

## 🚀 Next Steps

1. **Create UI Components**: Build the pages and components listed above
2. **Add Routes**: Update your React Router configuration
3. **Integrate API Calls**: Use the provided API functions
4. **Add Real-time Updates**: Consider implementing WebSocket for live chat
5. **Handle Permissions**: Show/hide features based on user role
6. **Add Notifications**: Notify users of new messages and connection requests

## 📝 Example Route Configuration

```javascript
// In your App.jsx or routes file
import LawyerDirectory from './pages/LawyerDirectory';
import LawyerProfile from './pages/LawyerProfile';
import ConnectionRequests from './pages/ConnectionRequests';
import ChatInterface from './pages/ChatInterface';
import LawyerDashboard from './pages/LawyerDashboard';

// Add these routes
<Route path="/lawyers" element={<LawyerDirectory />} />
<Route path="/lawyers/:lawyerId" element={<LawyerProfile />} />
<Route path="/connections" element={<ConnectionRequests />} />
<Route path="/chat" element={<ChatInterface />} />
<Route path="/chat/:conversationId" element={<ChatInterface />} />
<Route 
  path="/lawyer/dashboard" 
  element={
    <ProtectedRoute requiredRole="lawyer">
      <LawyerDashboard />
    </ProtectedRoute>
  } 
/>
```

## 🎯 User Flow Examples

### Client Connecting with a Lawyer
1. Client browses `/lawyers`
2. Clicks on a lawyer to view profile at `/lawyers/:id`
3. Fills out connection request form
4. Views request status at `/connections`
5. Once accepted, starts chat at `/chat/:conversationId`

### Lawyer Managing Connections
1. Lawyer logs in and sees dashboard at `/lawyer/dashboard`
2. Views pending connection requests
3. Accepts/declines requests
4. Accesses chat with clients from dashboard or `/chat`

### Chat Workflow
1. User navigates to `/chat`
2. Sees list of active conversations
3. Clicks on a conversation to view messages
4. Sends messages or shares documents
5. Messages are marked as read automatically

## 🔐 Security Notes

- Always include JWT token in Authorization header
- Validate user roles on frontend (but rely on backend for security)
- Handle token expiration and refresh
- Sanitize user inputs before sending to API
- Don't expose sensitive lawyer information to non-authenticated users

## 📱 Mobile Responsiveness

Make sure to design mobile-friendly interfaces for:
- Lawyer cards (grid to list view)
- Chat interface (full-screen on mobile)
- Connection request forms (simplified on mobile)
- Dashboard widgets (stacked on mobile)
