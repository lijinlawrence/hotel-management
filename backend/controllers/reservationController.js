import Reservation from '../models/Reservation.js';
import Room from '../models/Room.js';
import Guest from '../models/Guest.js';
import { validationResult } from 'express-validator';

// @desc    Get all reservations
// @route   GET /api/reservations
// @access  Private
export const getReservations = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      hotel,
      status,
      source,
      checkInDate,
      checkOutDate,
      guest,
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = req.query;

    // Build query
    const query = {};

    if (hotel) {
      query.hotel = hotel;
    }

    if (status) {
      query.status = status;
    }

    if (source) {
      query.source = source;
    }

    if (guest) {
      query.guest = guest;
    }

    if (checkInDate && checkOutDate) {
      query.$or = [
        {
          checkInDate: {
            $gte: new Date(checkInDate),
            $lte: new Date(checkOutDate),
          },
        },
        {
          checkOutDate: {
            $gte: new Date(checkInDate),
            $lte: new Date(checkOutDate),
          },
        },
      ];
    }

    // Execute query with pagination
    const options = {
      page: parseInt(page),
      limit: parseInt(limit),
      sort: { [sortBy]: sortOrder === 'desc' ? -1 : 1 },
      populate: [
        { path: 'hotel', select: 'name address' },
        { path: 'room', select: 'roomNumber roomType floor' },
        { path: 'guest', select: 'firstName lastName email phone vipLevel' },
        { path: 'createdBy', select: 'firstName lastName' },
      ],
    };

    const reservations = await Reservation.find(query)
      .populate(options.populate)
      .sort(options.sort)
      .limit(options.limit * 1)
      .skip((options.page - 1) * options.limit);

    const total = await Reservation.countDocuments(query);

    res.json({
      success: true,
      count: reservations.length,
      total,
      pagination: {
        page: options.page,
        limit: options.limit,
        pages: Math.ceil(total / options.limit),
      },
      data: reservations,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Get single reservation
// @route   GET /api/reservations/:id
// @access  Private
export const getReservation = async (req, res) => {
  try {
    const reservation = await Reservation.findById(req.params.id)
      .populate('hotel', 'name address contact')
      .populate('room', 'roomNumber roomType floor amenities')
      .populate('guest')
      .populate('createdBy', 'firstName lastName')
      .populate('modifiedBy', 'firstName lastName')
      .populate('internalNotes.addedBy', 'firstName lastName');

    if (!reservation) {
      return res.status(404).json({
        success: false,
        message: 'Reservation not found',
      });
    }

    res.json({
      success: true,
      data: reservation,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Create reservation
// @route   POST /api/reservations
// @access  Private
export const createReservation = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    const { hotel, room, guest, checkInDate, checkOutDate } = req.body;

    // Check if room exists and belongs to the hotel
    const roomDoc = await Room.findOne({ _id: room, hotel });
    if (!roomDoc) {
      return res.status(404).json({
        success: false,
        message: 'Room not found in the specified hotel',
      });
    }

    // Check if guest exists
    const guestDoc = await Guest.findById(guest);
    if (!guestDoc) {
      return res.status(404).json({
        success: false,
        message: 'Guest not found',
      });
    }

    // Check room availability
    const isAvailable = await Reservation.isRoomAvailable(
      room,
      new Date(checkInDate),
      new Date(checkOutDate)
    );

    if (!isAvailable) {
      return res.status(400).json({
        success: false,
        message: 'Room is not available for the selected dates',
      });
    }

    // Calculate total amount
    const nights = Math.ceil(
      (new Date(checkOutDate) - new Date(checkInDate)) / (1000 * 60 * 60 * 24)
    );

    const roomCharges = roomDoc.currentPrice * nights;
    const taxes = roomCharges * 0.1; // 10% tax
    const total = roomCharges + taxes;

    const reservation = await Reservation.create({
      ...req.body,
      totalAmount: {
        roomCharges,
        taxes,
        fees: 0,
        total,
      },
      createdBy: req.user.id,
    });

    // Update room status
    roomDoc.currentReservation = reservation._id;
    if (new Date(checkInDate) <= new Date()) {
      roomDoc.status = 'Reserved';
    }
    await roomDoc.save();

    await reservation.populate([
      { path: 'hotel', select: 'name address' },
      { path: 'room', select: 'roomNumber roomType' },
      { path: 'guest', select: 'firstName lastName email' },
    ]);

    res.status(201).json({
      success: true,
      message: 'Reservation created successfully',
      data: reservation,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Update reservation
// @route   PUT /api/reservations/:id
// @access  Private
export const updateReservation = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    const reservation = await Reservation.findById(req.params.id);

    if (!reservation) {
      return res.status(404).json({
        success: false,
        message: 'Reservation not found',
      });
    }

    // Check if dates are being changed
    if (req.body.checkInDate || req.body.checkOutDate) {
      const newCheckIn = req.body.checkInDate
        ? new Date(req.body.checkInDate)
        : reservation.checkInDate;
      const newCheckOut = req.body.checkOutDate
        ? new Date(req.body.checkOutDate)
        : reservation.checkOutDate;

      // Check availability for new dates
      const isAvailable = await Reservation.isRoomAvailable(
        reservation.room,
        newCheckIn,
        newCheckOut,
        reservation._id
      );

      if (!isAvailable) {
        return res.status(400).json({
          success: false,
          message: 'Room is not available for the new dates',
        });
      }
    }

    const updatedReservation = await Reservation.findByIdAndUpdate(
      req.params.id,
      {
        ...req.body,
        modifiedBy: req.user.id,
      },
      {
        new: true,
        runValidators: true,
      }
    ).populate([
      { path: 'hotel', select: 'name address' },
      { path: 'room', select: 'roomNumber roomType' },
      { path: 'guest', select: 'firstName lastName email' },
    ]);

    res.json({
      success: true,
      message: 'Reservation updated successfully',
      data: updatedReservation,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Cancel reservation
// @route   PATCH /api/reservations/:id/cancel
// @access  Private
export const cancelReservation = async (req, res) => {
  try {
    const { reason } = req.body;

    const reservation = await Reservation.findById(req.params.id);

    if (!reservation) {
      return res.status(404).json({
        success: false,
        message: 'Reservation not found',
      });
    }

    if (reservation.status === 'Cancelled') {
      return res.status(400).json({
        success: false,
        message: 'Reservation is already cancelled',
      });
    }

    await reservation.cancel(reason, req.user.id);

    // Update room status
    const room = await Room.findById(reservation.room);
    if (room && room.currentReservation?.toString() === reservation._id.toString()) {
      room.currentReservation = null;
      room.status = 'Available';
      await room.save();
    }

    res.json({
      success: true,
      message: 'Reservation cancelled successfully',
      data: reservation,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Check in guest
// @route   PATCH /api/reservations/:id/checkin
// @access  Private (Front Desk)
export const checkInGuest = async (req, res) => {
  try {
    const reservation = await Reservation.findById(req.params.id);

    if (!reservation) {
      return res.status(404).json({
        success: false,
        message: 'Reservation not found',
      });
    }

    if (reservation.status !== 'Confirmed') {
      return res.status(400).json({
        success: false,
        message: 'Only confirmed reservations can be checked in',
      });
    }

    await reservation.checkIn(req.user.id);

    // Update room status
    const room = await Room.findById(reservation.room);
    if (room) {
      room.status = 'Occupied';
      await room.save();
    }

    res.json({
      success: true,
      message: 'Guest checked in successfully',
      data: reservation,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Check out guest
// @route   PATCH /api/reservations/:id/checkout
// @access  Private (Front Desk)
export const checkOutGuest = async (req, res) => {
  try {
    const reservation = await Reservation.findById(req.params.id);

    if (!reservation) {
      return res.status(404).json({
        success: false,
        message: 'Reservation not found',
      });
    }

    if (reservation.status !== 'Checked In') {
      return res.status(400).json({
        success: false,
        message: 'Only checked-in guests can be checked out',
      });
    }

    await reservation.checkOut(req.user.id);

    // Update room status
    const room = await Room.findById(reservation.room);
    if (room) {
      room.status = 'Needs Cleaning';
      room.currentReservation = null;
      room.cleaningStatus = 'Dirty';
      await room.save();
    }

    // Update guest statistics
    const guest = await Guest.findById(reservation.guest);
    if (guest) {
      await guest.updateStats();
    }

    res.json({
      success: true,
      message: 'Guest checked out successfully',
      data: reservation,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Add service to reservation
// @route   POST /api/reservations/:id/services
// @access  Private
export const addService = async (req, res) => {
  try {
    const { service, quantity, unitPrice } = req.body;

    const reservation = await Reservation.findById(req.params.id);

    if (!reservation) {
      return res.status(404).json({
        success: false,
        message: 'Reservation not found',
      });
    }

    const totalPrice = quantity * unitPrice;

    reservation.services.push({
      service,
      quantity,
      unitPrice,
      totalPrice,
      addedBy: req.user.id,
    });

    // Update total amount
    const servicesCost = reservation.calculateServicesCost();
    reservation.totalAmount.total = reservation.totalAmount.roomCharges + 
                                   reservation.totalAmount.taxes + 
                                   reservation.totalAmount.fees + 
                                   servicesCost;

    await reservation.save();

    res.json({
      success: true,
      message: 'Service added successfully',
      data: reservation,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Get today's arrivals
// @route   GET /api/reservations/arrivals/today
// @access  Private (Front Desk)
export const getTodayArrivals = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const arrivals = await Reservation.find({
      checkInDate: { $gte: today, $lt: tomorrow },
      status: 'Confirmed',
    })
      .populate('room', 'roomNumber roomType')
      .populate('guest', 'firstName lastName phone email vipLevel')
      .sort({ checkInDate: 1 });

    res.json({
      success: true,
      count: arrivals.length,
      data: arrivals,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Get today's departures
// @route   GET /api/reservations/departures/today
// @access  Private (Front Desk)
export const getTodayDepartures = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const departures = await Reservation.find({
      checkOutDate: { $gte: today, $lt: tomorrow },
      status: 'Checked In',
    })
      .populate('room', 'roomNumber roomType')
      .populate('guest', 'firstName lastName phone email')
      .sort({ checkOutDate: 1 });

    res.json({
      success: true,
      count: departures.length,
      data: departures,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Get occupancy rate
// @route   GET /api/reservations/occupancy
// @access  Private (Manager/Admin)
export const getOccupancyRate = async (req, res) => {
  try {
    const { hotel, startDate, endDate } = req.query;

    if (!hotel || !startDate || !endDate) {
      return res.status(400).json({
        success: false,
        message: 'Hotel, start date, and end date are required',
      });
    }

    const occupancyRate = await Reservation.getOccupancyRate(
      hotel,
      new Date(startDate),
      new Date(endDate)
    );

    res.json({
      success: true,
      data: {
        occupancyRate: Math.round(occupancyRate * 100) / 100,
        period: {
          startDate,
          endDate,
        },
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};