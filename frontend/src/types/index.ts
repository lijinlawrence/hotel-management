// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  count?: number;
  total?: number;
  pagination?: {
    page: number;
    limit: number;
    pages: number;
  };
  errors?: Array<{
    field: string;
    message: string;
    value?: any;
  }>;
}

// User & Authentication Types
export interface User {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  phone: string;
  employeeId: string;
  role: UserRole;
  department: Department;
  hotel?: Hotel;
  permissions: Permission[];
  status: UserStatus;
  avatar?: string;
  lastLogin?: string;
  hireDate: string;
  workSchedule: WorkSchedule;
  address?: Address;
  emergencyContact?: EmergencyContact;
  createdAt: string;
  updatedAt: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  phone: string;
  role: UserRole;
  department: Department;
  hotel?: string;
  hireDate: string;
  workSchedule: WorkSchedule;
}

// Hotel Types
export interface Hotel {
  id: string;
  name: string;
  description: string;
  address: Address;
  contact: Contact;
  category: HotelCategory;
  starRating: number;
  facilities: Facilities;
  images: Image[];
  totalRooms: number;
  checkInTime: string;
  checkOutTime: string;
  policies: Policies;
  status: HotelStatus;
  taxRate: number;
  currency: Currency;
  timezone: string;
  manager?: User;
  createdAt: string;
  updatedAt: string;
}

export interface Address {
  street: string;
  city: string;
  state: string;
  country: string;
  zipCode: string;
  coordinates?: {
    latitude: number;
    longitude: number;
  };
}

export interface Contact {
  phone: string;
  email: string;
  website?: string;
  fax?: string;
}

export interface Facilities {
  wifi: boolean;
  parking: boolean;
  restaurant: boolean;
  pool: boolean;
  gym: boolean;
  spa: boolean;
  businessCenter: boolean;
  conferenceRooms: boolean;
  roomService: boolean;
  laundry: boolean;
  airportShuttle: boolean;
  petFriendly: boolean;
  smokingRooms: boolean;
  disabledAccess: boolean;
}

export interface Policies {
  cancellationPolicy: string;
  childPolicy?: string;
  petPolicy?: string;
  smokingPolicy?: string;
}

// Room Types
export interface Room {
  id: string;
  hotel: Hotel;
  roomNumber: string;
  roomType: RoomType;
  bedType: BedType;
  bedCount: number;
  maxOccupancy: number;
  size: {
    value: number;
    unit: 'sqft' | 'sqm';
  };
  floor: number;
  view: RoomView;
  amenities: string[];
  basePrice: number;
  discountPercentage: number;
  currentPrice: number;
  images: Image[];
  status: RoomStatus;
  currentReservation?: Reservation;
  lastCleaned: string;
  cleaningStatus: CleaningStatus;
  maintenanceNotes: MaintenanceNote[];
  smoking: boolean;
  accessible: boolean;
  connecting: boolean;
  connectingRooms: Room[];
  isAvailable: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface MaintenanceNote {
  id: string;
  note: string;
  reportedBy: User;
  reportedAt: string;
  status: 'Open' | 'In Progress' | 'Resolved';
  resolvedAt?: string;
  resolvedBy?: User;
}

// Guest Types
export interface Guest {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  phone: string;
  alternatePhone?: string;
  dateOfBirth?: string;
  age?: number;
  gender?: Gender;
  nationality: string;
  identification: Identification;
  address: Address;
  emergencyContact: EmergencyContact;
  preferences: GuestPreferences;
  loyaltyProgram: LoyaltyProgram;
  avatar?: string;
  status: GuestStatus;
  vipLevel: VipLevel;
  totalBookings: number;
  totalSpent: number;
  averageRating?: number;
  lastStayDate?: string;
  notes: GuestNote[];
  blacklistReason?: string;
  marketingConsent: MarketingConsent;
  isVIP: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Identification {
  type: 'Passport' | 'Driver License' | 'National ID' | 'Voter ID' | 'Other';
  number: string;
  issuedDate?: string;
  expiryDate?: string;
  issuingCountry?: string;
}

export interface EmergencyContact {
  name: string;
  relationship: string;
  phone: string;
  email?: string;
}

export interface GuestPreferences {
  roomType?: RoomType;
  bedType?: BedType;
  floorPreference?: 'Low' | 'High' | 'No Preference';
  smokingRoom: boolean;
  quietRoom: boolean;
  accessibleRoom: boolean;
  dietaryRestrictions: string[];
  specialRequests?: string;
}

export interface LoyaltyProgram {
  programName?: string;
  membershipNumber?: string;
  tier: 'Bronze' | 'Silver' | 'Gold' | 'Platinum' | 'Diamond';
  points: number;
  joinedDate: string;
}

export interface GuestNote {
  id: string;
  note: string;
  addedBy: User;
  addedAt: string;
  isPrivate: boolean;
}

export interface MarketingConsent {
  email: boolean;
  sms: boolean;
  phone: boolean;
}

// Reservation Types
export interface Reservation {
  id: string;
  reservationNumber: string;
  hotel: Hotel;
  room: Room;
  guest: Guest;
  additionalGuests: AdditionalGuest[];
  checkInDate: string;
  checkOutDate: string;
  actualCheckInDate?: string;
  actualCheckOutDate?: string;
  numberOfNights: number;
  numberOfGuests: GuestCount;
  totalGuests: number;
  source: ReservationSource;
  channelManager?: string;
  bookingReference?: string;
  rateCode?: string;
  roomRate: RoomRate;
  totalAmount: TotalAmount;
  paymentStatus: PaymentStatus;
  paymentMethod?: PaymentMethod;
  paymentDetails?: PaymentDetails;
  depositAmount: number;
  balanceAmount: number;
  status: ReservationStatus;
  cancellationReason?: string;
  cancellationDate?: string;
  noShowFee: number;
  specialRequests?: string;
  internalNotes: InternalNote[];
  services: ReservationService[];
  earlyCheckIn: SpecialService;
  lateCheckOut: SpecialService;
  isActive: boolean;
  isCheckInToday: boolean;
  isCheckOutToday: boolean;
  duration: number;
  revenuePerNight: number;
  createdBy?: User;
  modifiedBy?: User;
  createdAt: string;
  updatedAt: string;
}

export interface AdditionalGuest {
  firstName: string;
  lastName: string;
  age?: number;
  relationship?: string;
}

export interface GuestCount {
  adults: number;
  children: number;
  infants: number;
}

export interface RoomRate {
  baseRate: number;
  discountAmount: number;
  discountPercentage: number;
  finalRate: number;
}

export interface TotalAmount {
  roomCharges: number;
  taxes: number;
  fees: number;
  total: number;
}

export interface PaymentDetails {
  cardType?: 'Visa' | 'Mastercard' | 'American Express' | 'Discover' | 'Other';
  lastFourDigits?: string;
  transactionId?: string;
  authorizationCode?: string;
}

export interface InternalNote {
  id: string;
  note: string;
  addedBy: User;
  addedAt: string;
}

export interface ReservationService {
  id: string;
  service: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  date: string;
  addedBy?: User;
}

export interface SpecialService {
  requested: boolean;
  approved: boolean;
  fee: number;
}

// Invoice & Billing Types
export interface Invoice {
  id: string;
  invoiceNumber: string;
  hotel: Hotel;
  reservation: Reservation;
  guest: Guest;
  items: InvoiceItem[];
  subtotal: number;
  taxBreakdown: TaxBreakdown[];
  totalTax: number;
  discountAmount: number;
  discountPercentage: number;
  totalAmount: number;
  paidAmount: number;
  balanceAmount: number;
  payments: Payment[];
  status: InvoiceStatus;
  paymentStatus: PaymentStatus;
  issueDate: string;
  dueDate: string;
  paidDate?: string;
  currency: Currency;
  exchangeRate: number;
  billingAddress: BillingAddress;
  paymentTerms: PaymentTerms;
  lateFeesApplicable: boolean;
  lateFeesRate: number;
  lateFeesAmount: number;
  notes?: string;
  internalNotes?: string;
  emailSent: boolean;
  emailSentDate?: string;
  printCount: number;
  lastPrintDate?: string;
  daysOverdue: number;
  isOverdue: boolean;
  paymentPercentage: number;
  createdBy: User;
  modifiedBy?: User;
  createdAt: string;
  updatedAt: string;
}

export interface InvoiceItem {
  description: string;
  category: InvoiceItemCategory;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  taxRate: number;
  taxAmount: number;
  date: string;
  addedBy?: User;
}

export interface TaxBreakdown {
  taxName: string;
  taxRate: number;
  taxableAmount: number;
  taxAmount: number;
}

export interface Payment {
  id: string;
  paymentDate: string;
  amount: number;
  method: PaymentMethod;
  reference?: string;
  cardDetails?: CardDetails;
  status: 'Pending' | 'Completed' | 'Failed' | 'Refunded';
  processedBy: User;
  notes?: string;
}

export interface CardDetails {
  type: 'Visa' | 'Mastercard' | 'American Express' | 'Discover' | 'Other';
  lastFourDigits: string;
  authorizationCode?: string;
}

export interface BillingAddress {
  name: string;
  company?: string;
  address: string;
  city: string;
  state?: string;
  country: string;
  zipCode?: string;
  taxId?: string;
}

// Housekeeping Types
export interface HousekeepingTask {
  id: string;
  hotel: Hotel;
  room: Room;
  taskType: TaskType;
  priority: Priority;
  status: TaskStatus;
  assignedTo?: User;
  estimatedDuration?: number;
  actualDuration?: number;
  scheduledDate: string;
  scheduledTime: string;
  scheduledDateTime?: string;
  startedAt?: string;
  completedAt?: string;
  description: string;
  notes?: string;
  completionNotes?: string;
  checklist: ChecklistItem[];
  supplies: Supply[];
  issues: Issue[];
  qualityRating?: number;
  inspectedBy?: User;
  inspectionDate?: string;
  inspectionNotes?: string;
  photos: Photo[];
  recurring: RecurringSettings;
  checklistCompletionPercentage: number;
  isOverdue: boolean;
  duration?: number;
  createdBy: User;
  modifiedBy?: User;
  createdAt: string;
  updatedAt: string;
}

export interface ChecklistItem {
  item: string;
  completed: boolean;
  notes?: string;
}

export interface Supply {
  item: string;
  quantity: number;
  unit: string;
  used: number;
}

export interface Issue {
  id: string;
  type: IssueType;
  description: string;
  severity: 'Low' | 'Medium' | 'High' | 'Critical';
  reportedAt: string;
  resolvedAt?: string;
  resolved: boolean;
  resolutionNotes?: string;
}

export interface Photo {
  url: string;
  caption?: string;
  takenAt: string;
  type: 'Before' | 'During' | 'After' | 'Issue' | 'Completion';
}

export interface RecurringSettings {
  isRecurring: boolean;
  frequency?: 'Daily' | 'Weekly' | 'Monthly' | 'Quarterly' | 'Annually';
  nextOccurrence?: string;
  lastOccurrence?: string;
}

// Inventory Types
export interface InventoryItem {
  id: string;
  hotel: Hotel;
  name: string;
  description?: string;
  category: InventoryCategory;
  subcategory?: string;
  sku: string;
  barcode?: string;
  brand?: string;
  model?: string;
  unit: InventoryUnit;
  currentStock: number;
  minimumStock: number;
  maximumStock: number;
  reorderPoint: number;
  reorderQuantity: number;
  unitCost: number;
  totalValue: number;
  supplier: Supplier;
  alternativeSuppliers: AlternativeSupplier[];
  location: ItemLocation;
  specifications: ItemSpecifications;
  expiryTracking: ExpiryTracking;
  qualityControl: QualityControl;
  status: InventoryStatus;
  transactions: InventoryTransaction[];
  alerts: InventoryAlert[];
  images: Image[];
  tags: string[];
  stockStatus: 'Out of Stock' | 'Reorder Required' | 'Low Stock' | 'Normal' | 'Overstock';
  needsReorder: boolean;
  stockPercentage: number;
  isExpiringSoon: boolean;
  isExpired: boolean;
  createdBy: User;
  modifiedBy?: User;
  createdAt: string;
  updatedAt: string;
}

export interface Supplier {
  name: string;
  contactPerson?: string;
  phone?: string;
  email?: string;
  address?: Address;
  paymentTerms: 'Cash' | 'Net 7' | 'Net 15' | 'Net 30' | 'Net 60';
}

export interface AlternativeSupplier {
  name: string;
  unitCost: number;
  leadTime?: number;
  minimumOrderQuantity?: number;
}

export interface ItemLocation {
  area: 'Housekeeping' | 'Kitchen' | 'Bar' | 'Front Office' | 'Maintenance' | 'Storage Room' | 'Other';
  shelf?: string;
  bin?: string;
}

export interface ItemSpecifications {
  size?: string;
  weight?: string;
  color?: string;
  material?: string;
  dimensions?: string;
}

export interface ExpiryTracking {
  hasExpiry: boolean;
  expiryDate?: string;
  shelfLife?: {
    value: number;
    unit: 'Days' | 'Weeks' | 'Months' | 'Years';
  };
}

export interface QualityControl {
  inspectionRequired: boolean;
  qualityStandards?: string;
  lastInspectionDate?: string;
  inspectionInterval?: {
    value: number;
    unit: 'Days' | 'Weeks' | 'Months';
  };
}

export interface InventoryTransaction {
  id: string;
  type: 'Purchase' | 'Usage' | 'Adjustment' | 'Transfer' | 'Waste' | 'Return';
  quantity: number;
  unitCost?: number;
  totalCost?: number;
  reference?: string;
  notes?: string;
  performedBy: User;
  performedAt: string;
}

export interface InventoryAlert {
  id: string;
  type: 'Low Stock' | 'Out of Stock' | 'Expiry Warning' | 'Overstock' | 'Reorder Required';
  message: string;
  severity: 'Info' | 'Warning' | 'Critical';
  triggered: boolean;
  acknowledgedBy?: User;
  acknowledgedAt?: string;
  createdAt: string;
}

// Dashboard & Analytics Types
export interface DashboardStats {
  rooms: {
    total: number;
    available: number;
    occupied: number;
    occupancyRate: number;
  };
  guests: {
    total: number;
  };
  reservations: {
    total: number;
    todayArrivals: number;
    todayDepartures: number;
  };
  revenue: {
    today: number;
    todayPaid: number;
  };
  housekeeping: {
    pendingTasks: number;
  };
  inventory: {
    lowStockItems: number;
  };
}

// Common Types
export interface Image {
  url: string;
  caption?: string;
  isMain: boolean;
}

export interface WorkSchedule {
  shift: 'Morning' | 'Afternoon' | 'Evening' | 'Night' | 'Split';
  startTime: string;
  endTime: string;
  daysOff: string[];
}

export interface Permission {
  module: string;
  actions: string[];
}

// Enums
export type UserRole = 'Super Admin' | 'Admin' | 'Manager' | 'Front Desk' | 'Housekeeping' | 'Maintenance' | 'Concierge' | 'Security' | 'Accountant' | 'Sales' | 'Guest Relations';

export type Department = 'Administration' | 'Front Office' | 'Housekeeping' | 'Maintenance' | 'Food & Beverage' | 'Sales & Marketing' | 'Accounts' | 'Security' | 'Guest Relations' | 'IT';

export type UserStatus = 'Active' | 'Inactive' | 'Suspended' | 'On Leave';

export type HotelCategory = 'Budget' | 'Economy' | 'Mid-Range' | 'Upscale' | 'Luxury' | 'Resort';

export type HotelStatus = 'Active' | 'Inactive' | 'Under Maintenance' | 'Temporarily Closed';

export type Currency = 'USD' | 'EUR' | 'GBP' | 'INR' | 'CAD' | 'AUD' | 'JPY' | 'CNY';

export type RoomType = 'Single' | 'Double' | 'Twin' | 'Triple' | 'Suite' | 'Family' | 'Executive' | 'Presidential' | 'Connecting';

export type BedType = 'Single' | 'Double' | 'Queen' | 'King' | 'Twin' | 'Sofa Bed' | 'Bunk Bed';

export type RoomView = 'City' | 'Ocean' | 'Mountain' | 'Garden' | 'Pool' | 'Courtyard' | 'Street' | 'Interior';

export type RoomStatus = 'Available' | 'Occupied' | 'Reserved' | 'Out of Order' | 'Under Maintenance' | 'Blocked';

export type CleaningStatus = 'Clean' | 'Dirty' | 'Inspected' | 'Out of Order';

export type Gender = 'Male' | 'Female' | 'Other' | 'Prefer not to say';

export type GuestStatus = 'Active' | 'VIP' | 'Blacklisted' | 'Inactive';

export type VipLevel = 'Regular' | 'Bronze' | 'Silver' | 'Gold' | 'Platinum';

export type ReservationSource = 'Direct' | 'Website' | 'Phone' | 'Walk-in' | 'Travel Agent' | 'OTA' | 'Corporate' | 'Group';

export type ReservationStatus = 'Confirmed' | 'Cancelled' | 'No Show' | 'Checked In' | 'Checked Out' | 'Pending';

export type PaymentStatus = 'Pending' | 'Partial' | 'Paid' | 'Overdue' | 'Refunded' | 'Failed';

export type PaymentMethod = 'Cash' | 'Credit Card' | 'Debit Card' | 'Bank Transfer' | 'Online Payment' | 'Mobile Payment' | 'Check' | 'Gift Card';

export type InvoiceStatus = 'Draft' | 'Sent' | 'Partial' | 'Paid' | 'Overdue' | 'Cancelled' | 'Refunded';

export type InvoiceItemCategory = 'Room Charges' | 'Food & Beverage' | 'Laundry' | 'Telephone' | 'Internet' | 'Minibar' | 'Spa' | 'Parking' | 'Other Services';

export type PaymentTerms = 'Due on Receipt' | 'Net 7' | 'Net 15' | 'Net 30' | 'Net 60' | 'Net 90';

export type TaskType = 'Cleaning' | 'Deep Cleaning' | 'Maintenance Check' | 'Inspection' | 'Restocking' | 'Laundry Collection' | 'Laundry Delivery' | 'Minibar Refill' | 'Repair Request' | 'Pest Control' | 'Special Request';

export type Priority = 'Low' | 'Normal' | 'High' | 'Urgent';

export type TaskStatus = 'Pending' | 'In Progress' | 'Completed' | 'Cancelled' | 'On Hold';

export type IssueType = 'Damage' | 'Missing Item' | 'Malfunction' | 'Cleanliness Issue' | 'Maintenance Required' | 'Supply Shortage' | 'Guest Complaint' | 'Other';

export type InventoryCategory = 'Housekeeping Supplies' | 'Bathroom Amenities' | 'Towels & Linens' | 'Food & Beverage' | 'Minibar Items' | 'Office Supplies' | 'Maintenance Supplies' | 'Electronics' | 'Furniture' | 'Kitchen Equipment' | 'Cleaning Supplies' | 'Safety Equipment' | 'Other';

export type InventoryUnit = 'Pieces' | 'Bottles' | 'Packets' | 'Rolls' | 'Boxes' | 'Liters' | 'Kilograms' | 'Sets' | 'Pairs' | 'Meters';

export type InventoryStatus = 'Active' | 'Inactive' | 'Discontinued' | 'Out of Stock';

// Redux State Types
export interface RootState {
  auth: AuthState;
  hotels: HotelState;
  rooms: RoomState;
  guests: GuestState;
  reservations: ReservationState;
  users: UserState;
  billing: BillingState;
  housekeeping: HousekeepingState;
  inventory: InventoryState;
  dashboard: DashboardState;
}

export interface HotelState {
  hotels: Hotel[];
  currentHotel: Hotel | null;
  loading: boolean;
  error: string | null;
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface RoomState {
  rooms: Room[];
  currentRoom: Room | null;
  availableRooms: Room[];
  loading: boolean;
  error: string | null;
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface GuestState {
  guests: Guest[];
  currentGuest: Guest | null;
  loading: boolean;
  error: string | null;
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface ReservationState {
  reservations: Reservation[];
  currentReservation: Reservation | null;
  todayArrivals: Reservation[];
  todayDepartures: Reservation[];
  loading: boolean;
  error: string | null;
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface UserState {
  users: User[];
  currentUser: User | null;
  loading: boolean;
  error: string | null;
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface BillingState {
  invoices: Invoice[];
  currentInvoice: Invoice | null;
  overdueInvoices: Invoice[];
  loading: boolean;
  error: string | null;
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface HousekeepingState {
  tasks: HousekeepingTask[];
  currentTask: HousekeepingTask | null;
  dailySchedule: HousekeepingTask[];
  loading: boolean;
  error: string | null;
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface InventoryState {
  items: InventoryItem[];
  currentItem: InventoryItem | null;
  lowStockItems: InventoryItem[];
  loading: boolean;
  error: string | null;
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface DashboardState {
  stats: DashboardStats | null;
  loading: boolean;
  error: string | null;
}