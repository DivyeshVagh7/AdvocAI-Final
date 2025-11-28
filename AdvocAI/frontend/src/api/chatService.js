import api from './axios';

/**
 * Chat Service - API calls for chat-related operations
 */

/**
 * Fetch all conversations for the authenticated user
 * @param {number} page - Page number for pagination
 * @returns {Promise} List of conversations
 */
export const fetchConversations = async (page = 1) => {
    try {
        const response = await api.get(`/api/chat/conversations/?page=${page}`);
        return response.data;
    } catch (error) {
        console.error('Error fetching conversations:', error);
        throw error;
    }
};

/**
 * Fetch conversation by connection request ID
 * @param {string} connectionRequestId - Connection request ID
 * @returns {Promise} Conversation data
 */
export const fetchConversationByConnectionRequest = async (connectionRequestId) => {
    try {
        const response = await api.get(`/api/chat/conversations/?connection_request_id=${connectionRequestId}`);
        return response.data;
    } catch (error) {
        console.error('Error fetching conversation:', error);
        throw error;
    }
};

/**
 * Fetch messages in a conversation
 * @param {string} conversationId - Conversation ID
 * @returns {Promise} List of messages
 */
export const fetchMessages = async (conversationId) => {
    try {
        const response = await api.get(`/api/chat/conversations/${conversationId}/messages/`);
        return response.data;
    } catch (error) {
        console.error('Error fetching messages:', error);
        throw error;
    }
};

/**
 * Send a text message
 * @param {string} conversationId - Conversation ID
 * @param {Object} messageData - Message data
 * @returns {Promise} Sent message
 */
export const sendMessage = async (conversationId, messageData) => {
    try {
        const response = await api.post(`/api/chat/conversations/${conversationId}/messages/`, {
            message: messageData.text,
            message_type: messageData.type || 'text',
            document_id: messageData.documentId || '',
            document_title: messageData.documentTitle || '',
        });
        return response.data;
    } catch (error) {
        console.error('Error sending message:', error);
        throw error;
    }
};

/**
 * Share a document in chat
 * @param {string} conversationId - Conversation ID
 * @param {string} documentId - Document ID
 * @param {string} documentTitle - Document title
 * @returns {Promise} Sent message
 */
export const shareDocument = async (conversationId, documentId, documentTitle) => {
    try {
        const response = await api.post(`/api/chat/conversations/${conversationId}/messages/`, {
            message: `Shared document: ${documentTitle}`,
            message_type: 'document',
            document_id: documentId,
            document_title: documentTitle,
        });
        return response.data;
    } catch (error) {
        console.error('Error sharing document:', error);
        throw error;
    }
};

/**
 * Mark messages as read
 * This happens automatically when fetching messages, but can be called explicitly
 * @param {string} conversationId - Conversation ID
 * @returns {Promise} Messages (with read status updated)
 */
export const markMessagesAsRead = async (conversationId) => {
    try {
        // Fetching messages automatically marks them as read on the backend
        const response = await api.get(`/api/chat/conversations/${conversationId}/messages/`);
        return response.data;
    } catch (error) {
        console.error('Error marking messages as read:', error);
        throw error;
    }
};
