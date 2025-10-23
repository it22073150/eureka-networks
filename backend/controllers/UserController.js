import { generateToken } from "../middleware/auth.js";
import User from "../models/User.js";

// login user
export const loginUser = async (req, res) => {
    const { email, password } = req.body;
    try {
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        const isMatch = await user.matchPassword(password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }
        const token = generateToken(user._id, user.role);
        res.json({ token, user: { ...user.toObject(), password: undefined } });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// register user
export const registerUser = async (req, res) => {
    const { email, password, firstname, lastname, role, specialization, availability, contactNumber, address } = req.body;
    try {
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: 'User already exists' });
        }

        const user = new User({
            email,
            password,
            firstname,
            lastname,
            role,
            specialization,
            availability,
            contactNumber,
            address
        });

        await user.save();
        const token = generateToken(user._id, user.role);
        res.status(201).json({
            token,
            user: { ...user.toObject(), password: undefined }
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Get all users (Admin only)
export const getAllUsers = async (req, res) => {
    try {
        const { role, availability, sortBy = 'createdAt', order = 'desc' } = req.query;

        let query = {};

        // Apply filters
        if (role) query.role = role;
        if (availability) query.availability = availability;

        const users = await User.find(query)
            .select('-password')
            .populate('assignedTickets', 'subject status priority')
            .sort({ [sortBy]: order === 'desc' ? -1 : 1 });

        res.json({
            success: true,
            count: users.length,
            users
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// Get user by ID
export const getUserById = async (req, res) => {
    try {
        const id = req.params.id;
        const user = await User.findById(id)
            .select('-password')
            .populate('assignedTickets', 'subject status priority createdAt');

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        res.json({
            success: true,
            user
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// Get users by role
export const getUsersByRole = async (req, res) => {
    try {
        const role = req.params.role;

        if (!['admin', 'agent', 'client'].includes(role)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid role specified'
            });
        }

        const users = await User.find({ role })
            .select('-password')
            .populate('assignedTickets', 'subject status priority');

        res.json({
            success: true,
            count: users.length,
            users
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// Update user (Admin can update any user, users can update themselves)
export const updateUser = async (req, res) => {
    try {
        const userId = req.params.id;
        const updates = req.body;

        // Check if user is trying to update their own profile or is admin
        if (req.user.role !== 'admin' && req.user._id.toString() !== userId) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to update this user'
            });
        }

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // Fields that can be updated
        const allowedUpdates = [
            'firstname',
            'lastname',
            'email',
            'contactNumber',
            'address',
            'specialization',
            'availability'
        ];

        // Only admin can update role
        if (req.user.role === 'admin' && updates.role) {
            allowedUpdates.push('role');
        }

        // Update allowed fields
        allowedUpdates.forEach(field => {
            if (updates[field] !== undefined) {
                user[field] = updates[field];
            }
        });

        // Handle password update separately
        if (updates.password) {
            user.password = updates.password;
        }

        await user.save();

        res.json({
            success: true,
            message: 'User updated successfully',
            user: { ...user.toObject(), password: undefined }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error updating user',
            error: error.message
        });
    }
};

// Delete user (Admin only)
export const deleteUser = async (req, res) => {
    try {
        const userId = req.params.id;

        // Prevent admin from deleting themselves
        if (req.user._id.toString() === userId) {
            return res.status(400).json({
                success: false,
                message: 'Cannot delete your own account'
            });
        }

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // If user is an agent with assigned tickets, handle tickets
        if (user.role === 'agent' && user.assignedTickets.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'Cannot delete agent with assigned tickets. Please reassign tickets first.',
                assignedTicketsCount: user.assignedTickets.length
            });
        }

        await User.findByIdAndDelete(userId);

        res.json({
            success: true,
            message: 'User deleted successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error deleting user',
            error: error.message
        });
    }
};

// Get current user profile
export const getCurrentUser = async (req, res) => {
    try {
        const user = await User.findById(req.user._id)
            .select('-password')
            .populate('assignedTickets', 'subject status priority createdAt');

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        res.json({
            success: true,
            user
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching user profile',
            error: error.message
        });
    }
};

// Get user statistics (Admin dashboard)
export const getUserStats = async (req, res) => {
    try {
        const stats = await User.aggregate([
            {
                $facet: {
                    byRole: [
                        { $group: { _id: '$role', count: { $sum: 1 } } }
                    ],
                    totalUsers: [
                        { $count: 'total' }
                    ],
                    availableAgents: [
                        {
                            $match: {
                                role: 'agent',
                                availability: 'available'
                            }
                        },
                        { $count: 'total' }
                    ],
                    recentUsers: [
                        { $sort: { createdAt: -1 } },
                        { $limit: 5 },
                        {
                            $project: {
                                firstname: 1,
                                lastname: 1,
                                email: 1,
                                role: 1,
                                createdAt: 1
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
            message: 'Error fetching user statistics',
            error: error.message
        });
    }
};

// Update user availability (For agents)
export const updateUserAvailability = async (req, res) => {
    try {
        const { availability } = req.body;
        const userId = req.params.id;

        if (!['available', 'busy', 'offline'].includes(availability)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid availability status'
            });
        }

        // Only agent can update their own availability or admin can update any agent
        if (req.user.role !== 'admin' && req.user._id.toString() !== userId) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to update availability'
            });
        }

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        if (user.role !== 'agent') {
            return res.status(400).json({
                success: false,
                message: 'Only agents have availability status'
            });
        }

        user.availability = availability;
        await user.save();

        res.json({
            success: true,
            message: 'Availability updated successfully',
            user: { ...user.toObject(), password: undefined }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error updating availability',
            error: error.message
        });
    }
};

// Search users
export const searchUsers = async (req, res) => {
    try {
        const { query, role } = req.query;

        if (!query) {
            return res.status(400).json({
                success: false,
                message: 'Search query is required'
            });
        }

        const searchQuery = {
            $or: [
                { firstname: { $regex: query, $options: 'i' } },
                { lastname: { $regex: query, $options: 'i' } },
                { email: { $regex: query, $options: 'i' } }
            ]
        };

        if (role) {
            searchQuery.role = role;
        }

        const users = await User.find(searchQuery)
            .select('-password')
            .limit(20);

        res.json({
            success: true,
            count: users.length,
            users
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error searching users',
            error: error.message
        });
    }
};
