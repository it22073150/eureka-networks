import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useRegisterUserMutation } from '../../redux/features/userSlice';
import { setCredentials, selectIsAuthenticated } from '../../redux/features/authSlice';
import toast from 'react-hot-toast';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';

export default function RegisterPage() {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const isAuthenticated = useSelector(selectIsAuthenticated);

    const [formData, setFormData] = useState({
        firstname: '',
        lastname: '',
        email: '',
        password: '',
        confirmPassword: '',
        role: 'client',
        contactNumber: '',
        address: '',
        specialization: '',
        availability: 'available'
    });
    const [errors, setErrors] = useState({});
    const [showAgentFields, setShowAgentFields] = useState(false);

    const [registerUser, { isLoading }] = useRegisterUserMutation();

    // Redirect if already authenticated
    useEffect(() => {
        if (isAuthenticated) {
            const user = JSON.parse(localStorage.getItem('user'));
            redirectBasedOnRole(user?.role);
        }
    }, [isAuthenticated]);

    // Show/hide agent-specific fields
    useEffect(() => {
        setShowAgentFields(formData.role === 'agent');
    }, [formData.role]);

    const redirectBasedOnRole = (role) => {
        switch (role) {
            case 'admin':
                navigate('/admin/dashboard');
                break;
            case 'agent':
                navigate('/agent/dashboard');
                break;
            case 'client':
                navigate('/client/dashboard');
                break;
            default:
                navigate('/');
        }
    };

    const validateForm = () => {
        const newErrors = {};

        // First name validation
        if (!formData.firstname.trim()) {
            newErrors.firstname = 'First name is required';
        } else if (formData.firstname.trim().length < 2) {
            newErrors.firstname = 'First name must be at least 2 characters';
        }

        // Last name validation
        if (!formData.lastname.trim()) {
            newErrors.lastname = 'Last name is required';
        } else if (formData.lastname.trim().length < 2) {
            newErrors.lastname = 'Last name must be at least 2 characters';
        }

        // Email validation
        if (!formData.email.trim()) {
            newErrors.email = 'Email is required';
        } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
            newErrors.email = 'Email is invalid';
        }

        // Password validation
        if (!formData.password) {
            newErrors.password = 'Password is required';
        } else if (formData.password.length < 6) {
            newErrors.password = 'Password must be at least 6 characters';
        } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(formData.password)) {
            newErrors.password = 'Password must contain uppercase, lowercase, and number';
        }

        // Confirm password validation
        if (!formData.confirmPassword) {
            newErrors.confirmPassword = 'Please confirm your password';
        } else if (formData.password !== formData.confirmPassword) {
            newErrors.confirmPassword = 'Passwords do not match';
        }

        // Contact number validation (optional but if provided, must be valid)
        if (formData.contactNumber && !/^\+?[\d\s\-()]+$/.test(formData.contactNumber)) {
            newErrors.contactNumber = 'Invalid phone number format';
        }

        // Agent-specific validations
        if (formData.role === 'agent') {
            if (!formData.specialization) {
                newErrors.specialization = 'Specialization is required for agents';
            }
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

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validateForm()) {
            toast.error('Please fix the errors in the form');
            return;
        }

        try {
            // Prepare data for submission
            const userData = {
                firstname: formData.firstname.trim(),
                lastname: formData.lastname.trim(),
                email: formData.email.trim().toLowerCase(),
                password: formData.password,
                role: formData.role,
                contactNumber: formData.contactNumber.trim() || undefined,
                address: formData.address.trim() || undefined
            };

            // Add agent-specific fields
            if (formData.role === 'agent') {
                userData.specialization = formData.specialization;
                userData.availability = formData.availability;
            }

            const result = await registerUser(userData).unwrap();

            // Store credentials in Redux
            dispatch(setCredentials({
                user: result.user,
                token: result.token
            }));

            toast.success(`Welcome, ${result.user.firstname}! Your account has been created.`);

            // Redirect based on role
            redirectBasedOnRole(result.user.role);

        } catch (error) {
            console.error('Registration error:', error);
            toast.error(error?.data?.message || 'Registration failed. Please try again.');
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center my-10 px-4 py-8">
            <div className="w-full max-w-2xl">
                <div className="bg-white rounded-2xl shadow-xl p-8">
                    {/* Logo and Title */}
                    <div className="text-center mb-8">
                        <div className="flex justify-center mb-4">
                            <img
                                src="/logo.svg"
                                alt="ServiceTrack Logo"
                                className="h-16 w-auto"
                            />
                        </div>
                        <h1 className="text-3xl font-bold text-gray-900 mb-2">
                            Create Account
                        </h1>
                        <p className="text-gray-600">
                            Join ServiceTrack to manage your service requests
                        </p>
                    </div>

                    {/* Registration Form */}
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Name Fields */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Input
                                label="First Name"
                                type="text"
                                name="firstname"
                                value={formData.firstname}
                                onChange={handleChange}
                                error={errors.firstname}
                                placeholder="John"
                                required
                                autoComplete="given-name"
                            />

                            <Input
                                label="Last Name"
                                type="text"
                                name="lastname"
                                value={formData.lastname}
                                onChange={handleChange}
                                error={errors.lastname}
                                placeholder="Doe"
                                required
                                autoComplete="family-name"
                            />
                        </div>

                        {/* Email */}
                        <Input
                            label="Email Address"
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            error={errors.email}
                            placeholder="john.doe@example.com"
                            required
                            autoComplete="email"
                        />

                        {/* Password Fields */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Input
                                label="Password"
                                type="password"
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                error={errors.password}
                                placeholder="Enter password"
                                required
                                autoComplete="new-password"
                            />

                            <Input
                                label="Confirm Password"
                                type="password"
                                name="confirmPassword"
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                error={errors.confirmPassword}
                                placeholder="Confirm password"
                                required
                                autoComplete="new-password"
                            />
                        </div>

                        {/* Role Selection */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Account Type <span className="text-red-500">*</span>
                            </label>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                {['client', 'agent', 'admin'].map((role) => (
                                    <label
                                        key={role}
                                        className={`
                                            relative flex items-center justify-center p-4 border-2 rounded-lg cursor-pointer transition-all
                                            ${formData.role === role
                                                ? 'border-blue-600 bg-blue-50'
                                                : 'border-gray-300 hover:border-blue-300'
                                            }
                                        `}
                                    >
                                        <input
                                            type="radio"
                                            name="role"
                                            value={role}
                                            checked={formData.role === role}
                                            onChange={handleChange}
                                            className="sr-only"
                                        />
                                        <div className="text-center">
                                            <div className="text-2xl mb-1">
                                                {role === 'client' && '👤'}
                                                {role === 'agent' && '🎧'}
                                                {role === 'admin' && '👔'}
                                            </div>
                                            <div className="font-medium capitalize">{role}</div>
                                            <div className="text-xs text-gray-500">
                                                {role === 'client' && 'Submit tickets'}
                                                {role === 'agent' && 'Handle tickets'}
                                                {role === 'admin' && 'Manage system'}
                                            </div>
                                        </div>
                                    </label>
                                ))}
                            </div>
                        </div>

                        {/* Agent-Specific Fields */}
                        {showAgentFields && (
                            <div className="border-t pt-6 space-y-4">
                                <h3 className="text-lg font-semibold text-gray-900">Agent Information</h3>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Specialization <span className="text-red-500">*</span>
                                        </label>
                                        <select
                                            name="specialization"
                                            value={formData.specialization}
                                            onChange={handleChange}
                                            className={`
                                                w-full px-4 py-3 rounded-lg border
                                                ${errors.specialization
                                                    ? 'border-red-500 focus:ring-red-500 focus:border-red-500'
                                                    : 'border-gray-300 focus:ring-blue-500 focus:border-blue-500'
                                                }
                                                focus:outline-none focus:ring-2
                                                transition-colors duration-200
                                            `}
                                        >
                                            <option value="">Select specialization</option>
                                            <option value="network-issue">Network Issues</option>
                                            <option value="equipment-maintenance">Equipment Maintenance</option>
                                            <option value="software-bug">Software Bugs</option>
                                            <option value="access-request">Access Requests</option>
                                            <option value="other">Other</option>
                                        </select>
                                        {errors.specialization && (
                                            <p className="text-sm text-red-600 mt-1">{errors.specialization}</p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Availability
                                        </label>
                                        <select
                                            name="availability"
                                            value={formData.availability}
                                            onChange={handleChange}
                                            className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none transition-colors duration-200"
                                        >
                                            <option value="available">Available</option>
                                            <option value="busy">Busy</option>
                                            <option value="offline">Offline</option>
                                        </select>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Contact Information */}
                        <div className="border-t pt-6 space-y-4">
                            <h3 className="text-lg font-semibold text-gray-900">Contact Information (Optional)</h3>

                            <Input
                                label="Phone Number"
                                type="tel"
                                name="contactNumber"
                                value={formData.contactNumber}
                                onChange={handleChange}
                                error={errors.contactNumber}
                                placeholder="0712345678"
                                autoComplete="tel"
                            />

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Address
                                </label>
                                <textarea
                                    name="address"
                                    value={formData.address}
                                    onChange={handleChange}
                                    placeholder="Enter your address"
                                    rows="3"
                                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none transition-colors duration-200 resize-none"
                                />
                            </div>
                        </div>

                        {/* Terms and Conditions */}
                        <div className="flex items-start">
                            <input
                                id="terms"
                                type="checkbox"
                                required
                                className="mt-1 h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                            />
                            <label htmlFor="terms" className="ml-2 text-sm text-gray-600">
                                I agree to the{' '}
                                <button type="button" className="text-blue-600 hover:text-blue-700 font-medium">
                                    Terms and Conditions
                                </button>
                                {' '}and{' '}
                                <button type="button" className="text-blue-600 hover:text-blue-700 font-medium">
                                    Privacy Policy
                                </button>
                            </label>
                        </div>

                        {/* Submit Button */}
                        <Button
                            type="submit"
                            variant="primary"
                            fullWidth
                            isLoading={isLoading}
                            disabled={isLoading}
                        >
                            {isLoading ? 'Creating Account...' : 'Create Account'}
                        </Button>
                    </form>

                    {/* Sign In Link */}
                    <div className="mt-6 text-center text-sm text-gray-600">
                        Already have an account?{' '}
                        <button
                            onClick={() => navigate('/login')}
                            className="text-blue-600 hover:text-blue-700 font-medium"
                        >
                            Sign in
                        </button>
                    </div>
                </div>

                {/* Footer */}
                <div className="mt-6 text-center text-xs text-gray-500">
                    © 2024 Eureka Networks. All rights reserved.
                </div>
            </div>
        </div>
    );
}
