import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useGetTicketByIdQuery, useUpdateTicketStatusMutation, useAddCommentMutation } from '../../redux/features/ticketSlice';
import AgentHeader from '../../components/common/AgentHeader';
import toast from 'react-hot-toast';

export default function AgentTicketDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    
    const { data: ticketData, isLoading, error } = useGetTicketByIdQuery(id);
    const [updateStatus, { isLoading: isUpdatingStatus }] = useUpdateTicketStatusMutation();
    const [addComment, { isLoading: isAddingComment }] = useAddCommentMutation();

    const [selectedStatus, setSelectedStatus] = useState('');
    const [customerUpdate, setCustomerUpdate] = useState('');
    const [internalComment, setInternalComment] = useState('');
    const [showStatusDropdown, setShowStatusDropdown] = useState(false);

    const ticket = ticketData?.ticket;

    useEffect(() => {
        if (ticket) {
            setSelectedStatus(ticket.status);
        }
    }, [ticket]);

    const getStatusColor = (status) => {
        const colors = {
            'open': 'bg-blue-100 text-blue-800',
            'in-progress': 'bg-yellow-100 text-yellow-800',
            'resolved': 'bg-green-100 text-green-800',
            'closed': 'bg-gray-100 text-gray-800'
        };
        return colors[status] || 'bg-gray-100 text-gray-800';
    };

    const getPriorityColor = (priority) => {
        const colors = {
            'low': 'bg-green-100 text-green-800',
            'medium': 'bg-orange-100 text-orange-800',
            'high': 'bg-red-100 text-red-800',
            'critical': 'bg-purple-100 text-purple-800'
        };
        return colors[priority] || 'bg-gray-100 text-gray-800';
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

    const handleUpdateStatus = async () => {
        if (selectedStatus === ticket.status) {
            toast.error('Please select a different status');
            return;
        }

        try {
            await updateStatus({ id, status: selectedStatus }).unwrap();
            toast.success('Status updated successfully');
            setShowStatusDropdown(false);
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

    if (isLoading) {
        return (
            <div className="min-h-screen bg-gray-50">
                <AgentHeader />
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
                <AgentHeader />
                <div className="max-w-7xl mx-auto px-4 py-8">
                    <div className="text-center">
                        <h2 className="text-2xl font-bold text-gray-900 mb-2">Ticket Not Found</h2>
                        <p className="text-gray-600 mb-4">The ticket you're looking for doesn't exist or you don't have access to it.</p>
                        <button
                            onClick={() => navigate('/agent/dashboard')}
                            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                        >
                            Back to Dashboard
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    // Filter comments
    const externalComments = ticket.comments?.filter(c => !c.isInternal) || [];
    const internalComments = ticket.comments?.filter(c => c.isInternal) || [];

    return (
        <div className="min-h-screen bg-gray-50">
            <AgentHeader />

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Breadcrumb */}
                <nav className="mb-6 text-sm">
                    <ol className="flex items-center space-x-2">
                        <li>
                            <button
                                onClick={() => navigate('/agent/dashboard')}
                                className="text-gray-500 hover:text-blue-600 transition-colors"
                            >
                                My Tickets
                            </button>
                        </li>
                        <li>
                            <svg className="w-5 h-5 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M7.21 14.77a.75.75 0 01.02-1.06L11.168 10 7.23 6.29a.75.75 0 111.04-1.08l4.5 4.25a.75.75 0 010 1.08l-4.5 4.25a.75.75 0 01-1.06-.02z" clipRule="evenodd" />
                            </svg>
                        </li>
                        <li className="text-gray-700 font-medium">Ticket Details</li>
                    </ol>
                </nav>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Main Content */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Ticket Header */}
                        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                            <div className="flex flex-col sm:flex-row justify-between sm:items-start gap-4 mb-6">
                                <div>
                                    <h1 className="text-3xl font-bold text-gray-900">
                                        Ticket #{ticket._id.slice(-6).toUpperCase()}
                                    </h1>
                                    <p className="text-gray-600 text-sm mt-1">
                                        Submitted by <span className="font-medium text-gray-900">
                                            {ticket.createdBy.firstname} {ticket.createdBy.lastname}
                                        </span> on {formatDateTime(ticket.createdAt)}
                                    </p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className={`px-3 py-1 rounded-full text-sm font-medium capitalize ${getStatusColor(ticket.status)}`}>
                                        {ticket.status.replace('-', ' ')}
                                    </span>
                                    <span className={`px-3 py-1 rounded-full text-sm font-medium capitalize ${getPriorityColor(ticket.priority)}`}>
                                        {ticket.priority}
                                    </span>
                                </div>
                            </div>

                            {/* Ticket Details Grid */}
                            <div className="border-t border-gray-200 pt-6">
                                <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-4 text-sm">
                                    <div>
                                        <dt className="font-medium text-gray-500">Ticket Type</dt>
                                        <dd className="mt-1 text-gray-900 capitalize">{ticket.category.replace('-', ' ')}</dd>
                                    </div>
                                    <div>
                                        <dt className="font-medium text-gray-500">Priority</dt>
                                        <dd className="mt-1 text-gray-900 capitalize font-semibold">{ticket.priority}</dd>
                                    </div>
                                    <div>
                                        <dt className="font-medium text-gray-500">Status</dt>
                                        <dd className="mt-1 text-gray-900 capitalize">{ticket.status.replace('-', ' ')}</dd>
                                    </div>
                                    <div>
                                        <dt className="font-medium text-gray-500">Submission Date</dt>
                                        <dd className="mt-1 text-gray-900">{new Date(ticket.createdAt).toLocaleDateString()}</dd>
                                    </div>
                                    <div>
                                        <dt className="font-medium text-gray-500">Last Updated</dt>
                                        <dd className="mt-1 text-gray-900">{new Date(ticket.updatedAt).toLocaleDateString()}</dd>
                                    </div>
                                    {ticket.attachments && ticket.attachments.length > 0 && (
                                        <div>
                                            <dt className="font-medium text-gray-500">Attachments</dt>
                                            <dd className="mt-1">
                                                <button className="text-blue-600 hover:text-blue-700 font-medium">
                                                    {ticket.attachments.length} file{ticket.attachments.length !== 1 ? 's' : ''} attached
                                                </button>
                                            </dd>
                                        </div>
                                    )}
                                </dl>
                            </div>

                            {/* Description */}
                            <div className="mt-6 pt-6 border-t border-gray-200">
                                <h3 className="text-lg font-semibold text-gray-900 mb-2">Subject</h3>
                                <p className="text-gray-900 font-medium mb-4">{ticket.subject}</p>
                                
                                <h3 className="text-lg font-semibold text-gray-900 mb-2">Description</h3>
                                <p className="text-gray-700 whitespace-pre-wrap">{ticket.description}</p>
                            </div>

                            {/* Attachments */}
                            {ticket.attachments && ticket.attachments.length > 0 && (
                                <div className="mt-6 pt-6 border-t border-gray-200">
                                    <h4 className="font-semibold text-gray-900 mb-3">Attachments</h4>
                                    <div className="space-y-2">
                                        {ticket.attachments.map((file, index) => (
                                            <a
                                                key={index}
                                                href={file.url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="flex items-center gap-2 text-blue-600 hover:text-blue-700 p-2 hover:bg-blue-50 rounded transition-colors"
                                            >
                                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                                                </svg>
                                                {file.filename || `Attachment ${index + 1}`}
                                            </a>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Communication History */}
                        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
                            <div className="p-6">
                                <h2 className="text-xl font-bold text-gray-900">Communication History</h2>
                            </div>

                            <div className="border-t border-gray-200">
                                {externalComments.length === 0 && internalComments.length === 0 ? (
                                    <div className="p-8 text-center text-gray-500">
                                        No comments yet. Be the first to add an update!
                                    </div>
                                ) : (
                                    <ul className="divide-y divide-gray-200">
                                        {[...externalComments, ...internalComments]
                                            .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
                                            .map((comment, index) => (
                                                <li key={comment._id || index} className="p-6">
                                                    <div className="flex space-x-3">
                                                        <div className="flex-shrink-0">
                                                            <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white font-medium">
                                                                {comment.author.firstname?.[0]}{comment.author.lastname?.[0]}
                                                            </div>
                                                        </div>
                                                        <div className="min-w-0 flex-1">
                                                            <div>
                                                                <div className="flex items-center gap-x-2">
                                                                    <p className="text-sm font-semibold text-gray-900">
                                                                        {comment.author.role === 'agent' ? 'Agent: ' : 
                                                                         comment.author.role === 'admin' ? 'Admin: ' : 
                                                                         'Customer: '}
                                                                        {comment.author.firstname} {comment.author.lastname}
                                                                    </p>
                                                                    {comment.isInternal ? (
                                                                        <span className="inline-flex items-center rounded-md bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600">
                                                                            Internal Comment
                                                                        </span>
                                                                    ) : (
                                                                        <span className="inline-flex items-center rounded-md bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-600">
                                                                            Customer Update
                                                                        </span>
                                                                    )}
                                                                </div>
                                                                <p className="mt-0.5 text-sm text-gray-500">
                                                                    {formatDateTime(comment.createdAt)}
                                                                </p>
                                                            </div>
                                                            <div className="mt-2 text-sm text-gray-700">
                                                                <p className="whitespace-pre-wrap">{comment.content}</p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </li>
                                            ))}
                                    </ul>
                                )}
                            </div>
                        </div>

                        {/* Add Comment Section */}
                        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
                            <div className="p-6">
                                <h2 className="text-xl font-bold text-gray-900">Add a Comment</h2>
                            </div>
                            <div className="border-t border-gray-200 p-6">
                                <div className="flex items-start space-x-4">
                                    <div className="flex-shrink-0">
                                        <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white font-medium">
                                            {ticket.assignee?.firstname?.[0]}{ticket.assignee?.lastname?.[0]}
                                        </div>
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <textarea
                                            value={customerUpdate}
                                            onChange={(e) => setCustomerUpdate(e.target.value)}
                                            placeholder="Add your comment for the customer..."
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                                            rows="4"
                                        />
                                        <div className="flex justify-end mt-3">
                                            <button
                                                onClick={handleSendCustomerUpdate}
                                                disabled={isAddingComment || !customerUpdate.trim()}
                                                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-colors"
                                            >
                                                {isAddingComment ? 'Posting...' : 'Post'}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6 lg:sticky lg:top-8 self-start">
                        {/* Update Status */}
                        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                            <h3 className="text-lg font-semibold text-gray-900 mb-4">Update Status</h3>
                            <div className="space-y-4">
                                <div className="relative">
                                    <button
                                        onClick={() => setShowStatusDropdown(!showStatusDropdown)}
                                        className="w-full flex items-center justify-between px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors"
                                    >
                                        <span className="text-sm font-medium text-gray-700 capitalize">
                                            {selectedStatus.replace('-', ' ')}
                                        </span>
                                        <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                        </svg>
                                    </button>
                                    
                                    {showStatusDropdown && (
                                        <div className="absolute z-10 mt-2 w-full bg-white rounded-lg shadow-lg border border-gray-200">
                                            <div className="py-1">
                                                {['open', 'in-progress', 'resolved', 'closed'].map((status) => (
                                                    <button
                                                        key={status}
                                                        onClick={() => {
                                                            setSelectedStatus(status);
                                                            setShowStatusDropdown(false);
                                                        }}
                                                        className={`block w-full text-left px-4 py-2 text-sm hover:bg-gray-50 capitalize ${
                                                            selectedStatus === status ? 'bg-blue-50 text-blue-600 font-medium' : 'text-gray-700'
                                                        }`}
                                                    >
                                                        {status.replace('-', ' ')}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                                
                                <button
                                    onClick={handleUpdateStatus}
                                    disabled={isUpdatingStatus || selectedStatus === ticket.status}
                                    className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-colors"
                                >
                                    {isUpdatingStatus ? 'Updating...' : 'Update Status'}
                                </button>
                            </div>
                        </div>

                        {/* Customer Information */}
                        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                            <h3 className="text-lg font-semibold text-gray-900 mb-4">Customer Information</h3>
                            <div className="space-y-3 text-sm">
                                <div>
                                    <p className="text-gray-500 mb-1">Name</p>
                                    <p className="font-medium text-gray-900">
                                        {ticket.createdBy.firstname} {ticket.createdBy.lastname}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-gray-500 mb-1">Email</p>
                                    <a href={`mailto:${ticket.createdBy.email}`} className="text-blue-600 hover:text-blue-700">
                                        {ticket.createdBy.email}
                                    </a>
                                </div>
                                {ticket.createdBy.contactNumber && (
                                    <div>
                                        <p className="text-gray-500 mb-1">Phone</p>
                                        <a href={`tel:${ticket.createdBy.contactNumber}`} className="text-blue-600 hover:text-blue-700">
                                            {ticket.createdBy.contactNumber}
                                        </a>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Internal Notes */}
                        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                            <h3 className="text-lg font-semibold text-gray-900 mb-4">Internal Notes</h3>
                            <textarea
                                value={internalComment}
                                onChange={(e) => setInternalComment(e.target.value)}
                                placeholder="Add internal notes (not visible to customer)..."
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none text-sm"
                                rows="4"
                            />
                            <button
                                onClick={handleAddInternalComment}
                                disabled={isAddingComment || !internalComment.trim()}
                                className="mt-3 w-full px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-colors"
                            >
                                {isAddingComment ? 'Adding...' : 'Add Internal Note'}
                            </button>
                        </div>

                        {/* Quick Actions */}
                        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                            <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
                            <div className="space-y-2">
                                <button
                                    onClick={() => navigate('/agent/dashboard')}
                                    className="w-full px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 font-medium transition-colors text-sm"
                                >
                                    Back to Dashboard
                                </button>
                                {ticket.status === 'resolved' && (
                                    <button
                                        onClick={() => {
                                            setSelectedStatus('closed');
                                            handleUpdateStatus();
                                        }}
                                        className="w-full px-4 py-2 text-white bg-green-600 rounded-lg hover:bg-green-700 font-medium transition-colors text-sm"
                                    >
                                        Close Ticket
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