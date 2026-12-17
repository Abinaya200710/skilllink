export type TradeId =
  | 'plumbing'
  | 'electrical'
  | 'hvac'
  | 'carpentry'
  | 'painting'
  | 'appliances';

export interface TradeInfo {
  id: TradeId;
  label: string;
  shortLabel: string;
  icon: string;
  avgArrivalMin: number;
  diagnosticFee: number;
  activeProsCount: number;
}

export interface Technician {
  id: string;
  name: string;
  trade: TradeId;
  specialty: string;
  avatarUrl?: string;
  initials: string;
  rating: number;
  reviewCount: number;
  completedJobs: number;
  etaMinutes: number;
  distanceMiles: number;
  diagnosticFee: number;
  flatRateRange: string;
  licenseNumber: string;
  bio: string;
  verifiedSince: string;
  availableNow: boolean;
}

export type DispatchStepIndex = 0 | 1 | 2 | 3;

export type DispatchStatus = 'active' | 'scheduled' | 'resolved';

export type PaymentMethodType = 'card' | 'wallet' | 'after_resolution';

export interface DispatchQuote {
  diagnosticFee: number;
  laborAndParts: number;
  total: number;
  lineItems: { label: string; amount: number }[];
  approved: boolean;
}

export interface Dispatch {
  id: string;
  title: string;
  description: string;
  trade: TradeId;
  technicianId: string;
  addressId: string;
  status: DispatchStatus;
  milestoneStep: DispatchStepIndex; // 0: Confirmed, 1: En Route, 2: Diagnosis & Quote, 3: Resolved & Warranty
  etaMinutes: number;
  distanceMiles: number;
  routeProgress: number; // 0 to 100
  createdAt: string;
  scheduledFor: string;
  paymentMethod: PaymentMethodType;
  quote: DispatchQuote;
  paid: boolean;
  warrantyUntil?: string;
  userRating?: number;
  userReview?: string;
}

export interface SavedAddress {
  id: string;
  label: string;
  street: string;
  cityStateZip: string;
  gateCode: string;
  accessNotes: string;
  latLabel: string;
  lngLabel: string;
  isDefault: boolean;
}

export interface ChatMessage {
  id: string;
  dispatchId: string;
  sender: 'homeowner' | 'technician';
  text: string;
  timestamp: string;
  attachmentLabel?: string;
}

export interface PaymentMethod {
  id: string;
  type: PaymentMethodType;
  label: string;
  detail: string;
  isDefault: boolean;
}

export interface HomeownerReview {
  id: string;
  technicianId: string;
  homeownerName: string;
  neighborhood: string;
  trade: TradeId;
  rating: number;
  date: string;
  comment: string;
  verifiedJobId: string;
}

export interface SupportTicket {
  id: string;
  dispatchId?: string;
  subject: string;
  category: 'Billing & Quote' | 'Arrival & Dispatch' | 'Warranty Claim' | 'Account & Address';
  description: string;
  status: 'Open' | 'In Review' | 'Resolved';
  createdAt: string;
  lastUpdate: string;
}

export interface UserProfile {
  name: string;
  email: string;
  phone: string;
  walletBalance: number;
}
