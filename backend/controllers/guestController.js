import Guest from '../models/Guest.js';
import { validationResult } from 'express-validator';

// @desc    Get all guests
// @route   GET /api/guests
// @access  Private
export const getGuests = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      search,
      status,
      vipLevel,
      nationality,
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = req.query;

    // Build query
    const query = {};

    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
      ];
    }

    if (status) {
      query.status = status;
    }

    if (vipLevel) {
      query.vipLevel = vipLevel;
    }

    if (nationality) {
      query.nationality = nationality;
    }

    // Execute query with pagination
    const options = {
      page: parseInt(page),
      limit: parseInt(limit),
      sort: { [sortBy]: sortOrder === 'desc' ? -1 : 1 },
    };

    const guests = await Guest.find(query)
      .sort(options.sort)
      .limit(options.limit * 1)
      .skip((options.page - 1) * options.limit)
      .select('-notes -emergencyContact');

    const total = await Guest.countDocuments(query);

    res.json({
      success: true,
      count: guests.length,
      total,
      pagination: {
        page: options.page,
        limit: options.limit,
        pages: Math.ceil(total / options.limit),
      },
      data: guests,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Get single guest
// @route   GET /api/guests/:id
// @access  Private
export const getGuest = async (req, res) => {
  try {
    const guest = await Guest.findById(req.params.id)
      .populate('reservations')
      .populate('notes.addedBy', 'firstName lastName');

    if (!guest) {
      return res.status(404).json({
        success: false,
        message: 'Guest not found',
      });
    }

    res.json({
      success: true,
      data: guest,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Create guest
// @route   POST /api/guests
// @access  Private
export const createGuest = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    // Check if guest already exists
    const existingGuest = await Guest.findOne({ email: req.body.email });
    if (existingGuest) {
      return res.status(400).json({
        success: false,
        message: 'Guest with this email already exists',
      });
    }

    const guest = await Guest.create({
      ...req.body,
      createdBy: req.user.id,
    });

    res.status(201).json({
      success: true,
      message: 'Guest created successfully',
      data: guest,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Update guest
// @route   PUT /api/guests/:id
// @access  Private
export const updateGuest = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    const guest = await Guest.findById(req.params.id);

    if (!guest) {
      return res.status(404).json({
        success: false,
        message: 'Guest not found',
      });
    }

    // Check if email is being changed and if it conflicts
    if (req.body.email && req.body.email !== guest.email) {
      const existingGuest = await Guest.findOne({
        email: req.body.email,
        _id: { $ne: req.params.id },
      });

      if (existingGuest) {
        return res.status(400).json({
          success: false,
          message: 'Email already exists',
        });
      }
    }

    const updatedGuest = await Guest.findByIdAndUpdate(
      req.params.id,
      {
        ...req.body,
        modifiedBy: req.user.id,
      },
      {
        new: true,
        runValidators: true,
      }
    );

    res.json({
      success: true,
      message: 'Guest updated successfully',
      data: updatedGuest,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Delete guest (soft delete)
// @route   DELETE /api/guests/:id
// @access  Private (Admin)
export const deleteGuest = async (req, res) => {
  try {
    const guest = await Guest.findById(req.params.id);

    if (!guest) {
      return res.status(404).json({
        success: false,
        message: 'Guest not found',
      });
    }

    await guest.softDelete();

    res.json({
      success: true,
      message: 'Guest deleted successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Add guest note
// @route   POST /api/guests/:id/notes
// @access  Private
export const addGuestNote = async (req, res) => {
  try {
    const { note, isPrivate = false } = req.body;

    const guest = await Guest.findById(req.params.id);

    if (!guest) {
      return res.status(404).json({
        success: false,
        message: 'Guest not found',
      });
    }

    guest.notes.push({
      note,
      addedBy: req.user.id,
      isPrivate,
    });

    await guest.save();

    res.json({
      success: true,
      message: 'Note added successfully',
      data: guest,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Update guest preferences
// @route   PUT /api/guests/:id/preferences
// @access  Private
export const updateGuestPreferences = async (req, res) => {
  try {
    const guest = await Guest.findById(req.params.id);

    if (!guest) {
      return res.status(404).json({
        success: false,
        message: 'Guest not found',
      });
    }

    guest.preferences = {
      ...guest.preferences,
      ...req.body,
    };

    await guest.save();

    res.json({
      success: true,
      message: 'Preferences updated successfully',
      data: guest,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Get guest statistics
// @route   GET /api/guests/stats
// @access  Private (Admin/Manager)
export const getGuestStats = async (req, res) => {
  try {
    const stats = await Guest.getGuestStats();

    res.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Search guests
// @route   GET /api/guests/search
// @access  Private
export const searchGuests = async (req, res) => {
  try {
    const { q, limit = 10 } = req.query;

    if (!q) {
      return res.status(400).json({
        success: false,
        message: 'Search query is required',
      });
    }

    const guests = await Guest.find({
      $or: [
        { firstName: { $regex: q, $options: 'i' } },
        { lastName: { $regex: q, $options: 'i' } },
        { email: { $regex: q, $options: 'i' } },
        { phone: { $regex: q, $options: 'i' } },
        { 'identification.number': { $regex: q, $options: 'i' } },
      ],
    })
      .limit(parseInt(limit))
      .select('firstName lastName email phone vipLevel status');

    res.json({
      success: true,
      count: guests.length,
      data: guests,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Update guest stats
// @route   POST /api/guests/:id/update-stats
// @access  Private (System)
export const updateGuestStats = async (req, res) => {
  try {
    const guest = await Guest.findById(req.params.id);

    if (!guest) {
      return res.status(404).json({
        success: false,
        message: 'Guest not found',
      });
    }

    await guest.updateStats();

    res.json({
      success: true,
      message: 'Guest statistics updated successfully',
      data: guest,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};