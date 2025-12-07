const User = require('../models/User');

// Create or update user from Firebase
const createOrUpdateUser = async (firebaseUser, additionalData = {}) => {
  try {
    const userData = {
      firebaseUid: firebaseUser.uid,
      email: firebaseUser.email,
      displayName: firebaseUser.displayName || additionalData.displayName || '',
      phoneNumber: firebaseUser.phoneNumber || additionalData.phoneNumber || '',
      lastLogin: new Date(),
      ...additionalData,
    };

    const user = await User.findOneAndUpdate(
      { firebaseUid: firebaseUser.uid },
      userData,
      {
        new: true,
        upsert: true,
        runValidators: true,
      }
    );

    return user;
  } catch (error) {
    throw new Error(`Error creating/updating user: ${error.message}`);
  }
};

// Get user by Firebase UID
const getUserByFirebaseUid = async (firebaseUid) => {
  try {
    const user = await User.findOne({ firebaseUid });
    return user;
  } catch (error) {
    throw new Error(`Error fetching user: ${error.message}`);
  }
};

// Get user by email
const getUserByEmail = async (email) => {
  try {
    const user = await User.findOne({ email: email.toLowerCase() });
    return user;
  } catch (error) {
    throw new Error(`Error fetching user: ${error.message}`);
  }
};

// Get all users with optional filters
const getUsers = async (filters = {}) => {
  try {
    const query = {};

    // Filter by role
    if (filters.role) {
      query.role = filters.role;
    }

    // Filter by status
    if (filters.status) {
      query.status = filters.status;
    }

    // Filter by department
    if (filters.department) {
      query.department = { $regex: filters.department, $options: 'i' };
    }

    // Filter by force number
    if (filters.forceNumber) {
      query.forceNumber = { $regex: filters.forceNumber, $options: 'i' };
    }

    // Search by email or display name
    if (filters.search) {
      query.$or = [
        { email: { $regex: filters.search, $options: 'i' } },
        { displayName: { $regex: filters.search, $options: 'i' } },
      ];
    }

    const users = await User.find(query)
      .sort({ createdAt: -1 })
      .exec();

    return users;
  } catch (error) {
    throw new Error(`Error fetching users: ${error.message}`);
  }
};

// Update user
const updateUser = async (firebaseUid, updateData, updatedBy = '') => {
  try {
    const user = await User.findOneAndUpdate(
      { firebaseUid },
      {
        ...updateData,
        updatedAt: new Date(),
        updatedBy,
      },
      { new: true, runValidators: true }
    );

    if (!user) {
      throw new Error('User not found');
    }

    return user;
  } catch (error) {
    throw new Error(`Error updating user: ${error.message}`);
  }
};

// Update user last login
const updateLastLogin = async (firebaseUid) => {
  try {
    const user = await User.findOneAndUpdate(
      { firebaseUid },
      { lastLogin: new Date() },
      { new: true }
    );

    return user;
  } catch (error) {
    throw new Error(`Error updating last login: ${error.message}`);
  }
};

// Delete user (soft delete by setting status to inactive)
const deleteUser = async (firebaseUid, deletedBy = '') => {
  try {
    const user = await User.findOneAndUpdate(
      { firebaseUid },
      {
        status: 'inactive',
        updatedAt: new Date(),
        updatedBy: deletedBy,
      },
      { new: true }
    );

    if (!user) {
      throw new Error('User not found');
    }

    return user;
  } catch (error) {
    throw new Error(`Error deleting user: ${error.message}`);
  }
};

// Get user statistics
const getUserStatistics = async () => {
  try {
    const [
      totalUsers,
      activeUsers,
      inactiveUsers,
      adminUsers,
      officerUsers,
      regularUsers,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ status: 'active' }),
      User.countDocuments({ status: 'inactive' }),
      User.countDocuments({ role: 'admin' }),
      User.countDocuments({ role: 'officer' }),
      User.countDocuments({ role: 'user' }),
    ]);

    return {
      totalUsers,
      activeUsers,
      inactiveUsers,
      adminUsers,
      officerUsers,
      regularUsers,
    };
  } catch (error) {
    throw new Error(`Error fetching user statistics: ${error.message}`);
  }
};

module.exports = {
  createOrUpdateUser,
  getUserByFirebaseUid,
  getUserByEmail,
  getUsers,
  updateUser,
  updateLastLogin,
  deleteUser,
  getUserStatistics,
};

