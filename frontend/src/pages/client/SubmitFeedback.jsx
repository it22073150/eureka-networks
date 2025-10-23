import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useGetTicketByIdQuery } from '../../redux/features/ticketSlice';
import { useSubmitFeedbackMutation, useGetFeedbackByTicketQuery } from '../../redux/features/feedbackSlice';
import ClientHeader from '../../components/common/ClientHeader';
import toast from 'react-hot-toast';

export default function SubmitFeedback() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { data: ticketData, isLoading: ticketLoading } = useGetTicketByIdQuery(id);
    const { data: existingFeedback, isLoading: feedbackLoading } = useGetFeedbackByTicketQuery(id);
    const [submitFeedback, { isLoading: isSubmitting }] = useSubmitFeedbackMutation();

    const [formData, setFormData] = useState({
        rating: 0,
        feedbackType: '',
        comments: '',
        contactEmail: '',
        contactPhone: ''
    });

    const [hoveredRating, setHoveredRating] = useState(0);
    const [errors, setErrors] = useState({});

    const ticket = ticketData?.ticket;

    useEffect(() => {
        // Check if ticket is closed
        if (ticket && ticket.status !== 'closed') {
            toast.error('Feedback can only be submitted for closed tickets');
            navigate(`/client/tickets/${id}`);
        }

        // Check if feedback already exists
        if (existingFeedback?.feedback) {
            toast.error('You have already submitted feedback for this ticket');
            navigate(`/client/tickets/${id}/completed`);
        }
    }, [ticket, existingFeedback, id, navigate]);

    const feedbackTypes = [
        { value: 'suggestion', label: 'Suggestion' },
        { value: 'bug_report', label: 'Bug Report' },
        { value: 'compliment', label: 'Compliment' },
        { value: 'complaint', label: 'Complaint' },
        { value: 'other', label: 'Other' }
    ];

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));

        if (errors[name]) {
            setErrors(prev => ({
                ...prev,
                [name]: ''
            }));
        }
    };

    const handleRatingClick = (rating) => {
        setFormData(prev => ({
            ...prev,
            rating
        }));
        if (errors.rating) {
            setErrors(prev => ({
                ...prev,
                rating: ''
            }));
        }
    };

    const validateForm = () => {
        const newErrors = {};

        if (formData.rating === 0) {
            newErrors.rating = 'Please select a rating';
        }

        if (!formData.feedbackType) {
            newErrors.feedbackType = 'Please select a feedback type';
        }

        if (!formData.comments.trim()) {
            newErrors.comments = 'Please enter your feedback';
        } else if (formData.comments.trim().length < 10) {
            newErrors.comments = 'Feedback must be at least 10 characters';
        }

        if (formData.contactEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.contactEmail)) {
            newErrors.contactEmail = 'Please enter a valid email address';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validateForm()) {
            toast.error('Please fix the errors in the form');
            return;
        }

        try {
            await submitFeedback({
                ticketId: id,
                rating: formData.rating,
                feedbackType: formData.feedbackType,
                comments: formData.comments.trim(),
                contactEmail: formData.contactEmail.trim() || undefined,
                contactPhone: formData.contactPhone.trim() || undefined
            }).unwrap();

            toast.success('Thank you for your feedback!');
            navigate(`/client/tickets/${id}/completed`);
        } catch (error) {
            toast.error(error?.data?.message || 'Failed to submit feedback');
        }
    };

    if (ticketLoading || feedbackLoading) {
        return (
            <div className="min-h-screen bg-gray-50">
                <ClientHeader />
                <div className="max-w-7xl mx-auto px-4 py-8">
                    <div className="flex items-center justify-center h-64">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <ClientHeader />

            <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <div className="max-w-2xl mx-auto">
                    {/* Header */}
                    <div className="mb-8">
                        <h2 className="text-3xl font-bold tracking-tight text-gray-900">Submit Feedback</h2>
                        <p className="mt-2 text-gray-600">
                            We value your opinion. Please let us know how we can improve.
                        </p>
                        {ticket && (
                            <div className="mt-4 p-4 bg-blue-50 rounded-lg">
                                <p className="text-sm font-medium text-gray-700">
                                    Ticket: <span className="text-blue-600">{ticket.subject}</span>
                                </p>
                                <p className="text-xs text-gray-500 mt-1">
                                    TKT-{ticket._id.slice(-6).toUpperCase()}
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Form */}
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Overall Satisfaction */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Overall Satisfaction <span className="text-red-500">*</span>
                            </label>
                            <div className="flex items-center gap-2">
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <button
                                        key={star}
                                        type="button"
                                        onClick={() => handleRatingClick(star)}
                                        onMouseEnter={() => setHoveredRating(star)}
                                        onMouseLeave={() => setHoveredRating(0)}
                                        className="transition-colors focus:outline-none"
                                    >
                                        <svg
                                            className={`w-10 h-10 ${
                                                star <= (hoveredRating || formData.rating)
                                                    ? 'text-yellow-400 fill-current'
                                                    : 'text-gray-300'
                                            }`}
                                            fill={star <= (hoveredRating || formData.rating) ? 'currentColor' : 'none'}
                                            stroke="currentColor"
                                            viewBox="0 0 24 24"
                                        >
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth={2}
                                                d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"
                                            />
                                        </svg>
                                    </button>
                                ))}
                            </div>
                            {formData.rating > 0 && (
                                <p className="mt-2 text-sm text-gray-600">
                                    You rated: <span className="font-semibold">{formData.rating} out of 5 stars</span>
                                </p>
                            )}
                            {errors.rating && (
                                <p className="mt-1 text-sm text-red-600">{errors.rating}</p>
                            )}
                        </div>

                        {/* Feedback Type */}
                        <div>
                            <label htmlFor="feedbackType" className="block text-sm font-medium text-gray-700 mb-2">
                                Feedback Type <span className="text-red-500">*</span>
                            </label>
                            <select
                                id="feedbackType"
                                name="feedbackType"
                                value={formData.feedbackType}
                                onChange={handleChange}
                                className={`w-full px-4 py-3 rounded-lg border ${
                                    errors.feedbackType
                                        ? 'border-red-500 focus:ring-red-500'
                                        : 'border-gray-300 focus:ring-blue-500'
                                } focus:ring-2 focus:outline-none transition-colors`}
                            >
                                <option value="">Select feedback type</option>
                                {feedbackTypes.map((type) => (
                                    <option key={type.value} value={type.value}>
                                        {type.label}
                                    </option>
                                ))}
                            </select>
                            {errors.feedbackType && (
                                <p className="mt-1 text-sm text-red-600">{errors.feedbackType}</p>
                            )}
                        </div>

                        {/* Comments */}
                        <div>
                            <label htmlFor="comments" className="block text-sm font-medium text-gray-700 mb-2">
                                Comments <span className="text-red-500">*</span>
                            </label>
                            <textarea
                                id="comments"
                                name="comments"
                                value={formData.comments}
                                onChange={handleChange}
                                placeholder="Enter your feedback here..."
                                rows="6"
                                className={`w-full px-4 py-3 rounded-lg border resize-none ${
                                    errors.comments
                                        ? 'border-red-500 focus:ring-red-500'
                                        : 'border-gray-300 focus:ring-blue-500'
                                } focus:ring-2 focus:outline-none transition-colors`}
                            />
                            <div className="mt-1 flex justify-between items-center">
                                {errors.comments ? (
                                    <p className="text-sm text-red-600">{errors.comments}</p>
                                ) : (
                                    <p className="text-sm text-gray-500">
                                        {formData.comments.length} characters
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Contact Information */}
                        <div className="border-t border-gray-200 pt-6">
                            <p className="text-sm font-medium text-gray-700 mb-4">
                                Contact Information (Optional)
                            </p>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                <div>
                                    <label htmlFor="contactEmail" className="block text-sm font-medium text-gray-700 mb-2">
                                        Email
                                    </label>
                                    <input
                                        type="email"
                                        id="contactEmail"
                                        name="contactEmail"
                                        value={formData.contactEmail}
                                        onChange={handleChange}
                                        placeholder="Your email address"
                                        className={`w-full px-4 py-3 rounded-lg border ${
                                            errors.contactEmail
                                                ? 'border-red-500 focus:ring-red-500'
                                                : 'border-gray-300 focus:ring-blue-500'
                                        } focus:ring-2 focus:outline-none transition-colors`}
                                    />
                                    {errors.contactEmail && (
                                        <p className="mt-1 text-sm text-red-600">{errors.contactEmail}</p>
                                    )}
                                </div>
                                <div>
                                    <label htmlFor="contactPhone" className="block text-sm font-medium text-gray-700 mb-2">
                                        Phone
                                    </label>
                                    <input
                                        type="tel"
                                        id="contactPhone"
                                        name="contactPhone"
                                        value={formData.contactPhone}
                                        onChange={handleChange}
                                        placeholder="Your phone number"
                                        className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none transition-colors"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Submit Button */}
                        <div className="flex justify-end gap-4 pt-6 border-t border-gray-200">
                            <button
                                type="button"
                                onClick={() => navigate(`/client/tickets/${id}/completed`)}
                                className="px-6 py-3 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition-colors"
                            >
                                Skip for Now
                            </button>
                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
                            >
                                {isSubmitting ? 'Submitting...' : 'Submit Feedback'}
                            </button>
                        </div>
                    </form>
                </div>
            </main>
        </div>
    );
}