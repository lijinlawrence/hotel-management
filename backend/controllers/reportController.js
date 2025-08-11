import Hotel from '../models/Hotel.js';
import Room from '../models/Room.js';
import Guest from '../models/Guest.js';
import Reservation from '../models/Reservation.js';
import Invoice from '../models/Invoice.js';
import HousekeepingTask from '../models/HousekeepingTask.js';
import InventoryItem from '../models/InventoryItem.js';
import User from '../models/User.js';

// @desc    Get dashboard statistics
// @route   GET /api/reports/dashboard
// @access  Private
export const getDashboardStats = async (req, res) => {
  try {
    const { hotel } = req.query;
    const today = new Date();
    const startOfDay = new Date(today.setHours(0, 0, 0, 0));
    const endOfDay = new Date(today.setHours(23, 59, 59, 999));

    // Build base query
    const baseQuery = hotel ? { hotel } : {};

    // Get basic counts
    const [
      totalRooms,
      availableRooms,
      occupiedRooms,
      totalGuests,
      totalReservations,
      todayArrivals,
      todayDepartures,
      pendingTasks,
    ] = await Promise.all([
      Room.countDocuments({ ...baseQuery, status: { $ne: 'Out of Order' } }),
      Room.countDocuments({ ...baseQuery, status: 'Available' }),
      Room.countDocuments({ ...baseQuery, status: 'Occupied' }),
      Guest.countDocuments({ status: 'Active' }),
      Reservation.countDocuments({ ...baseQuery, status: { $in: ['Confirmed', 'Checked In'] } }),
      Reservation.countDocuments({
        ...baseQuery,
        checkInDate: { $gte: startOfDay, $lte: endOfDay },
        status: 'Confirmed',
      }),
      Reservation.countDocuments({
        ...baseQuery,
        checkOutDate: { $gte: startOfDay, $lte: endOfDay },
        status: 'Checked In',
      }),
      HousekeepingTask.countDocuments({
        ...baseQuery,
        status: { $in: ['Pending', 'In Progress'] },
      }),
    ]);

    // Calculate occupancy rate
    const occupancyRate = totalRooms > 0 ? Math.round((occupiedRooms / totalRooms) * 100) : 0;

    // Get revenue for today
    const todayRevenue = await Invoice.aggregate([
      {
        $match: {
          ...baseQuery,
          issueDate: { $gte: startOfDay, $lte: endOfDay },
          status: { $ne: 'Cancelled' },
        },
      },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$totalAmount' },
          paidRevenue: { $sum: '$paidAmount' },
        },
      },
    ]);

    const revenueStats = todayRevenue.length > 0 ? todayRevenue[0] : { totalRevenue: 0, paidRevenue: 0 };

    // Get low stock items count
    const lowStockCount = hotel
      ? (await InventoryItem.getLowStockItems(hotel)).length
      : 0;

    res.json({
      success: true,
      data: {
        rooms: {
          total: totalRooms,
          available: availableRooms,
          occupied: occupiedRooms,
          occupancyRate,
        },
        guests: {
          total: totalGuests,
        },
        reservations: {
          total: totalReservations,
          todayArrivals,
          todayDepartures,
        },
        revenue: {
          today: revenueStats.totalRevenue,
          todayPaid: revenueStats.paidRevenue,
        },
        housekeeping: {
          pendingTasks,
        },
        inventory: {
          lowStockItems: lowStockCount,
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

// @desc    Get occupancy report
// @route   GET /api/reports/occupancy
// @access  Private
export const getOccupancyReport = async (req, res) => {
  try {
    const { hotel, startDate, endDate, groupBy = 'day' } = req.query;

    if (!startDate || !endDate) {
      return res.status(400).json({
        success: false,
        message: 'Start date and end date are required',
      });
    }

    const baseQuery = hotel ? { hotel } : {};

    // Get occupancy data grouped by specified period
    const occupancyData = await Reservation.aggregate([
      {
        $match: {
          ...baseQuery,
          status: { $in: ['Confirmed', 'Checked In', 'Checked Out'] },
          checkInDate: { $lte: new Date(endDate) },
          checkOutDate: { $gte: new Date(startDate) },
        },
      },
      {
        $group: {
          _id: {
            year: { $year: '$checkInDate' },
            month: { $month: '$checkInDate' },
            ...(groupBy === 'day' && { day: { $dayOfMonth: '$checkInDate' } }),
          },
          occupiedRooms: { $addToSet: '$room' },
          totalReservations: { $sum: 1 },
          totalRevenue: { $sum: '$totalAmount.total' },
        },
      },
      {
        $project: {
          _id: 1,
          occupiedRoomsCount: { $size: '$occupiedRooms' },
          totalReservations: 1,
          totalRevenue: 1,
        },
      },
      {
        $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 },
      },
    ]);

    res.json({
      success: true,
      data: occupancyData,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Get revenue report
// @route   GET /api/reports/revenue
// @access  Private
export const getRevenueReport = async (req, res) => {
  try {
    const { hotel, startDate, endDate, groupBy = 'day' } = req.query;

    if (!startDate || !endDate) {
      return res.status(400).json({
        success: false,
        message: 'Start date and end date are required',
      });
    }

    const baseQuery = hotel ? { hotel } : {};

    const revenueData = await Invoice.aggregate([
      {
        $match: {
          ...baseQuery,
          issueDate: { $gte: new Date(startDate), $lte: new Date(endDate) },
          status: { $ne: 'Cancelled' },
        },
      },
      {
        $group: {
          _id: {
            year: { $year: '$issueDate' },
            month: { $month: '$issueDate' },
            ...(groupBy === 'day' && { day: { $dayOfMonth: '$issueDate' } }),
            paymentStatus: '$paymentStatus',
          },
          totalAmount: { $sum: '$totalAmount' },
          paidAmount: { $sum: '$paidAmount' },
          count: { $sum: 1 },
        },
      },
      {
        $group: {
          _id: {
            year: '$_id.year',
            month: '$_id.month',
            ...(groupBy === 'day' && { day: '$_id.day' }),
          },
          paymentStatuses: {
            $push: {
              status: '$_id.paymentStatus',
              totalAmount: '$totalAmount',
              paidAmount: '$paidAmount',
              count: '$count',
            },
          },
          totalRevenue: { $sum: '$totalAmount' },
          totalPaid: { $sum: '$paidAmount' },
        },
      },
      {
        $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 },
      },
    ]);

    res.json({
      success: true,
      data: revenueData,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Get guest report
// @route   GET /api/reports/guests
// @access  Private
export const getGuestReport = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    const matchQuery = {};
    if (startDate && endDate) {
      matchQuery.createdAt = { $gte: new Date(startDate), $lte: new Date(endDate) };
    }

    const guestStats = await Guest.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: {
            vipLevel: '$vipLevel',
            nationality: '$nationality',
          },
          count: { $sum: 1 },
          avgTotalSpent: { $avg: '$totalSpent' },
          avgTotalBookings: { $avg: '$totalBookings' },
        },
      },
      {
        $group: {
          _id: '$_id.vipLevel',
          nationalities: {
            $push: {
              nationality: '$_id.nationality',
              count: '$count',
              avgTotalSpent: '$avgTotalSpent',
              avgTotalBookings: '$avgTotalBookings',
            },
          },
          totalGuests: { $sum: '$count' },
        },
      },
      {
        $sort: { totalGuests: -1 },
      },
    ]);

    res.json({
      success: true,
      data: guestStats,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Get room status report
// @route   GET /api/reports/room-status
// @access  Private
export const getRoomStatusReport = async (req, res) => {
  try {
    const { hotel } = req.query;
    const baseQuery = hotel ? { hotel } : {};

    const roomStats = await Room.aggregate([
      { $match: baseQuery },
      {
        $group: {
          _id: {
            status: '$status',
            roomType: '$roomType',
            floor: '$floor',
          },
          count: { $sum: 1 },
          avgPrice: { $avg: '$basePrice' },
        },
      },
      {
        $group: {
          _id: '$_id.status',
          roomTypes: {
            $push: {
              roomType: '$_id.roomType',
              floor: '$_id.floor',
              count: '$count',
              avgPrice: '$avgPrice',
            },
          },
          totalRooms: { $sum: '$count' },
        },
      },
      {
        $sort: { totalRooms: -1 },
      },
    ]);

    res.json({
      success: true,
      data: roomStats,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Get housekeeping report
// @route   GET /api/reports/housekeeping
// @access  Private
export const getHousekeepingReport = async (req, res) => {
  try {
    const { hotel, startDate, endDate } = req.query;

    if (!startDate || !endDate) {
      return res.status(400).json({
        success: false,
        message: 'Start date and end date are required',
      });
    }

    const baseQuery = hotel ? { hotel } : {};

    const housekeepingStats = await HousekeepingTask.aggregate([
      {
        $match: {
          ...baseQuery,
          scheduledDate: { $gte: new Date(startDate), $lte: new Date(endDate) },
        },
      },
      {
        $group: {
          _id: {
            status: '$status',
            taskType: '$taskType',
            assignedTo: '$assignedTo',
          },
          count: { $sum: 1 },
          avgDuration: { $avg: '$actualDuration' },
          avgRating: { $avg: '$qualityRating' },
        },
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id.assignedTo',
          foreignField: '_id',
          as: 'assignedUser',
        },
      },
      {
        $group: {
          _id: '$_id.status',
          taskTypes: {
            $push: {
              taskType: '$_id.taskType',
              assignedTo: { $arrayElemAt: ['$assignedUser.firstName', 0] },
              count: '$count',
              avgDuration: '$avgDuration',
              avgRating: '$avgRating',
            },
          },
          totalTasks: { $sum: '$count' },
        },
      },
      {
        $sort: { totalTasks: -1 },
      },
    ]);

    res.json({
      success: true,
      data: housekeepingStats,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Get inventory report
// @route   GET /api/reports/inventory
// @access  Private
export const getInventoryReport = async (req, res) => {
  try {
    const { hotel } = req.query;
    const baseQuery = hotel ? { hotel } : {};

    const inventoryStats = await InventoryItem.aggregate([
      { $match: { ...baseQuery, status: 'Active' } },
      {
        $group: {
          _id: {
            category: '$category',
            status: {
              $cond: {
                if: { $eq: ['$currentStock', 0] },
                then: 'Out of Stock',
                else: {
                  $cond: {
                    if: { $lte: ['$currentStock', '$reorderPoint'] },
                    then: 'Reorder Required',
                    else: {
                      $cond: {
                        if: { $lte: ['$currentStock', '$minimumStock'] },
                        then: 'Low Stock',
                        else: 'Normal',
                      },
                    },
                  },
                },
              },
            },
          },
          count: { $sum: 1 },
          totalValue: { $sum: '$totalValue' },
          totalQuantity: { $sum: '$currentStock' },
        },
      },
      {
        $group: {
          _id: '$_id.category',
          statuses: {
            $push: {
              status: '$_id.status',
              count: '$count',
              totalValue: '$totalValue',
              totalQuantity: '$totalQuantity',
            },
          },
          categoryValue: { $sum: '$totalValue' },
          categoryItems: { $sum: '$count' },
        },
      },
      {
        $sort: { categoryValue: -1 },
      },
    ]);

    res.json({
      success: true,
      data: inventoryStats,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Get staff performance report
// @route   GET /api/reports/staff-performance
// @access  Private
export const getStaffPerformanceReport = async (req, res) => {
  try {
    const { hotel, startDate, endDate } = req.query;

    if (!startDate || !endDate) {
      return res.status(400).json({
        success: false,
        message: 'Start date and end date are required',
      });
    }

    const baseQuery = hotel ? { hotel } : {};

    // Get housekeeping performance
    const housekeepingPerformance = await HousekeepingTask.aggregate([
      {
        $match: {
          ...baseQuery,
          completedAt: { $gte: new Date(startDate), $lte: new Date(endDate) },
          status: 'Completed',
        },
      },
      {
        $group: {
          _id: '$assignedTo',
          tasksCompleted: { $sum: 1 },
          avgDuration: { $avg: '$actualDuration' },
          avgRating: { $avg: '$qualityRating' },
        },
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'user',
        },
      },
      {
        $project: {
          _id: 1,
          tasksCompleted: 1,
          avgDuration: 1,
          avgRating: 1,
          userName: { $arrayElemAt: ['$user.firstName', 0] },
          userLastName: { $arrayElemAt: ['$user.lastName', 0] },
          userRole: { $arrayElemAt: ['$user.role', 0] },
        },
      },
      {
        $sort: { tasksCompleted: -1 },
      },
    ]);

    // Get reservation handling performance
    const reservationPerformance = await Reservation.aggregate([
      {
        $match: {
          ...baseQuery,
          createdAt: { $gte: new Date(startDate), $lte: new Date(endDate) },
        },
      },
      {
        $group: {
          _id: '$createdBy',
          reservationsCreated: { $sum: 1 },
          totalRevenue: { $sum: '$totalAmount.total' },
        },
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'user',
        },
      },
      {
        $project: {
          _id: 1,
          reservationsCreated: 1,
          totalRevenue: 1,
          userName: { $arrayElemAt: ['$user.firstName', 0] },
          userLastName: { $arrayElemAt: ['$user.lastName', 0] },
          userRole: { $arrayElemAt: ['$user.role', 0] },
        },
      },
      {
        $sort: { reservationsCreated: -1 },
      },
    ]);

    res.json({
      success: true,
      data: {
        housekeeping: housekeepingPerformance,
        reservations: reservationPerformance,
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

// @desc    Export report data
// @route   POST /api/reports/export
// @access  Private
export const exportReport = async (req, res) => {
  try {
    const { reportType, format = 'json', ...filters } = req.body;

    let reportData;

    switch (reportType) {
      case 'occupancy':
        reportData = await getOccupancyData(filters);
        break;
      case 'revenue':
        reportData = await getRevenueData(filters);
        break;
      case 'guests':
        reportData = await getGuestData(filters);
        break;
      case 'rooms':
        reportData = await getRoomData(filters);
        break;
      case 'housekeeping':
        reportData = await getHousekeepingData(filters);
        break;
      case 'inventory':
        reportData = await getInventoryData(filters);
        break;
      default:
        return res.status(400).json({
          success: false,
          message: 'Invalid report type',
        });
    }

    // In a real application, you would format the data according to the requested format
    // and possibly save it to a file or send it as a download

    res.json({
      success: true,
      message: 'Report exported successfully',
      data: reportData,
      format,
      exportedAt: new Date(),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// Helper functions for export (simplified versions)
const getOccupancyData = async (filters) => {
  // Implementation would be similar to getOccupancyReport but return raw data
  return { type: 'occupancy', filters };
};

const getRevenueData = async (filters) => {
  // Implementation would be similar to getRevenueReport but return raw data
  return { type: 'revenue', filters };
};

const getGuestData = async (filters) => {
  // Implementation would be similar to getGuestReport but return raw data
  return { type: 'guests', filters };
};

const getRoomData = async (filters) => {
  // Implementation would be similar to getRoomStatusReport but return raw data
  return { type: 'rooms', filters };
};

const getHousekeepingData = async (filters) => {
  // Implementation would be similar to getHousekeepingReport but return raw data
  return { type: 'housekeeping', filters };
};

const getInventoryData = async (filters) => {
  // Implementation would be similar to getInventoryReport but return raw data
  return { type: 'inventory', filters };
};