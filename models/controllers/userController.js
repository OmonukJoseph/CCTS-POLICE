const userService = require('../services/userService');
const { admin } = require('../config/firebase');

// Create or update user (called after Firebase authentication)
const createOrUpdateUser = async (req, res) => {
  try {
    const firebaseUid = req.user?.uid;
    
    if (!firebaseUid) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated. Please provide a valid Firebase token.',
      });
    }

    try {
      // Get Firebase user details
      const firebaseUser = await admin.auth().getUser(firebaseUid);
      
      const additionalData = req.body || {};
      const user = await userService.createOrUpdateUser(firebaseUser, additionalData);

      res.status(200).json({
        success: true,
        message: 'User created/updated successfully',
        data: user,
      });
    } catch (firebaseError) {
      console.error('Firebase error:', firebaseError);
      return res.status(400).json({
        success: false,
        message: 'Error fetching user from Firebase: ' + firebaseError.message,
      });
    }
  } catch (error) {
    console.error('User creation error:', error);
    res.status(400).json({
      success: false,
      message: error.message || 'Error creating/updating user',
    });
  }
};

// Get current user profile
const getCurrentUser = async (req, res) => {
  try {
    const firebaseUid = req.user?.uid;
    
    if (!firebaseUid) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated',
      });
    }

    const user = await userService.getUserByFirebaseUid(firebaseUid);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get user by ID
const getUserById = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await userService.getUserByFirebaseUid(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get all users (with filters)
const getUsers = async (req, res) => {
  try {
    const filters = {
      role: req.query.role,
      status: req.query.status,
      department: req.query.department,
      forceNumber: req.query.forceNumber,
      search: req.query.search,
    };

    // Remove undefined filters
    Object.keys(filters).forEach(key => {
      if (filters[key] === undefined) {
        delete filters[key];
      }
    });

    const users = await userService.getUsers(filters);

    res.status(200).json({
      success: true,
      count: users.length,
      data: users,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update user profile
const updateUser = async (req, res) => {
  try {
    const firebaseUid = req.user?.uid;
    const updateData = req.body;
    const updatedBy = req.user?.uid || '';

    // Don't allow updating firebaseUid or email
    delete updateData.firebaseUid;
    delete updateData.email;

    const user = await userService.updateUser(firebaseUid, updateData, updatedBy);

    res.status(200).json({
      success: true,
      message: 'User updated successfully',
      data: user,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Update user last login
const updateLastLogin = async (req, res) => {
  try {
    const firebaseUid = req.user?.uid;
    
    if (!firebaseUid) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated',
      });
    }

    await userService.updateLastLogin(firebaseUid);

    res.status(200).json({
      success: true,
      message: 'Last login updated',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Delete user (soft delete)
const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    const deletedBy = req.user?.uid || '';

    const user = await userService.deleteUser(id, deletedBy);

    res.status(200).json({
      success: true,
      message: 'User deleted successfully',
      data: user,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Get user statistics
const getUserStatistics = async (req, res) => {
  try {
    const stats = await userService.getUserStatistics();

    res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  createOrUpdateUser,
  getCurrentUser,
  getUserById,
  getUsers,
  updateUser,
  updateLastLogin,
  deleteUser,
  getUserStatistics,
};

