import React, { useState, useEffect } from 'react';
import { ChevronDown, ChevronUp, HelpCircle, Ticket, Send, Plus, Trash2, Clock, RefreshCw } from 'lucide-react';
import { Button } from '@/Components/ui/Button';
import toast from 'react-hot-toast';
import axios from '../api/axios';

const HelpSupport = () => {
    const [activeTab, setActiveTab] = useState('faqs');
    const [expandedFaq, setExpandedFaq] = useState(null);
    const [tickets, setTickets] = useState([]);
    const [loading, setLoading] = useState(false);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [showNewTicketForm, setShowNewTicketForm] = useState(false);
    const [supportForm, setSupportForm] = useState({
        subject: '',
        description: '',
        priority: 'medium',
        category: 'general_inquiry'
    });

    const faqs = [
        {
            question: "What is AdvocAI?",
            answer: "AdvocAI is your intelligent legal assistant that helps you analyze documents, generate legal documents, and connect with professional lawyers. It provides AI-powered assistance for document creation, analysis, and legal consultation."
        },
        {
            question: "How do I create a new document?",
            answer: "To create a new document, navigate to the 'Document Generator' from the main menu. Choose your document type, provide the necessary details, and let our AI assist you in creating professional legal documents. You can also chat with the AI to customize your document."
        },
        {
            question: "Can I analyze my existing documents?",
            answer: "Yes! AdvocAI supports document analysis. Go to 'Document Analyzer' and upload your document. Our AI will analyze the content, extract key information, and provide insights. You can also ask questions about your document through the chat interface."
        },
        {
            question: "How does the AI document assistance work?",
            answer: "Our AI assistant uses advanced natural language processing to understand your requirements. Simply describe what you need in plain language, and the AI will help generate or analyze documents accordingly. You can have a conversation with the AI to refine and customize your documents."
        },
        {
            question: "Is my data secure?",
            answer: "Absolutely! We use industry-standard encryption for data storage and transmission. All connections are secured with SSL/TLS, and your documents are stored securely. We never share your data without your explicit permission and comply with all data protection regulations."
        },
        {
            question: "Can I share my documents?",
            answer: "Yes, you can share your documents with others. Each document has a share option that generates a unique link. You can control who can view or edit your documents. Viewers can see the document without logging in, but editing requires authentication."
        },
        {
            question: "How do I connect with a lawyer?",
            answer: "Navigate to the 'Connect' section from the main menu. Browse through our verified lawyers, view their profiles, specializations, and ratings. You can send them messages directly through the platform to discuss your legal needs."
        },
        {
            question: "Can I see my document history?",
            answer: "Yes! The 'My Documents' section keeps track of all your created and analyzed documents. You can view, search, edit, and manage all your documents from one place. Documents are organized by date and type for easy access."
        },
        {
            question: "How do I save different versions of my document?",
            answer: "AdvocAI automatically saves versions of your documents as you make changes. You can access the version history from the document editor and restore any previous version if needed. This ensures you never lose important changes."
        },
        {
            question: "How do I reset my password?",
            answer: "Click on 'Forgot Password' on the login page. Enter your registered email address, and we'll send you a one-time password (OTP) to verify your identity. Follow the instructions to set a new password securely."
        },
        {
            question: "What should I do if I encounter an error?",
            answer: "If you encounter an error, first check the error message for details. You can also visit the Support Tickets tab on this page to submit a detailed report. Include the error message and steps to reproduce the issue for faster assistance from our team."
        },
        {
            question: "How does the chat feature work?",
            answer: "The Messages feature allows you to communicate with lawyers you've connected with. You can send messages, share documents, and discuss your legal matters securely. All conversations are private and encrypted."
        },
        {
            question: "Can I use AdvocAI on mobile devices?",
            answer: "Yes! AdvocAI is fully responsive and optimized for mobile devices, tablets, and desktops. You can access all features from any device with a web browser. A dedicated mobile app is in our roadmap for future development."
        },
        {
            question: "How can I contact support?",
            answer: "You can contact support by submitting a ticket in the 'Support Tickets' tab on this page. Describe your issue in detail, and our team will respond to you via email. For urgent issues, please mark your ticket as 'urgent' priority."
        }
    ];

    const categoryLabels = {
        'general_inquiry': 'General Inquiry',
        'technical_issue': 'Technical Issue',
        'feature_request': 'Feature Request',
        'bug_report': 'Bug Report',
        'account_issue': 'Account Issue',
        'other': 'Other'
    };

    const priorityColors = {
        'low': 'bg-green-500/20 text-green-400 border-green-500/30',
        'medium': 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
        'high': 'bg-orange-500/20 text-orange-400 border-orange-500/30',
        'urgent': 'bg-red-500/20 text-red-400 border-red-500/30'
    };

    const statusColors = {
        'active': 'bg-blue-500/20 text-blue-400 border-blue-500/30',
        'solved': 'bg-green-500/20 text-green-400 border-green-500/30',
        'inactive': 'bg-gray-500/20 text-gray-400 border-gray-500/30'
    };

    useEffect(() => {
        if (activeTab === 'support') {
            fetchTickets();
        }
    }, [activeTab]);

    const fetchTickets = async (forceLoading = false) => {
        // Only show full loading state if we don't have tickets yet or if forced
        if (tickets.length === 0 || forceLoading) {
            setLoading(true);
        } else {
            setIsRefreshing(true);
        }

        try {
            const response = await axios.get('/api/support/tickets/');
            setTickets(response.data);
        } catch (error) {
            console.error('Error fetching tickets:', error);
            if (error.response?.status === 401) {
                toast.error('Please log in to view your tickets');
            } else {
                toast.error('Failed to load tickets');
            }
        } finally {
            setLoading(false);
            setIsRefreshing(false);
        }
    };

    const toggleFaq = (index) => {
        setExpandedFaq(expandedFaq === index ? null : index);
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setSupportForm(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmitTicket = async (e) => {
        e.preventDefault();

        if (!supportForm.subject.trim() || !supportForm.description.trim()) {
            toast.error('Please fill in all fields');
            return;
        }

        try {
            const response = await axios.post(
                '/api/support/tickets/',
                supportForm
            );

            toast.success('Support ticket created successfully!');

            // Reset form
            setSupportForm({
                subject: '',
                description: '',
                priority: 'medium',
                category: 'general_inquiry'
            });

            setShowNewTicketForm(false);

            // Refresh tickets list
            fetchTickets(true);
        } catch (error) {
            console.error('Error creating ticket:', error);
            if (error.response?.status === 401) {
                toast.error('Please log in to create a ticket');
            } else {
                toast.error('Failed to create ticket. Please try again.');
            }
        }
    };

    const handleDeleteTicket = async (ticketId) => {
        if (!window.confirm('Are you sure you want to delete this ticket?')) {
            return;
        }

        try {
            await axios.delete(`/api/support/tickets/${ticketId}/`);

            toast.success('Ticket deleted successfully');
            fetchTickets(true);
        } catch (error) {
            console.error('Error deleting ticket:', error);
            toast.error('Failed to delete ticket');
        }
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    return (
        <div className="min-h-screen bg-gradient-to-b from-background via-background to-background/95 py-8 px-4 sm:px-6 lg:px-8">
            <div className="max-w-5xl mx-auto">
                {/* Header */}
                <div className="text-center mb-8">
                    <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent mb-3">
                        Help & Support
                    </h1>
                    <p className="text-muted-foreground text-lg">
                        Find answers to common questions or get in touch with our support team
                    </p>
                </div>

                {/* Tabs */}
                <div className="bg-blue-500/10 backdrop-blur-sm rounded-xl p-1 mb-6 flex gap-2">
                    <button
                        onClick={() => setActiveTab('faqs')}
                        className={`flex-1 py-3 px-6 rounded-lg font-medium transition-all duration-200 flex items-center justify-center gap-2 ${activeTab === 'faqs'
                            ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30'
                            : 'text-muted-foreground hover:text-foreground hover:bg-white/5'
                            }`}
                    >
                        <HelpCircle size={20} />
                        <span>FAQs</span>
                    </button>
                    <button
                        onClick={() => setActiveTab('support')}
                        className={`flex-1 py-3 px-6 rounded-lg font-medium transition-all duration-200 flex items-center justify-center gap-2 ${activeTab === 'support'
                            ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30'
                            : 'text-muted-foreground hover:text-foreground hover:bg-white/5'
                            }`}
                    >
                        <Ticket size={20} />
                        <span>Support Tickets</span>
                    </button>
                </div>

                {/* Content */}
                {activeTab === 'faqs' ? (
                    <div className="bg-card/40 backdrop-blur-sm rounded-2xl p-6 md:p-8 border border-border/50 shadow-xl">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-2 bg-blue-500/20 rounded-lg">
                                <HelpCircle className="text-blue-400" size={24} />
                            </div>
                            <h2 className="text-2xl font-bold text-foreground">Frequently Asked Questions</h2>
                        </div>

                        <div className="space-y-3">
                            {faqs.map((faq, index) => (
                                <div
                                    key={index}
                                    className="bg-background/60 backdrop-blur-sm rounded-xl border border-border/30 overflow-hidden transition-all duration-200 hover:border-blue-500/30"
                                >
                                    <button
                                        onClick={() => toggleFaq(index)}
                                        className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-white/5 transition-colors duration-200"
                                    >
                                        <span className="font-medium text-foreground pr-4">{faq.question}</span>
                                        {expandedFaq === index ? (
                                            <ChevronUp className="text-blue-400 flex-shrink-0" size={20} />
                                        ) : (
                                            <ChevronDown className="text-muted-foreground flex-shrink-0" size={20} />
                                        )}
                                    </button>
                                    {expandedFaq === index && (
                                        <div className="px-6 pb-4 text-muted-foreground border-t border-border/20 pt-4 bg-blue-500/5">
                                            {faq.answer}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                ) : (
                    <div className="bg-card/40 backdrop-blur-sm rounded-2xl p-6 md:p-8 border border-border/50 shadow-xl">
                        <div className="flex items-center justify-between mb-6">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-purple-500/20 rounded-lg">
                                    <Ticket className="text-purple-400" size={24} />
                                </div>
                                <div>
                                    <h2 className="text-2xl font-bold text-foreground">Support Tickets</h2>
                                    <p className="text-sm text-muted-foreground mt-1">
                                        Raise a support ticket and our team will get back to you
                                    </p>
                                </div>
                            </div>
                            {!showNewTicketForm && (
                                <Button
                                    onClick={() => setShowNewTicketForm(true)}
                                    className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white shadow-lg shadow-purple-600/30 hover:shadow-xl hover:shadow-purple-600/40 transition-all duration-200 px-4 py-2 rounded-xl font-medium flex items-center gap-2"
                                >
                                    <Plus size={18} />
                                    New Ticket
                                </Button>
                            )}
                        </div>

                        {showNewTicketForm ? (
                            <form onSubmit={handleSubmitTicket} className="space-y-6 mb-8 p-6 bg-background/95 rounded-xl border border-border/30 shadow-lg">
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="text-lg font-semibold text-foreground">Create New Ticket</h3>
                                    <button
                                        type="button"
                                        onClick={() => setShowNewTicketForm(false)}
                                        className="text-muted-foreground hover:text-foreground transition-colors"
                                    >
                                        Cancel
                                    </button>
                                </div>

                                <div>
                                    <label htmlFor="subject" className="block text-sm font-medium text-foreground mb-2">
                                        Subject
                                    </label>
                                    <input
                                        type="text"
                                        id="subject"
                                        name="subject"
                                        value={supportForm.subject}
                                        onChange={handleInputChange}
                                        placeholder="Brief description of your issue"
                                        className="w-full px-4 py-3 bg-background border border-border/50 rounded-xl text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all duration-200"
                                        required
                                    />
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label htmlFor="priority" className="block text-sm font-medium text-foreground mb-2">
                                            Priority
                                        </label>
                                        <select
                                            id="priority"
                                            name="priority"
                                            value={supportForm.priority}
                                            onChange={handleInputChange}
                                            className="w-full px-4 py-3 bg-background border border-border/50 rounded-xl text-foreground focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all duration-200"
                                        >
                                            <option value="low">Low</option>
                                            <option value="medium">Medium</option>
                                            <option value="high">High</option>
                                            <option value="urgent">Urgent</option>
                                        </select>
                                    </div>

                                    <div>
                                        <label htmlFor="category" className="block text-sm font-medium text-foreground mb-2">
                                            Category
                                        </label>
                                        <select
                                            id="category"
                                            name="category"
                                            value={supportForm.category}
                                            onChange={handleInputChange}
                                            className="w-full px-4 py-3 bg-background border border-border/50 rounded-xl text-foreground focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all duration-200"
                                        >
                                            <option value="general_inquiry">General Inquiry</option>
                                            <option value="technical_issue">Technical Issue</option>
                                            <option value="feature_request">Feature Request</option>
                                            <option value="bug_report">Bug Report</option>
                                            <option value="account_issue">Account Issue</option>
                                            <option value="other">Other</option>
                                        </select>
                                    </div>
                                </div>

                                <div>
                                    <label htmlFor="description" className="block text-sm font-medium text-foreground mb-2">
                                        Description
                                    </label>
                                    <textarea
                                        id="description"
                                        name="description"
                                        value={supportForm.description}
                                        onChange={handleInputChange}
                                        placeholder="Please describe your issue in detail. Include any error messages and steps to reproduce the problem."
                                        rows={6}
                                        className="w-full px-4 py-3 bg-background border border-border/50 rounded-xl text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all duration-200 resize-none"
                                        required
                                    />
                                </div>

                                <div className="flex justify-end">
                                    <Button
                                        type="submit"
                                        className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white shadow-lg shadow-purple-600/30 hover:shadow-xl hover:shadow-purple-600/40 transition-all duration-200 px-6 py-3 rounded-xl font-medium flex items-center gap-2"
                                    >
                                        <Send size={18} />
                                        Submit Ticket
                                    </Button>
                                </div>
                            </form>
                        ) : null}

                        {/* Tickets List */}
                        <div>

                            {loading ? (
                                <div className="text-center py-12">
                                    <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500"></div>
                                    <p className="text-muted-foreground mt-4">Loading tickets...</p>
                                </div>
                            ) : tickets.length === 0 ? (
                                <div className="text-center py-12 bg-background/40 rounded-xl border border-border/20">
                                    <Ticket size={48} className="mx-auto text-muted-foreground/50 mb-4" />
                                    <p className="text-muted-foreground text-lg mb-2">No support tickets yet</p>
                                    <p className="text-sm text-muted-foreground">
                                        Create a new ticket to get help from our support team
                                    </p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {tickets.map((ticket) => (
                                        <div
                                            key={ticket.id}
                                            className="bg-background/60 backdrop-blur-sm rounded-xl border border-border/30 p-5 hover:border-purple-500/30 transition-all duration-200"
                                        >
                                            <div className="flex items-start justify-between mb-3">
                                                <div className="flex-1">
                                                    <h4 className="text-lg font-semibold text-foreground mb-2">
                                                        {ticket.subject}
                                                    </h4>
                                                    <p className="text-sm text-muted-foreground line-clamp-2">
                                                        {ticket.description}
                                                    </p>
                                                </div>
                                                <button
                                                    onClick={() => handleDeleteTicket(ticket.id)}
                                                    className="ml-4 p-2 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-colors"
                                                    title="Delete ticket"
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                            </div>

                                            <div className="flex flex-wrap items-center gap-2 mt-4">
                                                <span className={`px-3 py-1 rounded-full text-xs font-medium border ${statusColors[ticket.status]}`}>
                                                    {ticket.status.charAt(0).toUpperCase() + ticket.status.slice(1)}
                                                </span>
                                                <span className={`px-3 py-1 rounded-full text-xs font-medium border ${priorityColors[ticket.priority]}`}>
                                                    Priority: {ticket.priority.charAt(0).toUpperCase() + ticket.priority.slice(1)}
                                                </span>
                                                <span className="px-3 py-1 rounded-full text-xs font-medium border bg-blue-500/20 text-blue-400 border-blue-500/30">
                                                    {categoryLabels[ticket.category]}
                                                </span>
                                                <span className="ml-auto flex items-center gap-1 text-xs text-muted-foreground">
                                                    <Clock size={14} />
                                                    Created: {formatDate(ticket.created_at)}
                                                </span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default HelpSupport;
