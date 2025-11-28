import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from "@/Components/ui/Card";
import { Button } from "@/Components/ui/Button";
import { fetchConnectionRequests, updateConnectionRequest, withdrawConnectionRequest } from '../api/lawyerService';
import { fetchConversationByConnectionRequest } from '../api/chatService';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { Clock, CheckCircle, XCircle, MessageSquare, Trash2 } from 'lucide-react';

const ConnectionRequests = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all'); // all, pending, accepted, declined

    useEffect(() => {
        loadRequests();
    }, [filter]);

    const loadRequests = async () => {
        try {
            const statusFilter = filter === 'all' ? '' : filter;
            const data = await fetchConnectionRequests(statusFilter);
            setRequests(data || []);
        } catch (err) {
            console.error('Failed to load connection requests:', err);
            toast.error('Failed to load connection requests.');
        } finally {
            setLoading(false);
        }
    };

    const handleAccept = async (requestId) => {
        try {
            const meetingLink = window.prompt('Optional: Provide a Google Meet link for the consultation:', '');
            await updateConnectionRequest(requestId, 'accepted', meetingLink || '');
            toast.success('Connection request accepted!');
            loadRequests();
        } catch (err) {
            console.error('Failed to accept request:', err);
            toast.error(err.response?.data?.error || 'Failed to accept request.');
        }
    };

    const handleDecline = async (requestId) => {
        if (!window.confirm('Are you sure you want to decline this connection request?')) return;
        try {
            await updateConnectionRequest(requestId, 'declined');
            toast.success('Connection request declined.');
            loadRequests();
        } catch (err) {
            console.error('Failed to decline request:', err);
            toast.error(err.response?.data?.error || 'Failed to decline request.');
        }
    };

    const handleWithdraw = async (requestId) => {
        if (!window.confirm('Are you sure you want to withdraw this connection request?')) return;
        try {
            await withdrawConnectionRequest(requestId);
            toast.success('Connection request withdrawn.');
            loadRequests();
        } catch (err) {
            console.error('Failed to withdraw request:', err);
            toast.error(err.response?.data?.error || 'Failed to withdraw request.');
        }
    };

    const handleStartChat = async (request) => {
        try {
            const conversation = await fetchConversationByConnectionRequest(request.id);
            if (conversation?.id) {
                navigate(`/chat/${conversation.id}`);
            } else {
                toast.error('Chat conversation not found.');
            }
        } catch (err) {
            console.error('Failed to start chat:', err);
            toast.error('Failed to start chat.');
        }
    };

    const getStatusBadge = (status) => {
        const badges = {
            pending: { color: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30', icon: Clock, text: 'Pending' },
            accepted: { color: 'bg-green-500/20 text-green-400 border-green-500/30', icon: CheckCircle, text: 'Accepted' },
            declined: { color: 'bg-red-500/20 text-red-400 border-red-500/30', icon: XCircle, text: 'Declined' },
            withdrawn: { color: 'bg-gray-500/20 text-gray-400 border-gray-500/30', icon: XCircle, text: 'Withdrawn' },
        };
        const badge = badges[status] || badges.pending;
        const Icon = badge.icon;
        return (
            <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium border ${badge.color}`}>
                <Icon className="w-3 h-3" />
                {badge.text}
            </span>
        );
    };

    const isLawyer = user?.role === 'lawyer';
    const sentRequests = requests.filter(r => r.client?.id === user?.id);
    const receivedRequests = requests.filter(r => r.lawyer?.id === user?.id);

    if (loading) {
        return (
            <div className="container mx-auto py-10 animate-fade-in">
                <div className="text-center text-gray-400">Loading connection requests...</div>
            </div>
        );
    }

    return (
        <div className="container mx-auto py-10 animate-fade-in">
            <div className="text-center mb-10">
                <div className="inline-flex items-center gap-2 mb-3 px-3 py-1 bg-blue-500/10 rounded-full border border-blue-500/20">
                    <span className="text-blue-400 text-xs font-medium">Connections</span>
                </div>
                <h1 className="text-4xl md:text-5xl font-bold text-white mb-3">
                    Connection Requests
                </h1>
                <p className="text-gray-400 max-w-2xl mx-auto">
                    Manage your lawyer-client connections
                </p>
            </div>

            {/* Filter Tabs */}
            <div className="flex gap-2 mb-6 justify-center flex-wrap">
                {['all', 'pending', 'accepted', 'declined'].map((f) => (
                    <Button
                        key={f}
                        variant={filter === f ? 'default' : 'outline'}
                        onClick={() => setFilter(f)}
                        className={filter === f ? 'bg-blue-600 hover:bg-blue-700' : ''}
                    >
                        {f.charAt(0).toUpperCase() + f.slice(1)}
                    </Button>
                ))}
            </div>

            {/* Sent Requests (for clients) */}
            {sentRequests.length > 0 && (
                <div className="mb-8">
                    <h2 className="text-2xl font-bold text-white mb-4 flex items-center">
                        <span className="w-1 h-8 bg-blue-500 rounded-full mr-3"></span>
                        Sent Requests
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {sentRequests.map((request) => (
                            <Card key={request.id} className="bg-gray-800/40 backdrop-blur-sm border border-gray-700/50 hover:border-gray-600 transition-all duration-200">
                                <CardHeader>
                                    <div className="flex items-center justify-between mb-2">
                                        <CardTitle className="text-lg text-white">
                                            {request.lawyer?.name || request.lawyer?.username || 'Lawyer'}
                                        </CardTitle>
                                        {getStatusBadge(request.status)}
                                    </div>
                                </CardHeader>
                                <CardContent className="space-y-3">
                                    {request.message && (
                                        <p className="text-sm text-gray-400 italic">"{request.message}"</p>
                                    )}
                                    <div className="text-xs text-gray-500">
                                        <p>Contact: {request.preferred_contact_method}</p>
                                        {request.preferred_time && (
                                            <p>Preferred time: {new Date(request.preferred_time).toLocaleString()}</p>
                                        )}
                                        {request.meeting_link && (
                                            <a href={request.meeting_link} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">
                                                Meeting Link
                                            </a>
                                        )}
                                    </div>
                                    <div className="flex gap-2">
                                        {request.status === 'accepted' && (
                                            <Button
                                                size="sm"
                                                onClick={() => handleStartChat(request)}
                                                className="flex-1 bg-blue-600 hover:bg-blue-700"
                                            >
                                                <MessageSquare className="w-4 h-4 mr-2" />
                                                Start Chat
                                            </Button>
                                        )}
                                        {request.status === 'pending' && (
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                onClick={() => handleWithdraw(request.id)}
                                                className="flex-1 text-red-400 border-red-500/40 hover:bg-red-500/10"
                                            >
                                                <Trash2 className="w-4 h-4 mr-2" />
                                                Withdraw
                                            </Button>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </div>
            )}

            {/* Received Requests (for lawyers) */}
            {receivedRequests.length > 0 && (
                <div>
                    <h2 className="text-2xl font-bold text-white mb-4 flex items-center">
                        <span className="w-1 h-8 bg-green-500 rounded-full mr-3"></span>
                        Received Requests
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {receivedRequests.map((request) => (
                            <Card key={request.id} className="bg-gray-800/40 backdrop-blur-sm border border-gray-700/50 hover:border-gray-600 transition-all duration-200">
                                <CardHeader>
                                    <div className="flex items-center justify-between mb-2">
                                        <CardTitle className="text-lg text-white">
                                            {request.client?.name || request.client?.username || 'Client'}
                                        </CardTitle>
                                        {getStatusBadge(request.status)}
                                    </div>
                                </CardHeader>
                                <CardContent className="space-y-3">
                                    {request.message && (
                                        <p className="text-sm text-gray-400 italic">"{request.message}"</p>
                                    )}
                                    <div className="text-xs text-gray-500">
                                        <p>Contact: {request.preferred_contact_value || 'Not provided'}</p>
                                        {request.preferred_time && (
                                            <p>Preferred time: {new Date(request.preferred_time).toLocaleString()}</p>
                                        )}
                                    </div>
                                    <div className="flex gap-2">
                                        {request.status === 'pending' && (
                                            <>
                                                <Button
                                                    size="sm"
                                                    onClick={() => handleAccept(request.id)}
                                                    className="flex-1 bg-green-600 hover:bg-green-700"
                                                >
                                                    <CheckCircle className="w-4 h-4 mr-2" />
                                                    Accept
                                                </Button>
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    onClick={() => handleDecline(request.id)}
                                                    className="flex-1 text-red-400 border-red-500/40 hover:bg-red-500/10"
                                                >
                                                    <XCircle className="w-4 h-4 mr-2" />
                                                    Decline
                                                </Button>
                                            </>
                                        )}
                                        {request.status === 'accepted' && (
                                            <Button
                                                size="sm"
                                                onClick={() => handleStartChat(request)}
                                                className="flex-1 bg-blue-600 hover:bg-blue-700"
                                            >
                                                <MessageSquare className="w-4 h-4 mr-2" />
                                                Start Chat
                                            </Button>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </div>
            )}

            {/* Empty State */}
            {sentRequests.length === 0 && receivedRequests.length === 0 && (
                <Card className="bg-gray-800/40 backdrop-blur-sm border border-gray-700/50">
                    <CardContent className="p-10 text-center">
                        <MessageSquare className="w-16 h-16 text-gray-500 mx-auto mb-4" />
                        <p className="text-gray-400">No connection requests found.</p>
                        <p className="text-gray-500 text-sm mt-2">
                            {isLawyer
                                ? 'Clients will send you connection requests to start consultations.'
                                : 'Browse lawyers and send connection requests to get started.'}
                        </p>
                        {!isLawyer && (
                            <Button
                                onClick={() => navigate('/lawyers')}
                                className="mt-4 bg-blue-600 hover:bg-blue-700"
                            >
                                Find Lawyers
                            </Button>
                        )}
                    </CardContent>
                </Card>
            )}
        </div>
    );
};

export default ConnectionRequests;
