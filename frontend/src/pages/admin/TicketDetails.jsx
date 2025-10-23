import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useGetTicketByIdQuery, useUpdateTicketStatusMutation, useAddCommentMutation, useUpdateTicketMutation } from '../../redux/features/ticketSlice';
import AdminHeader from '../../components/common/AdminHeader';
import toast from 'react-hot-toast';

export default function TicketDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    
    const { data: ticketData, isLoading, error } = useGetTicketByIdQuery(id);
    const [updateStatus, { isLoading: isUpdatingStatus }] = useUpdateTicketStatusMutation();
    const [addComment, { isLoading: isAddingComment }] = useAddCommentMutation();
    const [updateTicket, { isLoading: isUpdatingTicket }] = useUpdateTicketMutation();

    const [selectedStatus, setSelectedStatus] = useState('');
    const [customerUpdate, setCustomerUpdate] = useState('');
    const [internalComment, setInternalComment] = useState('');
    const [resolutionNotes, setResolutionNotes] = useState('');
    const [notifyCustomer, setNotifyCustomer] = useState(true);

    const ticket = ticketData?.ticket;

    useEffect(() => {
        if (ticket) {
            setSelectedStatus(ticket.status);
        }
    }, [ticket]);

    const getStatusColor = (status) => {
        const colors = {
            'open': 'bg-green-100 text-green-800',
            'in-progress': 'bg-yellow-100 text-yellow-800',
            'resolved': 'bg-blue-100 text-blue-800',
            'closed': 'bg-gray-100 text-gray-800'
        };
        return colors[status] || 'bg-gray-100 text-gray-800';
    };

    const getPriorityColor = (priority) => {
        const colors = {
            'low': 'text-blue-600',
            'medium': 'text-yellow-600',
            'high': 'text-orange-600',
            'critical': 'text-red-600'
        };
        return colors[priority] || 'text-gray-600';
    };

    const handleUpdateStatus = async () => {
        try {
            await updateStatus({ id, status: selectedStatus }).unwrap();
            toast.success('Ticket status updated successfully');
        } catch (error) {
            toast.error(error?.data?.message || 'Failed to update status');
        }
    };

    const handleSendCustomerUpdate = async () => {
        if (!customerUpdate.trim()) {
            toast.error('Please enter an update message');
            return;
        }

        try {
            await addComment({ 
                id, 
                content: customerUpdate.trim(),
                isInternal: false 
            }).unwrap();
            
            setCustomerUpdate('');
            toast.success('Update sent to customer');
        } catch (error) {
            toast.error(error?.data?.message || 'Failed to send update');
        }
    };

    const handleAddInternalComment = async () => {
        if (!internalComment.trim()) {
            toast.error('Please enter a comment');
            return;
        }

        try {
            await addComment({ 
                id, 
                content: internalComment.trim(),
                isInternal: true 
            }).unwrap();
            
            setInternalComment('');
            toast.success('Internal comment added');
        } catch (error) {
            toast.error(error?.data?.message || 'Failed to add comment');
        }
    };

    const handleUpdateTicket = async () => {
        try {
            const updates = {};
            if (resolutionNotes.trim()) {
                updates.resolutionNotes = resolutionNotes.trim();
            }

            await updateTicket({ id, ...updates }).unwrap();
            toast.success('Ticket updated successfully');
        } catch (error) {
            toast.error(error?.data?.message || 'Failed to update ticket');
        }
    };

    const handleCloseTicket = async () => {
        try {
            await updateStatus({ id, status: 'closed' }).unwrap();
            toast.success('Ticket closed successfully');
            navigate('/admin/tickets');
        } catch (error) {
            toast.error(error?.data?.message || 'Failed to close ticket');
        }
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-gray-50">
                <AdminHeader />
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
                <AdminHeader />
                <div className="max-w-7xl mx-auto px-4 py-8">
                    <div className="text-center">
                        <h2 className="text-2xl font-bold text-gray-900 mb-2">Ticket Not Found</h2>
                        <p className="text-gray-600 mb-4">The ticket you're looking for doesn't exist.</p>
                        <button
                            onClick={() => navigate('/admin/dashboard')}
                            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                        >
                            Back to Dashboard
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <AdminHeader />

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Main Content */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Ticket Header */}
                        <div className="bg-white p-6 rounded-lg shadow-sm">
                            <div className="flex flex-col sm:flex-row justify-between sm:items-start gap-4 mb-6">
                                <div>
                                    <h2 className="text-2xl font-bold tracking-tight text-gray-900">
                                        Ticket #{ticket._id.slice(-6).toUpperCase()}: {ticket.subject}
                                    </h2>
                                    <p className="text-gray-600 text-sm mt-1">
                                        Reported by <span className="font-medium text-gray-900">
                                            {ticket.createdBy.firstname} {ticket.createdBy.lastname}
                                        </span> on {new Date(ticket.createdAt).toLocaleDateString()}
                                    </p>
                                </div>
                                <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium capitalize ${getStatusColor(ticket.status)}`}>
                                    {ticket.status.replace('-', ' ')}
                                </span>
                            </div>

                            {/* Ticket Details */}
                            <div className="border-t border-gray-200 pt-6">
                                <h3 className="text-lg font-semibold mb-4">Ticket Details</h3>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4 text-sm">
                                    <div className="flex justify-between border-b border-gray-200 py-2">
                                        <span className="text-gray-600">Priority</span>
                                        <span className={`font-medium capitalize ${getPriorityColor(ticket.priority)}`}>
                                            {ticket.priority}
                                        </span>
                                    </div>
                                    <div className="flex justify-between border-b border-gray-200 py-2">
                                        <span className="text-gray-600">Assigned To</span>
                                        <span className="font-medium">
                                            {ticket.assignee 
                                                ? `${ticket.assignee.firstname} ${ticket.assignee.lastname}`
                                                : 'Unassigned'}
                                        </span>
                                    </div>
                                    <div className="flex justify-between border-b border-gray-200 py-2">
                                        <span className="text-gray-600">Category</span>
                                        <span className="font-medium capitalize">
                                            {ticket.category.replace('-', ' ')}
                                        </span>
                                    </div>
                                    <div className="flex justify-between border-b border-gray-200 py-2">
                                        <span className="text-gray-600">Created</span>
                                        <span className="font-medium">
                                            {new Date(ticket.createdAt).toLocaleString()}
                                        </span>
                                    </div>
                                </div>

                                {/* Description */}
                                <div className="mt-6">
                                    <h4 className="font-semibold text-gray-900 mb-2">Description</h4>
                                    <p className="text-gray-700 whitespace-pre-wrap">{ticket.description}</p>
                                </div>

                                {/* Attachments */}
                                {ticket.attachments && ticket.attachments.length > 0 && (
                                    <div className="mt-6">
                                        <h4 className="font-semibold text-gray-900 mb-2">Attachments</h4>
                                        <div className="space-y-2">
                                            {ticket.attachments.map((file, index) => (
                                                <a
                                                    key={index}
                                                    href={file.url}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="flex items-center gap-2 text-blue-600 hover:text-blue-700"
                                                >
                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                                                    </svg>
                                                    {file.filename}
                                                </a>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Status History */}
                        <div className="bg-white p-6 rounded-lg shadow-sm">
                            <h3 className="text-lg font-semibold mb-4">Status History</h3>
                            <div className="relative pl-8 border-l-2 border-gray-200 space-y-6">
                                {ticket.status !== 'open' && (
                                    <div className="relative">
                                        <div className="absolute -left-[2rem] top-1.5 flex items-center justify-center bg-blue-600 text-white rounded-full w-8 h-8">
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                                            </svg>
                                        </div>
                                        <p className="font-medium capitalize">Status Updated to {ticket.status.replace('-', ' ')}</p>
                                        <p className="text-sm text-gray-600 mt-1">
                                            {new Date(ticket.updatedAt).toLocaleString()}
                                        </p>
                                    </div>
                                )}
                                
                                {ticket.assignee && (
                                    <div className="relative">
                                        <div className="absolute -left-[2rem] top-1.5 flex items-center justify-center bg-gray-200 rounded-full w-8 h-8">
                                            <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                            </svg>
                                        </div>
                                        <p className="font-medium">
                                            Assigned to {ticket.assignee.firstname} {ticket.assignee.lastname}
                                        </p>
                                        <p className="text-sm text-gray-600 mt-1">
                                            {ticket.assignedAt ? new Date(ticket.assignedAt).toLocaleString() : 'N/A'}
                                        </p>
                                    </div>
                                )}

                                <div className="relative">
                                    <div className="absolute -left-[2rem] top-1.5 flex items-center justify-center bg-gray-200 rounded-full w-8 h-8">
                                        <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
                                        </svg>
                                    </div>
                                    <p className="font-medium">Ticket Created</p>
                                    <p className="text-sm text-gray-600 mt-1">
                                        {new Date(ticket.createdAt).toLocaleString()}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Comments Section */}
                        {ticket.comments && ticket.comments.length > 0 && (
                            <div className="bg-white p-6 rounded-lg shadow-sm">
                                <h3 className="text-lg font-semibold mb-4">Comments</h3>
                                <div className="space-y-4">
                                    {ticket.comments.map((comment, index) => (
                                        <div key={comment._id || index} className="border-l-4 border-blue-500 pl-4 py-2">
                                            <div className="flex items-center justify-between mb-1">
                                                <span className="font-medium text-gray-900">
                                                    {comment.author.firstname} {comment.author.lastname}
                                                    {comment.isInternal && (
                                                        <span className="ml-2 text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded">
                                                            Internal
                                                        </span>
                                                    )}
                                                </span>
                                                <span className="text-sm text-gray-500">
                                                    {new Date(comment.createdAt).toLocaleString()}
                                                </span>
                                            </div>
                                            <p className="text-gray-700">{comment.content}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Internal Comments */}
                        <div className="bg-white p-6 rounded-lg shadow-sm">
                            <h3 className="text-lg font-semibold mb-4">Internal Comments</h3>
                            <textarea
                                value={internalComment}
                                onChange={(e) => setInternalComment(e.target.value)}
                                className="w-full min-h-32 p-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                placeholder="Add internal comments for team collaboration..."
                            />
                            <button
                                onClick={handleAddInternalComment}
                                disabled={isAddingComment}
                                className="mt-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 disabled:opacity-50"
                            >
                                {isAddingComment ? 'Adding...' : 'Add Comment'}
                            </button>
                        </div>

                        {/* Resolution Notes */}
                        <div className="bg-white p-6 rounded-lg shadow-sm">
                            <h3 className="text-lg font-semibold mb-4">Resolution Notes</h3>
                            <textarea
                                value={resolutionNotes}
                                onChange={(e) => setResolutionNotes(e.target.value)}
                                className="w-full min-h-[120px] p-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                placeholder="Detail the steps taken to resolve the issue..."
                            />
                        </div>

                        {/* Action Buttons */}
                        <div className="flex justify-end gap-4 pt-2">
                            <button
                                onClick={handleUpdateTicket}
                                disabled={isUpdatingTicket}
                                className="px-6 py-2 rounded-lg text-sm font-semibold bg-gray-200 hover:bg-gray-300 transition-colors disabled:opacity-50"
                            >
                                {isUpdatingTicket ? 'Updating...' : 'Update Ticket'}
                            </button>
                            <button
                                onClick={handleCloseTicket}
                                disabled={isUpdatingStatus}
                                className="flex items-center gap-2 px-6 py-2 rounded-lg text-sm font-semibold text-white bg-green-600 hover:bg-green-700 transition-colors disabled:opacity-50"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                Close Ticket
                            </button>
                        </div>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6 lg:sticky lg:top-8 self-start">
                        {/* Update Status */}
                        <div className="bg-white p-6 rounded-lg shadow-sm">
                            <h3 className="text-lg font-semibold mb-4">Update Status</h3>
                            <div className="space-y-4">
                                <div>
                                    <label className="text-sm font-medium text-gray-700" htmlFor="status-update">
                                        New Status
                                    </label>
                                    <select
                                        id="status-update"
                                        value={selectedStatus}
                                        onChange={(e) => setSelectedStatus(e.target.value)}
                                        className="mt-1 w-full p-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    >
                                        <option value="open">Open</option>
                                        <option value="in-progress">In Progress</option>
                                        <option value="resolved">Resolved</option>
                                        <option value="closed">Closed</option>
                                    </select>
                                </div>
                                <button
                                    onClick={handleUpdateStatus}
                                    disabled={isUpdatingStatus || selectedStatus === ticket.status}
                                    className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {isUpdatingStatus ? 'Updating...' : 'Update Status'}
                                </button>
                            </div>
                        </div>

                        {/* Send Customer Update */}
                        <div className="bg-white p-6 rounded-lg shadow-sm">
                            <h3 className="text-lg font-semibold mb-4">Send Customer Update</h3>
                            <div className="space-y-4">
                                <textarea
                                    value={customerUpdate}
                                    onChange={(e) => setCustomerUpdate(e.target.value)}
                                    className="w-full min-h-40 p-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    placeholder={`Enter update for ${ticket.createdBy.firstname} ${ticket.createdBy.lastname}...`}
                                />
                                <div className="flex items-center justify-between">
                                    <label className="flex items-center space-x-2 text-sm text-gray-700">
                                        <input
                                            type="checkbox"
                                            checked={notifyCustomer}
                                            onChange={(e) => setNotifyCustomer(e.target.checked)}
                                            className="rounded text-blue-600 focus:ring-blue-500"
                                        />
                                        <span>Notify customer via email</span>
                                    </label>
                                    <button
                                        onClick={handleSendCustomerUpdate}
                                        disabled={isAddingComment}
                                        className="px-5 py-2 rounded-lg text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50"
                                    >
                                        {isAddingComment ? 'Sending...' : 'Send'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}