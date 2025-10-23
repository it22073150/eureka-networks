import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGetAllFeedbackQuery, useGetFeedbackStatsQuery } from '../../redux/features/feedbackSlice';
import AdminHeader from '../../components/common/AdminHeader';

export default function AdminFeedback() {
    const navigate = useNavigate();
    const { data: feedbackData, isLoading: feedbackLoading } = useGetAllFeedbackQuery({});
    const { data: statsData, isLoading: statsLoading } = useGetFeedbackStatsQuery();

    const [searchQuery, setSearchQuery] = useState('');
    const [ratingFilter, setRatingFilter] = useState('all');
    const [typeFilter, setTypeFilter] = useState('all');
    const [sortBy, setSortBy] = useState('createdAt');
    const [showFilters, setShowFilters] = useState(false);

    const allFeedback = feedbackData?.feedback || [];
    const stats = statsData?.stats || {};

    // Filter feedback
    const filteredFeedback = useMemo(() => {
        let feedback = [...allFeedback];

        // Search filter
        if (searchQuery.trim()) {
            const query = searchQuery.toLowerCase();
            feedback = feedback.filter(fb =>
                fb.comments.toLowerCase().includes(query) ||
                fb.ticket?.subject?.toLowerCase().includes(query) ||
                fb.submittedBy?.firstname?.toLowerCase().includes(query) ||
                fb.submittedBy?.lastname?.toLowerCase().includes(query) ||
                fb.submittedBy?.email?.toLowerCase().includes(query)
            );
        }

        // Rating filter
        if (ratingFilter !== 'all') {
            feedback = feedback.filter(fb => fb.rating === parseInt(ratingFilter));
        }

        // Type filter
        if (typeFilter !== 'all') {
            feedback = feedback.filter(fb => fb.feedbackType === typeFilter);
        }

        // Sort
        feedback.sort((a, b) => {
            if (sortBy === 'createdAt') {
                return new Date(b.createdAt) - new Date(a.createdAt);
            } else if (sortBy === 'rating') {
                return b.rating - a.rating;
            }
            return 0;
        });

        return feedback;
    }, [allFeedback, searchQuery, ratingFilter, typeFilter, sortBy]);

    const averageRating = stats.averageRating?.[0]?.avgRating?.toFixed(1) || 0;
    const totalFeedback = stats.averageRating?.[0]?.totalFeedback || 0;
    const ratingDistribution = stats.ratingDistribution || [];
    const feedbackByType = stats.byType || [];

    const getRatingColor = (rating) => {
        if (rating >= 4) return 'text-green-600';
        if (rating >= 3) return 'text-yellow-600';
        return 'text-red-600';
    };

    const getTypeColor = (type) => {
        const colors = {
            'suggestion': 'bg-blue-100 text-blue-800',
            'bug_report': 'bg-red-100 text-red-800',
            'compliment': 'bg-green-100 text-green-800',
            'complaint': 'bg-orange-100 text-orange-800',
            'other': 'bg-gray-100 text-gray-800'
        };
        return colors[type] || 'bg-gray-100 text-gray-800';
    };

    const getTypeLabel = (type) => {
        const labels = {
            'suggestion': 'Suggestion',
            'bug_report': 'Bug Report',
            'compliment': 'Compliment',
            'complaint': 'Complaint',
            'other': 'Other'
        };
        return labels[type] || type;
    };

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const renderStars = (rating) => {
        return (
            <div className="flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((star) => (
                    <svg
                        key={star}
                        className={`w-5 h-5 ${
                            star <= rating ? 'text-yellow-400 fill-current' : 'text-gray-300'
                        }`}
                        fill={star <= rating ? 'currentColor' : 'none'}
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
                ))}
            </div>
        );
    };

    if (statsLoading || feedbackLoading) {
        return (
            <div className="min-h-screen bg-gray-50">
                <AdminHeader />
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
            <AdminHeader />

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Page Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">Client Feedback</h1>
                    <p className="mt-2 text-gray-600">
                        View and analyze feedback submitted by clients for closed tickets.
                    </p>
                </div>

                {/* Statistics Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                    {/* Total Feedback */}
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600">Total Feedback</p>
                                <p className="text-3xl font-bold text-gray-900 mt-2">{totalFeedback}</p>
                            </div>
                            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
                                </svg>
                            </div>
                        </div>
                    </div>

                    {/* Average Rating */}
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600">Average Rating</p>
                                <div className="flex items-center gap-2 mt-2">
                                    <p className={`text-3xl font-bold ${getRatingColor(averageRating)}`}>
                                        {averageRating}
                                    </p>
                                    <span className="text-gray-400">/5</span>
                                </div>
                            </div>
                            <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                                <svg className="w-6 h-6 text-yellow-600" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                                </svg>
                            </div>
                        </div>
                    </div>

                    {/* Positive Feedback */}
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600">Positive (4-5★)</p>
                                <p className="text-3xl font-bold text-green-600 mt-2">
                                    {ratingDistribution
                                        .filter(r => r._id >= 4)
                                        .reduce((sum, r) => sum + r.count, 0)}
                                </p>
                            </div>
                            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5" />
                                </svg>
                            </div>
                        </div>
                    </div>

                    {/* Negative Feedback */}
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600">Needs Attention (1-2★)</p>
                                <p className="text-3xl font-bold text-red-600 mt-2">
                                    {ratingDistribution
                                        .filter(r => r._id <= 2)
                                        .reduce((sum, r) => sum + r.count, 0)}
                                </p>
                            </div>
                            <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                                <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14H5.236a2 2 0 01-1.789-2.894l3.5-7A2 2 0 018.736 3h4.018a2 2 0 01.485.06l3.76.94m-7 10v5a2 2 0 002 2h.096c.5 0 .905-.405.905-.904 0-.715.211-1.413.608-2.008L17 13V4m-7 10h2m5-10h2a2 2 0 012 2v6a2 2 0 01-2 2h-2.5" />
                                </svg>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Feedback by Type Distribution */}
                {feedbackByType.length > 0 && (
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
                        <h2 className="text-lg font-bold text-gray-900 mb-4">Feedback Distribution by Type</h2>
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
                            {feedbackByType.map((type) => (
                                <div key={type._id} className="text-center">
                                    <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getTypeColor(type._id)}`}>
                                        {getTypeLabel(type._id)}
                                    </div>
                                    <p className="text-2xl font-bold text-gray-900 mt-2">{type.count}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Search and Filters */}
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
                    <div className="flex flex-col md:flex-row gap-4">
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
                                placeholder="Search feedback, tickets, or clients..."
                                className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            />
                        </div>

                        {/* Filter Toggle Button */}
                        <button
                            onClick={() => setShowFilters(!showFilters)}
                            className="px-4 py-2.5 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors flex items-center gap-2"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                            </svg>
                            <span>Filters</span>
                            {(ratingFilter !== 'all' || typeFilter !== 'all') && (
                                <span className="ml-1 px-2 py-0.5 bg-blue-600 text-white text-xs rounded-full">
                                    {[ratingFilter !== 'all' ? 1 : 0, typeFilter !== 'all' ? 1 : 0].reduce((a, b) => a + b, 0)}
                                </span>
                            )}
                        </button>
                    </div>

                    {/* Filters Dropdown */}
                    {showFilters && (
                        <div className="mt-4 pt-4 border-t border-gray-200 grid grid-cols-1 sm:grid-cols-3 gap-4">
                            {/* Rating Filter */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Rating</label>
                                <select
                                    value={ratingFilter}
                                    onChange={(e) => setRatingFilter(e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                >
                                    <option value="all">All Ratings</option>
                                    <option value="5">5 Stars</option>
                                    <option value="4">4 Stars</option>
                                    <option value="3">3 Stars</option>
                                    <option value="2">2 Stars</option>
                                    <option value="1">1 Star</option>
                                </select>
                            </div>

                            {/* Type Filter */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Type</label>
                                <select
                                    value={typeFilter}
                                    onChange={(e) => setTypeFilter(e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                >
                                    <option value="all">All Types</option>
                                    <option value="suggestion">Suggestion</option>
                                    <option value="bug_report">Bug Report</option>
                                    <option value="compliment">Compliment</option>
                                    <option value="complaint">Complaint</option>
                                    <option value="other">Other</option>
                                </select>
                            </div>

                            {/* Sort By */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Sort By</label>
                                <select
                                    value={sortBy}
                                    onChange={(e) => setSortBy(e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                >
                                    <option value="createdAt">Most Recent</option>
                                    <option value="rating">Highest Rating</option>
                                </select>
                            </div>
                        </div>
                    )}

                    {/* Active Filters */}
                    {(ratingFilter !== 'all' || typeFilter !== 'all') && (
                        <div className="mt-4 flex items-center gap-2 flex-wrap">
                            <span className="text-sm text-gray-600">Active filters:</span>
                            {ratingFilter !== 'all' && (
                                <span className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full">
                                    Rating: {ratingFilter} stars
                                    <button onClick={() => setRatingFilter('all')} className="hover:text-blue-900">
                                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                        </svg>
                                    </button>
                                </span>
                            )}
                            {typeFilter !== 'all' && (
                                <span className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full">
                                    Type: {getTypeLabel(typeFilter)}
                                    <button onClick={() => setTypeFilter('all')} className="hover:text-blue-900">
                                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                        </svg>
                                    </button>
                                </span>
                            )}
                            <button
                                onClick={() => {
                                    setRatingFilter('all');
                                    setTypeFilter('all');
                                }}
                                className="text-xs text-blue-600 hover:text-blue-700 font-medium"
                            >
                                Clear all
                            </button>
                        </div>
                    )}
                </div>

                {/* Feedback List */}
                <div className="space-y-4">
                    {feedbackLoading ? (
                        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 text-center">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                            <p className="mt-4 text-gray-500">Loading feedback...</p>
                        </div>
                    ) : filteredFeedback.length === 0 ? (
                        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 text-center">
                            <svg className="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
                            </svg>
                            <p className="text-gray-500">
                                {searchQuery || ratingFilter !== 'all' || typeFilter !== 'all'
                                    ? 'No feedback found matching your filters'
                                    : 'No feedback submitted yet'}
                            </p>
                        </div>
                    ) : (
                        <>
                            {filteredFeedback.map((feedback) => (
                                <div
                                    key={feedback._id}
                                    className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
                                >
                                    <div className="flex items-start justify-between mb-4">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-3 mb-2">
                                                {renderStars(feedback.rating)}
                                                <span className={`px-2.5 py-0.5 text-xs font-medium rounded-full ${getTypeColor(feedback.feedbackType)}`}>
                                                    {getTypeLabel(feedback.feedbackType)}
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-2 text-sm text-gray-600">
                                                <span className="font-medium text-gray-900">
                                                    {feedback.submittedBy.firstname} {feedback.submittedBy.lastname}
                                                </span>
                                                <span>•</span>
                                                <span>{feedback.submittedBy.email}</span>
                                            </div>
                                        </div>
                                        <span className="text-sm text-gray-500 whitespace-nowrap">
                                            {formatDate(feedback.createdAt)}
                                        </span>
                                    </div>

                                    <div className="mb-4">
                                        <p className="text-gray-800 whitespace-pre-wrap">{feedback.comments}</p>
                                    </div>

                                    <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                                        <div className="flex items-center gap-4 text-sm">
                                            <button
                                                onClick={() => navigate(`/admin/tickets/${feedback.ticket._id}`)}
                                                className="flex items-center gap-1 text-blue-600 hover:text-blue-700 font-medium"
                                            >
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                </svg>
                                                <span>View Ticket: {feedback.ticket.subject}</span>
                                            </button>
                                            <span className="text-gray-400">|</span>
                                            <span className="text-gray-600">
                                                Ticket ID: TKT-{feedback.ticket._id.slice(-6).toUpperCase()}
                                            </span>
                                        </div>

                                        {(feedback.contactEmail || feedback.contactPhone) && (
                                            <div className="flex items-center gap-3 text-sm text-gray-600">
                                                {feedback.contactEmail && (
                                                    <a
                                                        href={`mailto:${feedback.contactEmail}`}
                                                        className="flex items-center gap-1 hover:text-blue-600"
                                                    >
                                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                                        </svg>
                                                        <span>{feedback.contactEmail}</span>
                                                    </a>
                                                )}
                                                {feedback.contactPhone && (
                                                    <a
                                                        href={`tel:${feedback.contactPhone}`}
                                                        className="flex items-center gap-1 hover:text-blue-600"
                                                    >
                                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                                                        </svg>
                                                        <span>{feedback.contactPhone}</span>
                                                    </a>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}

                            {/* Results Summary */}
                            <div className="text-sm text-gray-600 text-center pt-4">
                                Showing <span className="font-medium text-gray-900">{filteredFeedback.length}</span> of{' '}
                                <span className="font-medium text-gray-900">{allFeedback.length}</span> feedback entries
                            </div>
                        </>
                    )}
                </div>
            </main>
        </div>
    );
}