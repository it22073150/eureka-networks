import mongoose from "mongoose";

const commentSchema = new mongoose.Schema({
    content: {
        type: String,
        required: true
    },
    author: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    isInternal: {
        type: Boolean,
        default: false
    }
}, { timestamps: true });

const ticketSchema = new mongoose.Schema({
    subject: {
        type: String,
        required: true
    },
    description: {
        type: String,
        required: true
    },
    status: {
        type: String,
        enum: ['open', 'in-progress', 'resolved', 'closed'],
        default: 'open'
    },
    priority: {
        type: String,
        enum: ['low', 'medium', 'high', 'critical'],
        required: true
    },
    category: {
        type: String,
        enum: ['network-issue', 'equipment-maintenance', 'software-bug', 'access-request', 'other'],
        required: true
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    assignee: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    assignedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    assignedAt: {
        type: Date
    },
    resolvedAt: {
        type: Date
    },
    resolvedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    closedAt: {
        type: Date
    },
    attachments: [{
        filename: String,
        url: String,
        uploadedAt: {
            type: Date,
            default: Date.now
        }
    }],
    comments: [commentSchema],
    lastUpdated: {
        type: Date,
        default: Date.now
    },
    slaDeadline: {
        type: Date
    },
    slaBreach: {
        type: Boolean,
        default: false
    }
}, { timestamps: true });

// Virtual for custom ticket ID
ticketSchema.virtual('customId').get(function () {
    return `TKT-${this._id.toString().slice(-6).toUpperCase()}`;
});

// Virtual for resolution time in hours
ticketSchema.virtual('resolutionTimeHours').get(function () {
    if (this.resolvedAt && this.createdAt) {
        return Math.floor((this.resolvedAt - this.createdAt) / (1000 * 60 * 60));
    }
    return null;
});

// Set SLA deadline based on priority
ticketSchema.pre('save', function (next) {
    if (this.isNew) {
        const slaHours = {
            'critical': 4,
            'high': 24,
            'medium': 72,
            'low': 168
        };

        const deadline = new Date(this.createdAt);
        deadline.setHours(deadline.getHours() + slaHours[this.priority]);
        this.slaDeadline = deadline;
    }

    // Check SLA breach
    if (this.status !== 'resolved' && this.status !== 'closed' && new Date() > this.slaDeadline) {
        this.slaBreach = true;
    }

    next();
});

// Ensure virtuals are included in JSON
ticketSchema.set('toJSON', { virtuals: true });
ticketSchema.set('toObject', { virtuals: true });

const Ticket = mongoose.model("Ticket", ticketSchema);
export default Ticket;