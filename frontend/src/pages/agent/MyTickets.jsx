import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { selectCurrentUser } from '../../redux/features/authSlice';
import { useGetAllTicketsQuery } from '../../redux/features/ticketSlice';
import AgentHeader from '../../components/common/AgentHeader';

export default function MyTickets() {
    const navigate = useNavigate();
    const user = useSelector(selectCurrentUser);
    
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [priorityFilter, setPriorityFilter] = useState('all');
    const [categoryFilter, setCategoryFilter] = useState('all');
    const [sortBy, setSortBy] = useState('newest');
    const [viewMode, setViewMode] = useState('list'); // 'list' or 'grid'
    const [showStatusDropdown, setShowStatusDropdown] = useState(false);
    const [showPriorityDropdown, setShowPriorityDropdown] = useState(false);
    const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);
    const [showSortDropdown, setShowSortDropdown] = useState(false);

    // Fetch all tickets
    const { data: ticketsData, isLoading } = useGetAllTicketsQuery({});

    // Filter tickets assigned to current agent
    const assignedTickets = useMemo(() => {
        return ticketsData?.tickets?.filter(
            ticket => ticket.assignee?._id === user?._id
        ) || [];
    }, [ticketsData?.tickets, user?._id]);

    // Apply filters and sorting
    const filteredAndSortedTickets = useMemo(() => {
        let tickets = [...assignedTickets];

        // Search filter
        if (searchQuery.trim()) {
            const query = searchQuery.toLowerCase();
            tickets = tickets.filter(ticket =>
                ticket._id.toLowerCase().includes(query) ||
                ticket.subject.toLowerCase().includes(query) ||
                ticket.description.toLowerCase().includes(query) ||
                ticket.createdBy?.firstname?.toLowerCase().includes(query) ||
                ticket.createdBy?.lastname?.toLowerCase().includes(query)
            );
        }

        // Status filter
        if (statusFilter !== 'all') {
            tickets = tickets.filter(ticket => ticket.status === statusFilter);
        }

        // Priority filter
        if (priorityFilter !== 'all') {
            tickets = tickets.filter(ticket => ticket.priority === priorityFilter);
        }

        // Category filter
        if (categoryFilter !== 'all') {
            tickets = tickets.filter(ticket => ticket.category === categoryFilter);
        }

        // Sorting
        tickets.sort((a, b) => {
            switch (sortBy) {
                case 'newest':
                    return new Date(b.createdAt) - new Date(a.createdAt);
                case 'oldest':
                    return new Date(a.createdAt) - new Date(b.createdAt);
                case 'priority-high':
                    const priorityOrder = { 'critical': 4, 'high': 3, 'medium': 2, 'low': 1 };
                    return (priorityOrder[b.priority] || 0) - (priorityOrder[a.priority] || 0);
                case 'priority-low':
                    const priorityOrderLow = { 'critical': 4, 'high': 3, 'medium': 2, 'low': 1 };
                    return (priorityOrderLow[a.priority] || 0) - (priorityOrderLow[b.priority] || 0);
                case 'due-date':
                    if (!a.slaDeadline) return 1;
                    if (!b.slaDeadline) return -1;
                    return new Date(a.slaDeadline) - new Date(b.slaDeadline);
                default:
                    return 0;
            }
        });

        return tickets;
    }, [assignedTickets, searchQuery, statusFilter, priorityFilter, categoryFilter, sortBy]);

    // Calculate statistics
    const stats = useMemo(() => {
        const now = new Date();
        return {
            total: assignedTickets.length,
            open: assignedTickets.filter(t => t.status === 'open').length,
            inProgress: assignedTickets.filter(t => t.status === 'in-progress').length,
            resolved: assignedTickets.filter(t => t.status === 'resolved').length,
            closed: assignedTickets.filter(t => t.status === 'closed').length,
            overdue: assignedTickets.filter(t => 
                t.slaDeadline && new Date(t.slaDeadline) < now && 
                t.status !== 'resolved' && t.status !== 'closed'
            ).length
        };
    }, [assignedTickets]);

    const categories = [
        { value: 'network-issue', label: 'Network Issue' },
        { value: 'equipment-maintenance', label: 'Equipment Maintenance' },
        { value: 'technical-support', label: 'Technical Support' },
        { value: 'software-bug', label: 'Software Bug' },
        { value: 'access-request', label: 'Access Request' },
        { value: 'other', label: 'Other' }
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
            'medium': 'bg-orange-100 text-orange-800',
            'high': 'bg-red-100 text-red-800',
            'critical': 'bg-purple-100 text-purple-800'
        };
        return colors[priority] || 'bg-gray-100 text-gray-800';
    };

    const getPriorityIcon = (priority) => {
        switch (priority) {
            case 'critical':
                return '🔴';
            case 'high':
                return '🟠';
            case 'medium':
                return '🟡';
            case 'low':
                return '🟢';
            default:
                return '⚪';
        }
    };

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    const formatDateTime = (date) => {
        return new Date(date).toLocaleString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const handleTicketClick = (ticketId) => {
        navigate(`/agent/tickets/${ticketId}`);
    };

    const isOverdue = (ticket) => {
        if (!ticket.slaDeadline || ticket.status === 'resolved' || ticket.status === 'closed') {
            return false;
        }
        return new Date(ticket.slaDeadline) < new Date();
    };

    const clearAllFilters = () => {
        setSearchQuery('');
        setStatusFilter('all');
        setPriorityFilter('all');
        setCategoryFilter('all');
        setSortBy('newest');
    };

    const hasActiveFilters = searchQuery || statusFilter !== 'all' || priorityFilter !== 'all' || categoryFilter !== 'all';

    return (
        <div className="min-h-screen bg-gray-50">
            <AgentHeader />

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Page Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">My Assigned Tickets</h1>
                    <p className="mt-1 text-gray-600">
                        View and manage all tickets assigned to you
                    </p>
                </div>

                {/* Statistics Overview */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs font-medium text-gray-500 uppercase">Total</p>
                                <p className="text-2xl font-bold text-gray-900 mt-1">{stats.total}</p>
                            </div>
                            <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                                <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                </svg>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs font-medium text-gray-500 uppercase">Open</p>
                                <p className="text-2xl font-bold text-blue-600 mt-1">{stats.open}</p>
                            </div>
                            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                                <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs font-medium text-gray-500 uppercase">In Progress</p>
                                <p className="text-2xl font-bold text-yellow-600 mt-1">{stats.inProgress}</p>
                            </div>
                            <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center">
                                <svg className="w-5 h-5 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                                </svg>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs font-medium text-gray-500 uppercase">Resolved</p>
                                <p className="text-2xl font-bold text-green-600 mt-1">{stats.resolved}</p>
                            </div>
                            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                                <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs font-medium text-gray-500 uppercase">Closed</p>
                                <p className="text-2xl font-bold text-gray-600 mt-1">{stats.closed}</p>
                            </div>
                            <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                                <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs font-medium text-gray-500 uppercase">Overdue</p>
                                <p className="text-2xl font-bold text-red-600 mt-1">{stats.overdue}</p>
                            </div>
                            <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                                <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                                </svg>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Search and Filters */}
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
                    <div className="flex flex-col lg:flex-row gap-4 mb-4">
                        {/* Search */}
                        <div className="flex-1 relative">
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
                                placeholder="Search by ticket ID, subject, or customer name..."
                                className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            />
                        </div>

                        {/* View Mode Toggle */}
                        <div className="flex bg-gray-100 rounded-lg p-1">
                            <button
                                onClick={() => setViewMode('list')}
                                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                                    viewMode === 'list'
                                        ? 'bg-white text-gray-900 shadow-sm'
                                        : 'text-gray-600 hover:text-gray-900'
                                }`}
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                                </svg>
                            </button>
                            <button
                                onClick={() => setViewMode('grid')}
                                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                                    viewMode === 'grid'
                                        ? 'bg-white text-gray-900 shadow-sm'
                                        : 'text-gray-600 hover:text-gray-900'
                                }`}
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                                </svg>
                            </button>
                        </div>
                    </div>

                    {/* Filters Row */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                        {/* Status Filter */}
                        <div className="relative">
                            <button
                                onClick={() => {
                                    setShowStatusDropdown(!showStatusDropdown);
                                    setShowPriorityDropdown(false);
                                    setShowCategoryDropdown(false);
                                    setShowSortDropdown(false);
                                }}
                                className="w-full flex items-center justify-between px-4 py-2.5 bg-gray-50 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors"
                            >
                                <span className="text-sm font-medium text-gray-700">
                                    Status: {statusFilter === 'all' ? 'All' : statusFilter.replace('-', ' ').charAt(0).toUpperCase() + statusFilter.slice(1).replace('-', ' ')}
                                </span>
                                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                </svg>
                            </button>
                            {showStatusDropdown && (
                                <div className="absolute z-10 mt-2 w-full bg-white rounded-lg shadow-lg border border-gray-200">
                                    <div className="py-1">
                                        {['all', 'open', 'in-progress', 'resolved', 'closed'].map((status) => (
                                            <button
                                                key={status}
                                                onClick={() => {
                                                    setStatusFilter(status);
                                                    setShowStatusDropdown(false);
                                                }}
                                                className={`block w-full text-left px-4 py-2 text-sm hover:bg-gray-50 capitalize ${
                                                    statusFilter === status ? 'bg-blue-50 text-blue-600 font-medium' : 'text-gray-700'
                                                }`}
                                            >
                                                {status === 'all' ? 'All Statuses' : status.replace('-', ' ')}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Priority Filter */}
                        <div className="relative">
                            <button
                                onClick={() => {
                                    setShowPriorityDropdown(!showPriorityDropdown);
                                    setShowStatusDropdown(false);
                                    setShowCategoryDropdown(false);
                                    setShowSortDropdown(false);
                                }}
                                className="w-full flex items-center justify-between px-4 py-2.5 bg-gray-50 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors"
                            >
                                <span className="text-sm font-medium text-gray-700">
                                    Priority: {priorityFilter === 'all' ? 'All' : priorityFilter.charAt(0).toUpperCase() + priorityFilter.slice(1)}
                                </span>
                                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                </svg>
                            </button>
                            {showPriorityDropdown && (
                                <div className="absolute z-10 mt-2 w-full bg-white rounded-lg shadow-lg border border-gray-200">
                                    <div className="py-1">
                                        {['all', 'low', 'medium', 'high', 'critical'].map((priority) => (
                                            <button
                                                key={priority}
                                                onClick={() => {
                                                    setPriorityFilter(priority);
                                                    setShowPriorityDropdown(false);
                                                }}
                                                className={`block w-full text-left px-4 py-2 text-sm hover:bg-gray-50 capitalize ${
                                                    priorityFilter === priority ? 'bg-blue-50 text-blue-600 font-medium' : 'text-gray-700'
                                                }`}
                                            >
                                                {priority === 'all' ? 'All Priorities' : `${getPriorityIcon(priority)} ${priority.charAt(0).toUpperCase() + priority.slice(1)}`}
                                            </button>
                                        ))}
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
                                    setShowPriorityDropdown(false);
                                    setShowSortDropdown(false);
                                }}
                                className="w-full flex items-center justify-between px-4 py-2.5 bg-gray-50 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors"
                            >
                                <span className="text-sm font-medium text-gray-700 truncate">
                                    Category: {categoryFilter === 'all' ? 'All' : categories.find(c => c.value === categoryFilter)?.label || categoryFilter}
                                </span>
                                <svg className="w-5 h-5 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                </svg>
                            </button>
                            {showCategoryDropdown && (
                                <div className="absolute z-10 mt-2 w-full bg-white rounded-lg shadow-lg border border-gray-200">
                                    <div className="py-1 max-h-60 overflow-y-auto">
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
                                                    categoryFilter === category.value ? 'bg-blue-50 text-blue-600 font-medium' : 'text-gray-700'
                                                }`}
                                            >
                                                {category.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Sort Dropdown */}
                        <div className="relative">
                            <button
                                onClick={() => {
                                    setShowSortDropdown(!showSortDropdown);
                                    setShowStatusDropdown(false);
                                    setShowPriorityDropdown(false);
                                    setShowCategoryDropdown(false);
                                }}
                                className="w-full flex items-center justify-between px-4 py-2.5 bg-gray-50 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors"
                            >
                                <span className="text-sm font-medium text-gray-700 truncate">
                                    Sort: {sortBy === 'newest' ? 'Newest First' : 
                                           sortBy === 'oldest' ? 'Oldest First' :
                                           sortBy === 'priority-high' ? 'High Priority' :
                                           sortBy === 'priority-low' ? 'Low Priority' :
                                           sortBy === 'due-date' ? 'Due Date' : sortBy}
                                </span>
                                <svg className="w-5 h-5 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                </svg>
                            </button>
                            {showSortDropdown && (
                                <div className="absolute z-10 mt-2 w-full bg-white rounded-lg shadow-lg border border-gray-200">
                                    <div className="py-1">
                                        {[
                                            { value: 'newest', label: 'Newest First' },
                                            { value: 'oldest', label: 'Oldest First' },
                                            { value: 'priority-high', label: 'High Priority First' },
                                            { value: 'priority-low', label: 'Low Priority First' },
                                            { value: 'due-date', label: 'Due Date' }
                                        ].map((option) => (
                                            <button
                                                key={option.value}
                                                onClick={() => {
                                                    setSortBy(option.value);
                                                    setShowSortDropdown(false);
                                                }}
                                                className={`block w-full text-left px-4 py-2 text-sm hover:bg-gray-50 ${
                                                    sortBy === option.value ? 'bg-blue-50 text-blue-600 font-medium' : 'text-gray-700'
                                                }`}
                                            >
                                                {option.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Active Filters Display */}
                    {hasActiveFilters && (
                        <div className="mt-4 pt-4 border-t border-gray-200 flex items-center gap-2 flex-wrap">
                            <span className="text-sm text-gray-600">Active filters:</span>
                            {searchQuery && (
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-blue-100 text-blue-700 text-xs rounded-full">
                                    Search: "{searchQuery}"
                                    <button onClick={() => setSearchQuery('')} className="hover:text-blue-900">
                                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                        </svg>
                                    </button>
                                </span>
                            )}
                            {statusFilter !== 'all' && (
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-blue-100 text-blue-700 text-xs rounded-full capitalize">
                                    Status: {statusFilter.replace('-', ' ')}
                                    <button onClick={() => setStatusFilter('all')} className="hover:text-blue-900">
                                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                        </svg>
                                    </button>
                                </span>
                            )}
                            {priorityFilter !== 'all' && (
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-blue-100 text-blue-700 text-xs rounded-full capitalize">
                                    Priority: {priorityFilter}
                                    <button onClick={() => setPriorityFilter('all')} className="hover:text-blue-900">
                                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                        </svg>
                                    </button>
                                </span>
                            )}
                            {categoryFilter !== 'all' && (
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-blue-100 text-blue-700 text-xs rounded-full">
                                    Category: {categories.find(c => c.value === categoryFilter)?.label}
                                    <button onClick={() => setCategoryFilter('all')} className="hover:text-blue-900">
                                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                        </svg>
                                    </button>
                                </span>
                            )}
                            <button
                                onClick={clearAllFilters}
                                className="text-xs text-blue-600 hover:text-blue-700 font-medium"
                            >
                                Clear all
                            </button>
                        </div>
                    )}
                </div>

                {/* Tickets Display */}
                {isLoading ? (
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                        <p className="mt-4 text-gray-600">Loading tickets...</p>
                    </div>
                ) : filteredAndSortedTickets.length === 0 ? (
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
                        <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        <p className="text-gray-600 mb-2">
                            {hasActiveFilters 
                                ? 'No tickets found matching your filters' 
                                : 'No tickets assigned to you yet'}
                        </p>
                        {hasActiveFilters && (
                            <button
                                onClick={clearAllFilters}
                                className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                            >
                                Clear Filters
                            </button>
                        )}
                    </div>
                ) : viewMode === 'list' ? (
                    /* List View */
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Ticket
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Customer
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
                                            Category
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Due Date
                                        </th>
                                        <th className="relative px-6 py-3">
                                            <span className="sr-only">Actions</span>
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {filteredAndSortedTickets.map((ticket) => (
                                        <tr
                                            key={ticket._id}
                                            onClick={() => handleTicketClick(ticket._id)}
                                            className={`hover:bg-gray-50 cursor-pointer transition-colors ${
                                                isOverdue(ticket) ? 'bg-red-50' : ''
                                            }`}
                                        >
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center">
                                                    <div className="text-sm font-medium text-gray-900">
                                                        TKT-{ticket._id.slice(-6).toUpperCase()}
                                                    </div>
                                                    {isOverdue(ticket) && (
                                                        <svg className="ml-2 w-4 h-4 text-red-600" fill="currentColor" viewBox="0 0 20 20">
                                                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                                                        </svg>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                {ticket.createdBy.firstname} {ticket.createdBy.lastname}
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-900">
                                                <div className="max-w-xs truncate">{ticket.subject}</div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`px-2.5 py-0.5 inline-flex text-xs leading-5 font-semibold rounded-full capitalize ${getStatusColor(ticket.status)}`}>
                                                    {ticket.status.replace('-', ' ')}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`px-2.5 py-0.5 inline-flex text-xs leading-5 font-semibold rounded-full capitalize ${getPriorityColor(ticket.priority)}`}>
                                                    {getPriorityIcon(ticket.priority)} {ticket.priority}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 capitalize">
                                                {ticket.category.replace('-', ' ')}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                {ticket.slaDeadline ? (
                                                    <span className={isOverdue(ticket) ? 'text-red-600 font-medium' : ''}>
                                                        {formatDate(ticket.slaDeadline)}
                                                    </span>
                                                ) : '-'}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                <button className="text-blue-600 hover:text-blue-800 transition-colors">
                                                    View
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Results Summary */}
                        <div className="px-6 py-4 border-t border-gray-200 bg-gray-50">
                            <p className="text-sm text-gray-600">
                                Showing <span className="font-medium text-gray-900">{filteredAndSortedTickets.length}</span> of{' '}
                                <span className="font-medium text-gray-900">{assignedTickets.length}</span> tickets
                            </p>
                        </div>
                    </div>
                ) : (
                    /* Grid View */
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredAndSortedTickets.map((ticket) => (
                            <div
                                key={ticket._id}
                                onClick={() => handleTicketClick(ticket._id)}
                                className={`bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-all cursor-pointer ${
                                    isOverdue(ticket) ? 'border-red-300 bg-red-50' : ''
                                }`}
                            >
                                {/* Card Header */}
                                <div className="flex items-start justify-between mb-4">
                                    <div>
                                        <p className="text-sm font-semibold text-gray-900">
                                            TKT-{ticket._id.slice(-6).toUpperCase()}
                                        </p>
                                        <p className="text-xs text-gray-500 mt-1">
                                            {formatDateTime(ticket.createdAt)}
                                        </p>
                                    </div>
                                    <div className="flex flex-col items-end gap-2">
                                        <span className={`px-2.5 py-0.5 text-xs font-semibold rounded-full capitalize ${getStatusColor(ticket.status)}`}>
                                            {ticket.status.replace('-', ' ')}
                                        </span>
                                        {isOverdue(ticket) && (
                                            <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-red-100 text-red-800">
                                                Overdue
                                            </span>
                                        )}
                                    </div>
                                </div>

                                {/* Ticket Subject */}
                                <h3 className="text-base font-semibold text-gray-900 mb-2 line-clamp-2">
                                    {ticket.subject}
                                </h3>

                                {/* Customer Info */}
                                <div className="flex items-center gap-2 mb-4">
                                    <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-sm font-medium text-gray-600">
                                        {ticket.createdBy.firstname?.[0]}{ticket.createdBy.lastname?.[0]}
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-gray-900">
                                            {ticket.createdBy.firstname} {ticket.createdBy.lastname}
                                        </p>
                                        <p className="text-xs text-gray-500">{ticket.createdBy.email}</p>
                                    </div>
                                </div>

                                {/* Ticket Details */}
                                <div className="space-y-2 border-t border-gray-200 pt-4">
                                    <div className="flex items-center justify-between text-sm">
                                        <span className="text-gray-500">Priority:</span>
                                        <span className={`px-2 py-0.5 text-xs font-semibold rounded-full capitalize ${getPriorityColor(ticket.priority)}`}>
                                            {getPriorityIcon(ticket.priority)} {ticket.priority}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between text-sm">
                                        <span className="text-gray-500">Category:</span>
                                        <span className="text-gray-900 capitalize">{ticket.category.replace('-', ' ')}</span>
                                    </div>
                                    {ticket.slaDeadline && (
                                        <div className="flex items-center justify-between text-sm">
                                            <span className="text-gray-500">Due Date:</span>
                                            <span className={isOverdue(ticket) ? 'text-red-600 font-medium' : 'text-gray-900'}>
                                                {formatDate(ticket.slaDeadline)}
                                            </span>
                                        </div>
                                    )}
                                    {ticket.comments && ticket.comments.length > 0 && (
                                        <div className="flex items-center justify-between text-sm">
                                            <span className="text-gray-500">Comments:</span>
                                            <span className="text-gray-900">{ticket.comments.length}</span>
                                        </div>
                                    )}
                                </div>

                                {/* View Button */}
                                <button className="mt-4 w-full px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors">
                                    View Details
                                </button>
                            </div>
                        ))}

                        {/* Results Summary */}
                        <div className="col-span-full">
                            <p className="text-sm text-gray-600 text-center py-4">
                                Showing <span className="font-medium text-gray-900">{filteredAndSortedTickets.length}</span> of{' '}
                                <span className="font-medium text-gray-900">{assignedTickets.length}</span> tickets
                            </p>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}