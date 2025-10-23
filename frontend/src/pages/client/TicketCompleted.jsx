import { useParams, useNavigate } from 'react-router-dom';
import { useGetTicketByIdQuery } from '../../redux/features/ticketSlice';
import ClientHeader from '../../components/common/ClientHeader';

export default function TicketCompleted() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { data: ticketData, isLoading, error } = useGetTicketByIdQuery(id);

    const ticket = ticketData?.ticket;

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    const calculateResolutionTime = () => {
        if (ticket?.resolvedAt && ticket?.createdAt) {
            const diff = new Date(ticket.resolvedAt) - new Date(ticket.createdAt);
            const hours = Math.floor(diff / (1000 * 60 * 60));
            const days = Math.floor(hours / 24);

            if (days > 0) {
                return `${days} day${days > 1 ? 's' : ''}`;
            }
            return `${hours} hour${hours > 1 ? 's' : ''}`;
        }
        return 'N/A';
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

    if (error || !ticket || ticket.status !== 'closed') {
        return (
            <div className="min-h-screen bg-gray-50">
                <ClientHeader />
                <div className="max-w-7xl mx-auto px-4 py-8">
                    <div className="text-center">
                        <h2 className="text-2xl font-bold text-gray-900 mb-2">Ticket Not Available</h2>
                        <p className="text-gray-600 mb-4">
                            {ticket?.status !== 'closed'
                                ? 'This ticket is not yet closed.'
                                : 'The ticket you\'re looking for doesn\'t exist.'}
                        </p>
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

    // Get the last external comment (resolution summary)
    const resolutionComment = ticket.comments?.filter(c => !c.isInternal).slice(-1)[0];

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            <ClientHeader />

            <main className="flex-grow container mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
                <div className="max-w-4xl mx-auto">
                    {/* Success Header */}
                    <div className="text-center mb-8 lg:mb-12">
                        <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-green-100 mb-4">
                            <svg className="w-12 h-12 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                        <h1 className="text-3xl lg:text-4xl font-bold tracking-tight text-gray-900 mb-3">
                            Service Request Completed
                        </h1>
                        <p className="text-base lg:text-lg text-gray-600 max-w-2xl mx-auto">
                            Your request has been resolved. Here's a summary of the service provided.
                        </p>
                    </div>

                    {/* Resolution Summary Card */}
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden mb-8">
                        <div className="md:flex">
                            {/* Image/Icon Section */}
                            <div className="md:w-1/3 bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center p-8">
                                <div className="text-center">
                                    <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-white/20 backdrop-blur-sm mb-4">
                                        <svg className="w-16 h-16 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                        </svg>
                                    </div>
                                    <p className="text-white text-sm font-medium">Resolved</p>
                                </div>
                            </div>

                            {/* Content Section */}
                            <div className="p-6 md:p-8 flex-1 flex flex-col justify-center">
                                <div className="flex items-start justify-between mb-2">
                                    <h2 className="text-lg font-bold text-gray-900">
                                        Issue Resolved: {ticket.subject}
                                    </h2>
                                    <span className="px-3 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800 whitespace-nowrap ml-2">
                                        Closed
                                    </span>
                                </div>

                                <div className="space-y-3 mb-4">
                                    <div className="flex items-center text-sm text-gray-600">
                                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                        </svg>
                                        <span>Resolved on {formatDate(ticket.closedAt || ticket.resolvedAt)}</span>
                                    </div>
                                    <div className="flex items-center text-sm text-gray-600">
                                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                        <span>Resolution time: {calculateResolutionTime()}</span>
                                    </div>
                                    {ticket.assignee && (
                                        <div className="flex items-center text-sm text-gray-600">
                                            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                            </svg>
                                            <span>Handled by {ticket.assignee.firstname} {ticket.assignee.lastname}</span>
                                        </div>
                                    )}
                                </div>

                                {resolutionComment && (
                                    <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded-r-lg mb-4">
                                        <p className="text-sm font-medium text-gray-900 mb-1">Resolution Summary</p>
                                        <p className="text-sm text-gray-700">{resolutionComment.content}</p>
                                    </div>
                                )}

                                <div className="pt-4 border-t border-gray-200">
                                    <button
                                        onClick={() => navigate(`/client/tickets/${ticket._id}`)}
                                        className="inline-flex items-center gap-2 text-sm font-medium text-blue-600 hover:text-blue-700 transition-colors"
                                    >
                                        <span>View Full Details</span>
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                        </svg>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* What's Next Section */}
                    <div>
                        <h2 className="text-xl font-bold text-center text-gray-900 mb-6">What's Next?</h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            {/* Provide Feedback */}
                            <div className="bg-white p-6 rounded-lg border border-gray-200 text-center flex flex-col">
                                <div className="flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-blue-100 text-blue-600 mx-auto">
                                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                                    </svg>
                                </div>
                                <h3 className="mt-4 text-base font-semibold text-gray-900">Provide Feedback</h3>
                                <p className="mt-2 text-sm text-gray-600 flex-grow">
                                    Let us know how we did. Your feedback helps us improve.
                                </p>
                                <button
                                    onClick={() => navigate(`/client/tickets/${ticket._id}/feedback`)}
                                    className="mt-4 w-full px-4 py-2 bg-blue-600 text-white text-sm font-semibold rounded-lg hover:bg-blue-700 transition-colors"
                                >
                                    Start Survey
                                </button>
                            </div>

                            {/* View Past Requests */}
                            <div className="bg-white p-6 rounded-lg border border-gray-200 text-center flex flex-col">
                                <div className="flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-blue-100 text-blue-600 mx-auto">
                                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                </div>
                                <h3 className="mt-4 text-base font-semibold text-gray-900">View Past Tickets</h3>
                                <p className="mt-2 text-sm text-gray-600 flex-grow">
                                    Access your complete service history at any time.
                                </p>
                                <button
                                    onClick={() => navigate('/client/dashboard')}
                                    className="mt-4 w-full px-4 py-2 bg-blue-100 text-blue-600 text-sm font-semibold rounded-lg hover:bg-blue-200 transition-colors"
                                >
                                    View History
                                </button>
                            </div>

                            {/* Contact Support */}
                            <div className="bg-white p-6 rounded-lg border border-gray-200 text-center flex flex-col">
                                <div className="flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-blue-100 text-blue-600 mx-auto">
                                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" />
                                    </svg>
                                </div>
                                <h3 className="mt-4 text-base font-semibold text-gray-900">Need More Help?</h3>
                                <p className="mt-2 text-sm text-gray-600 flex-grow">
                                    Our support team is here for you. Submit a new request.
                                </p>
                                <button
                                    onClick={() => navigate('/client/new-request')}
                                    className="mt-4 w-full px-4 py-2 bg-blue-100 text-blue-600 text-sm font-semibold rounded-lg hover:bg-blue-200 transition-colors"
                                >
                                    New Request
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Ticket Details Summary */}
                    <div className="mt-8 bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Ticket Summary</h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                            <div className="flex justify-between py-2 border-b border-gray-200">
                                <span className="font-medium text-gray-600">Ticket ID</span>
                                <span className="font-semibold text-gray-900">TKT-{ticket._id.slice(-6).toUpperCase()}</span>
                            </div>
                            <div className="flex justify-between py-2 border-b border-gray-200">
                                <span className="font-medium text-gray-600">Category</span>
                                <span className="font-medium text-gray-900 capitalize">{ticket.category.replace('-', ' ')}</span>
                            </div>
                            <div className="flex justify-between py-2 border-b border-gray-200">
                                <span className="font-medium text-gray-600">Priority</span>
                                <span className="font-medium text-gray-900 capitalize">{ticket.priority}</span>
                            </div>
                            <div className="flex justify-between py-2 border-b border-gray-200">
                                <span className="font-medium text-gray-600">Created</span>
                                <span className="font-medium text-gray-900">{formatDate(ticket.createdAt)}</span>
                            </div>
                            <div className="flex justify-between py-2 border-b border-gray-200">
                                <span className="font-medium text-gray-600">Resolved</span>
                                <span className="font-medium text-gray-900">{formatDate(ticket.resolvedAt)}</span>
                            </div>
                            <div className="flex justify-between py-2 border-b border-gray-200">
                                <span className="font-medium text-gray-600">Status</span>
                                <span className="px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">Closed</span>
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            {/* Footer */}
            <footer className="border-t border-gray-200 mt-auto">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6 text-center text-sm text-gray-600">
                    <p>© 2024 Service Portal. All rights reserved.</p>
                </div>
            </footer>
        </div>
    );
}