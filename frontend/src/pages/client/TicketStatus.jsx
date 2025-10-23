import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useGetTicketByIdQuery, useAddCommentMutation } from '../../redux/features/ticketSlice';
import ClientHeader from '../../components/common/ClientHeader';
import toast from 'react-hot-toast';

export default function TicketStatus() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { data: ticketData, isLoading, error } = useGetTicketByIdQuery(id);
    const [addComment, { isLoading: isAddingComment }] = useAddCommentMutation();

    const [newComment, setNewComment] = useState('');

    const ticket = ticketData?.ticket;

    // Redirect to completion page if ticket is closed
    useEffect(() => {
        if (ticket && ticket.status === 'closed') {
            navigate(`/client/tickets/${id}/completed`, { replace: true });
        }
    }, [ticket, id, navigate]);

    const getStatusColor = (status) => {
        const colors = {
            'open': 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
            'in-progress': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300',
            'resolved': 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
            'closed': 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300'
        };
        return colors[status] || 'bg-gray-100 text-gray-800';
    };

    const getPriorityColor = (priority) => {
        const colors = {
            'low': 'text-green-600 dark:text-green-400',
            'medium': 'text-yellow-600 dark:text-yellow-400',
            'high': 'text-orange-600 dark:text-orange-400',
            'critical': 'text-red-600 dark:text-red-400'
        };
        return colors[priority] || 'text-gray-600';
    };

    const getStatusLabel = (status) => {
        const labels = {
            'open': 'Open',
            'in-progress': 'In Progress',
            'resolved': 'Resolved',
            'closed': 'Closed'
        };
        return labels[status] || status;
    };

    const calculateProgress = (status) => {
        const progressMap = {
            'open': 25,
            'in-progress': 75,
            'resolved': 90,
            'closed': 100
        };
        return progressMap[status] || 0;
    };

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    const formatDateTime = (date) => {
        return new Date(date).toLocaleString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const handleAddComment = async () => {
        if (!newComment.trim()) {
            toast.error('Please enter a comment');
            return;
        }

        try {
            await addComment({
                id,
                content: newComment.trim(),
                isInternal: false
            }).unwrap();

            setNewComment('');
            toast.success('Comment added successfully');
        } catch (error) {
            toast.error(error?.data?.message || 'Failed to add comment');
        }
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-gray-50">
                <ClientHeader />
                <div className="max-w-7xl mx-auto px-4 py-8">
                    <div className="flex items-center justify-center h-64">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                    </div>
                </div>
            </div>
        );
    }

    if (error || !ticket) {
        return (
            <div className="min-h-screen bg-gray-50">
                <ClientHeader />
                <div className="max-w-7xl mx-auto px-4 py-8">
                    <div className="text-center">
                        <h2 className="text-2xl font-bold text-gray-900 mb-2">Ticket Not Found</h2>
                        <p className="text-gray-600 mb-4">The ticket you're looking for doesn't exist.</p>
                        <button
                            onClick={() => navigate('/client/dashboard')}
                            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                        >
                            Back to Dashboard
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    const progress = calculateProgress(ticket.status);
    const externalComments = ticket.comments?.filter(c => !c.isInternal) || [];

    return (
        <div className="min-h-screen bg-gray-50">
            <ClientHeader />

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Back Button */}
                <button
                    onClick={() => navigate('/client/dashboard')}
                    className="flex items-center gap-2 text-gray-600 hover:text-blue-600 mb-6 transition-colors"
                >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                    <span className="font-medium">Back to Dashboard</span>
                </button>

                {/* Page Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">Ticket Status</h1>
                    <p className="mt-1 text-gray-600">
                        View the current status and details of your service ticket.
                    </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Main Content */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Status Card */}
                        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="text-lg font-bold text-gray-900">
                                    Status: {getStatusLabel(ticket.status)}
                                </h2>
                                <span className={`px-3 py-1 text-sm font-medium rounded-full capitalize ${getStatusColor(ticket.status)}`}>
                                    {getStatusLabel(ticket.status)}
                                </span>
                            </div>

                            {/* Progress Bar */}
                            <div>
                                <div className="flex justify-between text-sm font-medium text-gray-700 mb-2">
                                    <span>Progress</span>
                                    <span>{progress}%</span>
                                </div>
                                <div className="w-full bg-gray-200 rounded-full h-2.5">
                                    <div
                                        className="bg-blue-600 h-2.5 rounded-full transition-all duration-500"
                                        style={{ width: `${progress}%` }}
                                    ></div>
                                </div>
                            </div>

                            {/* Ticket Subject & Description */}
                            <div className="mt-6 pt-6 border-t border-gray-200">
                                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                                    {ticket.subject}
                                </h3>
                                <p className="text-gray-700 whitespace-pre-wrap">
                                    {ticket.description}
                                </p>
                            </div>

                            {/* Attachments */}
                            {ticket.attachments && ticket.attachments.length > 0 && (
                                <div className="mt-4 pt-4 border-t border-gray-200">
                                    <h4 className="font-semibold text-gray-900 mb-2">Attachments</h4>
                                    <div className="space-y-2">
                                        {ticket.attachments.map((file, index) => (
                                            <a
                                                key={index}
                                                href={file.url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="flex items-center gap-2 text-blue-600 hover:text-blue-700 transition-colors"
                                            >
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                                                </svg>
                                                <span>{file.filename}</span>
                                            </a>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Communication Log */}
                        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                            <h3 className="text-lg font-bold text-gray-900 mb-4">Communication Log</h3>

                            {/* External Comments */}
                            <div className="space-y-4">
                                {externalComments.length === 0 ? (
                                    <p className="text-gray-500 text-center py-4">
                                        No updates yet. We'll notify you when there's an update on your ticket.
                                    </p>
                                ) : (
                                    externalComments.map((comment, index) => (
                                        <div
                                            key={comment._id || index}
                                            className="border-l-4 border-blue-500 pl-4 py-2 bg-blue-50 rounded-r"
                                        >
                                            <div className="flex items-center justify-between mb-1">
                                                <span className="font-medium text-gray-900">
                                                    {comment.author.firstname} {comment.author.lastname}
                                                    <span className="ml-2 text-xs text-gray-500">
                                                        ({comment.author.role})
                                                    </span>
                                                </span>
                                                <span className="text-sm text-gray-500">
                                                    {formatDateTime(comment.createdAt)}
                                                </span>
                                            </div>
                                            <p className="text-gray-700">{comment.content}</p>
                                        </div>
                                    ))
                                )}
                            </div>

                            {/* Add Comment Section */}
                            {ticket.status !== 'closed' && (
                                <div className="mt-6 pt-6 border-t border-gray-200">
                                    <h4 className="font-semibold text-gray-900 mb-3">Add a Comment</h4>
                                    <textarea
                                        value={newComment}
                                        onChange={(e) => setNewComment(e.target.value)}
                                        placeholder="Type your message here..."
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                                        rows="4"
                                    />
                                    <button
                                        onClick={handleAddComment}
                                        disabled={isAddingComment || !newComment.trim()}
                                        className="mt-3 px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                    >
                                        {isAddingComment ? 'Sending...' : 'Send Comment'}
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Sidebar - Ticket Details */}
                    <div className="lg:col-span-1">
                        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 sticky top-8">
                            <h3 className="text-lg font-bold text-gray-900 mb-4">Ticket Details</h3>
                            <div className="space-y-4 text-sm">
                                {/* Ticket ID */}
                                <div className="flex justify-between">
                                    <span className="font-medium text-gray-600">Ticket ID</span>
                                    <span className="font-semibold text-gray-900 text-right">
                                        TKT-{ticket._id.slice(-6).toUpperCase()}
                                    </span>
                                </div>

                                {/* Submitted Date */}
                                <div className="flex justify-between">
                                    <span className="font-medium text-gray-600">Submitted</span>
                                    <span className="font-medium text-gray-900 text-right">
                                        {formatDate(ticket.createdAt)}
                                    </span>
                                </div>

                                {/* Priority */}
                                <div className="flex justify-between items-center">
                                    <span className="font-medium text-gray-600">Priority</span>
                                    <span className={`font-semibold capitalize text-right ${getPriorityColor(ticket.priority)}`}>
                                        {ticket.priority}
                                    </span>
                                </div>

                                {/* Category */}
                                <div className="flex justify-between">
                                    <span className="font-medium text-gray-600">Category</span>
                                    <span className="font-medium text-gray-900 text-right capitalize">
                                        {ticket.category.replace('-', ' ')}
                                    </span>
                                </div>

                                {/* Last Updated */}
                                <div className="flex justify-between">
                                    <span className="font-medium text-gray-600">Last Updated</span>
                                    <span className="font-medium text-gray-900 text-right">
                                        {formatDate(ticket.updatedAt)}
                                    </span>
                                </div>

                                {/* Assigned Agent */}
                                {ticket.assignee && (
                                    <div className="flex justify-between items-start pt-4 border-t border-gray-200">
                                        <span className="font-medium text-gray-600">Assigned Agent</span>
                                        <div className="text-right">
                                            <p className="font-semibold text-gray-900">
                                                {ticket.assignee.firstname} {ticket.assignee.lastname}
                                            </p>
                                            {ticket.assignee.specialization && (
                                                <p className="text-xs text-gray-500 capitalize mt-1">
                                                    {ticket.assignee.specialization.replace('-', ' ')}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                )}

                                {/* Estimated Resolution */}
                                {ticket.slaDeadline && (
                                    <div className="flex justify-between pt-4 border-t border-gray-200">
                                        <span className="font-medium text-gray-600">Est. Resolution</span>
                                        <span className="font-medium text-gray-900 text-right">
                                            {formatDate(ticket.slaDeadline)}
                                        </span>
                                    </div>
                                )}
                            </div>

                            {/* Action Buttons */}
                            <div className="mt-6 pt-6 border-t border-gray-200 space-y-3">
                                <button
                                    onClick={() => navigate('/client/requests')}
                                    className="w-full px-4 py-2 bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 transition-colors"
                                >
                                    View All Tickets
                                </button>
                                {ticket.status === 'closed' && (
                                    <button
                                        onClick={() => navigate('/client/new-request')}
                                        className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
                                    >
                                        Submit New Ticket
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}