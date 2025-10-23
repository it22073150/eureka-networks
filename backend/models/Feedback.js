import mongoose from "mongoose";

const feedbackSchema = new mongoose.Schema({
    ticket: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Ticket',
        required: true
    },
    rating: {
        type: Number,
        required: true,
        min: 1,
        max: 5
    },
    feedbackType: {
        type: String,
        enum: ['suggestion', 'bug_report', 'compliment', 'complaint', 'other'],
        required: true
    },
    comments: {
        type: String,
        required: true
    },
    contactEmail: {
        type: String
    },
    contactPhone: {
        type: String
    },
    submittedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }
}, { timestamps: true });

const Feedback = mongoose.model("Feedback", feedbackSchema);

export default Feedback;