import api from './axios';

/**
 * Lawyer Service - API calls for lawyer-related operations
 */

/**
 * Fetch all verified lawyers with optional filters
 * @param {Object} filters - Optional filters (specialization, search)
 * @returns {Promise} List of lawyers
 */
export const fetchLawyers = async (filters = {}) => {
    try {
        const params = new URLSearchParams();
        if (filters.specialization) params.append('specialization', filters.specialization);
        if (filters.search) params.append('search', filters.search);

        const response = await api.get(`/api/lawyers/?${params.toString()}`);
        return response.data;
    } catch (error) {
        console.error('Error fetching lawyers:', error);
        throw error;
    }
};

/**
 * Fetch lawyer details by ID
 * @param {string} lawyerId - Lawyer ID
 * @returns {Promise} Lawyer details
 */
export const fetchLawyerById = async (lawyerId) => {
    try {
        const response = await api.get(`/api/lawyers/${lawyerId}/`);
        return response.data;
    } catch (error) {
        console.error('Error fetching lawyer details:', error);
        throw error;
    }
};

/**
 * Send connection request to a lawyer
 * @param {string} lawyerId - Lawyer ID
 * @param {Object} data - Connection request data
 * @returns {Promise} Connection request response
 */
export const connectWithLawyer = async (lawyerId, data) => {
    try {
        const response = await api.post(`/api/lawyers/${lawyerId}/connect/`, {
            message: data.message,
            preferred_contact_method: data.contactMethod || 'email',
            preferred_contact_value: data.contactValue || '',
            preferred_time: data.preferredTime || null,
        });
        return response.data;
    } catch (error) {
        console.error('Error connecting with lawyer:', error);
        throw error;
    }
};

/**
 * Fetch connection requests for the authenticated user
 * @param {string} status - Optional status filter (pending, accepted, declined, withdrawn)
 * @returns {Promise} List of connection requests
 */
export const fetchConnectionRequests = async (status = '') => {
    try {
        const params = status ? `?status=${status}` : '';
        const response = await api.get(`/api/lawyers/connections/${params}`);
        return response.data;
    } catch (error) {
        console.error('Error fetching connection requests:', error);
        throw error;
    }
};

/**
 * Update connection request status (lawyer only)
 * @param {string} connectionId - Connection request ID
 * @param {string} status - New status (accepted, declined)
 * @param {string} meetingLink - Optional meeting link
 * @returns {Promise} Updated connection request
 */
export const updateConnectionRequest = async (connectionId, status, meetingLink = '') => {
    try {
        const response = await api.patch(`/api/lawyers/connections/${connectionId}/`, {
            status,
            meeting_link: meetingLink,
        });
        return response.data;
    } catch (error) {
        console.error('Error updating connection request:', error);
        throw error;
    }
};

/**
 * Withdraw connection request (client only)
 * @param {string} connectionId - Connection request ID
 * @returns {Promise} Response
 */
export const withdrawConnectionRequest = async (connectionId) => {
    try {
        const response = await api.delete(`/api/lawyers/connections/${connectionId}/withdraw/`);
        return response.data;
    } catch (error) {
        console.error('Error withdrawing connection request:', error);
        throw error;
    }
};

/**
 * Fetch lawyer dashboard data (lawyer only)
 * @returns {Promise} Dashboard data
 */
export const fetchLawyerDashboard = async () => {
    try {
        const response = await api.get('/api/lawyers/dashboard/');
        return response.data;
    } catch (error) {
        console.error('Error fetching lawyer dashboard:', error);
        throw error;
    }
};

/**
 * Fetch pending lawyers for verification (admin only)
 * @returns {Promise} List of pending lawyers
 */
export const fetchPendingLawyers = async () => {
    try {
        const response = await api.get('/api/lawyers/admin/pending/');
        return response.data;
    } catch (error) {
        console.error('Error fetching pending lawyers:', error);
        throw error;
    }
};

/**
 * Verify lawyer profile (admin only)
 * @param {string} lawyerId - Lawyer ID
 * @param {string} verificationStatus - Status (approved, rejected)
 * @param {string} notes - Optional verification notes
 * @returns {Promise} Updated lawyer profile
 */
export const verifyLawyer = async (lawyerId, verificationStatus, notes = '') => {
    try {
        const response = await api.post(`/api/lawyers/admin/verify/${lawyerId}/`, {
            verification_status: verificationStatus,
            verification_notes: notes,
        });
        return response.data;
    } catch (error) {
        console.error('Error verifying lawyer:', error);
        throw error;
    }
};
