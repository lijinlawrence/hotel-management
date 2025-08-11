import mongoose from 'mongoose';

const identificationSchema = new mongoose.Schema({
  type: {
    type: String,
    required: [true, 'ID type is required'],
    enum: ['Passport', 'Driver License', 'National ID', 'Voter ID', 'Other'],
  },
  number: {
    type: String,
    required: [true, 'ID number is required'],
    trim: true,
  },
  issuedDate: Date,
  expiryDate: Date,
  issuingCountry: {
    type: String,
    trim: true,
  },
});

const addressSchema = new mongoose.Schema({
  street: {
    type: String,
    trim: true,
  },
  city: {
    type: String,
    trim: true,
  },
  state: {
    type: String,
    trim: true,
  },
  country: {
    type: String,
    required: [true, 'Country is required'],
    trim: true,
  },
  zipCode: {
    type: String,
    trim: true,
  },
});

const emergencyContactSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Emergency contact name is required'],
    trim: true,
  },
  relationship: {
    type: String,
    required: [true, 'Relationship is required'],
    trim: true,
  },
  phone: {
    type: String,
    required: [true, 'Emergency contact phone is required'],
    trim: true,
  },
  email: {
    type: String,
    lowercase: true,
    trim: true,
  },
});

const preferencesSchema = new mongoose.Schema({
  roomType: {
    type: String,
    enum: ['Single', 'Double', 'Twin', 'Suite', 'Family'],
  },
  bedType: {
    type: String,
    enum: ['Single', 'Double', 'Queen', 'King'],
  },
  floorPreference: {
    type: String,
    enum: ['Low', 'High', 'No Preference'],
    default: 'No Preference',
  },
  smokingRoom: {
    type: Boolean,
    default: false,
  },
  quietRoom: {
    type: Boolean,
    default: false,
  },
  accessibleRoom: {
    type: Boolean,
    default: false,
  },
  dietaryRestrictions: [{
    type: String,
    enum: ['Vegetarian', 'Vegan', 'Gluten-Free', 'Dairy-Free', 'Nut-Free', 'Halal', 'Kosher', 'Other'],
  }],
  specialRequests: {
    type: String,
    trim: true,
    maxlength: [500, 'Special requests cannot exceed 500 characters'],
  },
});

const loyaltyProgramSchema = new mongoose.Schema({
  programName: {
    type: String,
    trim: true,
  },
  membershipNumber: {
    type: String,
    trim: true,
  },
  tier: {
    type: String,
    enum: ['Bronze', 'Silver', 'Gold', 'Platinum', 'Diamond'],
    default: 'Bronze',
  },
  points: {
    type: Number,
    default: 0,
    min: [0, 'Points cannot be negative'],
  },
  joinedDate: {
    type: Date,
    default: Date.now,
  },
});

const guestSchema = new mongoose.Schema({
  firstName: {
    type: String,
    required: [true, 'First name is required'],
    trim: true,
    maxlength: [50, 'First name cannot exceed 50 characters'],
  },
  lastName: {
    type: String,
    required: [true, 'Last name is required'],
    trim: true,
    maxlength: [50, 'Last name cannot exceed 50 characters'],
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email'],
  },
  phone: {
    type: String,
    required: [true, 'Phone number is required'],
    trim: true,
  },
  alternatePhone: {
    type: String,
    trim: true,
  },
  dateOfBirth: {
    type: Date,
    validate: {
      validator: function(date) {
        return date <= new Date();
      },
      message: 'Date of birth cannot be in the future',
    },
  },
  gender: {
    type: String,
    enum: ['Male', 'Female', 'Other', 'Prefer not to say'],
  },
  nationality: {
    type: String,
    required: [true, 'Nationality is required'],
    trim: true,
  },
  identification: {
    type: identificationSchema,
    required: [true, 'Identification is required'],
  },
  address: {
    type: addressSchema,
    required: [true, 'Address is required'],
  },
  emergencyContact: {
    type: emergencyContactSchema,
    required: [true, 'Emergency contact is required'],
  },
  preferences: {
    type: preferencesSchema,
    default: {},
  },
  loyaltyProgram: {
    type: loyaltyProgramSchema,
    default: {},
  },
  avatar: {
    type: String,
    default: null,
  },
  status: {
    type: String,
    enum: ['Active', 'VIP', 'Blacklisted', 'Inactive'],
    default: 'Active',
  },
  vipLevel: {
    type: String,
    enum: ['Regular', 'Bronze', 'Silver', 'Gold', 'Platinum'],
    default: 'Regular',
  },
  totalBookings: {
    type: Number,
    default: 0,
    min: [0, 'Total bookings cannot be negative'],
  },
  totalSpent: {
    type: Number,
    default: 0,
    min: [0, 'Total spent cannot be negative'],
  },
  averageRating: {
    type: Number,
    min: [1, 'Rating must be at least 1'],
    max: [5, 'Rating cannot exceed 5'],
  },
  lastStayDate: Date,
  notes: [{
    note: {
      type: String,
      required: true,
      trim: true,
    },
    addedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    addedAt: {
      type: Date,
      default: Date.now,
    },
    isPrivate: {
      type: Boolean,
      default: false,
    },
  }],
  blacklistReason: {
    type: String,
    trim: true,
  },
  marketingConsent: {
    email: {
      type: Boolean,
      default: true,
    },
    sms: {
      type: Boolean,
      default: true,
    },
    phone: {
      type: Boolean,
      default: false,
    },
  },
  isDeleted: {
    type: Boolean,
    default: false,
  },
  deletedAt: Date,
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

// Indexes for performance
guestSchema.index({ email: 1 }, { unique: true });
guestSchema.index({ firstName: 'text', lastName: 'text', email: 'text' });
guestSchema.index({ phone: 1 });
guestSchema.index({ status: 1 });
guestSchema.index({ vipLevel: 1 });
guestSchema.index({ 'identification.number': 1 });
guestSchema.index({ isDeleted: 1 });
guestSchema.index({ createdAt: -1 });

// Virtual for full name
guestSchema.virtual('fullName').get(function() {
  return `${this.firstName} ${this.lastName}`;
});

// Virtual for age
guestSchema.virtual('age').get(function() {
  if (!this.dateOfBirth) return null;
  const today = new Date();
  const birthDate = new Date(this.dateOfBirth);
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  
  return age;
});

// Virtual to check if guest is VIP
guestSchema.virtual('isVIP').get(function() {
  return this.vipLevel !== 'Regular' || this.status === 'VIP';
});

// Virtual for guest reservations
guestSchema.virtual('reservations', {
  ref: 'Reservation',
  localField: '_id',
  foreignField: 'guest',
  justOne: false,
});

// Middleware to exclude soft deleted documents
guestSchema.pre(/^find/, function(next) {
  this.find({ isDeleted: { $ne: true } });
  next();
});

// Update totalBookings and totalSpent when a new reservation is confirmed
guestSchema.methods.updateStats = async function() {
  const Reservation = mongoose.model('Reservation');
  const Invoice = mongoose.model('Invoice');
  
  // Update total bookings
  const totalBookings = await Reservation.countDocuments({
    guest: this._id,
    status: { $in: ['Confirmed', 'Checked In', 'Checked Out'] },
  });
  
  // Update total spent
  const totalSpentResult = await Invoice.aggregate([
    {
      $lookup: {
        from: 'reservations',
        localField: 'reservation',
        foreignField: '_id',
        as: 'reservation'
      }
    },
    { $unwind: '$reservation' },
    {
      $match: {
        'reservation.guest': this._id,
        status: 'Paid'
      }
    },
    {
      $group: {
        _id: null,
        totalSpent: { $sum: '$totalAmount' }
      }
    }
  ]);
  
  const totalSpent = totalSpentResult.length > 0 ? totalSpentResult[0].totalSpent : 0;
  
  // Update last stay date
  const lastReservation = await Reservation.findOne({
    guest: this._id,
    status: 'Checked Out',
  }).sort({ checkOutDate: -1 });
  
  this.totalBookings = totalBookings;
  this.totalSpent = totalSpent;
  this.lastStayDate = lastReservation ? lastReservation.checkOutDate : null;
  
  // Update VIP level based on total spent
  if (totalSpent >= 50000) {
    this.vipLevel = 'Platinum';
  } else if (totalSpent >= 25000) {
    this.vipLevel = 'Gold';
  } else if (totalSpent >= 10000) {
    this.vipLevel = 'Silver';
  } else if (totalSpent >= 5000) {
    this.vipLevel = 'Bronze';
  }
  
  return this.save();
};

// Static method to get guest statistics
guestSchema.statics.getGuestStats = async function() {
  const stats = await this.aggregate([
    {
      $match: { isDeleted: { $ne: true } }
    },
    {
      $group: {
        _id: '$vipLevel',
        count: { $sum: 1 },
        avgTotalSpent: { $avg: '$totalSpent' },
        avgTotalBookings: { $avg: '$totalBookings' }
      }
    },
    {
      $sort: { count: -1 }
    }
  ]);
  
  return stats;
};

// Instance method to soft delete
guestSchema.methods.softDelete = function() {
  this.isDeleted = true;
  this.deletedAt = new Date();
  return this.save();
};

export default mongoose.model('Guest', guestSchema);