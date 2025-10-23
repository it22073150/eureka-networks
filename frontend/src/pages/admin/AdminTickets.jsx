import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGetAllTicketsQuery } from '../../redux/features/ticketSlice';
import AdminHeader from '../../components/common/AdminHeader';

export default function AdminTickets() {
    const navigate = useNavigate();
    const [searchQuery, setSearchQuery] = useState('');
    const [activeTab, setActiveTab] = useState('all');
    
    // Fetch all tickets
    const { data: ticketsData, isLoading } = useGetAllTicketsQuery({});
    
    const allTickets = ticketsData?.tickets || [];

    // Filter tickets based on active tab and search
    const filteredTickets = useMemo(() => {
        let tickets = allTickets;

        // Filter by tab
        if (activeTab !== 'all') {
            tickets = tickets.filter(ticket => ticket.status === activeTab);
        }

        // Filter by search query
        if (searchQuery.trim()) {
            const query = searchQuery.toLowerCase();
            tickets = tickets.filter(ticket => 
                ticket._id.toLowerCase().includes(query) ||
                ticket.subject.toLowerCase().includes(query) ||
                ticket.createdBy?.firstname?.toLowerCase().includes(query) ||
                ticket.createdBy?.lastname?.toLowerCase().includes(query)
            );
        }

        return tickets;
    }, [allTickets, activeTab, searchQuery]);

    // Calculate ticket counts for tabs
    const ticketCounts = useMemo(() => ({
        all: allTickets.length,
        open: allTickets.filter(t => t.status === 'open').length,
        'in-progress': allTickets.filter(t => t.status === 'in-progress').length,
        closed: allTickets.filter(t => t.status === 'closed').length
    }), [allTickets]);

    const tabs = [
        { id: 'all', label: 'All Tickets', count: ticketCounts.all },
        { id: 'open', label: 'Open', count: ticketCounts.open },
        { id: 'in-progress', label: 'In Progress', count: ticketCounts['in-progress'] },
        { id: 'closed', label: 'Closed', count: ticketCounts.closed }
    ];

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
            'medium': 'bg-yellow-100 text-yellow-800',
            'high': 'bg-orange-100 text-orange-800',
            'critical': 'bg-red-100 text-red-800'
        };
        return colors[priority] || 'bg-gray-100 text-gray-800';
    };

    const calculateSLA = (createdAt, slaDeadline) => {
        if (!slaDeadline) return 0;
        
        const now = new Date();
        const created = new Date(createdAt);
        const deadline = new Date(slaDeadline);
        
        const totalTime = deadline - created;
        const elapsedTime = now - created;
        const percentage = Math.min(100, Math.max(0, (elapsedTime / totalTime) * 100));
        
        return Math.round(percentage);
    };

    const getSLAColor = (percentage) => {
        if (percentage >= 80) return 'bg-red-500';
        if (percentage >= 50) return 'bg-yellow-500';
        return 'bg-blue-500';
    };

    const handleTicketClick = (ticketId) => {
        navigate(`/admin/tickets/${ticketId}`);
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <AdminHeader />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Page Header */}
                <div className="mb-6">
                    <h2 className="text-3xl font-bold text-gray-900">Tickets</h2>
                    <p className="mt-1 text-gray-600">Manage and track all incoming support requests.</p>
                </div>

                {/* Search Bar */}
                <div className="mb-6">
                    <div className="relative">
                        <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                            <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                            </svg>
                        </div>
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search tickets..."
                            className="block w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                        />
                    </div>
                </div>

                {/* Tabs */}
                <div className="mb-6 border-b border-gray-200">
                    <nav className="-mb-px flex space-x-8" aria-label="Tabs">
                        {tabs.map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`
                                    whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors
                                    ${activeTab === tab.id
                                        ? 'border-blue-600 text-blue-600'
                                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                    }
                                `}
                            >
                                {tab.label}
                                <span className={`
                                    ml-2 py-0.5 px-2 rounded-full text-xs font-medium
                                    ${activeTab === tab.id
                                        ? 'bg-blue-100 text-blue-600'
                                        : 'bg-gray-100 text-gray-600'
                                    }
                                `}>
                                    {tab.count}
                                </span>
                            </button>
                        ))}
                    </nav>
                </div>

                {/* Tickets Table */}
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                    {/* Desktop Table */}
                    <div className="hidden lg:block overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Ticket ID
                                    </th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Subject
                                    </th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Status
                                    </th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Priority
                                    </th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Assigned To
                                    </th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Created Date
                                    </th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        SLA
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {isLoading ? (
                                    <tr>
                                        <td colSpan="7" className="px-6 py-8 text-center text-gray-500">
                                            Loading tickets...
                                        </td>
                                    </tr>
                                ) : filteredTickets.length === 0 ? (
                                    <tr>
                                        <td colSpan="7" className="px-6 py-8 text-center text-gray-500">
                                            No tickets found
                                        </td>
                                    </tr>
                                ) : (
                                    filteredTickets.map((ticket) => {
                                        const slaPercentage = calculateSLA(ticket.createdAt, ticket.slaDeadline);
                                        return (
                                            <tr
                                                key={ticket._id}
                                                onClick={() => handleTicketClick(ticket._id)}
                                                className="hover:bg-gray-50 cursor-pointer transition-colors"
                                            >
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                                    #{ticket._id.slice(-6).toUpperCase()}
                                                </td>
                                                <td className="px-6 py-4 text-sm text-gray-900">
                                                    <div className="max-w-xs truncate">{ticket.subject}</div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm">
                                                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full capitalize ${getStatusColor(ticket.status)}`}>
                                                        {ticket.status.replace('-', ' ')}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm">
                                                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full capitalize ${getPriorityColor(ticket.priority)}`}>
                                                        {ticket.priority}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                    {ticket.assignee
                                                        ? `${ticket.assignee.firstname} ${ticket.assignee.lastname}`
                                                        : 'Unassigned'}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                    {new Date(ticket.createdAt).toLocaleDateString()}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm">
                                                    <div className="flex items-center gap-2">
                                                        <div className="w-24 h-2 rounded-full bg-gray-200">
                                                            <div
                                                                className={`h-2 rounded-full ${getSLAColor(slaPercentage)}`}
                                                                style={{ width: `${slaPercentage}%` }}
                                                            />
                                                        </div>
                                                        <span className="text-gray-900 font-medium">{slaPercentage}%</span>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Mobile Cards */}
                    <div className="lg:hidden">
                        {isLoading ? (
                            <div className="p-8 text-center text-gray-500">Loading tickets...</div>
                        ) : filteredTickets.length === 0 ? (
                            <div className="p-8 text-center text-gray-500">No tickets found</div>
                        ) : (
                            <div className="divide-y divide-gray-200">
                                {filteredTickets.map((ticket) => {
                                    const slaPercentage = calculateSLA(ticket.createdAt, ticket.slaDeadline);
                                    return (
                                        <div
                                            key={ticket._id}
                                            onClick={() => handleTicketClick(ticket._id)}
                                            className="p-4 hover:bg-gray-50 cursor-pointer transition-colors"
                                        >
                                            <div className="flex items-start justify-between mb-2">
                                                <span className="text-sm font-medium text-gray-900">
                                                    #{ticket._id.slice(-6).toUpperCase()}
                                                </span>
                                                <span className={`px-2 py-1 text-xs font-semibold rounded-full capitalize ${getStatusColor(ticket.status)}`}>
                                                    {ticket.status.replace('-', ' ')}
                                                </span>
                                            </div>
                                            <h3 className="text-sm font-medium text-gray-900 mb-2">{ticket.subject}</h3>
                                            <div className="flex items-center gap-2 mb-2">
                                                <span className={`px-2 py-1 text-xs font-semibold rounded-full capitalize ${getPriorityColor(ticket.priority)}`}>
                                                    {ticket.priority}
                                                </span>
                                                <span className="text-xs text-gray-500">
                                                    {new Date(ticket.createdAt).toLocaleDateString()}
                                                </span>
                                            </div>
                                            <div className="text-xs text-gray-500 mb-2">
                                                Assigned: {ticket.assignee
                                                    ? `${ticket.assignee.firstname} ${ticket.assignee.lastname}`
                                                    : 'Unassigned'}
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <span className="text-xs text-gray-500">SLA:</span>
                                                <div className="flex-1 h-2 rounded-full bg-gray-200">
                                                    <div
                                                        className={`h-2 rounded-full ${getSLAColor(slaPercentage)}`}
                                                        style={{ width: `${slaPercentage}%` }}
                                                    />
                                                </div>
                                                <span className="text-xs font-medium text-gray-900">{slaPercentage}%</span>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>

                {/* Pagination */}
                {filteredTickets.length > 0 && (
                    <div className="mt-6 flex items-center justify-between">
                        <div className="text-sm text-gray-700">
                            Showing <span className="font-medium">1</span> to <span className="font-medium">{Math.min(filteredTickets.length, 10)}</span> of{' '}
                            <span className="font-medium">{filteredTickets.length}</span> results
                        </div>
                        <div className="flex gap-2">
                            <button className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed">
                                Previous
                            </button>
                            <button className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50">
                                Next
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}