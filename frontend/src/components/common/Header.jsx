import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout, selectCurrentUser, selectUnreadCount } from '../../redux/features/authSlice';
import toast from 'react-hot-toast';

export default function Header() {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const user = useSelector(selectCurrentUser);
    const unreadCount = useSelector(selectUnreadCount);

    const handleLogout = () => {
        dispatch(logout());
        toast.success('Logged out successfully');
        navigate('/login');
    };

    return (
        <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    {/* Logo and Brand */}
                    <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                        <h1 className="text-xl font-bold text-gray-900">Service Central</h1>
                    </div>

                    {/* Navigation */}
                    <nav className="hidden md:flex items-center space-x-8">
                        <button
                            onClick={() => navigate('/client/dashboard')}
                            className="text-gray-700 hover:text-blue-600 font-medium transition-colors"
                        >
                            Dashboard
                        </button>
                        <button
                            onClick={() => navigate('/client/reports')}
                            className="text-gray-700 hover:text-blue-600 font-medium transition-colors"
                        >
                            Reports
                        </button>
                        <button
                            onClick={() => navigate('/client/knowledge-base')}
                            className="text-gray-700 hover:text-blue-600 font-medium transition-colors"
                        >
                            Knowledge Base
                        </button>
                        <button
                            onClick={() => navigate('/client/community')}
                            className="text-gray-700 hover:text-blue-600 font-medium transition-colors"
                        >
                            Community
                        </button>
                    </nav>

                    {/* Right Side - Notifications and Profile */}
                    <div className="flex items-center space-x-4">
                        {/* Notifications */}
                        <button
                            onClick={() => navigate('/client/notifications')}
                            className="relative p-2 text-gray-600 hover:text-blue-600 transition-colors"
                        >
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                            </svg>
                            {unreadCount > 0 && (
                                <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                                    {unreadCount}
                                </span>
                            )}
                        </button>

                        {/* Profile Dropdown */}
                        <div className="relative group">
                            <button className="flex items-center space-x-2 p-1 rounded-lg hover:bg-gray-100 transition-colors">
                                <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold">
                                    {user?.firstname?.charAt(0)}{user?.lastname?.charAt(0)}
                                </div>
                            </button>

                            {/* Dropdown Menu */}
                            <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                                <div className="p-3 border-b border-gray-200">
                                    <p className="font-semibold text-gray-900">{user?.firstname} {user?.lastname}</p>
                                    <p className="text-sm text-gray-500">{user?.email}</p>
                                </div>
                                <div className="py-2">
                                    <button
                                        onClick={() => navigate('/client/profile')}
                                        className="w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-100 transition-colors"
                                    >
                                        My Profile
                                    </button>
                                    <button
                                        onClick={() => navigate('/client/settings')}
                                        className="w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-100 transition-colors"
                                    >
                                        Settings
                                    </button>
                                    <hr className="my-2" />
                                    <button
                                        onClick={handleLogout}
                                        className="w-full text-left px-4 py-2 text-red-600 hover:bg-red-50 transition-colors"
                                    >
                                        Logout
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </header>
    );
}