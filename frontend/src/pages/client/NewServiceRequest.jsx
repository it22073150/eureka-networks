import { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCreateTicketMutation, useGetAllTicketsQuery } from '../../redux/features/ticketSlice';
import toast from 'react-hot-toast';
import Header from '../../components/common/Header';
import Button from '../../components/common/Button';
import FileUpload from '../../components/common/FileUpload';

export default function NewServiceRequest() {
    const navigate = useNavigate();
    const [createTicket, { isLoading }] = useCreateTicketMutation();

    // Fetch existing tickets to get previous subjects
    const { data: ticketsData } = useGetAllTicketsQuery({}, {
        pollingInterval: 0 // Disable polling for this component
    });

    const [formData, setFormData] = useState({
        subject: '',
        category: '',
        description: '',
        priority: ''
    });
    const [files, setFiles] = useState([]);
    const [errors, setErrors] = useState({});

    // Autocomplete states
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [filteredSuggestions, setFilteredSuggestions] = useState([]);
    const [activeSuggestionIndex, setActiveSuggestionIndex] = useState(-1);
    const suggestionsRef = useRef(null);
    const inputRef = useRef(null);

    const categories = [
        { value: 'network-issue', label: 'Network Issue' },
        { value: 'equipment-maintenance', label: 'Equipment Maintenance' },
        { value: 'software-bug', label: 'Software Bug' },
        { value: 'access-request', label: 'Access Request' },
        { value: 'other', label: 'Other' }
    ];

    const priorities = [
        { value: 'low', label: 'Low', color: 'text-green-600' },
        { value: 'medium', label: 'Medium', color: 'text-yellow-600' },
        { value: 'high', label: 'High', color: 'text-orange-600' },
        { value: 'critical', label: 'Critical', color: 'text-red-600' }
    ];

    // Extract unique subjects from previous tickets - MEMOIZED
    const previousSubjects = useMemo(() => {
        return ticketsData?.tickets
            ? [...new Set(ticketsData.tickets.map(ticket => ticket.subject))]
            : [];
    }, [ticketsData?.tickets]);

    // Close suggestions when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (
                suggestionsRef.current &&
                !suggestionsRef.current.contains(event.target) &&
                inputRef.current &&
                !inputRef.current.contains(event.target)
            ) {
                setShowSuggestions(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    // Filter suggestions based on input
    useEffect(() => {
        if (formData.subject.trim().length >= 2) {
            const filtered = previousSubjects.filter(subject =>
                subject.toLowerCase().includes(formData.subject.toLowerCase())
            );
            setFilteredSuggestions(filtered);
            setShowSuggestions(filtered.length > 0);
        } else {
            setFilteredSuggestions([]);
            setShowSuggestions(false);
        }
        setActiveSuggestionIndex(-1);
    }, [formData.subject, previousSubjects]);

    const validateForm = () => {
        const newErrors = {};

        if (!formData.subject.trim()) {
            newErrors.subject = 'Subject is required';
        }

        if (!formData.category) {
            newErrors.category = 'Request type is required';
        }

        if (!formData.description.trim()) {
            newErrors.description = 'Description is required';
        } else if (formData.description.trim().length < 10) {
            newErrors.description = 'Description must be at least 10 characters';
        }

        if (!formData.priority) {
            newErrors.priority = 'Priority is required';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));

        // Clear error when user starts typing
        if (errors[name]) {
            setErrors(prev => ({
                ...prev,
                [name]: ''
            }));
        }
    };

    const handleSubjectKeyDown = (e) => {
        // Handle keyboard navigation in suggestions
        if (!showSuggestions || filteredSuggestions.length === 0) return;

        switch (e.key) {
            case 'ArrowDown':
                e.preventDefault();
                setActiveSuggestionIndex(prev =>
                    prev < filteredSuggestions.length - 1 ? prev + 1 : prev
                );
                break;
            case 'ArrowUp':
                e.preventDefault();
                setActiveSuggestionIndex(prev => prev > 0 ? prev - 1 : -1);
                break;
            case 'Enter':
                e.preventDefault();
                if (activeSuggestionIndex >= 0) {
                    handleSuggestionClick(filteredSuggestions[activeSuggestionIndex]);
                }
                break;
            case 'Escape':
                setShowSuggestions(false);
                setActiveSuggestionIndex(-1);
                break;
            default:
                break;
        }
    };

    const handleSuggestionClick = (suggestion) => {
        setFormData(prev => ({
            ...prev,
            subject: suggestion
        }));
        setShowSuggestions(false);
        setActiveSuggestionIndex(-1);

        // Find the matching ticket to auto-fill category and priority
        const matchingTicket = ticketsData?.tickets.find(t => t.subject === suggestion);
        if (matchingTicket) {
            setFormData(prev => ({
                ...prev,
                subject: suggestion,
                category: matchingTicket.category,
                priority: matchingTicket.priority
            }));
            toast.success('Category and priority auto-filled based on similar ticket');
        }
    };

    const highlightMatch = (text, query) => {
        const parts = text.split(new RegExp(`(${query})`, 'gi'));
        return (
            <span>
                {parts.map((part, index) =>
                    part.toLowerCase() === query.toLowerCase() ? (
                        <mark key={index} className="bg-yellow-200 font-semibold">
                            {part}
                        </mark>
                    ) : (
                        <span key={index}>{part}</span>
                    )
                )}
            </span>
        );
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validateForm()) {
            toast.error('Please fill in all required fields');
            return;
        }

        try {
            // Prepare ticket data with uploaded file references
            const ticketData = {
                subject: formData.subject.trim(),
                category: formData.category,
                description: formData.description.trim(),
                priority: formData.priority,
                attachments: files.map(f => ({
                    filename: f.filename,
                    url: f.url,
                    uploadedAt: f.uploadedAt
                }))
            };

            const result = await createTicket(ticketData).unwrap();

            toast.success('Service request submitted successfully!');
            navigate('/client/dashboard');

        } catch (error) {
            console.error('Error creating ticket:', error);
            toast.error(error?.data?.message || 'Failed to create service request');
        }
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <Header />

            <div className="max-w-4xl mx-auto px-4 py-8">
                {/* Page Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">New Service Request</h1>
                    <p className="mt-2 text-gray-600">
                        Fill out the form below to submit a new request or report an incident.
                    </p>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 space-y-6">
                    {/* Subject with Autocomplete */}
                    <div className="relative">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Subject <span className="text-red-500">*</span>
                        </label>
                        <input
                            ref={inputRef}
                            type="text"
                            name="subject"
                            value={formData.subject}
                            onChange={handleChange}
                            onKeyDown={handleSubjectKeyDown}
                            placeholder="Brief summary of your request"
                            className={`
                                w-full px-4 py-3 rounded-lg border
                                ${errors.subject
                                    ? 'border-red-500 focus:ring-red-500'
                                    : 'border-gray-300 focus:ring-blue-500'
                                }
                                focus:outline-none focus:ring-2 transition-colors
                            `}
                            autoComplete="off"
                        />
                        {errors.subject && (
                            <p className="text-sm text-red-600 mt-1">{errors.subject}</p>
                        )}

                        {/* Suggestions Dropdown */}
                        {showSuggestions && filteredSuggestions.length > 0 && (
                            <div
                                ref={suggestionsRef}
                                className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto"
                            >
                                <div className="p-2 bg-gray-50 border-b border-gray-200">
                                    <p className="text-xs text-gray-600 font-medium">
                                        Similar previous tickets ({filteredSuggestions.length})
                                    </p>
                                </div>
                                <ul className="py-1">
                                    {filteredSuggestions.map((suggestion, index) => (
                                        <li
                                            key={index}
                                            onClick={() => handleSuggestionClick(suggestion)}
                                            className={`
                                                px-4 py-3 cursor-pointer transition-colors
                                                ${activeSuggestionIndex === index
                                                    ? 'bg-blue-50 border-l-4 border-blue-500'
                                                    : 'hover:bg-gray-50'
                                                }
                                            `}
                                        >
                                            <div className="flex items-start">
                                                <svg
                                                    className="w-5 h-5 text-gray-400 mr-2 mt-0.5 flex-shrink-0"
                                                    fill="none"
                                                    stroke="currentColor"
                                                    viewBox="0 0 24 24"
                                                >
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                                </svg>
                                                <span className="text-sm text-gray-700 flex-1">
                                                    {highlightMatch(suggestion, formData.subject)}
                                                </span>
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                                <div className="p-2 bg-gray-50 border-t border-gray-200">
                                    <p className="text-xs text-gray-500">
                                        💡 Tip: Use ↑↓ to navigate, Enter to select, Esc to close
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Request Type */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Request Type <span className="text-red-500">*</span>
                        </label>
                        <select
                            name="category"
                            value={formData.category}
                            onChange={handleChange}
                            className={`
                                w-full px-4 py-3 rounded-lg border
                                ${errors.category
                                    ? 'border-red-500 focus:ring-red-500'
                                    : 'border-gray-300 focus:ring-blue-500'
                                }
                                focus:outline-none focus:ring-2 transition-colors
                            `}
                        >
                            <option value="">Select Request Type</option>
                            {categories.map((cat) => (
                                <option key={cat.value} value={cat.value}>
                                    {cat.label}
                                </option>
                            ))}
                        </select>
                        {errors.category && (
                            <p className="text-sm text-red-600 mt-1">{errors.category}</p>
                        )}
                    </div>

                    {/* Description */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Description <span className="text-red-500">*</span>
                        </label>
                        <textarea
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            placeholder="Describe your issue or request in detail"
                            rows="6"
                            className={`
                                w-full px-4 py-3 rounded-lg border resize-none
                                ${errors.description
                                    ? 'border-red-500 focus:ring-red-500'
                                    : 'border-gray-300 focus:ring-blue-500'
                                }
                                focus:outline-none focus:ring-2 transition-colors
                            `}
                        />
                        {errors.description && (
                            <p className="text-sm text-red-600 mt-1">{errors.description}</p>
                        )}
                    </div>

                    {/* Priority */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Priority <span className="text-red-500">*</span>
                        </label>
                        <select
                            name="priority"
                            value={formData.priority}
                            onChange={handleChange}
                            className={`
                                w-full px-4 py-3 rounded-lg border
                                ${errors.priority
                                    ? 'border-red-500 focus:ring-red-500'
                                    : 'border-gray-300 focus:ring-blue-500'
                                }
                                focus:outline-none focus:ring-2 transition-colors
                            `}
                        >
                            <option value="">Select Priority</option>
                            {priorities.map((priority) => (
                                <option key={priority.value} value={priority.value}>
                                    {priority.label}
                                </option>
                            ))}
                        </select>
                        {errors.priority && (
                            <p className="text-sm text-red-600 mt-1">{errors.priority}</p>
                        )}
                    </div>

                    {/* Attachments */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Attachments
                        </label>
                        <FileUpload files={files} setFiles={setFiles} />
                    </div>

                    {/* Form Actions */}
                    <div className="flex items-center justify-end space-x-4 pt-6 border-t">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => navigate('/client/dashboard')}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            variant="primary"
                            isLoading={isLoading}
                            disabled={isLoading}
                        >
                            {isLoading ? 'Submitting...' : 'Submit Request'}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
}