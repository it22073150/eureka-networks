import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { selectCurrentUser } from '../../redux/features/authSlice';
import { useGetAllTicketsQuery } from '../../redux/features/ticketSlice';
import ClientHeader from '../../components/common/ClientHeader';

export default function Tickets() {
    const navigate = useNavigate();
    const user = useSelector(selectCurrentUser);
    const { data: ticketsData, isLoading } = useGetAllTicketsQuery({});

    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [dateFilter, setDateFilter] = useState('all');
    const [categoryFilter, setCategoryFilter] = useState('all');
    const [showStatusDropdown, setShowStatusDropdown] = useState(false);
    const [showDateDropdown, setShowDateDropdown] = useState(false);
    const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);

    // Filter tickets for current user
    const userTickets = useMemo(() => {
        return ticketsData?.tickets?.filter(
            ticket => ticket.createdBy._id === user?._id
        ) || [];
    }, [ticketsData?.tickets, user?._id]);

    // Apply filters
    const filteredTickets = useMemo(() => {
        let tickets = [...userTickets];

        // Search filter
        if (searchQuery.trim()) {
            const query = searchQuery.toLowerCase();
            tickets = tickets.filter(ticket =>
                ticket._id.toLowerCase().includes(query) ||
                ticket.subject.toLowerCase().includes(query) ||
                ticket.description.toLowerCase().includes(query) ||
                ticket.category.toLowerCase().includes(query)
            );
        }

        // Status filter
        if (statusFilter !== 'all') {
            tickets = tickets.filter(ticket => ticket.status === statusFilter);
        }

        // Category filter
        if (categoryFilter !== 'all') {
            tickets = tickets.filter(ticket => ticket.category === categoryFilter);
        }

        // Date filter
        if (dateFilter !== 'all') {
            const now = new Date();
            tickets = tickets.filter(ticket => {
                const createdDate = new Date(ticket.createdAt);
                const diffDays = Math.floor((now - createdDate) / (1000 * 60 * 60 * 24));

                switch (dateFilter) {
                    case 'last7days':
                        return diffDays <= 7;
                    case 'last30days':
                        return diffDays <= 30;
                    case 'last90days':
                        return diffDays <= 90;
                    default:
                        return true;
                }
            });
        }

        // Sort by date (newest first)
        tickets.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

        return tickets;
    }, [userTickets, searchQuery, statusFilter, dateFilter, categoryFilter]);

    const getStatusColor = (status) => {
        const colors = {
            'open': 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300',
            'in-progress': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300',
            'resolved': 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300',
            'closed': 'bg-gray-100 text-gray-800 dark:bg-gray-900/50 dark:text-gray-300'
        };
        return colors[status] || 'bg-gray-100 text-gray-800';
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

    const categories = [
        { value: 'network-issue', label: 'Network Issue' },
        { value: 'equipment-maintenance', label: 'Equipment Maintenance' },
        { value: 'software-bug', label: 'Software Bug' },
        { value: 'access-request', label: 'Access Request' },
        { value: 'other', label: 'Other' }
    ];

    return (
        <div className="min-h-screen bg-gray-50">
            <ClientHeader />

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Page Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold tracking-tight text-gray-900">Past Tickets</h1>
                    <p className="mt-2 text-sm text-gray-600">
                        Review and manage your previously submitted service tickets.
                    </p>
                </div>

                {/* Search and Filters */}
                <div className="mb-6 space-y-4">
                    <div className="flex flex-col sm:flex-row gap-4">
                        {/* Search Input */}
                        <div className="relative flex-1">
                            <svg
                                className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                                />
                            </svg>
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search by ticket ID or keyword"
                                className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                            />
                        </div>

                        {/* Filter Buttons */}
                        <div className="flex items-center gap-2">
                            {/* Status Filter */}
                            <div className="relative">
                                <button
                                    onClick={() => {
                                        setShowStatusDropdown(!showStatusDropdown);
                                        setShowDateDropdown(false);
                                        setShowCategoryDropdown(false);
                                    }}
                                    className="flex h-11 items-center justify-center gap-2 rounded-lg bg-blue-50 px-4 text-blue-600 hover:bg-blue-100 transition-colors"
                                >
                                    <span className="text-sm font-medium">Status</span>
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                    </svg>
                                </button>
                                {showStatusDropdown && (
                                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-10">
                                        <div className="py-1">
                                            <button
                                                onClick={() => {
                                                    setStatusFilter('all');
                                                    setShowStatusDropdown(false);
                                                }}
                                                className={`block w-full text-left px-4 py-2 text-sm hover:bg-gray-50 ${
                                                    statusFilter === 'all' ? 'bg-blue-50 text-blue-600 font-medium' : 'text-gray-700'
                                                }`}
                                            >
                                                All Statuses
                                            </button>
                                            <button
                                                onClick={() => {
                                                    setStatusFilter('open');
                                                    setShowStatusDropdown(false);
                                                }}
                                                className={`block w-full text-left px-4 py-2 text-sm hover:bg-gray-50 ${
                                                    statusFilter === 'open' ? 'bg-blue-50 text-blue-600 font-medium' : 'text-gray-700'
                                                }`}
                                            >
                                                Open
                                            </button>
                                            <button
                                                onClick={() => {
                                                    setStatusFilter('in-progress');
                                                    setShowStatusDropdown(false);
                                                }}
                                                className={`block w-full text-left px-4 py-2 text-sm hover:bg-gray-50 ${
                                                    statusFilter === 'in-progress' ? 'bg-blue-50 text-blue-600 font-medium' : 'text-gray-700'
                                                }`}
                                            >
                                                In Progress
                                            </button>
                                            <button
                                                onClick={() => {
                                                    setStatusFilter('resolved');
                                                    setShowStatusDropdown(false);
                                                }}
                                                className={`block w-full text-left px-4 py-2 text-sm hover:bg-gray-50 ${
                                                    statusFilter === 'resolved' ? 'bg-blue-50 text-blue-600 font-medium' : 'text-gray-700'
                                                }`}
                                            >
                                                Resolved
                                            </button>
                                            <button
                                                onClick={() => {
                                                    setStatusFilter('closed');
                                                    setShowStatusDropdown(false);
                                                }}
                                                className={`block w-full text-left px-4 py-2 text-sm hover:bg-gray-50 ${
                                                    statusFilter === 'closed' ? 'bg-blue-50 text-blue-600 font-medium' : 'text-gray-700'
                                                }`}
                                            >
                                                Closed
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Date Filter */}
                            <div className="relative">
                                <button
                                    onClick={() => {
                                        setShowDateDropdown(!showDateDropdown);
                                        setShowStatusDropdown(false);
                                        setShowCategoryDropdown(false);
                                    }}
                                    className="flex h-11 items-center justify-center gap-2 rounded-lg bg-blue-50 px-4 text-blue-600 hover:bg-blue-100 transition-colors"
                                >
                                    <span className="text-sm font-medium">Date</span>
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                    </svg>
                                </button>
                                {showDateDropdown && (
                                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-10">
                                        <div className="py-1">
                                            <button
                                                onClick={() => {
                                                    setDateFilter('all');
                                                    setShowDateDropdown(false);
                                                }}
                                                className={`block w-full text-left px-4 py-2 text-sm hover:bg-gray-50 ${
                                                    dateFilter === 'all' ? 'bg-blue-50 text-blue-600 font-medium' : 'text-gray-700'
                                                }`}
                                            >
                                                All Time
                                            </button>
                                            <button
                                                onClick={() => {
                                                    setDateFilter('last7days');
                                                    setShowDateDropdown(false);
                                                }}
                                                className={`block w-full text-left px-4 py-2 text-sm hover:bg-gray-50 ${
                                                    dateFilter === 'last7days' ? 'bg-blue-50 text-blue-600 font-medium' : 'text-gray-700'
                                                }`}
                                            >
                                                Last 7 Days
                                            </button>
                                            <button
                                                onClick={() => {
                                                    setDateFilter('last30days');
                                                    setShowDateDropdown(false);
                                                }}
                                                className={`block w-full text-left px-4 py-2 text-sm hover:bg-gray-50 ${
                                                    dateFilter === 'last30days' ? 'bg-blue-50 text-blue-600 font-medium' : 'text-gray-700'
                                                }`}
                                            >
                                                Last 30 Days
                                            </button>
                                            <button
                                                onClick={() => {
                                                    setDateFilter('last90days');
                                                    setShowDateDropdown(false);
                                                }}
                                                className={`block w-full text-left px-4 py-2 text-sm hover:bg-gray-50 ${
                                                    dateFilter === 'last90days' ? 'bg-blue-50 text-blue-600 font-medium' : 'text-gray-700'
                                                }`}
                                            >
                                                Last 90 Days
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Category Filter */}
                            <div className="relative">
                                <button
                                    onClick={() => {
                                        setShowCategoryDropdown(!showCategoryDropdown);
                                        setShowStatusDropdown(false);
                                        setShowDateDropdown(false);
                                    }}
                                    className="flex h-11 items-center justify-center gap-2 rounded-lg bg-blue-50 px-4 text-blue-600 hover:bg-blue-100 transition-colors"
                                >
                                    <span className="text-sm font-medium">Category</span>
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                    </svg>
                                </button>
                                {showCategoryDropdown && (
                                    <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg border border-gray-200 z-10">
                                        <div className="py-1">
                                            <button
                                                onClick={() => {
                                                    setCategoryFilter('all');
                                                    setShowCategoryDropdown(false);
                                                }}
                                                className={`block w-full text-left px-4 py-2 text-sm hover:bg-gray-50 ${
                                                    categoryFilter === 'all' ? 'bg-blue-50 text-blue-600 font-medium' : 'text-gray-700'
                                                }`}
                                            >
                                                All Categories
                                            </button>
                                            {categories.map((category) => (
                                                <button
                                                    key={category.value}
                                                    onClick={() => {
                                                        setCategoryFilter(category.value);
                                                        setShowCategoryDropdown(false);
                                                    }}
                                                    className={`block w-full text-left px-4 py-2 text-sm hover:bg-gray-50 ${
                                                        categoryFilter === category.value
                                                            ? 'bg-blue-50 text-blue-600 font-medium'
                                                            : 'text-gray-700'
                                                    }`}
                                                >
                                                    {category.label}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Active Filters Display */}
                    {(statusFilter !== 'all' || dateFilter !== 'all' || categoryFilter !== 'all' || searchQuery) && (
                        <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-sm text-gray-600">Active filters:</span>
                            {searchQuery && (
                                <span className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full">
                                    Search: "{searchQuery}"
                                    <button onClick={() => setSearchQuery('')} className="hover:text-blue-900">
                                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                        </svg>
                                    </button>
                                </span>
                            )}
                            {statusFilter !== 'all' && (
                                <span className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full capitalize">
                                    Status: {getStatusLabel(statusFilter)}
                                    <button onClick={() => setStatusFilter('all')} className="hover:text-blue-900">
                                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                        </svg>
                                    </button>
                                </span>
                            )}
                            {categoryFilter !== 'all' && (
                                <span className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full">
                                    Category: {categories.find(c => c.value === categoryFilter)?.label}
                                    <button onClick={() => setCategoryFilter('all')} className="hover:text-blue-900">
                                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                        </svg>
                                    </button>
                                </span>
                            )}
                            <button
                                onClick={() => {
                                    setSearchQuery('');
                                    setStatusFilter('all');
                                    setDateFilter('all');
                                    setCategoryFilter('all');
                                }}
                                className="text-xs text-blue-600 hover:text-blue-700 font-medium"
                            >
                                Clear all
                            </button>
                        </div>
                    )}
                </div>

                {/* Tickets Table */}
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                    {/* Desktop Table */}
                    <div className="hidden md:block overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Ticket ID
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Subject
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Submission Date
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Resolution Date
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Status
                                    </th>
                                    <th className="relative px-6 py-3">
                                        <span className="sr-only">View</span>
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {isLoading ? (
                                    <tr>
                                        <td colSpan="6" className="px-6 py-8 text-center text-gray-500">
                                            Loading tickets...
                                        </td>
                                    </tr>
                                ) : filteredTickets.length === 0 ? (
                                    <tr>
                                        <td colSpan="6" className="px-6 py-8 text-center text-gray-500">
                                            {searchQuery || statusFilter !== 'all' || dateFilter !== 'all' || categoryFilter !== 'all'
                                                ? 'No tickets found matching your filters'
                                                : 'You haven\'t submitted any tickets yet'}
                                        </td>
                                    </tr>
                                ) : (
                                    filteredTickets.map((ticket) => (
                                        <tr
                                            key={ticket._id}
                                            onClick={() => handleTicketClick(ticket)}
                                            className="hover:bg-gray-50 cursor-pointer transition-colors"
                                        >
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                                TKT-{ticket._id.slice(-6).toUpperCase()}
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-900 max-w-xs truncate">
                                                {ticket.subject}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                                {formatDate(ticket.createdAt)}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                                {ticket.resolvedAt ? formatDate(ticket.resolvedAt) : '-'}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm">
                                                <span
                                                    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${getStatusColor(
                                                        ticket.status
                                                    )}`}
                                                >
                                                    {getStatusLabel(ticket.status)}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                <button className="text-blue-600 hover:text-blue-800 transition-colors">
                                                    View
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Mobile Cards */}
                    <div className="md:hidden divide-y divide-gray-200">
                        {isLoading ? (
                            <div className="p-8 text-center text-gray-500">Loading tickets...</div>
                        ) : filteredTickets.length === 0 ? (
                            <div className="p-8 text-center text-gray-500">
                                {searchQuery || statusFilter !== 'all' || dateFilter !== 'all' || categoryFilter !== 'all'
                                    ? 'No tickets found matching your filters'
                                    : 'You haven\'t submitted any tickets yet'}
                            </div>
                        ) : (
                            filteredTickets.map((ticket) => (
                                <div
                                    key={ticket._id}
                                    onClick={() => handleTicketClick(ticket)}
                                    className="p-4 hover:bg-gray-50 cursor-pointer transition-colors"
                                >
                                    <div className="flex items-start justify-between mb-2">
                                        <span className="text-sm font-medium text-gray-900">
                                            TKT-{ticket._id.slice(-6).toUpperCase()}
                                        </span>
                                        <span
                                            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${getStatusColor(
                                                ticket.status
                                            )}`}
                                        >
                                            {getStatusLabel(ticket.status)}
                                        </span>
                                    </div>
                                    <h3 className="text-sm font-medium text-gray-900 mb-2">{ticket.subject}</h3>
                                    <div className="space-y-1 text-xs text-gray-500">
                                        <p>Submitted: {formatDate(ticket.createdAt)}</p>
                                        {ticket.resolvedAt && <p>Resolved: {formatDate(ticket.resolvedAt)}</p>}
                                    </div>
                                    <div className="mt-2 flex justify-end">
                                        <button className="text-sm text-blue-600 hover:text-blue-800 font-medium">
                                            View Details →
                                        </button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Results Summary */}
                {!isLoading && filteredTickets.length > 0 && (
                    <div className="mt-4 text-sm text-gray-600">
                        Showing <span className="font-medium text-gray-900">{filteredTickets.length}</span> of{' '}
                        <span className="font-medium text-gray-900">{userTickets.length}</span> tickets
                    </div>
                )}
            </main>
        </div>
    );
}