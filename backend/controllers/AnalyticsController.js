import Ticket from '../models/Ticket.js';
import User from '../models/User.js';
import Feedback from '../models/Feedback.js';

// Get comprehensive analytics data
export const getAnalytics = async (req, res) => {
    try {
        const { timeRange = '3months' } = req.query;

        // Calculate date range
        const now = new Date();
        let startDate;

        switch (timeRange) {
            case '1month':
                startDate = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
                break;
            case '3months':
                startDate = new Date(now.getFullYear(), now.getMonth() - 3, now.getDate());
                break;
            case '6months':
                startDate = new Date(now.getFullYear(), now.getMonth() - 6, now.getDate());
                break;
            case '1year':
                startDate = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate());
                break;
            default:
                startDate = new Date(now.getFullYear(), now.getMonth() - 3, now.getDate());
        }

        // Fetch all tickets within date range
        const tickets = await Ticket.find({
            createdAt: { $gte: startDate }
        }).populate('assignee', 'firstname lastname');

        // Calculate average resolution time
        const closedTickets = tickets.filter(t => t.status === 'closed' && t.closedAt);
        const totalResolutionTime = closedTickets.reduce((sum, ticket) => {
            const resolutionTime = (new Date(ticket.closedAt) - new Date(ticket.createdAt)) / (1000 * 60 * 60); // hours
            return sum + resolutionTime;
        }, 0);
        const avgResolutionTime = closedTickets.length > 0
            ? (totalResolutionTime / closedTickets.length).toFixed(1)
            : 0;

        // Calculate SLA compliance
        const ticketsWithSLA = tickets.filter(t => t.slaDeadline);
        const slaCompliant = ticketsWithSLA.filter(t => {
            if (t.status === 'closed' && t.closedAt) {
                return new Date(t.closedAt) <= new Date(t.slaDeadline);
            }
            return new Date() <= new Date(t.slaDeadline);
        });
        const slaComplianceRate = ticketsWithSLA.length > 0
            ? Math.round((slaCompliant.length / ticketsWithSLA.length) * 100)
            : 100;

        // Get ticket volume by month
        const ticketVolumeByMonth = await Ticket.aggregate([
            {
                $match: {
                    createdAt: { $gte: startDate }
                }
            },
            {
                $group: {
                    _id: {
                        year: { $year: '$createdAt' },
                        month: { $month: '$createdAt' }
                    },
                    count: { $sum: 1 }
                }
            },
            {
                $sort: { '_id.year': 1, '_id.month': 1 }
            }
        ]);

        // Get resolution time by category
        const resolutionTimeByCategory = await Ticket.aggregate([
            {
                $match: {
                    status: 'closed',
                    closedAt: { $exists: true },
                    createdAt: { $gte: startDate }
                }
            },
            {
                $group: {
                    _id: '$category',
                    avgTime: {
                        $avg: {
                            $divide: [
                                { $subtract: ['$closedAt', '$createdAt'] },
                                1000 * 60 * 60 // Convert to hours
                            ]
                        }
                    },
                    count: { $sum: 1 }
                }
            },
            {
                $sort: { avgTime: -1 }
            }
        ]);

        // Get tickets by status
        const ticketsByStatus = await Ticket.aggregate([
            {
                $match: {
                    createdAt: { $gte: startDate }
                }
            },
            {
                $group: {
                    _id: '$status',
                    count: { $sum: 1 }
                }
            }
        ]);

        // Get tickets by priority
        const ticketsByPriority = await Ticket.aggregate([
            {
                $match: {
                    createdAt: { $gte: startDate }
                }
            },
            {
                $group: {
                    _id: '$priority',
                    count: { $sum: 1 }
                }
            }
        ]);

        // Get trend analysis - most common issues
        const trendAnalysis = await Ticket.aggregate([
            {
                $match: {
                    createdAt: { $gte: startDate }
                }
            },
            {
                $group: {
                    _id: '$category',
                    frequency: { $sum: 1 },
                    tickets: { $push: '$$ROOT' }
                }
            },
            {
                $project: {
                    _id: 1,
                    frequency: 1,
                    avgResolutionTime: {
                        $avg: {
                            $map: {
                                input: {
                                    $filter: {
                                        input: '$tickets',
                                        cond: { $and: [{ $eq: ['$$this.status', 'closed'] }, { $ne: ['$$this.closedAt', null] }] }
                                    }
                                },
                                as: 'ticket',
                                in: {
                                    $divide: [
                                        { $subtract: ['$$ticket.closedAt', '$$ticket.createdAt'] },
                                        1000 * 60 * 60
                                    ]
                                }
                            }
                        }
                    },
                    criticalCount: {
                        $size: {
                            $filter: {
                                input: '$tickets',
                                cond: { $in: ['$$this.priority', ['high', 'critical']] }
                            }
                        }
                    }
                }
            },
            {
                $sort: { frequency: -1 }
            },
            {
                $limit: 10
            }
        ]);

        // Calculate comparison metrics (previous period)
        const previousPeriodStart = new Date(startDate);
        previousPeriodStart.setMonth(previousPeriodStart.getMonth() - (timeRange === '1month' ? 1 : timeRange === '3months' ? 3 : 6));

        const previousTickets = await Ticket.find({
            createdAt: { $gte: previousPeriodStart, $lt: startDate }
        });

        const previousClosedTickets = previousTickets.filter(t => t.status === 'closed' && t.closedAt);
        const previousAvgResolutionTime = previousClosedTickets.length > 0
            ? previousClosedTickets.reduce((sum, ticket) => {
                const resolutionTime = (new Date(ticket.closedAt) - new Date(ticket.createdAt)) / (1000 * 60 * 60);
                return sum + resolutionTime;
            }, 0) / previousClosedTickets.length
            : 0;

        const resolutionTimeChange = previousAvgResolutionTime > 0
            ? (((avgResolutionTime - previousAvgResolutionTime) / previousAvgResolutionTime) * 100).toFixed(1)
            : 0;

        const resolvedTicketsChange = previousClosedTickets.length > 0
            ? (((closedTickets.length - previousClosedTickets.length) / previousClosedTickets.length) * 100).toFixed(1)
            : 0;

        res.json({
            success: true,
            analytics: {
                overview: {
                    totalTickets: tickets.length,
                    resolvedTickets: closedTickets.length,
                    avgResolutionTime: parseFloat(avgResolutionTime),
                    slaComplianceRate,
                    metrics: {
                        resolutionTimeChange: parseFloat(resolutionTimeChange),
                        resolvedTicketsChange: parseFloat(resolvedTicketsChange)
                    }
                },
                ticketVolumeByMonth,
                resolutionTimeByCategory,
                ticketsByStatus,
                ticketsByPriority,
                trendAnalysis
            }
        });
    } catch (error) {
        console.error('Analytics error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching analytics data',
            error: error.message
        });
    }
};

// Get agent performance analytics
export const getAgentPerformance = async (req, res) => {
    try {
        const agents = await User.find({ role: 'agent' })
            .populate('assignedTickets')
            .select('firstname lastname email assignedTickets');

        const agentPerformance = await Promise.all(
            agents.map(async (agent) => {
                const tickets = agent.assignedTickets || [];
                const closedTickets = tickets.filter(t => t.status === 'closed' && t.closedAt);

                const avgResolutionTime = closedTickets.length > 0
                    ? closedTickets.reduce((sum, ticket) => {
                        const resolutionTime = (new Date(ticket.closedAt) - new Date(ticket.createdAt)) / (1000 * 60 * 60);
                        return sum + resolutionTime;
                    }, 0) / closedTickets.length
                    : 0;

                return {
                    agentId: agent._id,
                    name: `${agent.firstname} ${agent.lastname}`,
                    email: agent.email,
                    totalTickets: tickets.length,
                    openTickets: tickets.filter(t => t.status === 'open').length,
                    inProgressTickets: tickets.filter(t => t.status === 'in-progress').length,
                    resolvedTickets: closedTickets.length,
                    avgResolutionTime: avgResolutionTime.toFixed(1)
                };
            })
        );

        res.json({
            success: true,
            agentPerformance: agentPerformance.sort((a, b) => b.resolvedTickets - a.resolvedTickets)
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching agent performance data',
            error: error.message
        });
    }
};

// Get customer satisfaction analytics
export const getCustomerSatisfaction = async (req, res) => {
    try {
        const feedback = await Feedback.find()
            .populate('ticket', 'category')
            .sort({ createdAt: -1 });

        const avgRating = feedback.length > 0
            ? (feedback.reduce((sum, fb) => sum + fb.rating, 0) / feedback.length).toFixed(1)
            : 0;

        const ratingDistribution = await Feedback.aggregate([
            {
                $group: {
                    _id: '$rating',
                    count: { $sum: 1 }
                }
            },
            {
                $sort: { _id: 1 }
            }
        ]);

        const feedbackByCategory = await Feedback.aggregate([
            {
                $lookup: {
                    from: 'tickets',
                    localField: 'ticket',
                    foreignField: '_id',
                    as: 'ticketInfo'
                }
            },
            {
                $unwind: '$ticketInfo'
            },
            {
                $group: {
                    _id: '$ticketInfo.category',
                    avgRating: { $avg: '$rating' },
                    count: { $sum: 1 }
                }
            },
            {
                $sort: { avgRating: -1 }
            }
        ]);

        res.json({
            success: true,
            satisfaction: {
                avgRating: parseFloat(avgRating),
                totalFeedback: feedback.length,
                ratingDistribution,
                feedbackByCategory
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching customer satisfaction data',
            error: error.message
        });
    }
};