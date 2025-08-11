import Invoice from '../models/Invoice.js';
import Reservation from '../models/Reservation.js';
import { validationResult } from 'express-validator';

// @desc    Get all invoices
// @route   GET /api/billing/invoices
// @access  Private
export const getInvoices = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      hotel,
      status,
      paymentStatus,
      guest,
      startDate,
      endDate,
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

    if (paymentStatus) {
      query.paymentStatus = paymentStatus;
    }

    if (guest) {
      query.guest = guest;
    }

    if (startDate && endDate) {
      query.issueDate = {
        $gte: new Date(startDate),
        $lte: new Date(endDate),
      };
    }

    // Execute query with pagination
    const options = {
      page: parseInt(page),
      limit: parseInt(limit),
      sort: { [sortBy]: sortOrder === 'desc' ? -1 : 1 },
      populate: [
        { path: 'hotel', select: 'name address' },
        { path: 'reservation', select: 'reservationNumber checkInDate checkOutDate' },
        { path: 'guest', select: 'firstName lastName email phone' },
        { path: 'createdBy', select: 'firstName lastName' },
      ],
    };

    const invoices = await Invoice.find(query)
      .populate(options.populate)
      .sort(options.sort)
      .limit(options.limit * 1)
      .skip((options.page - 1) * options.limit);

    const total = await Invoice.countDocuments(query);

    res.json({
      success: true,
      count: invoices.length,
      total,
      pagination: {
        page: options.page,
        limit: options.limit,
        pages: Math.ceil(total / options.limit),
      },
      data: invoices,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Get single invoice
// @route   GET /api/billing/invoices/:id
// @access  Private
export const getInvoice = async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id)
      .populate('hotel')
      .populate('reservation')
      .populate('guest')
      .populate('createdBy', 'firstName lastName')
      .populate('modifiedBy', 'firstName lastName')
      .populate('payments.processedBy', 'firstName lastName');

    if (!invoice) {
      return res.status(404).json({
        success: false,
        message: 'Invoice not found',
      });
    }

    res.json({
      success: true,
      data: invoice,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Create invoice
// @route   POST /api/billing/invoices
// @access  Private
export const createInvoice = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    const { reservation: reservationId } = req.body;

    // Get reservation details
    const reservation = await Reservation.findById(reservationId)
      .populate('hotel')
      .populate('guest');

    if (!reservation) {
      return res.status(404).json({
        success: false,
        message: 'Reservation not found',
      });
    }

    // Check if invoice already exists for this reservation
    const existingInvoice = await Invoice.findOne({ reservation: reservationId });
    if (existingInvoice) {
      return res.status(400).json({
        success: false,
        message: 'Invoice already exists for this reservation',
      });
    }

    // Build invoice items
    const items = [
      {
        description: `Room charges - ${reservation.room.roomNumber}`,
        category: 'Room Charges',
        quantity: reservation.numberOfNights,
        unitPrice: reservation.roomRate.finalRate,
        totalPrice: reservation.totalAmount.roomCharges,
        taxRate: 10,
        taxAmount: reservation.totalAmount.taxes,
      },
    ];

    // Add services to items
    reservation.services.forEach(service => {
      items.push({
        description: service.service,
        category: 'Other Services',
        quantity: service.quantity,
        unitPrice: service.unitPrice,
        totalPrice: service.totalPrice,
        taxRate: 10,
        taxAmount: service.totalPrice * 0.1,
      });
    });

    const invoice = await Invoice.create({
      hotel: reservation.hotel._id,
      reservation: reservationId,
      guest: reservation.guest._id,
      items,
      billingAddress: {
        name: reservation.guest.fullName,
        address: reservation.guest.address.street,
        city: reservation.guest.address.city,
        state: reservation.guest.address.state,
        country: reservation.guest.address.country,
        zipCode: reservation.guest.address.zipCode,
      },
      createdBy: req.user.id,
    });

    await invoice.populate([
      { path: 'hotel', select: 'name address' },
      { path: 'reservation', select: 'reservationNumber' },
      { path: 'guest', select: 'firstName lastName email' },
    ]);

    res.status(201).json({
      success: true,
      message: 'Invoice created successfully',
      data: invoice,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Update invoice
// @route   PUT /api/billing/invoices/:id
// @access  Private
export const updateInvoice = async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id);

    if (!invoice) {
      return res.status(404).json({
        success: false,
        message: 'Invoice not found',
      });
    }

    if (invoice.status === 'Paid') {
      return res.status(400).json({
        success: false,
        message: 'Cannot update paid invoice',
      });
    }

    const updatedInvoice = await Invoice.findByIdAndUpdate(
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
      { path: 'reservation', select: 'reservationNumber' },
      { path: 'guest', select: 'firstName lastName email' },
    ]);

    res.json({
      success: true,
      message: 'Invoice updated successfully',
      data: updatedInvoice,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Delete invoice (soft delete)
// @route   DELETE /api/billing/invoices/:id
// @access  Private (Admin)
export const deleteInvoice = async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id);

    if (!invoice) {
      return res.status(404).json({
        success: false,
        message: 'Invoice not found',
      });
    }

    if (invoice.paidAmount > 0) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete invoice with payments',
      });
    }

    await invoice.softDelete();

    res.json({
      success: true,
      message: 'Invoice deleted successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Add payment to invoice
// @route   POST /api/billing/invoices/:id/payments
// @access  Private
export const addPayment = async (req, res) => {
  try {
    const { amount, method, reference, cardDetails, notes } = req.body;

    const invoice = await Invoice.findById(req.params.id);

    if (!invoice) {
      return res.status(404).json({
        success: false,
        message: 'Invoice not found',
      });
    }

    if (amount > invoice.balanceAmount) {
      return res.status(400).json({
        success: false,
        message: 'Payment amount exceeds balance amount',
      });
    }

    const paymentData = {
      amount,
      method,
      reference,
      cardDetails,
      notes,
      status: 'Completed',
    };

    await invoice.addPayment(paymentData, req.user.id);

    res.json({
      success: true,
      message: 'Payment added successfully',
      data: invoice,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Void payment
// @route   PATCH /api/billing/invoices/:id/payments/:paymentId/void
// @access  Private (Admin)
export const voidPayment = async (req, res) => {
  try {
    const { id: invoiceId, paymentId } = req.params;

    const invoice = await Invoice.findById(invoiceId);

    if (!invoice) {
      return res.status(404).json({
        success: false,
        message: 'Invoice not found',
      });
    }

    await invoice.voidPayment(paymentId, req.user.id);

    res.json({
      success: true,
      message: 'Payment voided successfully',
      data: invoice,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Refund payment
// @route   POST /api/billing/invoices/:id/payments/:paymentId/refund
// @access  Private (Admin)
export const refundPayment = async (req, res) => {
  try {
    const { id: invoiceId, paymentId } = req.params;
    const { amount } = req.body;

    const invoice = await Invoice.findById(invoiceId);

    if (!invoice) {
      return res.status(404).json({
        success: false,
        message: 'Invoice not found',
      });
    }

    await invoice.refundPayment(paymentId, amount, req.user.id);

    res.json({
      success: true,
      message: 'Payment refunded successfully',
      data: invoice,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Get revenue statistics
// @route   GET /api/billing/revenue/stats
// @access  Private (Manager/Admin)
export const getRevenueStats = async (req, res) => {
  try {
    const { hotel, startDate, endDate } = req.query;

    if (!hotel || !startDate || !endDate) {
      return res.status(400).json({
        success: false,
        message: 'Hotel, start date, and end date are required',
      });
    }

    const stats = await Invoice.getRevenueStats(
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

// @desc    Get overdue invoices
// @route   GET /api/billing/invoices/overdue
// @access  Private
export const getOverdueInvoices = async (req, res) => {
  try {
    const { hotel } = req.query;

    const query = {
      paymentStatus: 'Overdue',
      status: { $ne: 'Cancelled' },
    };

    if (hotel) {
      query.hotel = hotel;
    }

    const overdueInvoices = await Invoice.find(query)
      .populate('hotel', 'name')
      .populate('guest', 'firstName lastName email phone')
      .populate('reservation', 'reservationNumber')
      .sort({ dueDate: 1 });

    res.json({
      success: true,
      count: overdueInvoices.length,
      data: overdueInvoices,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};

// @desc    Send invoice email
// @route   POST /api/billing/invoices/:id/send
// @access  Private
export const sendInvoiceEmail = async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id)
      .populate('guest', 'firstName lastName email');

    if (!invoice) {
      return res.status(404).json({
        success: false,
        message: 'Invoice not found',
      });
    }

    // Here you would implement email sending logic
    // For now, just update the email sent status

    invoice.emailSent = true;
    invoice.emailSentDate = new Date();
    await invoice.save();

    res.json({
      success: true,
      message: 'Invoice sent successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
};