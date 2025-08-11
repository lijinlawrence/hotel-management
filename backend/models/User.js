import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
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
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [8, 'Password must be at least 8 characters'],
    select: false,
  },
  phone: {
    type: String,
    required: [true, 'Phone number is required'],
    trim: true,
  },
  employeeId: {
    type: String,
    unique: true,
    required: [true, 'Employee ID is required'],
    trim: true,
    uppercase: true,
  },
  role: {
    type: String,
    required: [true, 'Role is required'],
    enum: [
      'Super Admin',
      'Admin',
      'Manager',
      'Front Desk',
      'Housekeeping',
      'Maintenance',
      'Concierge',
      'Security',
      'Accountant',
      'Sales',
      'Guest Relations'
    ],
  },
  department: {
    type: String,
    required: [true, 'Department is required'],
    enum: [
      'Administration',
      'Front Office',
      'Housekeeping',
      'Maintenance',
      'Food & Beverage',
      'Sales & Marketing',
      'Accounts',
      'Security',
      'Guest Relations',
      'IT'
    ],
  },
  hotel: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Hotel',
  },
  permissions: [{
    module: {
      type: String,
      required: true,
      enum: [
        'Hotels',
        'Rooms',
        'Reservations',
        'Guests',
        'Billing',
        'Housekeeping',
        'Inventory',
        'Reports',
        'Users',
        'Settings'
      ],
    },
    actions: [{
      type: String,
      enum: ['Create', 'Read', 'Update', 'Delete', 'Export'],
    }],
  }],
  avatar: {
    type: String,
    default: null,
  },
  dateOfBirth: Date,
  gender: {
    type: String,
    enum: ['Male', 'Female', 'Other'],
  },
  address: {
    street: String,
    city: String,
    state: String,
    country: String,
    zipCode: String,
  },
  emergencyContact: {
    name: String,
    relationship: String,
    phone: String,
  },
  hireDate: {
    type: Date,
    required: [true, 'Hire date is required'],
  },
  salary: {
    type: Number,
    min: [0, 'Salary cannot be negative'],
  },
  status: {
    type: String,
    enum: ['Active', 'Inactive', 'Suspended', 'On Leave'],
    default: 'Active',
  },
  workSchedule: {
    shift: {
      type: String,
      enum: ['Morning', 'Afternoon', 'Evening', 'Night', 'Split'],
      required: [true, 'Work shift is required'],
    },
    startTime: {
      type: String,
      required: [true, 'Start time is required'],
      match: [/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Please enter time in HH:MM format'],
    },
    endTime: {
      type: String,
      required: [true, 'End time is required'],
      match: [/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Please enter time in HH:MM format'],
    },
    daysOff: [{
      type: String,
      enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
    }],
  },
  lastLogin: Date,
  loginAttempts: {
    type: Number,
    default: 0,
  },
  lockUntil: Date,
  passwordResetToken: String,
  passwordResetExpires: Date,
  emailVerified: {
    type: Boolean,
    default: false,
  },
  emailVerificationToken: String,
  twoFactorEnabled: {
    type: Boolean,
    default: false,
  },
  twoFactorSecret: String,
  refreshToken: String,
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

// Indexes
userSchema.index({ email: 1 }, { unique: true });
userSchema.index({ employeeId: 1 }, { unique: true });
userSchema.index({ role: 1 });
userSchema.index({ department: 1 });
userSchema.index({ hotel: 1 });
userSchema.index({ status: 1 });
userSchema.index({ isDeleted: 1 });
userSchema.index({ firstName: 'text', lastName: 'text', email: 'text' });

// Virtual for full name
userSchema.virtual('fullName').get(function() {
  return `${this.firstName} ${this.lastName}`;
});

// Virtual to check if account is locked
userSchema.virtual('isLocked').get(function() {
  return !!(this.lockUntil && this.lockUntil > Date.now());
});

// Virtual for years of service
userSchema.virtual('yearsOfService').get(function() {
  if (!this.hireDate) return 0;
  const now = new Date();
  const years = (now - this.hireDate) / (365.25 * 24 * 60 * 60 * 1000);
  return Math.floor(years);
});

// Middleware to exclude soft deleted documents
userSchema.pre(/^find/, function(next) {
  this.find({ isDeleted: { $ne: true } });
  next();
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  // Only hash password if it has been modified (or is new)
  if (!this.isModified('password')) return next();
  
  // Hash the password with cost of 12
  const saltRounds = parseInt(process.env.BCRYPT_ROUNDS) || 12;
  this.password = await bcrypt.hash(this.password, saltRounds);
  
  next();
});

// Generate employee ID if not provided
userSchema.pre('save', function(next) {
  if (!this.employeeId && this.isNew) {
    this.employeeId = this.generateEmployeeId();
  }
  next();
});

// Method to compare password
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Method to handle failed login attempts
userSchema.methods.incLoginAttempts = function() {
  // If we have a previous lock that has expired, restart at 1
  if (this.lockUntil && this.lockUntil < Date.now()) {
    return this.updateOne({
      $unset: { lockUntil: 1 },
      $set: { loginAttempts: 1 }
    });
  }
  
  const updates = { $inc: { loginAttempts: 1 } };
  
  // Lock account after 5 failed attempts for 2 hours
  if (this.loginAttempts + 1 >= 5 && !this.isLocked) {
    updates.$set = {
      lockUntil: Date.now() + 2 * 60 * 60 * 1000 // 2 hours
    };
  }
  
  return this.updateOne(updates);
};

// Method to reset login attempts
userSchema.methods.resetLoginAttempts = function() {
  return this.updateOne({
    $unset: { loginAttempts: 1, lockUntil: 1 }
  });
};

// Generate unique employee ID
userSchema.methods.generateEmployeeId = function() {
  const departmentCodes = {
    'Administration': 'ADM',
    'Front Office': 'FO',
    'Housekeeping': 'HK',
    'Maintenance': 'MNT',
    'Food & Beverage': 'FB',
    'Sales & Marketing': 'SM',
    'Accounts': 'ACC',
    'Security': 'SEC',
    'Guest Relations': 'GR',
    'IT': 'IT'
  };
  
  const deptCode = departmentCodes[this.department] || 'GEN';
  const year = new Date().getFullYear().toString().substr(-2);
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  
  return `${deptCode}${year}${random}`;
};

// Method to check permissions
userSchema.methods.hasPermission = function(module, action) {
  // Super Admin has all permissions
  if (this.role === 'Super Admin') return true;
  
  const modulePermission = this.permissions.find(p => p.module === module);
  if (!modulePermission) return false;
  
  return modulePermission.actions.includes(action);
};

// Method to get default permissions based on role
userSchema.methods.getDefaultPermissions = function() {
  const rolePermissions = {
    'Super Admin': [
      { module: 'Hotels', actions: ['Create', 'Read', 'Update', 'Delete', 'Export'] },
      { module: 'Rooms', actions: ['Create', 'Read', 'Update', 'Delete', 'Export'] },
      { module: 'Reservations', actions: ['Create', 'Read', 'Update', 'Delete', 'Export'] },
      { module: 'Guests', actions: ['Create', 'Read', 'Update', 'Delete', 'Export'] },
      { module: 'Billing', actions: ['Create', 'Read', 'Update', 'Delete', 'Export'] },
      { module: 'Housekeeping', actions: ['Create', 'Read', 'Update', 'Delete', 'Export'] },
      { module: 'Inventory', actions: ['Create', 'Read', 'Update', 'Delete', 'Export'] },
      { module: 'Reports', actions: ['Read', 'Export'] },
      { module: 'Users', actions: ['Create', 'Read', 'Update', 'Delete', 'Export'] },
      { module: 'Settings', actions: ['Create', 'Read', 'Update', 'Delete'] },
    ],
    'Admin': [
      { module: 'Hotels', actions: ['Read', 'Update', 'Export'] },
      { module: 'Rooms', actions: ['Create', 'Read', 'Update', 'Delete', 'Export'] },
      { module: 'Reservations', actions: ['Create', 'Read', 'Update', 'Delete', 'Export'] },
      { module: 'Guests', actions: ['Create', 'Read', 'Update', 'Delete', 'Export'] },
      { module: 'Billing', actions: ['Create', 'Read', 'Update', 'Export'] },
      { module: 'Housekeeping', actions: ['Read', 'Update', 'Export'] },
      { module: 'Inventory', actions: ['Create', 'Read', 'Update', 'Export'] },
      { module: 'Reports', actions: ['Read', 'Export'] },
      { module: 'Users', actions: ['Create', 'Read', 'Update'] },
    ],
    'Manager': [
      { module: 'Rooms', actions: ['Create', 'Read', 'Update', 'Export'] },
      { module: 'Reservations', actions: ['Create', 'Read', 'Update', 'Export'] },
      { module: 'Guests', actions: ['Create', 'Read', 'Update', 'Export'] },
      { module: 'Billing', actions: ['Read', 'Update', 'Export'] },
      { module: 'Housekeeping', actions: ['Read', 'Update', 'Export'] },
      { module: 'Inventory', actions: ['Read', 'Update', 'Export'] },
      { module: 'Reports', actions: ['Read', 'Export'] },
    ],
    'Front Desk': [
      { module: 'Reservations', actions: ['Create', 'Read', 'Update'] },
      { module: 'Guests', actions: ['Create', 'Read', 'Update'] },
      { module: 'Rooms', actions: ['Read', 'Update'] },
      { module: 'Billing', actions: ['Read', 'Update'] },
    ],
    'Housekeeping': [
      { module: 'Housekeeping', actions: ['Read', 'Update'] },
      { module: 'Rooms', actions: ['Read', 'Update'] },
    ],
    'Maintenance': [
      { module: 'Rooms', actions: ['Read', 'Update'] },
      { module: 'Inventory', actions: ['Read', 'Update'] },
    ],
  };
  
  return rolePermissions[this.role] || [];
};

// Static method to get user statistics
userSchema.statics.getUserStats = async function() {
  const stats = await this.aggregate([
    {
      $match: { isDeleted: { $ne: true } }
    },
    {
      $group: {
        _id: {
          role: '$role',
          status: '$status'
        },
        count: { $sum: 1 }
      }
    },
    {
      $group: {
        _id: '$_id.role',
        statuses: {
          $push: {
            status: '$_id.status',
            count: '$count'
          }
        },
        total: { $sum: '$count' }
      }
    },
    {
      $sort: { total: -1 }
    }
  ]);
  
  return stats;
};

// Instance method to soft delete
userSchema.methods.softDelete = function() {
  this.isDeleted = true;
  this.deletedAt = new Date();
  this.status = 'Inactive';
  return this.save();
};

export default mongoose.model('User', userSchema);