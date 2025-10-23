import Feedback from '../models/Feedback.js';
import Ticket from '../models/Ticket.js';

// Submit feedback
export const submitFeedback = async (req, res) => {
    try {
        const { ticketId, rating, feedbackType, comments, contactEmail, contactPhone } = req.body;

        // Verify ticket exists and belongs to user
        const ticket = await Ticket.findById(ticketId);
        if (!ticket) {
            return res.status(404).json({
                success: false,
                message: 'Ticket not found'
            });
        }

        if (ticket.createdBy.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to submit feedback for this ticket'
            });
        }

        // Check if feedback already exists for this ticket
        const existingFeedback = await Feedback.findOne({ ticket: ticketId });
        if (existingFeedback) {
            return res.status(400).json({
                success: false,
                message: 'Feedback already submitted for this ticket'
            });
        }

        const feedback = new Feedback({
            ticket: ticketId,
            rating,
            feedbackType,
            comments,
            contactEmail,
            contactPhone,
            submittedBy: req.user._id
        });

        await feedback.save();

        // Populate ticket and user info
        await feedback.populate('ticket', 'subject status');
        await feedback.populate('submittedBy', 'firstname lastname email');

        res.status(201).json({
            success: true,
            message: 'Feedback submitted successfully',
            feedback
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error submitting feedback',
            error: error.message
        });
    }
};

// Get feedback for a ticket
export const getFeedbackByTicket = async (req, res) => {
    try {
        const { ticketId } = req.params;

        const feedback = await Feedback.findOne({ ticket: ticketId })
            .populate('submittedBy', 'firstname lastname email')
            .populate('ticket', 'subject status');

        if (!feedback) {
            return res.status(404).json({
                success: false,
                message: 'No feedback found for this ticket'
            });
        }

        res.json({
            success: true,
            feedback
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching feedback',
            error: error.message
        });
    }
};

// Get all feedback (Admin only)
export const getAllFeedback = async (req, res) => {
    try {
        const { rating, feedbackType, sortBy = 'createdAt', order = 'desc' } = req.query;

        let query = {};

        if (rating) query.rating = parseInt(rating);
        if (feedbackType) query.feedbackType = feedbackType;

        const feedback = await Feedback.find(query)
            .populate('submittedBy', 'firstname lastname email')
            .populate('ticket', 'subject status priority category')
            .sort({ [sortBy]: order === 'desc' ? -1 : 1 });

        res.json({
            success: true,
            count: feedback.length,
            feedback
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching feedback',
            error: error.message
        });
    }
};

// Get feedback statistics (Admin only)
export const getFeedbackStats = async (req, res) => {
    try {
        const stats = await Feedback.aggregate([
            {
                $facet: {
                    averageRating: [
                        {
                            $group: {
                                _id: null,
                                avgRating: { $avg: '$rating' },
                                totalFeedback: { $sum: 1 }
                            }
                        }
                    ],
                    ratingDistribution: [
                        {
                            $group: {
                                _id: '$rating',
                                count: { $sum: 1 }
                            }
                        },
                        { $sort: { _id: 1 } }
                    ],
                    byType: [
                        {
                            $group: {
                                _id: '$feedbackType',
                                count: { $sum: 1 }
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
            message: 'Error fetching feedback statistics',
            error: error.message
        });
    }
};