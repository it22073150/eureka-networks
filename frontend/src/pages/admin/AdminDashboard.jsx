import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGetTicketStatsQuery, useGetAllTicketsQuery } from '../../redux/features/ticketSlice';
import AdminHeader from '../../components/common/AdminHeader';

export default function AdminDashboard() {
    const navigate = useNavigate();
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('All');
    const [priorityFilter, setPriorityFilter] = useState('All');
    const [dateRange, setDateRange] = useState('');

    // Fetch data
    const { data: statsData, isLoading: statsLoading } = useGetTicketStatsQuery();
    const { data: ticketsData, isLoading: ticketsLoading } = useGetAllTicketsQuery({});

    // Get recent tickets
    const recentTickets = ticketsData?.tickets?.slice(0, 5) || [];

    // Calculate metrics
    const totalTickets = ticketsData?.tickets?.length || 0;
    const openTickets = ticketsData?.tickets?.filter(t => t.status === 'open').length || 0;
    const inProgressTickets = ticketsData?.tickets?.filter(t => t.status === 'in-progress').length || 0;

    // Mock data for metrics (replace with real data when available)
    const uptime = 99.9;
    const avgResponseTime = 2;
    const pendingIssues = openTickets;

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
            'low': 'bg-blue-100 text-blue-800',
            'medium': 'bg-yellow-100 text-yellow-800',
            'high': 'bg-orange-100 text-orange-800',
            'critical': 'bg-red-100 text-red-800'
        };
        return colors[priority] || 'bg-gray-100 text-gray-800';
    };

    const handleSearch = () => {
        // Implement search functionality
        console.log('Search:', { searchQuery, statusFilter, priorityFilter, dateRange });
    };

    const handleTicketClick = (ticketId) => {
        navigate(`/admin/tickets/${ticketId}`);
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <AdminHeader />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Page Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
                    <p className="mt-2 text-gray-600">
                        Welcome back! Here's an overview of your service activities.
                    </p>
                </div>

                {/* Search and Filters */}
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 sm:p-6 mb-8">
                    <div className="space-y-4">
                        {/* Search Bar */}
                        <div className="relative">
                            <svg
                                className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                            </svg>
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search for tickets, reports, or metrics..."
                                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                            />
                        </div>

                        {/* Filters */}
                        <div className="flex flex-col sm:flex-row gap-4">
                            <div className="flex-1">
                                <label className="block text-sm font-medium text-gray-700 mb-1">Status:</label>
                                <select
                                    value={statusFilter}
                                    onChange={(e) => setStatusFilter(e.target.value)}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                >
                                    <option value="All">All</option>
                                    <option value="open">Open</option>
                                    <option value="in-progress">In Progress</option>
                                    <option value="resolved">Resolved</option>
                                    <option value="closed">Closed</option>
                                </select>
                            </div>

                            <div className="flex-1">
                                <label className="block text-sm font-medium text-gray-700 mb-1">Priority:</label>
                                <select
                                    value={priorityFilter}
                                    onChange={(e) => setPriorityFilter(e.target.value)}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                >
                                    <option value="All">All</option>
                                    <option value="low">Low</option>
                                    <option value="medium">Medium</option>
                                    <option value="high">High</option>
                                    <option value="critical">Critical</option>
                                </select>
                            </div>

                            <div className="flex-1">
                                <label className="block text-sm font-medium text-gray-700 mb-1">Date Range:</label>
                                <input
                                    type="date"
                                    value={dateRange}
                                    onChange={(e) => setDateRange(e.target.value)}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                />
                            </div>

                            <div className="flex items-end">
                                <button
                                    onClick={handleSearch}
                                    className="w-full sm:w-auto px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                                >
                                    Search
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Active Tickets Table */}
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-8 overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-200">
                        <h2 className="text-xl font-bold text-gray-900">Active Tickets</h2>
                    </div>

                    {/* Desktop Table */}
                    <div className="hidden lg:block overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50">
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
                                        Priority
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Assigned To
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Last Updated
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {ticketsLoading ? (
                                    <tr>
                                        <td colSpan="6" className="px-6 py-4 text-center text-gray-500">
                                            Loading tickets...
                                        </td>
                                    </tr>
                                ) : recentTickets.length === 0 ? (
                                    <tr>
                                        <td colSpan="6" className="px-6 py-4 text-center text-gray-500">
                                            No tickets found
                                        </td>
                                    </tr>
                                ) : (
                                    recentTickets.map((ticket) => (
                                        <tr 
                                            key={ticket._id} 
                                            onClick={() => handleTicketClick(ticket._id)}
                                            className="hover:bg-gray-50 transition-colors cursor-pointer"
                                        >
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className="text-blue-600 font-medium">
                                                    #{ticket._id.slice(-6).toUpperCase()}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="text-sm font-medium text-gray-900">{ticket.subject}</div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${getStatusColor(ticket.status)}`}>
                                                    {ticket.status.replace('-', ' ')}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${getPriorityColor(ticket.priority)}`}>
                                                    {ticket.priority}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                {ticket.assignee
                                                    ? `${ticket.assignee.firstname} ${ticket.assignee.lastname}`
                                                    : 'Unassigned'}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                {new Date(ticket.updatedAt).toLocaleDateString()}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Mobile Cards */}
                    <div className="lg:hidden p-4 space-y-4">
                        {ticketsLoading ? (
                            <div className="text-center text-gray-500 py-8">Loading tickets...</div>
                        ) : recentTickets.length === 0 ? (
                            <div className="text-center text-gray-500 py-8">No tickets found</div>
                        ) : (
                            recentTickets.map((ticket) => (
                                <div 
                                    key={ticket._id} 
                                    onClick={() => handleTicketClick(ticket._id)}
                                    className="border border-gray-200 rounded-lg p-4 space-y-3 cursor-pointer hover:shadow-md transition-shadow"
                                >
                                    <div className="flex items-start justify-between">
                                        <span className="text-blue-600 font-medium">
                                            #{ticket._id.slice(-6).toUpperCase()
                                            }
                                        </span>
                                        <span className={`px-2 py-1 rounded-full text-xs font-semibold capitalize ${getStatusColor(ticket.status)}`}>
                                            {ticket.status.replace('-', ' ')}
                                        </span>
                                    </div>
                                    <div className="font-medium text-gray-900">{ticket.subject}</div>
                                    <div className="flex items-center justify-between text-sm">
                                        <span className={`px-2 py-1 rounded-full text-xs font-semibold capitalize ${getPriorityColor(ticket.priority)}`}>
                                            {ticket.priority}
                                        </span>
                                        <span className="text-gray-500">
                                            {new Date(ticket.updatedAt).toLocaleDateString()}
                                        </span>
                                    </div>
                                    <div className="text-sm text-gray-600">
                                        Assigned: {ticket.assignee
                                            ? `${ticket.assignee.firstname} ${ticket.assignee.lastname}`
                                            : 'Unassigned'}
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Key Service Metrics */}
                <div className="mb-8">
                    <h2 className="text-xl font-bold text-gray-900 mb-4">Key Service Metrics</h2>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {/* Uptime */}
                        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                            <h3 className="text-sm font-medium text-gray-700 mb-2">Uptime</h3>
                            <div className="text-4xl font-bold text-gray-900 mb-2">{uptime}%</div>
                            <div className="text-sm text-green-600">+0.1% from last month</div>
                        </div>

                        {/* Average Response Time */}
                        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                            <h3 className="text-sm font-medium text-gray-700 mb-2">Average Response Time</h3>
                            <div className="text-4xl font-bold text-gray-900 mb-2">{avgResponseTime} hours</div>
                            <div className="text-sm text-red-600">-10% from last month</div>
                        </div>

                        {/* Pending Issues */}
                        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                            <h3 className="text-sm font-medium text-gray-700 mb-2">Pending Issues</h3>
                            <div className="text-4xl font-bold text-gray-900 mb-2">{pendingIssues}</div>
                            <div className="text-sm text-red-600">-2 from last month</div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}