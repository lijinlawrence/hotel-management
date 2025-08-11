import HousekeepingTask from '../models/HousekeepingTask.js';
import Room from '../models/Room.js';
import { validationResult } from 'express-validator';

// @desc    Get all housekeeping tasks
// @route   GET /api/housekeeping
// @access  Private
export const getTasks = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      hotel,
      room,
      assignedTo,
      taskType,
      status,
      priority,
      scheduledDate,
      sortBy = 'scheduledDate',
      sortOrder = 'asc',
    } = req.query;

    // Build query
    const query = {};

    if (hotel) {
      query.hotel = hotel;
    }

    if (room) {
      query.room = room;
    }

    if (assignedTo) {
      query.assignedTo = assignedTo;
    }

    if (taskType) {
      query.taskType = taskType;
    }

    if (status) {
      query.status = status;
    }

    if (priority) {
      query.priority = priority;
    }

    if (scheduledDate) {
      const date = new Date(scheduledDate);
      const nextDay = new Date(date);
      nextDay.setDate(nextDay.getDate() + 1);
      
      query.scheduledDate = {
        $gte: date,
        $lt: nextDay,
      };
    }

    // Execute query with pagination
    const options = {
      page: parseInt(page),
      limit: parseInt(limit),
      sort: { [sortBy]: sortOrder === 'desc' ? -1 : 1 },
      populate: [
        { path: 'hotel', select: 'name' },
        { path: 'room', select: 'roomNumber floor' },
        { path: 'assignedTo', select: 'firstName lastName' },
        { path: 'createdBy', select: 'firstName lastName' },
      ],
    };

    const tasks = await HousekeepingTask.find(query)
      .populate(options.populate)
      .sort(options.sort)
      .limit(options.limit * 1)
      .skip((options.page - 1) * options.limit);

    const total = await HousekeepingTask.countDocuments(query);

    res.json({
      success: true,
      count: tasks.length,
      total,
      pagination: {
        page: options.page,
        limit: options.limit,
        pages: Math.ceil(total / options.limit),
      },
      data: tasks,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Get single housekeeping task
// @route   GET /api/housekeeping/:id
// @access  Private
export const getTask = async (req, res) => {
  try {
    const task = await HousekeepingTask.findById(req.params.id)
      .populate('hotel', 'name address')
      .populate('room', 'roomNumber roomType floor')
      .populate('assignedTo', 'firstName lastName phone')
      .populate('inspectedBy', 'firstName lastName')
      .populate('createdBy', 'firstName lastName')
      .populate('modifiedBy', 'firstName lastName');

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Housekeeping task not found',
      });
    }

    res.json({
      success: true,
      data: task,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Create housekeeping task
// @route   POST /api/housekeeping
// @access  Private (Manager/Admin)
export const createTask = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    // Check if room exists
    const room = await Room.findById(req.body.room);
    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'Room not found',
      });
    }

    const task = await HousekeepingTask.create({
      ...req.body,
      createdBy: req.user.id,
    });

    await task.populate([
      { path: 'hotel', select: 'name' },
      { path: 'room', select: 'roomNumber floor' },
      { path: 'assignedTo', select: 'firstName lastName' },
    ]);

    res.status(201).json({
      success: true,
      message: 'Housekeeping task created successfully',
      data: task,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Update housekeeping task
// @route   PUT /api/housekeeping/:id
// @access  Private (Manager/Admin)
export const updateTask = async (req, res) => {
  try {
    const task = await HousekeepingTask.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Housekeeping task not found',
      });
    }

    const updatedTask = await HousekeepingTask.findByIdAndUpdate(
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
      { path: 'hotel', select: 'name' },
      { path: 'room', select: 'roomNumber floor' },
      { path: 'assignedTo', select: 'firstName lastName' },
    ]);

    res.json({
      success: true,
      message: 'Housekeeping task updated successfully',
      data: updatedTask,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Delete housekeeping task (soft delete)
// @route   DELETE /api/housekeeping/:id
// @access  Private (Manager/Admin)
export const deleteTask = async (req, res) => {
  try {
    const task = await HousekeepingTask.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Housekeeping task not found',
      });
    }

    await task.softDelete();

    res.json({
      success: true,
      message: 'Housekeeping task deleted successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Start housekeeping task
// @route   PATCH /api/housekeeping/:id/start
// @access  Private (Housekeeping staff)
export const startTask = async (req, res) => {
  try {
    const task = await HousekeepingTask.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Housekeeping task not found',
      });
    }

    if (task.status !== 'Pending') {
      return res.status(400).json({
        success: false,
        message: 'Only pending tasks can be started',
      });
    }

    await task.startTask(req.user.id);

    res.json({
      success: true,
      message: 'Task started successfully',
      data: task,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Complete housekeeping task
// @route   PATCH /api/housekeeping/:id/complete
// @access  Private (Housekeeping staff)
export const completeTask = async (req, res) => {
  try {
    const task = await HousekeepingTask.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Housekeeping task not found',
      });
    }

    if (task.status !== 'In Progress') {
      return res.status(400).json({
        success: false,
        message: 'Only in-progress tasks can be completed',
      });
    }

    await task.completeTask(req.body, req.user.id);

    // Update room status if it's a cleaning task
    if (task.taskType === 'Cleaning' || task.taskType === 'Deep Cleaning') {
      const room = await Room.findById(task.room);
      if (room) {
        room.status = 'Available';
        room.cleaningStatus = 'Clean';
        room.lastCleaned = new Date();
        await room.save();
      }
    }

    res.json({
      success: true,
      message: 'Task completed successfully',
      data: task,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Get daily housekeeping schedule
// @route   GET /api/housekeeping/daily-schedule
// @access  Private
export const getDailySchedule = async (req, res) => {
  try {
    const { hotel, date = new Date().toISOString().split('T')[0] } = req.query;

    if (!hotel) {
      return res.status(400).json({
        success: false,
        message: 'Hotel ID is required',
      });
    }

    const tasks = await HousekeepingTask.getDailySchedule(hotel, new Date(date));

    res.json({
      success: true,
      count: tasks.length,
      data: tasks,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Get housekeeping task statistics
// @route   GET /api/housekeeping/stats
// @access  Private
export const getTaskStats = async (req, res) => {
  try {
    const { hotel, startDate, endDate } = req.query;

    if (!hotel || !startDate || !endDate) {
      return res.status(400).json({
        success: false,
        message: 'Hotel, start date, and end date are required',
      });
    }

    const stats = await HousekeepingTask.getTaskStats(
      hotel,
      new Date(startDate),
      new Date(endDate)
    );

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

// @desc    Assign task to staff member
// @route   PATCH /api/housekeeping/:id/assign
// @access  Private (Manager/Admin)
export const assignTask = async (req, res) => {
  try {
    const { assignedTo } = req.body;

    const task = await HousekeepingTask.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Housekeeping task not found',
      });
    }

    task.assignedTo = assignedTo;
    task.modifiedBy = req.user.id;
    await task.save();

    await task.populate('assignedTo', 'firstName lastName');

    res.json({
      success: true,
      message: 'Task assigned successfully',
      data: task,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Update task priority
// @route   PATCH /api/housekeeping/:id/priority
// @access  Private (Manager/Admin)
export const updateTaskPriority = async (req, res) => {
  try {
    const { priority } = req.body;

    const task = await HousekeepingTask.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Housekeeping task not found',
      });
    }

    task.priority = priority;
    task.modifiedBy = req.user.id;
    await task.save();

    res.json({
      success: true,
      message: 'Task priority updated successfully',
      data: task,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};