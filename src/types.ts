export type UserRole = 'customer' | 'driver' | 'admin';
export type Language = 'en' | 'hi';

export type RideStatus =
  | 'idle'
  | 'searching'
  | 'requested'
  | 'accepted'
  | 'arriving'
  | 'started'
  | 'completed'
  | 'cancelled';

export interface Ride {
  id: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  driverId?: string;
  driverName?: string;
  driverPhone?: string;
  pickup: string;
  destination: string;
  fare: number;
  status: RideStatus;
  rating?: number;
  review?: string;
  paymentMethod: string;
  timestamp: string;
  eta?: number; // in minutes
  startCoords: [number, number];
  endCoords: [number, number];
  currentCoords?: [number, number];
  couponApplied?: string;
  pathProgress?: number; // 0 to 1
  sharedWithFamily?: boolean;
}

export interface Driver {
  id: string;
  name: string;
  phone: string;
  status: 'online' | 'offline';
  rating: number;
  totalRides: number;
  vehicleNumber: string;
  walletBalance: number;
  approved: boolean;
  isFavorite?: boolean;
  documentUrl?: string;
  earningsToday: number;
  currentCoords: [number, number];
}

export interface Coupon {
  code: string;
  discount: number;
  description: string;
  descriptionHi: string;
  minFare: number;
  isActive: boolean;
}

export interface ChatMessage {
  id: string;
  sender: 'customer' | 'driver' | 'system';
  text: string;
  timestamp: string;
}

export interface Notification {
  id: string;
  title: string;
  titleHi: string;
  body: string;
  bodyHi: string;
  time: string;
  type: 'promo' | 'alert' | 'system';
}

export interface Transaction {
  id: string;
  amount: number;
  type: 'credit' | 'debit';
  description: string;
  descriptionHi: string;
  timestamp: string;
}

export interface LocationSuggestion {
  name: string;
  nameHi: string;
  coords: [number, number];
}
