import User from '../models/User.js';
import Ticket from '../models/Ticket.js';

// Helper function to update agent availability
const updateAgentAvailability = async (agentId) => {
    try {
        const agent = await User.findById(agentId);
        if (!agent || agent.role !== 'agent') return;

        // Count active tickets (open, in-progress, resolved)
        const activeTickets = await Ticket.countDocuments({
            assignee: agentId,
            status: { $in: ['open', 'in-progress', 'resolved'] }
        });

        // Update availability based on active tickets
        if (activeTickets === 0 && agent.availability !== 'available') {
            agent.availability = 'available';
            await agent.save();
            console.log(`Agent ${agent.email} availability updated to available`);
        } else if (activeTickets > 0 && agent.availability === 'available') {
            agent.availability = 'busy';
            await agent.save();
            console.log(`Agent ${agent.email} availability updated to busy`);
        }
    } catch (error) {
        console.error('Error updating agent availability:', error);
    }
};

// Create a new ticket (Client)
export const createTicket = async (req, res) => {
    try {
        const { subject, description, priority, category, attachments } = req.body;

        const ticket = new Ticket({
            subject,
            description,
            priority,
            category,
            attachments: attachments || [],
            createdBy: req.user._id,
            status: 'open'
        });

        await ticket.save();

        // Populate creator information
        await ticket.populate('createdBy', 'firstname lastname email');

        res.status(201).json({
            success: true,
            message: 'Ticket created successfully',
            ticket
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error creating ticket',
            error: error.message
        });
    }
};

// Get all tickets (Admin can see all, Agent sees assigned, Client sees own)
export const getAllTickets = async (req, res) => {
    try {
        const { status, priority, category, sortBy = 'createdAt', order = 'desc' } = req.query;

        let query = {};

        // Role-based filtering
        if (req.user.role === 'client') {
            query.createdBy = req.user._id;
        } else if (req.user.role === 'agent') {
            query.assignee = req.user._id;
        }

        // Apply filters
        if (status) query.status = status;
        if (priority) query.priority = priority;
        if (category) query.category = category;

        const tickets = await Ticket.find(query)
            .populate('createdBy', 'firstname lastname email role')
            .populate('assignee', 'firstname lastname email specialization')
            .populate('assignedBy', 'firstname lastname email')
            .populate('comments.author', 'firstname lastname email role')
            .sort({ [sortBy]: order === 'desc' ? -1 : 1 });

        res.json({
            success: true,
            count: tickets.length,
            tickets
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching tickets',
            error: error.message
        });
    }
};

// Get single ticket by ID
export const getTicketById = async (req, res) => {
    try {
        const ticket = await Ticket.findById(req.params.id)
            .populate('createdBy', 'firstname lastname email role contactNumber')
            .populate('assignee', 'firstname lastname email specialization availability')
            .populate('assignedBy', 'firstname lastname email')
            .populate('comments.author', 'firstname lastname email role');

        if (!ticket) {
            return res.status(404).json({
                success: false,
                message: 'Ticket not found'
            });
        }

        // Check authorization
        if (req.user.role === 'client' && ticket.createdBy._id.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to view this ticket'
            });
        }

        if (req.user.role === 'agent' && ticket.assignee && ticket.assignee._id.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to view this ticket'
            });
        }

        res.json({
            success: true,
            ticket
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching ticket',
            error: error.message
        });
    }
};

// Assign ticket manually
export const assignTicket = async (req, res) => {
    try {
        const { ticketId, agentId } = req.body;

        if (!ticketId || !agentId) {
            return res.status(400).json({
                success: false,
                message: 'Ticket ID and Agent ID are required'
            });
        }

        const ticket = await Ticket.findById(ticketId);
        const agent = await User.findById(agentId);

        if (!ticket) {
            return res.status(404).json({
                success: false,
                message: 'Ticket not found'
            });
        }

        if (!agent || agent.role !== 'agent') {
            return res.status(404).json({
                success: false,
                message: 'Agent not found'
            });
        }

        // Assign ticket
        ticket.assignee = agentId;
        ticket.assignedBy = req.user._id;
        ticket.status = 'in-progress';
        ticket.assignedAt = new Date();
        await ticket.save();

        // Update agent's assigned tickets
        if (!agent.assignedTickets.includes(ticketId)) {
            agent.assignedTickets.push(ticketId);
        }
        agent.availability = 'busy';
        await agent.save();

        const populatedTicket = await Ticket.findById(ticketId)
            .populate('createdBy', 'firstname lastname email')
            .populate('assignee', 'firstname lastname email specialization')
            .populate('assignedBy', 'firstname lastname');

        res.json({
            success: true,
            message: 'Ticket assigned successfully',
            ticket: populatedTicket
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error assigning ticket',
            error: error.message
        });
    }
};

// Auto-assign ticket
export const autoAssignTicket = async (req, res) => {
    try {
        const { ticketId } = req.body;

        if (!ticketId) {
            return res.status(400).json({
                success: false,
                message: 'Ticket ID is required'
            });
        }

        const ticket = await Ticket.findById(ticketId);

        if (!ticket) {
            return res.status(404).json({
                success: false,
                message: 'Ticket not found'
            });
        }

        // Find available agents with matching specialization
        const availableAgents = await User.find({
            role: 'agent',
            availability: 'available'
        }).sort({ assignedTickets: 1 }); // Sort by workload

        if (availableAgents.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'No available agents found'
            });
        }

        // Select agent with least tickets
        const selectedAgent = availableAgents[0];

        // Assign ticket
        ticket.assignee = selectedAgent._id;
        ticket.status = 'in-progress';
        ticket.assignedAt = new Date();
        await ticket.save();

        // Update agent availability to 'busy'
        selectedAgent.availability = 'busy';
        await selectedAgent.save();

        const populatedTicket = await Ticket.findById(ticketId)
            .populate('createdBy', 'firstname lastname email')
            .populate('assignee', 'firstname lastname email');

        res.status(200).json({
            success: true,
            message: 'Ticket auto-assigned successfully',
            ticket: populatedTicket,
            assignedTo: {
                id: selectedAgent._id,
                name: `${selectedAgent.firstname} ${selectedAgent.lastname}`
            }
        });
    } catch (error) {
        console.error('Error auto-assigning ticket:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to auto-assign ticket',
            error: error.message
        });
    }
};

// Update ticket status (Agent/Admin)
export const updateTicketStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        const ticket = await Ticket.findById(id);

        if (!ticket) {
            return res.status(404).json({
                success: false,
                message: 'Ticket not found'
            });
        }

        const oldStatus = ticket.status;
        ticket.status = status;

        if (status === 'resolved') {
            ticket.resolvedAt = new Date();
            ticket.resolvedBy = req.user._id;
        }

        if (status === 'closed') {
            ticket.closedAt = new Date();
        }

        await ticket.save();

        // Update agent availability if ticket is closed
        if (status === 'closed' && ticket.assignee) {
            await updateAgentAvailability(ticket.assignee);
        }

        const updatedTicket = await Ticket.findById(id)
            .populate('createdBy', 'firstname lastname email')
            .populate('assignee', 'firstname lastname email')
            .populate('resolvedBy', 'firstname lastname');

        res.json({
            success: true,
            message: 'Ticket status updated successfully',
            ticket: updatedTicket
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error updating ticket status',
            error: error.message
        });
    }
};

// Add comment to ticket
export const addComment = async (req, res) => {
    try {
        const { content, isInternal } = req.body;
        const ticketId = req.params.id;

        const ticket = await Ticket.findById(ticketId);
        if (!ticket) {
            return res.status(404).json({
                success: false,
                message: 'Ticket not found'
            });
        }

        // Check authorization
        if (req.user.role === 'client' && ticket.createdBy.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to comment on this ticket'
            });
        }

        if (req.user.role === 'agent' && ticket.assignee && ticket.assignee.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to comment on this ticket'
            });
        }

        const comment = {
            content,
            author: req.user._id,
            isInternal: isInternal || false,
            createdAt: new Date()
        };

        ticket.comments.push(comment);
        ticket.lastUpdated = new Date();

        await ticket.save();
        await ticket.populate('comments.author', 'firstname lastname email role');

        res.json({
            success: true,
            message: 'Comment added successfully',
            ticket
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error adding comment',
            error: error.message
        });
    }
};

// Update ticket details (Client can update before assignment, Admin/Agent can update assigned tickets)
export const updateTicket = async (req, res) => {
    try {
        const ticketId = req.params.id;
        const updates = req.body;

        const ticket = await Ticket.findById(ticketId);
        if (!ticket) {
            return res.status(404).json({
                success: false,
                message: 'Ticket not found'
            });
        }

        // Authorization checks
        if (req.user.role === 'client') {
            if (ticket.createdBy.toString() !== req.user._id.toString()) {
                return res.status(403).json({
                    success: false,
                    message: 'Not authorized to update this ticket'
                });
            }
            if (ticket.status !== 'open') {
                return res.status(403).json({
                    success: false,
                    message: 'Cannot update ticket after assignment'
                });
            }
        }

        // Update allowed fields
        const allowedUpdates = ['subject', 'description', 'priority', 'category', 'attachments'];
        allowedUpdates.forEach(field => {
            if (updates[field] !== undefined) {
                ticket[field] = updates[field];
            }
        });

        ticket.lastUpdated = new Date();
        await ticket.save();

        res.json({
            success: true,
            message: 'Ticket updated successfully',
            ticket
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error updating ticket',
            error: error.message
        });
    }
};

// Delete ticket (Admin only)
export const deleteTicket = async (req, res) => {
    try {
        const ticket = await Ticket.findByIdAndDelete(req.params.id);

        if (!ticket) {
            return res.status(404).json({
                success: false,
                message: 'Ticket not found'
            });
        }

        // Remove from agent's assignedTickets
        if (ticket.assignee) {
            await User.findByIdAndUpdate(ticket.assignee, {
                $pull: { assignedTickets: ticket._id }
            });
        }

        res.json({
            success: true,
            message: 'Ticket deleted successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error deleting ticket',
            error: error.message
        });
    }
};

// Get ticket statistics (Admin dashboard)
export const getTicketStats = async (req, res) => {
    try {
        const stats = await Ticket.aggregate([
            {
                $facet: {
                    byStatus: [
                        { $group: { _id: '$status', count: { $sum: 1 } } }
                    ],
                    byPriority: [
                        { $group: { _id: '$priority', count: { $sum: 1 } } }
                    ],
                    byCategory: [
                        { $group: { _id: '$category', count: { $sum: 1 } } }
                    ],
                    totalTickets: [
                        { $count: 'total' }
                    ],
                    averageResolutionTime: [
                        {
                            $match: {
                                status: 'resolved',
                                resolvedAt: { $exists: true }
                            }
                        },
                        {
                            $project: {
                                resolutionTime: {
                                    $subtract: ['$resolvedAt', '$createdAt']
                                }
                            }
                        },
                        {
                            $group: {
                                _id: null,
                                avgTime: { $avg: '$resolutionTime' }
                            }
                        }
                    ]
                }
            }
        ]);

        res.json({
            success: true,
            stats: stats[0]
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching statistics',
            error: error.message
        });
    }
};

// Get agent workload (Admin)
export const getAgentWorkload = async (req, res) => {
    try {
        const agents = await User.find({ role: 'agent' })
            .populate('assignedTickets', 'subject status priority createdAt')
            .select('firstname lastname email specialization assignedTickets');

        const workload = agents.map(agent => ({
            agent: {
                id: agent._id,
                name: `${agent.firstname} ${agent.lastname}`,
                email: agent.email,
                specialization: agent.specialization
            },
            totalTickets: agent.assignedTickets.length,
            openTickets: agent.assignedTickets.filter(t => t.status === 'open').length,
            inProgressTickets: agent.assignedTickets.filter(t => t.status === 'in-progress').length,
            resolvedTickets: agent.assignedTickets.filter(t => t.status === 'resolved').length
        }));

        res.json({
            success: true,
            workload
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching agent workload',
            error: error.message
        });
    }
};

// Add a new endpoint to manually check and update agent availability
export const checkAgentAvailability = async (req, res) => {
    try {
        const agents = await User.find({ role: 'agent' });

        for (const agent of agents) {
            await updateAgentAvailability(agent._id);
        }

        const updatedAgents = await User.find({ role: 'agent' })
            .select('firstname lastname email specialization availability assignedTickets');

        res.json({
            success: true,
            message: 'Agent availability updated',
            agents: updatedAgents
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error checking agent availability',
            error: error.message
        });
    }
};

// Export the helper function for use in other controllers
export { updateAgentAvailability };