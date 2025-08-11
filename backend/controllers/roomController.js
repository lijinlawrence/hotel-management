import Room from '../models/Room.js';
import Hotel from '../models/Hotel.js';
import { validationResult } from 'express-validator';

// @desc    Get all rooms
// @route   GET /api/rooms
// @access  Private
export const getRooms = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      hotel,
      roomType,
      status,
      floor,
      available,
      checkIn,
      checkOut,
      sortBy = 'roomNumber',
      sortOrder = 'asc',
    } = req.query;

    // Build query
    const query = {};

    if (hotel) {
      query.hotel = hotel;
    }

    if (roomType) {
      query.roomType = roomType;
    }

    if (status) {
      query.status = status;
    }

    if (floor) {
      query.floor = parseInt(floor);
    }

    // Check availability for date range
    if (available === 'true' && checkIn && checkOut) {
      const availableRooms = await Room.getAvailableRooms(
        hotel,
        new Date(checkIn),
        new Date(checkOut),
        roomType
      );
      query._id = { $in: availableRooms.map(room => room._id) };
    }

    // Execute query with pagination
    const options = {
      page: parseInt(page),
      limit: parseInt(limit),
      sort: { [sortBy]: sortOrder === 'desc' ? -1 : 1 },
      populate: [
        { path: 'hotel', select: 'name address' },
        { path: 'currentReservation', select: 'guest checkInDate checkOutDate' },
      ],
    };

    const rooms = await Room.find(query)
      .populate(options.populate)
      .sort(options.sort)
      .limit(options.limit * 1)
      .skip((options.page - 1) * options.limit);

    const total = await Room.countDocuments(query);

    res.json({
      success: true,
      count: rooms.length,
      total,
      pagination: {
        page: options.page,
        limit: options.limit,
        pages: Math.ceil(total / options.limit),
      },
      data: rooms,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Get single room
// @route   GET /api/rooms/:id
// @access  Private
export const getRoom = async (req, res) => {
  try {
    const room = await Room.findById(req.params.id)
      .populate('hotel', 'name address contact')
      .populate('currentReservation')
      .populate('connectingRooms', 'roomNumber roomType');

    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'Room not found',
      });
    }

    res.json({
      success: true,
      data: room,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Create room
// @route   POST /api/rooms
// @access  Private (Admin/Manager)
export const createRoom = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    // Check if hotel exists
    const hotel = await Hotel.findById(req.body.hotel);
    if (!hotel) {
      return res.status(404).json({
        success: false,
        message: 'Hotel not found',
      });
    }

    // Check if room number already exists in the hotel
    const existingRoom = await Room.findOne({
      hotel: req.body.hotel,
      roomNumber: req.body.roomNumber,
    });

    if (existingRoom) {
      return res.status(400).json({
        success: false,
        message: 'Room number already exists in this hotel',
      });
    }

    const room = await Room.create({
      ...req.body,
      createdBy: req.user.id,
    });

    await room.populate('hotel', 'name');

    res.status(201).json({
      success: true,
      message: 'Room created successfully',
      data: room,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Update room
// @route   PUT /api/rooms/:id
// @access  Private (Admin/Manager)
export const updateRoom = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    const room = await Room.findById(req.params.id);

    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'Room not found',
      });
    }

    // Check if room number is being changed and if it conflicts
    if (req.body.roomNumber && req.body.roomNumber !== room.roomNumber) {
      const existingRoom = await Room.findOne({
        hotel: room.hotel,
        roomNumber: req.body.roomNumber,
        _id: { $ne: req.params.id },
      });

      if (existingRoom) {
        return res.status(400).json({
          success: false,
          message: 'Room number already exists in this hotel',
        });
      }
    }

    const updatedRoom = await Room.findByIdAndUpdate(
      req.params.id,
      {
        ...req.body,
        modifiedBy: req.user.id,
      },
      {
        new: true,
        runValidators: true,
      }
    ).populate('hotel', 'name');

    res.json({
      success: true,
      message: 'Room updated successfully',
      data: updatedRoom,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Delete room (soft delete)
// @route   DELETE /api/rooms/:id
// @access  Private (Admin/Manager)
export const deleteRoom = async (req, res) => {
  try {
    const room = await Room.findById(req.params.id);

    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'Room not found',
      });
    }

    // Check if room has active reservations
    if (room.status === 'Occupied' || room.currentReservation) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete room with active reservations',
      });
    }

    await room.softDelete();

    res.json({
      success: true,
      message: 'Room deleted successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Check room availability
// @route   GET /api/rooms/availability
// @access  Private
export const checkAvailability = async (req, res) => {
  try {
    const { hotel, checkIn, checkOut, roomType } = req.query;

    if (!hotel || !checkIn || !checkOut) {
      return res.status(400).json({
        success: false,
        message: 'Hotel, check-in date, and check-out date are required',
      });
    }

    const availableRooms = await Room.getAvailableRooms(
      hotel,
      new Date(checkIn),
      new Date(checkOut),
      roomType
    );

    res.json({
      success: true,
      count: availableRooms.length,
      data: availableRooms,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Update room status
// @route   PATCH /api/rooms/:id/status
// @access  Private (Front Desk/Housekeeping)
export const updateRoomStatus = async (req, res) => {
  try {
    const { status, notes } = req.body;

    const room = await Room.findById(req.params.id);

    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'Room not found',
      });
    }

    room.status = status;
    
    if (notes) {
      room.maintenanceNotes.push({
        note: notes,
        reportedBy: req.user.id,
        status: 'Open',
      });
    }

    if (status === 'Available') {
      room.lastCleaned = new Date();
      room.cleaningStatus = 'Clean';
    }

    await room.save();

    res.json({
      success: true,
      message: 'Room status updated successfully',
      data: room,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Add maintenance note
// @route   POST /api/rooms/:id/maintenance
// @access  Private (Staff)
export const addMaintenanceNote = async (req, res) => {
  try {
    const { note } = req.body;

    const room = await Room.findById(req.params.id);

    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'Room not found',
      });
    }

    room.maintenanceNotes.push({
      note,
      reportedBy: req.user.id,
      status: 'Open',
    });

    await room.save();

    res.json({
      success: true,
      message: 'Maintenance note added successfully',
      data: room,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};