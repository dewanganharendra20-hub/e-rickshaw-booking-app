import { Driver, Coupon, Notification, LocationSuggestion, Transaction } from '../types';

export const mockLocations: LocationSuggestion[] = [
  { name: "Connaught Place, New Delhi", nameHi: "कनॉट प्लेस, नई दिल्ली", coords: [50, 50] },
  { name: "Chandni Chowk Market", nameHi: "चांदनी चौक बाजार", coords: [48, 20] },
  { name: "New Delhi Railway Station", nameHi: "नई दिल्ली रेलवे स्टेशन", coords: [35, 42] },
  { name: "Karol Bagh Metro Station", nameHi: "करोल बाग मेट्रो स्टेशन", coords: [20, 48] },
  { name: "Lajpat Nagar Market", nameHi: "लाजपत नगर बाजार", coords: [68, 80] },
  { name: "India Gate, New Delhi", nameHi: "इण्डिया गेट, नई दिल्ली", coords: [62, 60] },
  { name: "Red Fort, Old Delhi", nameHi: "लाल किला, पुरानी दिल्ली", coords: [55, 15] },
  { name: "AIIMS Hospital, New Delhi", nameHi: "एम्स अस्पताल, नई दिल्ली", coords: [40, 85] },
  { name: "Sarojini Nagar Market", nameHi: "सरोजिनी नगर बाजार", coords: [30, 78] },
];

export const initialDrivers: Driver[] = [
  {
    id: "drv_1",
    name: "Rajesh Kumar",
    phone: "9876543210",
    status: "online",
    rating: 4.8,
    totalRides: 342,
    vehicleNumber: "DL-1ER-4521",
    walletBalance: 1250,
    approved: true,
    isFavorite: true,
    documentUrl: "https://images.unsplash.com/photo-1554774853-aae0a22c8aa4?w=400&auto=format&fit=crop&q=60",
    earningsToday: 780,
    currentCoords: [45, 48]
  },
  {
    id: "drv_2",
    name: "Amit Sharma",
    phone: "9988776655",
    status: "online",
    rating: 4.6,
    totalRides: 198,
    vehicleNumber: "DL-3ER-8933",
    walletBalance: 450,
    approved: true,
    isFavorite: false,
    documentUrl: "https://images.unsplash.com/photo-1540569014015-19a7be504e3a?w=400&auto=format&fit=crop&q=60",
    earningsToday: 320,
    currentCoords: [32, 45]
  },
  {
    id: "drv_3",
    name: "Manoj Yadav",
    phone: "9560123456",
    status: "offline",
    rating: 4.9,
    totalRides: 512,
    vehicleNumber: "DL-2ER-1209",
    walletBalance: 3200,
    approved: true,
    isFavorite: true,
    documentUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=60",
    earningsToday: 0,
    currentCoords: [58, 62]
  },
  {
    id: "drv_4",
    name: "Sanjay Singh",
    phone: "9123456789",
    status: "online",
    rating: 4.2,
    totalRides: 87,
    vehicleNumber: "DL-4ER-6710",
    walletBalance: 120,
    approved: false, // Needs Approval
    documentUrl: "https://images.unsplash.com/photo-1628157582853-a796fa650a6a?w=400&auto=format&fit=crop&q=60",
    earningsToday: 0,
    currentCoords: [25, 25]
  }
];

export const initialCoupons: Coupon[] = [
  {
    code: "GREEN50",
    discount: 50,
    description: "Get ₹50 off on your first ride!",
    descriptionHi: "अपनी पहली सवारी पर ₹50 की छूट पाएं!",
    minFare: 80,
    isActive: true
  },
  {
    code: "ECOSAVER",
    discount: 20,
    description: "Save ₹20 on any eco-friendly ride above ₹60",
    descriptionHi: "₹60 से ऊपर की किसी भी सवारी पर ₹20 बचाएं",
    minFare: 60,
    isActive: true
  },
  {
    code: "FESTIVE30",
    discount: 30,
    description: "Special festival discount of ₹30",
    descriptionHi: "विशेष उत्सव छूट ₹30",
    minFare: 50,
    isActive: true
  }
];

export const initialNotifications: Notification[] = [
  {
    id: "not_1",
    title: "Go Green, Save Green!",
    titleHi: "पर्यावरण बचाएं, पैसे बचाएं!",
    body: "Use promo code GREEN50 and get ₹50 flat discount on your next e-rickshaw booking.",
    bodyHi: "प्रोमो कोड GREEN50 का उपयोग करें और अपनी अगली बुकिंग पर ₹50 की सीधी छूट पाएं।",
    time: "2 hours ago",
    type: "promo"
  },
  {
    id: "not_2",
    title: "Safety First: SOS Emergency Button",
    titleHi: "सुरक्षा सर्वोपरि: एसओएस आपातकालीन बटन",
    body: "We have introduced a one-tap SOS button. In case of emergency, tap it to alert our support and authorities.",
    bodyHi: "हमने वन-टैप एसओएस बटन पेश किया है। आपातकाल के समय, हमारे सपोर्ट और अधिकारियों को सचेत करने के लिए इसे दबाएं।",
    time: "1 day ago",
    type: "system"
  },
  {
    id: "not_3",
    title: "Wallet Cash Cashback Loaded!",
    titleHi: "वॉलेट कैशबैक लोड हो गया!",
    body: "Congratulations! ₹20 cashback for your previous ride has been credited to your eco-wallet.",
    bodyHi: "बधाई हो! आपकी पिछली सवारी के लिए ₹20 का कैशबैक आपके इको-वॉलेट में जमा कर दिया गया है।",
    time: "3 days ago",
    type: "promo"
  }
];

export const initialTransactions: Transaction[] = [
  {
    id: "tx_101",
    amount: 150,
    type: "credit",
    description: "Money added via UPI Payment",
    descriptionHi: "यूपीआई भुगतान के माध्यम से जोड़े गए पैसे",
    timestamp: "2026-07-04T14:30:00Z"
  },
  {
    id: "tx_102",
    amount: 45,
    type: "debit",
    description: "Ride payment from Station to Market",
    descriptionHi: "स्टेशन से बाजार तक सवारी का भुगतान",
    timestamp: "2026-07-04T16:15:00Z"
  },
  {
    id: "tx_103",
    amount: 50,
    type: "credit",
    description: "Referral signup bonus received",
    descriptionHi: "रेफरल साइनअप बोनस प्राप्त हुआ",
    timestamp: "2026-07-03T10:00:00Z"
  }
];
