import { useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout, selectCurrentUser } from '../../redux/features/authSlice';
import toast from 'react-hot-toast';

export default function AgentHeader() {
    const navigate = useNavigate();
    const location = useLocation();
    const dispatch = useDispatch();
    const user = useSelector(selectCurrentUser);

    const handleLogout = () => {
        dispatch(logout());
        toast.success('Logged out successfully');
        navigate('/login');
    };

    const navLinks = [
        { name: 'Dashboard', path: '/agent/dashboard' },
        { name: 'My Tickets', path: '/agent/my-tickets' },
    ];

    const isActive = (path) => location.pathname === path;

    return (
        <header className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    {/* Logo */}
                    <div className="flex items-center space-x-3">
                        <img
                            src="/logo.svg"
                            alt="ServiceTrack Logo"
                            className="h-10 w-auto"
                        />
                        <h1 className="text-xl font-bold text-gray-900">Service Track</h1>
                    </div>

                    {/* Right Side - Navigation + Profile */}
                    <div className="flex items-center space-x-8">
                        {/* Navigation Links */}
                        <nav className="hidden md:flex items-center space-x-1">
                            {navLinks.map((link) => (
                                <button
                                    key={link.path}
                                    onClick={() => navigate(link.path)}
                                    className={`
                                        px-3 py-2 rounded-lg text-sm font-medium transition-colors
                                        ${isActive(link.path)
                                            ? 'bg-blue-50 text-blue-600'
                                            : 'text-gray-600 hover:text-blue-600 hover:bg-gray-50'
                                        }
                                    `}
                                >
                                    {link.name}
                                </button>
                            ))}
                        </nav>

                        {/* Profile Dropdown */}
                        <div className="relative group">
                            <button className="flex items-center space-x-3 focus:outline-none">
                                <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white font-medium">
                                    {user?.firstname?.[0]}{user?.lastname?.[0]}
                                </div>
                            </button>

                            {/* Dropdown Menu */}
                            <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                                <div className="py-1">
                                    <div className="px-4 py-2 border-b border-gray-200">
                                        <p className="text-sm font-medium text-gray-900">
                                            {user?.firstname} {user?.lastname}
                                        </p>
                                        <p className="text-xs text-gray-500 capitalize">{user?.role}</p>
                                    </div>
                                    {/* <button
                                        onClick={() => navigate('/agent/profile')}
                                        className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                                    >
                                        Profile Settings
                                    </button> */}
                                    <button
                                        onClick={handleLogout}
                                        className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50"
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