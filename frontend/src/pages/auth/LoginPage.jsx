import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useLoginUserMutation } from '../../redux/features/userSlice';
import { setCredentials, selectIsAuthenticated } from '../../redux/features/authSlice';
import toast from 'react-hot-toast';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';

export default function LoginPage() {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const isAuthenticated = useSelector(selectIsAuthenticated);

    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });
    const [errors, setErrors] = useState({});

    const [loginUser, { isLoading }] = useLoginUserMutation();

    // Redirect if already authenticated
    useEffect(() => {
        if (isAuthenticated) {
            const user = JSON.parse(localStorage.getItem('user'));
            redirectBasedOnRole(user?.role);
        }
    }, [isAuthenticated]);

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

        if (!formData.email.trim()) {
            newErrors.email = 'Email is required';
        } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
            newErrors.email = 'Email is invalid';
        }

        if (!formData.password) {
            newErrors.password = 'Password is required';
        } else if (formData.password.length < 6) {
            newErrors.password = 'Password must be at least 6 characters';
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
            return;
        }

        try {
            const result = await loginUser(formData).unwrap();

            // Store credentials in Redux
            dispatch(setCredentials({
                user: result.user,
                token: result.token
            }));

            toast.success(`Welcome back, ${result.user.firstname}!`);

            // Redirect based on role
            redirectBasedOnRole(result.user.role);

        } catch (error) {
            console.error('Login error:', error);
            toast.error(error?.data?.message || 'Login failed. Please try again.');
        }
    };

    const handleForgotPassword = () => {
        toast('Password reset feature coming soon!', { icon: '🔐' });
    };

    return (
        <div className="min-h-screen flex items-center justify-center my-10 px-4">
            <div className="w-full max-w-md">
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
                            ServiceTrack
                        </h1>
                        <p className="text-gray-600">
                            Welcome back! Please sign in to your account.
                        </p>
                    </div>

                    {/* Login Form */}
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <Input
                            label="Username or Email"
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            error={errors.email}
                            placeholder="Enter your email"
                            required
                            autoComplete="email"
                        />

                        <Input
                            label="Password"
                            type="password"
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            error={errors.password}
                            placeholder="Enter your password"
                            required
                            autoComplete="current-password"
                        />

                        {/* Forgot Password */}
                        <div className="text-right">
                            <button
                                type="button"
                                onClick={handleForgotPassword}
                                className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                            >
                                Forgot your password?
                            </button>
                        </div>

                        {/* Login Button */}
                        <Button
                            type="submit"
                            variant="primary"
                            fullWidth
                            isLoading={isLoading}
                            disabled={isLoading}
                        >
                            {isLoading ? 'Signing in...' : 'Log In'}
                        </Button>
                    </form>

                    {/* Divider */}
                    <div className="relative my-6">
                        <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-gray-300"></div>
                        </div>
                        <div className="relative flex justify-center text-sm">
                            <span className="px-2 bg-white text-gray-500">
                                Or continue with
                            </span>
                        </div>
                    </div>

                    {/* OAuth Options */}
                    <div className="grid grid-cols-2 gap-4">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => toast('OAuth coming soon!', { icon: '🔜' })}
                        >
                            OAuth
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => toast('SSO coming soon!', { icon: '🔜' })}
                        >
                            Single Sign-On
                        </Button>
                    </div>

                    {/* Sign Up Link */}
                    <div className="mt-6 text-center text-sm text-gray-600">
                        Don't have an account?{' '}
                        <button
                            onClick={() => navigate('/register')}
                            className="text-blue-600 hover:text-blue-700 font-medium"
                        >
                            Sign up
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