export type RoleCode =
  | "customer"
  | "admin"
  | "mechanic"
  | "head_mechanic"
  | "cashier"
  | "owner";

export type ThemeMode = "dark" | "light";

export interface UserAccount {
  id: string;
  fullName: string;
  displayName: string;
  email: string;
  phone: string;
  address: string;
  role: RoleCode;
  avatarUrl?: string;
  originRegion?: string;
  jobTitle?: string;
  department?: string;
  staffCategory?: "mechanic" | "detailing" | "operations";
  specialtyMake?: "Ducati" | "BMW Motorrad" | "Kawasaki" | "Aprilia" | "Multi-Brand";
  availabilityStatus?: "Tersedia" | "Sedang Bertugas" | "Siaga QA";
  certifications?: string[];
  experienceYears?: number;
  specializations?: string[];
  estimatedHoursBooked?: number;
  maxShiftHours?: number;
  assignedBay?: string;
  mechanicPoints?: number;
}

export interface StaffProfile {
  id: string;
  userId?: string;
  initials: string;
  name: string;
  role: string;
  department: string;
  staffCategory: "mechanic" | "detailing" | "operations";
  specialtyMake?: "Ducati" | "BMW Motorrad" | "Kawasaki" | "Aprilia";
  treatmentSpecialty?: string;
  availabilityStatus: "Tersedia" | "Sedang Bertugas" | "Siaga QA";
  originRegion: string;
  photoUrl: string;
  experience: string;
  specialization: string;
  bio: string;
  competencies: string[];
  trainingStandard: string;
  isRepresentativePhoto: boolean;
}

export interface DetailingServiceItem {
  id: string;
  slug: string;
  name: string;
  category:
    | "Pencucian & Dekontaminasi"
    | "Detailing & Engine Bay"
    | "Koreksi Cat & Poles"
    | "Proteksi Coating & PPF"
    | "Carbon & Eksterior";
  description: string;
  highlights: string[];
  imageUrl: string;
  vehicleTypes: string[];
  estimatedDuration: string;
  estimatedMinutes: number;
  priceMin: number;
  priceMax?: number;
  priceMode: "range" | "starting_from";
  priceNote: string;
  assignedStaffIds: string[];
  terms: string[];
  warrantyLabel?: string;
}

export interface WorkshopSettings {
  brandName: string;
  whatsappNumber: string;
  whatsappDefaultMessage: string;
  staffChatOnline: boolean;
  workshopHours: string;
  updatedAt: string;
  updatedBy: string;
}

export interface ChatDetailingCard {
  id: string;
  slug: string;
  name: string;
  category: string;
  imageUrl: string;
  priceMin: number;
  priceMax?: number;
  priceMode: "range" | "starting_from";
  estimatedDuration: string;
  summary: string;
}

export interface ServiceHistoryRecord {
  id: string;
  workOrderId: string;
  workOrderNumber: string;
  invoiceNumber?: string;
  dateTimeLabel: string;
  customerId: string;
  customerName: string;
  motorcycleId: string;
  bikeLabel: string;
  plateNumber: string;
  make: string;
  model: string;
  serviceCategory: "Servis Mekanikal" | "Detailing & Treatment";
  serviceTypeLabel: string;
  initialComplaint: string;
  mechanicFindings: string;
  repairActions: string;
  sparePartsUsed: { name: string; sku?: string; qty: number; unitPrice: number }[];
  handledByStaffName: string;
  handledByRoleLabel: string;
  durationMinutes: number;
  totalCost: number;
  workStatus: string;
  paymentStatus: "Unpaid" | "Pending" | "Paid" | "Partially Refunded" | "Refunded" | "Voided";
  beforeAfterPhotos: { label: string; url: string; timestamp: string }[];
  qaResult: "Pending" | "Submitted" | "Approved" | "Rejected (Rework)";
  qaOfficerName?: string;
  qaNotes?: string;
  warrantyStatus: string;
}

export interface MechanicPointEntry {
  id: string;
  mechanicId: string;
  date: string;
  workOrderNumber: string;
  bikeLabel: string;
  qaFirstPass: boolean;
  pointsEarned: number;
  note: string;
}

export interface Motorcycle {
  id: string;
  ownerId: string;
  make: "Ducati" | "BMW Motorrad" | "Kawasaki" | "Aprilia";
  model: string;
  variant: string;
  year: number;
  engineCc: number;
  plateNumber: string;
  vinMasked: string;
  odometerKm: number;
  photoUrl: string;
  notes: string;
  status: "Kondisi Prima" | "Sedang Servis" | "Menunggu Check-In";
}

export interface ServiceReminder {
  id: string;
  motorcycleId: string;
  bikeLabel: string;
  itemName: string;
  intervalRule: string;
  dueKm: number;
  currentKm: number;
  dueDateLabel: string;
  state: "overdue" | "due_soon" | "due_now" | "completed";
}

export type BookingStatus =
  | "Draft"
  | "Diajukan"
  | "Pending Verifikasi"
  | "Dikonfirmasi"
  | "Check-In"
  | "Work Order Dibuat"
  | "Butuh Informasi"
  | "Reschedule Diminta"
  | "Dibatalkan"
  | "Ditolak";

export interface PartReservation {
  id: string;
  code: string;
  productId: string;
  sku: string;
  productName: string;
  qty: number;
  unitPrice: number;
  bookingNumber?: string;
  workOrderNumber?: string;
  status:
    | "Reserved"
    | "Awaiting Collection"
    | "Issued to Customer"
    | "Issued to Mechanic"
    | "Installed"
    | "Returned"
    | "Cancelled"
    | "Expired";
  createdAt: string;
}

export interface BookingRecord {
  id: string;
  bookingNumber: string;
  qrToken: string;
  customerId: string;
  customerName: string;
  motorcycleId: string;
  bikeLabel: string;
  plateNumber: string;
  serviceTypes: string[];
  odometerAtBooking: number;
  symptoms: string;
  scheduledDate: string;
  slotTime: string;
  bayName: string;
  serviceCategory?: "Servis Mekanikal" | "Detailing & Treatment";
  detailingServiceId?: string;
  status: BookingStatus;
  reservedParts: PartReservation[];
  intakeCustody?: {
    checkedInAt: string;
    odometerCheckedIn: number;
    fuelLevel: string;
    existingScratches: string;
    accessoriesLeft: string;
    keyHandover: string;
    customerAcknowledged: boolean;
    photos: string[];
  };
}

export interface EstimateLineItem {
  id: string;
  description: string;
  sku?: string;
  type: "Jasa" | "Sparepart";
  qty: number;
  unitPrice: number;
  selected: boolean;
}

export interface WorkOrder {
  id: string;
  workOrderNumber: string;
  bookingNumber: string;
  customerId: string;
  customerName: string;
  motorcycleId: string;
  bikeLabel: string;
  plateNumber: string;
  odometerKm: number;
  bayName: string;
  serviceCategory?: "Servis Mekanikal" | "Detailing & Treatment";
  serviceTypeLabel?: string;
  detailingServiceName?: string;
  treatmentDetails?: string[];
  assignedMechanicId?: string;
  assignedMechanicName?: string;
  assignedByHead?: string;
  estimatedHours: number;
  createdAtLabel?: string;
  complaint: string;
  /** 1..10 corresponding to PRD Section 5.5 */
  stageIndex: number;
  timerRunning: boolean;
  elapsedMinutes: number;
  inspectionFindings: string;
  inspectionPhotos: { label: string; url: string; timestamp: string }[];
  sopCode: string;
  sopRevision: string;
  sopStepsDone: boolean[];
  measurements: { label: string; value: string; spec: string }[];
  estimate: {
    revision: number;
    status: "Awaiting Approval" | "Approved" | "Partially Approved" | "Clarification Requested" | "Rejected";
    validUntil: string;
    discountPercentLabor: number;
    items: EstimateLineItem[];
    approvedAt?: string;
    approvedBy?: string;
    history: { revision: number; note: string; at: string }[];
  };
  qa: {
    autoChecks: { label: string; passed: boolean }[];
    humanChecks: { label: string; checked: boolean }[];
    status: "Pending" | "Submitted" | "Approved" | "Rejected (Rework)";
    reviewerName?: string;
    reviewedAt?: string;
    reworkReason?: string;
  };
  invoice?: InvoiceRecord;
}

export type PaymentMethod =
  | "QRIS Dinamis"
  | "Virtual Account"
  | "Transfer Bank"
  | "Kartu Debit/Kredit"
  | "Tunai (Kasir)";

export interface InvoiceRecord {
  invoiceNumber: string;
  workOrderNumber: string;
  invoiceCategory?: "Servis Mekanikal & Spare Part" | "Layanan Detailing & Treatment";
  serviceName?: string;
  treatmentDetails?: string[];
  estimatedDurationLabel?: string;
  actualDurationLabel?: string;
  customerId: string;
  customerName: string;
  bikeLabel: string;
  plateNumber: string;
  odometerKm: number;
  mechanicName: string;
  qaReviewerName: string;
  issuedDate: string;
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  paymentMethod?: PaymentMethod;
  paymentStatus: "Unpaid" | "Pending" | "Paid" | "Partially Refunded" | "Refunded" | "Voided";
  paidAt?: string;
  handoverCompleted: boolean;
  handoverAt?: string;
  warrantyUntil?: string;
  pointsAwarded?: number;
  lines: EstimateLineItem[];
  repairPhotos: { label: string; url: string; timestamp: string }[];
}

export type FitmentState =
  | "Exact Fit"
  | "Compatible with Conditions"
  | "Not Compatible"
  | "Compatibility Not Verified";

export interface FitmentRecord {
  make: string;
  model: string;
  yearFrom: number;
  yearTo: number;
  state: FitmentState;
  note?: string;
  reviewer: string;
  verifiedAt: string;
}

export interface ProductItem {
  id: string;
  sku: string;
  name: string;
  brand: string;
  featuredForMake: "Ducati" | "BMW Motorrad" | "Kawasaki" | "Aprilia";
  category: string;
  subcategory: string;
  type: "Genuine OEM" | "Aftermarket" | "Modifikasi";
  price: number;
  imageUrl: string;
  needsProductPhoto?: boolean;
  description: string;
  specs: string[];
  warrantyLabel: string;
  warehouseBin: string;
  physicalStock: number;
  reservedStock: number;
  allocatedStock: number;
  reorderLevel: number;
  safetyCritical: boolean;
  fitments: FitmentRecord[];
}

export interface StockMovementEntry {
  id: string;
  timestamp: string;
  type: "RESERVE_LOCK" | "ISSUE_TO_WO" | "GOODS_RECEIPT" | "RELEASE_RESERVE" | "STOCK_ADJUSTMENT" | "INSTALLED";
  sku: string;
  reference: string;
  deltaLabel: string;
  actor: string;
}

export interface WarrantyClaim {
  id: string;
  claimNumber: string;
  invoiceNumber: string;
  workOrderNumber: string;
  warrantyWorkOrderNumber?: string;
  customerName: string;
  bikeLabel: string;
  plateNumber: string;
  symptom: string;
  submittedAt: string;
  hoursSinceHandover: number;
  status:
    | "Submitted"
    | "Eligibility Check"
    | "Review"
    | "Inspection Scheduled"
    | "Approved"
    | "Rejected"
    | "Rework"
    | "QA"
    | "Closed";
  headMechanicNote?: string;
}

export interface LoyaltyLedgerEntry {
  id: string;
  date: string;
  activity: string;
  reference: string;
  deltaPoints: number;
}

export interface RewardItem {
  id: string;
  title: string;
  category: string;
  pointsCost: number;
  validity: string;
  available: number;
}

export interface ActiveVoucher {
  code: string;
  title: string;
  validUntil: string;
  used: boolean;
}

export interface ChatAttachment {
  id: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  kind: "image" | "video" | "document";
  url: string;
  previewDataUrl?: string;
  uploadedAt: string;
  uploadedBy: string;
}

export interface ChatProductCard {
  id: string;
  sku: string;
  name: string;
  brand: string;
  category: string;
  subcategory: string;
  type: "Genuine OEM" | "Aftermarket" | "Modifikasi";
  price: number;
  availableStock: number;
  imageUrl: string;
  specSummary: string;
  compatibleSummary: string;
}

export interface ChatActionLink {
  label: string;
  href?: string;
  actionType?: "booking" | "catalog" | "checker" | "handover" | "quick_reply";
  prompt?: string;
}

export type ChatSessionStatus = "bot" | "waiting_staff" | "in_progress" | "resolved";

export interface StaffNotification {
  id: string;
  conversationId?: string;
  targetStaffId?: string | null;
  type: "chat_handover" | "chat_customer_message" | "chat_escalated";
  customerId: string;
  customerName: string;
  vehicleContext: string;
  preview: string;
  createdAt: string;
  read: boolean;
  targetRoute: string;
}

export interface ChatConversationSummary {
  id: string;
  customerId: string;
  customerName: string;
  vehicleContext: string;
  status: ChatSessionStatus;
  mechanicId: string;
  mechanicName: string;
  mechanicAvatarUrl?: string;
  mechanicSpecialty?: string;
  aiAutopilotEnabled: boolean;
  assignedStaffId: string | null;
  assignedStaffName: string | null;
  targetMake: string | null;
  unansweredSince: string | null;
  escalationCount: number;
  staffViewingBy: string | null;
  unreadForStaff: number;
  unreadForCustomer: number;
  updatedAt: string;
  messages: ChatMessage[];
}

export interface ChatMessage {
  id: string;
  conversationId?: string;
  senderId?: string;
  senderType: "customer" | "ai" | "staff" | "system";
  senderSource?: "customer" | "ai_via_mechanic" | "mechanic_manual" | "system";
  senderName: string;
  senderRoleLabel?: string;
  senderAvatarUrl?: string;
  senderSpecialty?: string;
  text: string;
  safetyWarning?: string;
  recommendationId?: string;
  recommendationTitle?: string;
  recommendationRationale?: string;
  oemProducts?: ChatProductCard[];
  aftermarketProducts?: ChatProductCard[];
  oemEmptyNote?: string;
  aftermarketEmptyNote?: string;
  products?: ChatProductCard[];
  detailingServices?: ChatDetailingCard[];
  actions?: ChatActionLink[];
  attachments?: ChatAttachment[];
  timestamp: string;
  deliveryStatus?: "sending" | "sent" | "delivered" | "read" | "failed";
  failedRetryPayload?: string;
  read: boolean;
}

export interface EditorialArticle {
  id: string;
  slug: string;
  title: string;
  category: string;
  readingTime: string;
  publishedAt: string;
  editorName: string;
  coverImage: string;
  excerpt: string;
  sections: { heading: string; body: string }[];
  safetyNote: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  action: string;
  actorName: string;
  actorRole: RoleCode | "system";
  targetCode: string;
  detail: string;
}
