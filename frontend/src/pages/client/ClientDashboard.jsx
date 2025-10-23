import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { selectCurrentUser } from '../../redux/features/authSlice';
import { useGetAllTicketsQuery } from '../../redux/features/ticketSlice';
import ClientHeader from '../../components/common/ClientHeader';

export default function ClientDashboard() {
    const navigate = useNavigate();
    const user = useSelector(selectCurrentUser);

    // Fetch user's tickets
    const { data: ticketsData, isLoading } = useGetAllTicketsQuery({});

    // Filter tickets for current user
    const userTickets = ticketsData?.tickets?.filter(
        ticket => ticket.createdBy._id === user?._id
    ) || [];

    // Categorize tickets
    const activeTickets = userTickets.filter(t =>
        t.status === 'open' || t.status === 'in-progress'
    );

    // Recent updates (last 3 tickets with updates)
    const recentUpdates = userTickets
        .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
        .slice(0, 3);

    const getStatusColor = (status) => {
        const colors = {
            'open': 'bg-red-100 text-red-800',
            'in-progress': 'bg-yellow-100 text-yellow-800',
            'pending-approval': 'bg-purple-100 text-purple-800',
            'resolved': 'bg-green-100 text-green-800',
            'closed': 'bg-gray-100 text-gray-800'
        };
        return colors[status] || 'bg-gray-100 text-gray-800';
    };

    const getStatusLabel = (status) => {
        const labels = {
            'open': 'Open',
            'in-progress': 'In Progress',
            'pending-approval': 'Pending Approval',
            'resolved': 'Resolved',
            'closed': 'Closed'
        };
        return labels[status] || status;
    };

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString('en-US', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit'
        });
    };

    const handleTicketClick = (ticket) => {
        if (ticket.status === 'closed') {
            navigate(`/client/tickets/${ticket._id}/completed`);
        } else {
            navigate(`/client/tickets/${ticket._id}`);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <ClientHeader />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Welcome Section */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">
                        Welcome back, {user?.firstname}
                    </h1>
                    <p className="mt-1 text-gray-600">
                        Here's a quick overview of your service tickets.
                    </p>
                </div>

                {/* Quick Actions */}
                <div className="mb-8">
                    <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
                    <div className="flex flex-wrap gap-3">
                        <button
                            onClick={() => navigate('/client/new-request')}
                            className="px-6 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors shadow-sm"
                        >
                            Submit New Ticket
                        </button>
                        <button
                            onClick={() => navigate('/client/requests')}
                            className="px-6 py-2.5 bg-white text-blue-600 border border-blue-600 rounded-lg font-medium hover:bg-blue-50 transition-colors"
                        >
                            View Past Tickets
                        </button>
                    </div>
                </div>

                {/* Active Tickets Table */}
                <div className="mb-8">
                    <h2 className="text-lg font-semibold text-gray-900 mb-4">Active Tickets</h2>
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                        {isLoading ? (
                            <div className="p-8 text-center text-gray-500">
                                Loading your tickets...
                            </div>
                        ) : activeTickets.length === 0 ? (
                            <div className="p-8 text-center text-gray-500">
                                You don't have any active tickets
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead className="bg-gray-50 border-b border-gray-200">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Ticket ID
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Subject
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Status
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Last Updated
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {activeTickets.map((ticket) => (
                                            <tr
                                                key={ticket._id}
                                                onClick={() => handleTicketClick(ticket)}
                                                className="hover:bg-gray-50 cursor-pointer transition-colors"
                                            >
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                                    TKT-{ticket._id.slice(-6).toUpperCase()}
                                                </td>
                                                <td className="px-6 py-4 text-sm text-gray-900">
                                                    {ticket.subject}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <span className={`px-3 py-1 text-xs font-medium rounded-full ${getStatusColor(ticket.status)}`}>
                                                        {getStatusLabel(ticket.status)}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                    {formatDate(ticket.updatedAt)}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>

                {/* Recent Updates */}
                <div>
                    <h2 className="text-lg font-semibold text-gray-900 mb-4">Recent Updates</h2>
                    <div className="space-y-4">
                        {isLoading ? (
                            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 text-center text-gray-500">
                                Loading updates...
                            </div>
                        ) : recentUpdates.length === 0 ? (
                            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 text-center text-gray-500">
                                No recent updates
                            </div>
                        ) : (
                            recentUpdates.map((ticket) => (
                                <div
                                    key={ticket._id}
                                    className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow cursor-pointer"
                                    onClick={() => handleTicketClick(ticket)}
                                >
                                    <div className="flex items-start justify-between mb-2">
                                        <h3 className="font-medium text-gray-900">
                                            Update on {ticket.subject}
                                        </h3>
                                        <span className="text-xs text-gray-500">
                                            {formatDate(ticket.updatedAt)}
                                        </span>
                                    </div>
                                    <p className="text-sm text-gray-600 mb-3">
                                        {ticket.description.length > 150
                                            ? `${ticket.description.substring(0, 150)}...`
                                            : ticket.description}
                                    </p>
                                    <div className="flex items-center gap-4 text-xs text-gray-500">
                                        <span>Ticket ID: TKT-{ticket._id.slice(-6).toUpperCase()}</span>
                                        <span className={`px-2 py-1 rounded-full font-medium ${getStatusColor(ticket.status)}`}>
                                            {getStatusLabel(ticket.status)}
                                        </span>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}