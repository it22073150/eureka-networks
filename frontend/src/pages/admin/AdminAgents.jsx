import { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGetAllTicketsQuery, useAssignTicketMutation, useAutoAssignTicketMutation } from '../../redux/features/ticketSlice';
import { useGetUsersByRoleQuery } from '../../redux/features/userSlice';
import AdminHeader from '../../components/common/AdminHeader';
import toast from 'react-hot-toast';

export default function AdminAgents() {
    const navigate = useNavigate();
    const [statusFilter, setStatusFilter] = useState('All');
    const [priorityFilter, setPriorityFilter] = useState('All');
    const [availabilityFilter, setAvailabilityFilter] = useState('All');
    const [selectedTicket, setSelectedTicket] = useState(null);

    // Fetch unassigned tickets and agents
    const { data: ticketsData, isLoading: ticketsLoading } = useGetAllTicketsQuery({});
    const { data: agentsData, isLoading: agentsLoading, refetch: refetchAgents } = useGetUsersByRoleQuery('agent');
    const [assignTicket, { isLoading: isAssigning }] = useAssignTicketMutation();
    const [autoAssignTicket, { isLoading: isAutoAssigning }] = useAutoAssignTicketMutation();

    // Auto-refresh agents data every 30 seconds to update availability
    useEffect(() => {
        const interval = setInterval(() => {
            refetchAgents();
        }, 30000); // 30 seconds

        return () => clearInterval(interval);
    }, [refetchAgents]);

    // Filter unassigned tickets
    const unassignedTickets = useMemo(() => {
        let tickets = ticketsData?.tickets?.filter(t => !t.assignee && t.status === 'open') || [];

        // Apply filters
        if (statusFilter !== 'All') {
            tickets = tickets.filter(t => t.status === statusFilter.toLowerCase());
        }
        if (priorityFilter !== 'All') {
            tickets = tickets.filter(t => t.priority === priorityFilter.toLowerCase());
        }

        return tickets;
    }, [ticketsData?.tickets, statusFilter, priorityFilter]);

    // Filter agents - NOW SHOWS ALL AGENTS
    const filteredAgents = useMemo(() => {
        let agents = agentsData?.users || [];

        // Only filter if not "All"
        if (availabilityFilter !== 'All') {
            const filterValue = availabilityFilter.toLowerCase();
            agents = agents.filter(a => a.availability === filterValue);
        }

        return agents;
    }, [agentsData?.users, availabilityFilter]);

    const getPriorityColor = (priority) => {
        const colors = {
            'low': 'bg-green-100 text-green-800',
            'medium': 'bg-yellow-100 text-yellow-800',
            'high': 'bg-orange-100 text-orange-800',
            'critical': 'bg-red-100 text-red-800'
        };
        return colors[priority] || 'bg-gray-100 text-gray-800';
    };

    const getStatusColor = (status) => {
        const colors = {
            'open': 'bg-blue-100 text-blue-800',
            'in-progress': 'bg-yellow-100 text-yellow-800',
            'resolved': 'bg-green-100 text-green-800',
            'closed': 'bg-gray-100 text-gray-800'
        };
        return colors[status] || 'bg-gray-100 text-gray-800';
    };

    const getAvailabilityColor = (availability) => {
        const colors = {
            'available': 'bg-green-100 text-green-800',
            'busy': 'bg-yellow-100 text-yellow-800',
            'offline': 'bg-gray-100 text-gray-800'
        };
        return colors[availability] || 'bg-gray-100 text-gray-800';
    };

    const handleManualAssign = async (ticketId, agentId) => {
        try {
            await assignTicket({ ticketId, agentId }).unwrap();
            toast.success('Ticket assigned successfully!');
            setSelectedTicket(null);
            refetchAgents(); // Refresh agents to update availability
        } catch (error) {
            toast.error(error?.data?.message || 'Failed to assign ticket');
        }
    };

    const handleAutoAssign = async (ticketId) => {
        try {
            await autoAssignTicket(ticketId).unwrap();
            toast.success('Ticket auto-assigned successfully!');
            refetchAgents(); // Refresh agents to update availability
        } catch (error) {
            toast.error(error?.data?.message || 'Failed to auto-assign ticket');
        }
    };

    const openAssignModal = (ticket) => {
        setSelectedTicket(ticket);
    };

    const closeAssignModal = () => {
        setSelectedTicket(null);
    };

    // Get available agents for modal (only show available agents in assignment modal)
    const availableAgentsForAssignment = useMemo(() => {
        return agentsData?.users?.filter(a => a.availability === 'available') || [];
    }, [agentsData?.users]);

    return (
        <div className="min-h-screen bg-gray-50">
            <AdminHeader />

            <div className="flex">
                {/* Sidebar Filters */}
                <aside className="w-80 border-r border-gray-200 bg-white p-6">
                    <h2 className="text-xl font-bold text-gray-900 mb-6">Filters</h2>

                    <div className="space-y-6">
                        {/* Status Filter */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                            <select
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            >
                                <option value="All">All</option>
                                <option value="Open">Open</option>
                                <option value="In Progress">In Progress</option>
                                <option value="Closed">Closed</option>
                            </select>
                        </div>

                        {/* Priority Filter */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Priority</label>
                            <select
                                value={priorityFilter}
                                onChange={(e) => setPriorityFilter(e.target.value)}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            >
                                <option value="All">All</option>
                                <option value="High">High</option>
                                <option value="Medium">Medium</option>
                                <option value="Low">Low</option>
                            </select>
                        </div>

                        {/* Agent Availability Filter */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Agent Availability</label>
                            <select
                                value={availabilityFilter}
                                onChange={(e) => setAvailabilityFilter(e.target.value)}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            >
                                <option value="All">All Agents</option>
                                <option value="Available">Available</option>
                                <option value="Busy">Busy</option>
                                <option value="Offline">Offline</option>
                            </select>
                        </div>
                    </div>
                </aside>

                {/* Main Content */}
                <main className="flex-1 p-8">
                    {/* Page Header */}
                    <div className="mb-8">
                        <h1 className="text-3xl font-bold text-gray-900">Assign Agents to Tickets</h1>
                        <p className="text-gray-600 mt-1">Manage agent assignments for incoming support tickets.</p>
                    </div>

                    {/* Unassigned Tickets Table */}
                    <div className="mb-8">
                        <h3 className="text-xl font-bold text-gray-900 mb-4">Unassigned Tickets</h3>
                        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                    <thead className="bg-gray-50 text-gray-700 uppercase tracking-wider">
                                        <tr>
                                            <th className="px-6 py-3 text-left font-medium">Ticket ID</th>
                                            <th className="px-6 py-3 text-left font-medium">Subject</th>
                                            <th className="px-6 py-3 text-left font-medium">Priority</th>
                                            <th className="px-6 py-3 text-left font-medium">Status</th>
                                            <th className="px-6 py-3 text-left font-medium">Created At</th>
                                            <th className="px-6 py-3 text-center font-medium">Assign Agent</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200">
                                        {ticketsLoading ? (
                                            <tr>
                                                <td colSpan="6" className="px-6 py-8 text-center text-gray-500">
                                                    Loading tickets...
                                                </td>
                                            </tr>
                                        ) : unassignedTickets.length === 0 ? (
                                            <tr>
                                                <td colSpan="6" className="px-6 py-8 text-center text-gray-500">
                                                    No unassigned tickets found
                                                </td>
                                            </tr>
                                        ) : (
                                            unassignedTickets.map((ticket) => (
                                                <tr key={ticket._id} className="hover:bg-gray-50 transition-colors">
                                                    <td className="px-6 py-4 font-medium text-gray-900">
                                                        TKT-{ticket._id.slice(-6).toUpperCase()}
                                                    </td>
                                                    <td className="px-6 py-4 text-gray-600">
                                                        {ticket.subject}
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <span className={`px-3 py-1 text-xs font-medium rounded-full capitalize ${getPriorityColor(ticket.priority)}`}>
                                                            {ticket.priority}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <span className={`px-3 py-1 text-xs font-medium rounded-full capitalize ${getStatusColor(ticket.status)}`}>
                                                            {ticket.status}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 text-gray-600">
                                                        {new Date(ticket.createdAt).toLocaleDateString()}
                                                    </td>
                                                    <td className="px-6 py-4 text-center">
                                                        <button
                                                            onClick={() => openAssignModal(ticket)}
                                                            className="bg-blue-600 text-white px-4 py-2 rounded text-xs font-semibold hover:bg-blue-700 transition-colors"
                                                        >
                                                            Assign
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                    {/* All Agents Table */}
                    <div>
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-xl font-bold text-gray-900">All Agents</h3>
                            <p className="text-sm text-gray-600">
                                Showing {filteredAgents.length} of {agentsData?.users?.length || 0} agents
                            </p>
                        </div>
                        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                    <thead className="bg-gray-50 text-gray-700 uppercase tracking-wider">
                                        <tr>
                                            <th className="px-6 py-3 text-left font-medium">Agent Name</th>
                                            <th className="px-6 py-3 text-left font-medium">Email</th>
                                            <th className="px-6 py-3 text-left font-medium">Specialization</th>
                                            <th className="px-6 py-3 text-left font-medium">Availability</th>
                                            <th className="px-6 py-3 text-left font-medium">Active Tickets</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200">
                                        {agentsLoading ? (
                                            <tr>
                                                <td colSpan="5" className="px-6 py-8 text-center text-gray-500">
                                                    Loading agents...
                                                </td>
                                            </tr>
                                        ) : filteredAgents.length === 0 ? (
                                            <tr>
                                                <td colSpan="5" className="px-6 py-8 text-center text-gray-500">
                                                    No agents found
                                                </td>
                                            </tr>
                                        ) : (
                                            filteredAgents.map((agent) => (
                                                <tr key={agent._id} className="hover:bg-gray-50 transition-colors">
                                                    <td className="px-6 py-4 font-medium text-gray-900">
                                                        {agent.firstname} {agent.lastname}
                                                    </td>
                                                    <td className="px-6 py-4 text-gray-600">
                                                        {agent.email}
                                                    </td>
                                                    <td className="px-6 py-4 text-gray-600 capitalize">
                                                        {agent.specialization?.replace('-', ' ') || 'General'}
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <span className={`px-3 py-1 text-xs font-medium rounded-full capitalize ${getAvailabilityColor(agent.availability)}`}>
                                                            {agent.availability || 'Unknown'}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 text-gray-600">
                                                        {agent.assignedTickets?.length || 0} tickets
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </main>
            </div>

            {/* Assignment Modal */}
            {selectedTicket && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                        <div className="p-6 border-b border-gray-200">
                            <div className="flex items-center justify-between">
                                <h3 className="text-xl font-bold text-gray-900">
                                    Assign Ticket: TKT-{selectedTicket._id.slice(-6).toUpperCase()}
                                </h3>
                                <button
                                    onClick={closeAssignModal}
                                    className="text-gray-400 hover:text-gray-600 transition-colors"
                                >
                                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            </div>
                            <p className="text-gray-600 mt-2">{selectedTicket.subject}</p>
                        </div>

                        <div className="p-6">
                            {/* <div className="mb-6">
                                <button
                                    onClick={() => handleAutoAssign(selectedTicket._id)}
                                    disabled={isAutoAssigning || availableAgentsForAssignment.length === 0}
                                    className="w-full bg-green-600 text-white px-4 py-3 rounded-lg font-semibold hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                >
                                    {isAutoAssigning ? 'Auto-Assigning...' : '🤖 Auto-Assign to Best Agent'}
                                </button>
                                <p className="text-sm text-gray-500 mt-2 text-center">
                                    {availableAgentsForAssignment.length === 0
                                        ? 'No available agents at the moment'
                                        : 'Automatically assigns to the most suitable available agent'}
                                </p>
                            </div> */}

                            {/* <div className="relative mb-6">
                                <div className="absolute inset-0 flex items-center">
                                    <div className="w-full border-t border-gray-300"></div>
                                </div>
                                <div className="relative flex justify-center text-sm">
                                    <span className="px-2 bg-white text-gray-500">Or assign manually</span>
                                </div>
                            </div> */}

                            <div className="space-y-3">
                                {availableAgentsForAssignment.length === 0 ? (
                                    <div className="text-center py-8 text-gray-500">
                                        <p>No available agents to assign</p>
                                        <p className="text-sm mt-2">All agents are currently busy or offline</p>
                                    </div>
                                ) : (
                                    availableAgentsForAssignment.map((agent) => (
                                        <div
                                            key={agent._id}
                                            className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-all"
                                        >
                                            <div className="flex-1">
                                                <p className="font-medium text-gray-900">
                                                    {agent.firstname} {agent.lastname}
                                                </p>
                                                <p className="text-sm text-gray-600 capitalize">
                                                    {agent.specialization?.replace('-', ' ')} • {agent.assignedTickets?.length || 0} Tickets
                                                </p>
                                            </div>
                                            <button
                                                onClick={() => handleManualAssign(selectedTicket._id, agent._id)}
                                                disabled={isAssigning}
                                                className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                            >
                                                {isAssigning ? 'Assigning...' : 'Assign'}
                                            </button>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}