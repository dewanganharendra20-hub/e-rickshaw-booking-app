import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  MapPin,
  Search,
  Navigation,
  Clock,
  Heart,
  CreditCard,
  Wallet,
  Bell,
  Settings,
  User,
  Phone,
  MessageSquare,
  Send,
  Star,
  Share2,
  AlertTriangle,
  Percent,
  Plus,
  Check,
  LogOut,
  Globe,
  Moon,
  Sun,
  ChevronRight,
  ChevronLeft,
  DollarSign
} from 'lucide-react';
import { translations, TransKey } from '../data/translations';
import { mockLocations } from '../data/mockData';
import { SimulatorMap } from './SimulatorMap';
import { Ride, Driver, Coupon, Notification, Transaction, LocationSuggestion } from '../types';

interface CustomerAppProps {
  lang: 'en' | 'hi';
  setLang: (lang: 'en' | 'hi') => void;
  darkMode: boolean;
  setDarkMode: (dark: boolean) => void;
  activeRide: Ride | null;
  bookRide: (pickup: LocationSuggestion, dest: LocationSuggestion, fare: number, paymentMethod: string, couponCode?: string) => void;
  cancelRide: () => void;
  rateRide: (rating: number, review: string) => void;
  walletBalance: number;
  addWalletFunds: (amount: number, method: string) => void;
  transactions: Transaction[];
  notifications: Notification[];
  coupons: Coupon[];
  drivers: Driver[];
  toggleFavoriteDriver: (driverId: string) => void;
  activeDriverDetails: Driver | null;
  chatMessages: any[];
  sendChatMessage: (text: string) => void;
  triggerSOS: () => void;
  shareRideDetails: () => void;
}

export const CustomerApp: React.FC<CustomerAppProps> = ({
  lang,
  setLang,
  darkMode,
  setDarkMode,
  activeRide,
  bookRide,
  cancelRide,
  rateRide,
  walletBalance,
  addWalletFunds,
  transactions,
  notifications,
  coupons,
  drivers,
  toggleFavoriteDriver,
  activeDriverDetails,
  chatMessages,
  sendChatMessage,
  triggerSOS,
  shareRideDetails,
}) => {
  const t = translations[lang];

  // UI state
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [activeTab, setActiveTab] = useState<'home' | 'history' | 'wallet' | 'notifications' | 'settings'>('home');

  // Booking details
  const [pickupInput, setPickupInput] = useState('');
  const [destInput, setDestInput] = useState('');
  const [selectedPickup, setSelectedPickup] = useState<LocationSuggestion | null>(null);
  const [selectedDest, setSelectedDest] = useState<LocationSuggestion | null>(null);
  const [showPickupList, setShowPickupList] = useState(false);
  const [showDestList, setShowDestList] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState<string>('cash');
  const [selectedCoupon, setSelectedCoupon] = useState<Coupon | null>(null);
  const [showCouponDrawer, setShowCouponDrawer] = useState(false);

  // Chat/SOS popups
  const [showChat, setShowChat] = useState(false);
  const [chatText, setChatText] = useState('');
  const [showSOSAlert, setShowSOSAlert] = useState(false);
  const [showShareToast, setShowShareToast] = useState(false);
  const [addMoneyAmount, setAddMoneyAmount] = useState('');
  const [showAddMoneyModal, setShowAddMoneyModal] = useState(false);
  const [addMoneyMethod, setAddMoneyMethod] = useState<'upi' | 'phonepe' | 'gpay' | 'paytm'>('upi');

  // Rating & Review state (for completion screen)
  const [ratingVal, setRatingVal] = useState(5);
  const [reviewVal, setReviewVal] = useState('');

  const chatEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll chat
  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages]);

  // Sound generator helper for custom audio feedback
  const playChime = (type: 'button' | 'success' | 'alert') => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);

      if (type === 'button') {
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(523.25, audioCtx.currentTime); // C5
        gainNode.gain.setValueAtTime(0.05, audioCtx.currentTime);
        oscillator.start();
        oscillator.stop(audioCtx.currentTime + 0.1);
      } else if (type === 'success') {
        oscillator.type = 'triangle';
        oscillator.frequency.setValueAtTime(523.25, audioCtx.currentTime);
        oscillator.frequency.setValueAtTime(659.25, audioCtx.currentTime + 0.1); // E5
        oscillator.frequency.setValueAtTime(783.99, audioCtx.currentTime + 0.2); // G5
        gainNode.gain.setValueAtTime(0.08, audioCtx.currentTime);
        oscillator.start();
        oscillator.stop(audioCtx.currentTime + 0.35);
      } else if (type === 'alert') {
        oscillator.type = 'sawtooth';
        oscillator.frequency.setValueAtTime(150, audioCtx.currentTime);
        oscillator.frequency.setValueAtTime(300, audioCtx.currentTime + 0.15);
        gainNode.gain.setValueAtTime(0.12, audioCtx.currentTime);
        oscillator.start();
        oscillator.stop(audioCtx.currentTime + 0.3);
      }
    } catch (e) {
      // AudioContext might be blocked until user gesture, ignore
    }
  };

  // Distance computation
  const calculatedDistance = useMemo(() => {
    if (!selectedPickup || !selectedDest) return 0;
    const dx = selectedDest.coords[0] - selectedPickup.coords[0];
    const dy = selectedDest.coords[1] - selectedPickup.coords[1];
    const gridDist = Math.sqrt(dx * dx + dy * dy);
    // Scale grid units to km: e.g. 100 units = 10km
    return parseFloat((gridDist / 10).toFixed(1));
  }, [selectedPickup, selectedDest]);

  const estimatedFares = useMemo(() => {
    const dist = calculatedDistance;
    if (dist === 0) return { standard: 0, premium: 0, shared: 0 };
    // Standard: ₹20 base + ₹10/km
    // Premium: ₹35 base + ₹15/km
    // Shared: ₹10 base + ₹3/km
    return {
      standard: Math.max(25, Math.round(20 + dist * 10)),
      premium: Math.max(40, Math.round(35 + dist * 15)),
      shared: Math.max(15, Math.round(10 + dist * 3)),
    };
  }, [calculatedDistance]);

  const selectedCategoryFare = useMemo(() => {
    // We default to E-Rickshaw Standard pricing
    let baseFare = estimatedFares.standard;
    if (selectedCoupon && baseFare >= selectedCoupon.minFare) {
      baseFare = Math.max(10, baseFare - selectedCoupon.discount);
    }
    return baseFare;
  }, [estimatedFares, selectedCoupon]);

  const handleLogin = () => {
    if (phoneNumber.length === 10) {
      playChime('button');
      setOtpSent(true);
    } else {
      alert("Please enter a valid 10-digit phone number");
    }
  };

  const handleVerifyOtp = () => {
    if (otpCode.length === 4) {
      playChime('success');
      setIsLoggedIn(true);
    } else {
      alert("Please enter a 4-digit verification code");
    }
  };

  const handleGoogleLogin = () => {
    playChime('success');
    setIsLoggedIn(true);
  };

  const handleBookNow = () => {
    if (!selectedPickup || !selectedDest) return;
    playChime('success');
    bookRide(
      selectedPickup,
      selectedDest,
      selectedCategoryFare,
      selectedPayment,
      selectedCoupon?.code
    );
  };

  const handleTriggerSOS = () => {
    playChime('alert');
    triggerSOS();
    setShowSOSAlert(true);
    setTimeout(() => {
      setShowSOSAlert(false);
    }, 5000);
  };

  const handleShareRide = () => {
    playChime('success');
    shareRideDetails();
    setShowShareToast(true);
    setTimeout(() => {
      setShowShareToast(false);
    }, 4000);
  };

  const handleAddFunds = () => {
    const amt = parseFloat(addMoneyAmount);
    if (!isNaN(amt) && amt > 0) {
      playChime('success');
      addWalletFunds(amt, addMoneyMethod.toUpperCase());
      setShowAddMoneyModal(false);
      setAddMoneyAmount('');
    }
  };

  const handleRatingSubmit = () => {
    playChime('success');
    rateRide(ratingVal, reviewVal);
    setRatingVal(5);
    setReviewVal('');
  };

  return (
    <div className={`w-full max-w-[375px] h-[780px] rounded-[40px] border-[10px] border-stone-800 bg-stone-50 shadow-2xl overflow-hidden flex flex-col relative font-sans transition-colors duration-300 ${darkMode ? 'dark bg-stone-900 text-stone-100' : 'text-stone-800'}`}>
      
      {/* 1. Mobile Device Status Bar */}
      <div className="bg-emerald-600 text-white px-6 py-2.5 flex justify-between items-center text-xs font-mono select-none z-30 shrink-0">
        <div className="font-bold flex items-center gap-1">
          <span>09:41</span>
          <span className="text-[9px] bg-emerald-700/60 px-1 py-0.2 rounded font-sans tracking-tight">UTC</span>
        </div>
        <div className="w-16 h-4 bg-black/20 rounded-full flex items-center justify-center pointer-events-none">
          <div className="w-8 h-1 bg-white/40 rounded-full" />
        </div>
        <div className="flex items-center gap-1.5 font-bold">
          <span>5G</span>
          <div className="w-5 h-2.5 border border-white/70 rounded-sm p-[1px] flex items-center">
            <div className="h-full w-4/5 bg-white rounded-2xs" />
          </div>
        </div>
      </div>

      {/* SOS Alert Banner Floating */}
      {showSOSAlert && (
        <div className="absolute top-12 left-4 right-4 bg-red-600 text-white p-3 rounded-2xl shadow-xl z-50 flex items-start gap-2.5 border border-red-500 animate-bounce">
          <AlertTriangle className="w-5 h-5 shrink-0 animate-pulse text-yellow-200" />
          <div>
            <p className="font-bold text-xs">{t.sos}</p>
            <p className="text-[10px] opacity-90 leading-tight">{t.sosTriggered}</p>
          </div>
        </div>
      )}

      {/* Share Toast */}
      {showShareToast && (
        <div className="absolute bottom-20 left-4 right-4 bg-stone-950/95 text-white p-3 rounded-xl shadow-xl z-50 flex items-center gap-2 border border-stone-800 animate-slide-up">
          <Share2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <p className="text-[11px] font-medium">{t.rideShared}</p>
        </div>
      )}

      {/* 2. Login Flow Overlay */}
      {!isLoggedIn && (
        <div className="absolute inset-x-0 bottom-0 top-[37px] bg-white dark:bg-stone-900 z-40 flex flex-col justify-between p-6">
          <div className="flex flex-col items-center pt-8">
            {/* Elegant E-Rickshaw Logo */}
            <div className="w-20 h-20 bg-emerald-100 dark:bg-emerald-950 rounded-full flex items-center justify-center shadow-md border-2 border-emerald-500 text-emerald-600 dark:text-emerald-400 mb-4 animate-pulse">
              <svg viewBox="0 0 24 24" className="w-12 h-12 fill-current">
                <path d="M19 13H5v-2h14v2zm-2-7H7V4h10v2zm-2 11c0 1.1-.9 2-2 2s-2-.9-2-2 .9-2 2-2 2 .9 2 2zm-8 0c0 1.1-.9 2-2 2s-2-.9-2-2 .9-2 2-2 2 .9 2 2zM12 2C6.5 2 2 6.5 2 12s4.5 10 10 10 10-4.5 10-10S17.5 2 12 2zm0 18c-4.4 0-8-3.6-8-8s3.6-8 8-8 8 3.6 8 8-3.6 8-8 8z" />
              </svg>
            </div>
            <h1 className="text-2xl font-bold font-sans tracking-tight text-center text-emerald-700 dark:text-emerald-400">
              {t.appName}
            </h1>
            <p className="text-xs text-stone-500 dark:text-stone-400 text-center font-medium mt-1">
              {t.tagline}
            </p>
          </div>

          <div className="space-y-4">
            {!otpSent ? (
              <div className="space-y-3.5">
                <h3 className="text-sm font-bold text-stone-700 dark:text-stone-300">{t.loginTitle}</h3>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-stone-400 font-bold text-sm">+91</span>
                  <input
                    type="tel"
                    maxLength={10}
                    placeholder={t.phonePlaceholder}
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, ''))}
                    className="w-full pl-12 pr-4 py-3 bg-stone-100 dark:bg-stone-800 border border-stone-200/80 dark:border-stone-700 rounded-xl text-sm font-semibold focus:outline-none focus:border-emerald-500 dark:text-white"
                  />
                </div>
                <button
                  onClick={handleLogin}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 rounded-xl text-sm transition-colors shadow-md shadow-emerald-600/10 active:scale-[0.98]"
                >
                  {t.sendOtp}
                </button>
              </div>
            ) : (
              <div className="space-y-3.5">
                <div className="flex items-center gap-1">
                  <button onClick={() => setOtpSent(false)} className="p-1 hover:bg-stone-100 dark:hover:bg-stone-800 rounded">
                    <ChevronLeft className="w-4 h-4 text-stone-500" />
                  </button>
                  <h3 className="text-sm font-bold text-stone-700 dark:text-stone-300">{t.otpTitle}</h3>
                </div>
                <p className="text-[11px] text-stone-500 dark:text-stone-400 leading-tight">
                  {t.otpSent} <span className="font-bold text-stone-700 dark:text-stone-200">+91 {phoneNumber}</span>. <span className="text-emerald-600 font-bold">Use 1234 to sign in.</span>
                </p>
                <input
                  type="text"
                  maxLength={4}
                  placeholder={t.otpPlaceholder}
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                  className="w-full tracking-[1.5em] text-center py-3 bg-stone-100 dark:bg-stone-800 border border-stone-200/80 dark:border-stone-700 rounded-xl text-lg font-black focus:outline-none focus:border-emerald-500 dark:text-white"
                />
                <button
                  onClick={handleVerifyOtp}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 rounded-xl text-sm transition-colors shadow-md shadow-emerald-600/10 active:scale-[0.98]"
                >
                  {t.verify}
                </button>
              </div>
            )}

            <div className="relative flex py-2 items-center">
              <div className="flex-grow border-t border-stone-200 dark:border-stone-800"></div>
              <span className="flex-shrink mx-3 text-stone-400 text-[10px] font-bold tracking-wider">OR</span>
              <div className="flex-grow border-t border-stone-200 dark:border-stone-800"></div>
            </div>

            <button
              onClick={handleGoogleLogin}
              className="w-full border border-stone-300 dark:border-stone-700 hover:bg-stone-50 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-200 font-bold py-3 rounded-xl text-sm flex items-center justify-center gap-2.5 transition-colors shadow-sm active:scale-[0.98]"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path fill="#EA4335" d="M12 5.04c1.64 0 3.12.56 4.28 1.67l3.2-3.2C17.52 1.58 14.92 1 12 1 7.35 1 3.4 3.65 1.5 7.52l3.75 2.9C6.13 6.96 8.82 5.04 12 5.04z" />
                <path fill="#4285F4" d="M23.49 12.27c0-.81-.07-1.59-.2-2.36H12v4.47h6.46c-.28 1.47-1.11 2.72-2.36 3.56l3.66 2.84c2.14-1.97 3.37-4.87 3.37-8.51z" />
                <path fill="#FBBC05" d="M5.25 14.78a6.972 6.972 0 0 1 0-4.14L1.5 7.74a11.967 11.967 0 0 0 0 8.52l3.75-3.48z" />
                <path fill="#34A853" d="M12 23c3.24 0 5.97-1.08 7.96-2.92l-3.66-2.84c-1.01.68-2.31 1.08-4.3 1.08-3.18 0-5.87-1.92-6.83-4.88l-3.75 2.9C3.4 20.35 7.35 23 12 23z" />
              </svg>
              {t.googleLogin}
            </button>
          </div>

          <div className="text-center">
            <p className="text-[10px] text-stone-400 font-medium">
              By continuing, you agree to our Terms of Service & Privacy Policy. Fully green & battery powered.
            </p>
          </div>
        </div>
      )}

      {/* 3. Main Screen Viewport */}
      {isLoggedIn && (
        <div className="flex-grow overflow-y-auto flex flex-col pb-16">
          
          {/* Active Navigation Header */}
          <div className="bg-emerald-600 text-white p-4 pt-3 flex justify-between items-center select-none shadow-md shrink-0">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-emerald-500/80 border border-emerald-400 flex items-center justify-center font-bold">
                C
              </div>
              <div>
                <p className="text-[9px] uppercase tracking-wider font-bold opacity-80">{t.welcome}</p>
                <p className="text-xs font-bold leading-none">Customer User</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {/* Emergency SOS button */}
              <button
                onClick={handleTriggerSOS}
                className="bg-red-500 hover:bg-red-600 text-white text-[10px] font-black tracking-tight px-3 py-1.5 rounded-full shadow-md hover:scale-105 active:scale-95 transition-all duration-150 animate-pulse"
              >
                🚨 {t.sos}
              </button>
            </div>
          </div>

          {/* ACTIVE RIDE WORKFLOW VIEWS (Overrides standard tabs when ride active) */}
          {activeRide ? (
            <div className="flex-grow flex flex-col p-4 space-y-4">
              
              {/* Card 1: Interactive Live Map */}
              <div className="h-60 rounded-2xl overflow-hidden shadow-md relative">
                <SimulatorMap
                  pickupCoords={activeRide.startCoords}
                  destinationCoords={activeRide.endCoords}
                  driverCoords={activeDriverDetails?.currentCoords}
                  rideProgress={activeRide.pathProgress}
                  status={activeRide.status}
                />
              </div>

              {/* Card 2: Ride Status Board */}
              <div className="bg-white dark:bg-stone-800 p-4 rounded-2xl border border-stone-200/80 dark:border-stone-700 shadow-sm space-y-3.5">
                <div className="flex justify-between items-center">
                  <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full uppercase ${
                    activeRide.status === 'searching' ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-400' :
                    activeRide.status === 'accepted' || activeRide.status === 'arriving' ? 'bg-blue-100 text-blue-700 dark:bg-blue-950/50 dark:text-blue-400 animate-pulse' :
                    activeRide.status === 'started' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400' :
                    'bg-stone-100 text-stone-700'
                  }`}>
                    {activeRide.status === 'searching' && t.searchingDriver}
                    {activeRide.status === 'accepted' && t.driverComing}
                    {activeRide.status === 'arriving' && t.driverComing}
                    {activeRide.status === 'started' && t.rideStarted}
                    {activeRide.status === 'completed' && t.rideCompleted}
                  </span>
                  
                  {activeRide.eta && (
                    <span className="text-xs font-mono font-bold text-stone-600 dark:text-stone-300 flex items-center gap-1 bg-stone-100 dark:bg-stone-700 px-2 py-0.5 rounded">
                      <Clock className="w-3.5 h-3.5" />
                      {t.etaMins.replace('{mins}', String(activeRide.eta))}
                    </span>
                  )}
                </div>

                {/* Locations list */}
                <div className="space-y-2 border-l-2 border-dashed border-stone-200 dark:border-stone-700 pl-3 ml-2 text-xs font-medium">
                  <div className="relative">
                    <span className="absolute -left-[19px] top-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 border border-white" />
                    <p className="text-[10px] text-stone-400 leading-none">Pickup</p>
                    <p className="text-stone-700 dark:text-stone-200 truncate">{lang === 'hi' ? mockLocations.find(l=>l.name===activeRide.pickup)?.nameHi || activeRide.pickup : activeRide.pickup}</p>
                  </div>
                  <div className="relative pt-1">
                    <span className="absolute -left-[19px] top-1.5 w-2.5 h-2.5 rounded bg-blue-600 border border-white" />
                    <p className="text-[10px] text-stone-400 leading-none">Destination</p>
                    <p className="text-stone-700 dark:text-stone-200 truncate">{lang === 'hi' ? mockLocations.find(l=>l.name===activeRide.destination)?.nameHi || activeRide.destination : activeRide.destination}</p>
                  </div>
                </div>

                <div className="border-t border-stone-100 dark:border-stone-700/50 pt-3 flex justify-between items-center text-xs">
                  <div>
                    <p className="text-[10px] text-stone-400 leading-none">{t.fare}</p>
                    <p className="text-base font-extrabold text-emerald-600 dark:text-emerald-400">₹{activeRide.fare}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-stone-400 leading-none">{t.payWith}</p>
                    <p className="font-bold text-stone-700 dark:text-stone-200 flex items-center gap-1 uppercase">
                      <CreditCard className="w-3.5 h-3.5 text-stone-400" />
                      {activeRide.paymentMethod === 'cash' ? t.cash : activeRide.paymentMethod === 'wallet' ? t.wallet : t.upi}
                    </p>
                  </div>
                </div>
              </div>

              {/* Card 3: Driver Profile & Controls (Visible once driver accepted) */}
              {activeDriverDetails && (activeRide.status !== 'searching' && activeRide.status !== 'completed' && activeRide.status !== 'cancelled') && (
                <div className="bg-white dark:bg-stone-800 p-4 rounded-2xl border border-stone-200/80 dark:border-stone-700 shadow-sm space-y-3.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <img
                        src={activeDriverDetails.documentUrl}
                        alt="Driver"
                        referrerPolicy="no-referrer"
                        className="w-11 h-11 rounded-full object-cover border border-stone-200"
                      />
                      <div>
                        <h4 className="font-bold text-xs text-stone-800 dark:text-stone-100">{activeDriverDetails.name}</h4>
                        <p className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 font-bold bg-emerald-50 dark:bg-emerald-950/50 px-1.5 py-0.5 rounded w-max mt-0.5">
                          {activeDriverDetails.vehicleNumber}
                        </p>
                        <div className="flex items-center gap-1 text-[10px] text-amber-500 mt-0.5">
                          <Star className="w-3 h-3 fill-current" />
                          <span className="font-bold">{activeDriverDetails.rating}</span>
                          <span className="text-stone-400">({activeDriverDetails.totalRides} trips)</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {/* Favorite button */}
                      <button
                        onClick={() => toggleFavoriteDriver(activeDriverDetails.id)}
                        className={`p-2 rounded-full border transition-all ${
                          activeDriverDetails.isFavorite
                            ? 'bg-red-50 dark:bg-red-950/20 border-red-200 dark:border-red-900/50 text-red-500'
                            : 'bg-stone-50 dark:bg-stone-700 border-stone-200 dark:border-stone-600 text-stone-400 hover:text-stone-600'
                        }`}
                      >
                        <Heart className={`w-4 h-4 ${activeDriverDetails.isFavorite ? 'fill-current' : ''}`} />
                      </button>
                      
                      {/* Share ride details */}
                      <button
                        onClick={handleShareRide}
                        className="p-2 rounded-full border bg-stone-50 dark:bg-stone-700 border-stone-200 dark:border-stone-600 text-stone-500 hover:text-stone-700 dark:text-stone-300 dark:hover:text-stone-100 transition-all"
                        title={t.shareRide}
                      >
                        <Share2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-1">
                    {/* Call simulation button */}
                    <button
                      onClick={() => {
                        playChime('success');
                        alert(`Simulating phone call with driver ${activeDriverDetails.name} at +91 ${activeDriverDetails.phone}`);
                      }}
                      className="w-full py-2.5 rounded-xl bg-stone-100 dark:bg-stone-700 text-stone-700 dark:text-stone-200 font-bold text-xs flex items-center justify-center gap-2 hover:bg-stone-200/80 active:scale-[0.98] transition-all"
                    >
                      <Phone className="w-4 h-4 text-emerald-600" />
                      {t.callDriver}
                    </button>

                    {/* Chat messaging toggle */}
                    <button
                      onClick={() => setShowChat(!showChat)}
                      className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm shadow-emerald-600/10 active:scale-[0.98] transition-all"
                    >
                      <MessageSquare className="w-4 h-4" />
                      {t.chatDriver} ({chatMessages.length})
                    </button>
                  </div>
                </div>
              )}

              {/* Chat Panel Drawer */}
              {showChat && activeDriverDetails && (
                <div className="bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700/80 rounded-2xl p-4 shadow-md flex flex-col h-64">
                  <div className="flex justify-between items-center pb-2 border-b border-stone-100 dark:border-stone-700">
                    <h5 className="font-bold text-xs text-stone-700 dark:text-stone-200">{t.chatDriver}: {activeDriverDetails.name}</h5>
                    <button onClick={() => setShowChat(false)} className="text-stone-400 hover:text-stone-600 text-xs font-bold">Close</button>
                  </div>

                  {/* Messages list */}
                  <div className="flex-grow overflow-y-auto py-2 space-y-2">
                    {chatMessages.map((m, i) => (
                      <div key={i} className={`flex flex-col ${m.sender === 'customer' ? 'items-end' : m.sender === 'system' ? 'items-center' : 'items-start'}`}>
                        <div className={`p-2.5 rounded-2xl max-w-[85%] text-xs ${
                          m.sender === 'customer'
                            ? 'bg-emerald-600 text-white rounded-tr-none'
                            : m.sender === 'system'
                            ? 'bg-stone-100 dark:bg-stone-700 text-stone-500 text-[10px] text-center px-3 py-1 rounded-full'
                            : 'bg-stone-100 dark:bg-stone-700 text-stone-800 dark:text-stone-100 rounded-tl-none'
                        }`}>
                          <p>{m.text}</p>
                        </div>
                        <span className="text-[8px] text-stone-400 mt-0.5 px-1">{m.timestamp}</span>
                      </div>
                    ))}
                    <div ref={chatEndRef} />
                  </div>

                  {/* Preset chat chips for fast mobile typing */}
                  <div className="flex gap-1.5 overflow-x-auto pb-2 shrink-0 select-none">
                    {["I'm waiting", "Coming in 2 mins", "Please call", "Arrived?"].map((preset) => (
                      <button
                        key={preset}
                        onClick={() => {
                          playChime('button');
                          sendChatMessage(preset);
                        }}
                        className="bg-stone-100 dark:bg-stone-700 hover:bg-stone-200 dark:hover:bg-stone-600 text-stone-600 dark:text-stone-200 text-[10px] font-semibold px-2.5 py-1 rounded-full whitespace-nowrap border border-stone-200/50 dark:border-stone-600"
                      >
                        {preset}
                      </button>
                    ))}
                  </div>

                  <div className="flex gap-2 shrink-0">
                    <input
                      type="text"
                      placeholder={t.chatPlaceholder}
                      value={chatText}
                      onChange={(e) => setChatText(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && chatText.trim()) {
                          playChime('button');
                          sendChatMessage(chatText);
                          setChatText('');
                        }
                      }}
                      className="flex-grow px-3 py-1.5 bg-stone-50 dark:bg-stone-700/50 border border-stone-200/60 dark:border-stone-600 rounded-xl text-xs focus:outline-none focus:border-emerald-500 dark:text-white"
                    />
                    <button
                      onClick={() => {
                        if (chatText.trim()) {
                          playChime('button');
                          sendChatMessage(chatText);
                          setChatText('');
                        }
                      }}
                      className="p-2 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* Card 4: Post-Ride Rating Overlay Form */}
              {activeRide.status === 'completed' && (
                <div className="bg-white dark:bg-stone-800 p-5 rounded-2xl border-2 border-emerald-500 shadow-xl space-y-4 animate-slide-up">
                  <div className="text-center space-y-1">
                    <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-950/60 rounded-full flex items-center justify-center text-emerald-600 mx-auto">
                      <Check className="w-6 h-6 stroke-[3]" />
                    </div>
                    <h4 className="font-extrabold text-sm text-stone-800 dark:text-stone-100">{t.rideCompleted}</h4>
                    <p className="text-[11px] text-stone-500 dark:text-stone-400">Total Paid: <span className="font-bold text-emerald-600 dark:text-emerald-400">₹{activeRide.fare}</span></p>
                  </div>

                  <div className="border-y border-stone-100 dark:border-stone-700 py-3 text-center space-y-2">
                    <p className="text-xs font-bold text-stone-700 dark:text-stone-200">{t.rateDriver}</p>
                    {/* Star selection */}
                    <div className="flex justify-center gap-1.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          onClick={() => { playChime('button'); setRatingVal(star); }}
                          className="p-1 hover:scale-110 duration-150 transition-all"
                        >
                          <Star className={`w-7 h-7 ${star <= ratingVal ? 'text-amber-400 fill-current' : 'text-stone-300 dark:text-stone-600'}`} />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <p className="text-[10px] text-stone-400 font-bold uppercase">{t.writeReview}</p>
                    <textarea
                      placeholder="e.g. Friendly driver, clean vehicle, fast ride..."
                      value={reviewVal}
                      onChange={(e) => setReviewVal(e.target.value)}
                      className="w-full p-2.5 text-xs bg-stone-50 dark:bg-stone-700 border border-stone-200/80 dark:border-stone-600 rounded-xl focus:outline-none focus:border-emerald-500 h-16 dark:text-white"
                    />
                  </div>

                  <button
                    onClick={handleRatingSubmit}
                    className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold rounded-xl text-xs shadow-md shadow-emerald-600/15"
                  >
                    {t.submitReview}
                  </button>
                </div>
              )}

              {/* Ride cancellation safety fallback */}
              {activeRide.status === 'searching' && (
                <button
                  onClick={() => { playChime('alert'); cancelRide(); }}
                  className="w-full py-3 border border-stone-200 dark:border-stone-700/80 hover:bg-red-50 text-red-500 dark:hover:bg-red-950/20 font-bold text-xs rounded-xl transition-all"
                >
                  {t.rideCancelled} (Cancel)
                </button>
              )}
            </div>
          ) : (
            <>
              {/* TAB 1: HOME (MAP & SEARCH & ESTIMATION) */}
              {activeTab === 'home' && (
                <div className="flex-grow flex flex-col p-4 space-y-4">
                  {/* Map Viewer container */}
                  <div className="h-44 rounded-2xl overflow-hidden shadow-sm relative shrink-0">
                    <SimulatorMap drivers={drivers} status="idle" />
                  </div>

                  {/* Booking inputs panel */}
                  <div className="bg-white dark:bg-stone-800 p-4 rounded-2xl border border-stone-200/80 dark:border-stone-700 shadow-sm space-y-3 relative shrink-0">
                    <h3 className="text-xs font-black tracking-wider uppercase text-emerald-700 dark:text-emerald-400 mb-1">
                      {t.whereTo}
                    </h3>

                    {/* Pickup Input Group */}
                    <div className="relative">
                      <div className="absolute left-3 top-1/2 transform -translate-y-1/2 flex items-center gap-1.5">
                        <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 border border-white shadow-sm" />
                      </div>
                      <input
                        type="text"
                        placeholder={t.enterPickup}
                        value={selectedPickup ? (lang === 'hi' ? selectedPickup.nameHi : selectedPickup.name) : pickupInput}
                        onChange={(e) => {
                          setPickupInput(e.target.value);
                          setSelectedPickup(null);
                          setShowPickupList(true);
                        }}
                        onFocus={() => { setShowPickupList(true); setShowDestList(false); }}
                        className="w-full pl-9 pr-4 py-2.5 bg-stone-50 dark:bg-stone-700 border border-stone-200/60 dark:border-stone-600 rounded-xl text-xs font-semibold focus:outline-none focus:border-emerald-500 dark:text-white"
                      />
                      {showPickupList && (
                        <div className="absolute left-0 right-0 top-11 bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl shadow-lg z-25 max-h-40 overflow-y-auto divide-y divide-stone-100 dark:divide-stone-700/50">
                          {mockLocations
                            .filter(loc => (lang === 'hi' ? loc.nameHi : loc.name).toLowerCase().includes(pickupInput.toLowerCase()))
                            .map((loc) => (
                              <button
                                key={loc.name}
                                onClick={() => {
                                  playChime('button');
                                  setSelectedPickup(loc);
                                  setPickupInput('');
                                  setShowPickupList(false);
                                }}
                                className="w-full text-left px-3.5 py-2.5 hover:bg-stone-50 dark:hover:bg-stone-700/80 text-[11px] font-semibold text-stone-700 dark:text-stone-200 truncate flex items-center gap-2"
                              >
                                <MapPin className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                                {lang === 'hi' ? loc.nameHi : loc.name}
                              </button>
                            ))}
                        </div>
                      )}
                    </div>

                    {/* Destination Input Group */}
                    <div className="relative">
                      <div className="absolute left-3 top-1/2 transform -translate-y-1/2 flex items-center gap-1.5">
                        <div className="w-2.5 h-2.5 rounded bg-blue-600 border border-white shadow-sm" />
                      </div>
                      <input
                        type="text"
                        placeholder={t.enterDest}
                        value={selectedDest ? (lang === 'hi' ? selectedDest.nameHi : selectedDest.name) : destInput}
                        onChange={(e) => {
                          setDestInput(e.target.value);
                          setSelectedDest(null);
                          setShowDestList(true);
                        }}
                        onFocus={() => { setShowDestList(true); setShowPickupList(false); }}
                        className="w-full pl-9 pr-4 py-2.5 bg-stone-50 dark:bg-stone-700 border border-stone-200/60 dark:border-stone-600 rounded-xl text-xs font-semibold focus:outline-none focus:border-emerald-500 dark:text-white"
                      />
                      {showDestList && (
                        <div className="absolute left-0 right-0 top-11 bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl shadow-lg z-25 max-h-40 overflow-y-auto divide-y divide-stone-100 dark:divide-stone-700/50">
                          {mockLocations
                            .filter(loc => (lang === 'hi' ? loc.nameHi : loc.name).toLowerCase().includes(destInput.toLowerCase()))
                            .map((loc) => (
                              <button
                                key={loc.name}
                                onClick={() => {
                                  playChime('button');
                                  setSelectedDest(loc);
                                  setDestInput('');
                                  setShowDestList(false);
                                }}
                                className="w-full text-left px-3.5 py-2.5 hover:bg-stone-50 dark:hover:bg-stone-700/80 text-[11px] font-semibold text-stone-700 dark:text-stone-200 truncate flex items-center gap-2"
                              >
                                <MapPin className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                                {lang === 'hi' ? loc.nameHi : loc.name}
                              </button>
                            ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Estimation Panel (Visible only when Pickup & Drop selected) */}
                  {selectedPickup && selectedDest && (
                    <div className="bg-white dark:bg-stone-800 p-4 rounded-2xl border border-stone-200/80 dark:border-stone-700 shadow-sm space-y-4 animate-slide-up">
                      <div className="flex justify-between items-center text-xs font-bold text-stone-500 pb-1.5 border-b border-stone-100 dark:border-stone-700/60">
                        <span>{t.estimateFare}</span>
                        <span className="font-mono text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 px-2 py-0.5 rounded">
                          {calculatedDistance} km • ~{Math.round(calculatedDistance * 3)} mins
                        </span>
                      </div>

                      {/* Rickshaw Categories Cards */}
                      <div className="grid grid-cols-3 gap-2">
                        {/* Standard */}
                        <div className="border border-emerald-500 bg-emerald-50/20 dark:bg-emerald-950/10 p-2.5 rounded-xl text-center space-y-1 select-none">
                          <p className="text-[9px] font-extrabold text-emerald-700 dark:text-emerald-400 uppercase tracking-tight">Eco Standard</p>
                          <p className="text-base font-black text-stone-800 dark:text-stone-100 leading-none">₹{estimatedFares.standard}</p>
                          <p className="text-[8px] text-stone-400 font-medium">Nearest (1 min)</p>
                        </div>
                        {/* Shared */}
                        <div className="border border-stone-200 dark:border-stone-700 p-2.5 rounded-xl text-center space-y-1 select-none opacity-80">
                          <p className="text-[9px] font-bold text-stone-500 uppercase tracking-tight">Shared Seat</p>
                          <p className="text-sm font-bold text-stone-800 dark:text-stone-100 leading-none">₹{estimatedFares.shared}</p>
                          <p className="text-[8px] text-stone-400 font-medium">Est. 5 mins</p>
                        </div>
                        {/* Premium */}
                        <div className="border border-stone-200 dark:border-stone-700 p-2.5 rounded-xl text-center space-y-1 select-none opacity-80">
                          <p className="text-[9px] font-bold text-stone-500 uppercase tracking-tight">Eco Premium</p>
                          <p className="text-sm font-bold text-stone-800 dark:text-stone-100 leading-none">₹{estimatedFares.premium}</p>
                          <p className="text-[8px] text-stone-400 font-medium">Spacious Cabin</p>
                        </div>
                      </div>

                      {/* Coupon Selection Trigger */}
                      <div className="flex justify-between items-center bg-stone-50 dark:bg-stone-700/50 p-2.5 rounded-xl text-xs font-semibold">
                        <div className="flex items-center gap-1.5 text-stone-700 dark:text-stone-200">
                          <Percent className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span>{selectedCoupon ? `${selectedCoupon.code} (${t.couponApplied})` : t.noCoupon}</span>
                        </div>
                        <button
                          onClick={() => { playChime('button'); setShowCouponDrawer(true); }}
                          className="text-[10px] bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-600 px-2.5 py-1 rounded-lg text-emerald-600 dark:text-emerald-400 font-black"
                        >
                          {t.applyCoupon}
                        </button>
                      </div>

                      {/* Payment Method Selector */}
                      <div className="space-y-2">
                        <p className="text-[10px] text-stone-400 font-bold uppercase">{t.payWith}</p>
                        <div className="grid grid-cols-3 gap-2">
                          {['cash', 'wallet', 'upi'].map((method) => {
                            const isSelected = selectedPayment === method;
                            return (
                              <button
                                key={method}
                                onClick={() => {
                                  playChime('button');
                                  if (method === 'wallet' && walletBalance < selectedCategoryFare) {
                                    alert(`Insufficient funds! Please add money to wallet first. You have ₹${walletBalance}`);
                                    return;
                                  }
                                  setSelectedPayment(method);
                                }}
                                className={`py-2 px-1 rounded-xl text-[10px] font-bold border transition-all flex items-center justify-center gap-1 uppercase ${
                                  isSelected
                                    ? 'bg-emerald-600 text-white border-emerald-500 shadow-sm'
                                    : 'bg-stone-50 dark:bg-stone-700/60 border-stone-200 dark:border-stone-600 text-stone-600 dark:text-stone-300'
                                }`}
                              >
                                {method === 'cash' && t.cash}
                                {method === 'wallet' && `${t.wallet} (₹${walletBalance})`}
                                {method === 'upi' && t.upi}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Final Confirm booking button */}
                      <button
                        onClick={handleBookNow}
                        className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold py-3 rounded-xl text-xs tracking-wide shadow-md shadow-emerald-600/15 active:scale-[0.98] transition-all flex items-center justify-center gap-1.5"
                      >
                        <Navigation className="w-4 h-4 fill-current" />
                        {t.bookNow} (₹{selectedCategoryFare})
                      </button>
                    </div>
                  )}

                  {/* Promotion Card */}
                  {!selectedDest && (
                    <div className="bg-emerald-900 text-white p-4 rounded-2xl relative overflow-hidden select-none shadow-sm flex-grow">
                      <div className="absolute right-0 bottom-0 opacity-10">
                        <svg viewBox="0 0 100 100" className="w-32 h-32 fill-current">
                          <circle cx="50" cy="50" r="40" />
                        </svg>
                      </div>
                      <div className="relative space-y-1.5 max-w-[80%]">
                        <span className="bg-emerald-500 text-[8px] font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider">Eco-Friendly Tip</span>
                        <h4 className="font-extrabold text-xs tracking-tight">Zero Emissions, Affordable Pricing!</h4>
                        <p className="text-[9px] opacity-90 leading-relaxed">
                          E-Rickshaws prevent over 2.4 tons of CO2 emissions daily compared to traditional diesel-fueled autos. Ride green today!
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 2: HISTORY */}
              {activeTab === 'history' && (
                <div className="flex-grow p-4 space-y-4">
                  <h3 className="text-sm font-black text-stone-700 dark:text-stone-200 uppercase tracking-wide">
                    {t.history}
                  </h3>

                  <div className="space-y-3 max-h-[520px] overflow-y-auto">
                    {transactions
                      .filter(t => t.description.includes("Ride"))
                      .map((ride, idx) => (
                        <div key={idx} className="bg-white dark:bg-stone-800 p-3.5 rounded-2xl border border-stone-200/80 dark:border-stone-700 shadow-xs flex flex-col space-y-2">
                          <div className="flex justify-between items-center text-xs">
                            <span className="font-bold text-stone-800 dark:text-stone-100">Ride #{idx + 1021}</span>
                            <span className="font-bold text-emerald-600 dark:text-emerald-400">₹{ride.amount}</span>
                          </div>
                          
                          <p className="text-[10px] text-stone-500 dark:text-stone-400 truncate">
                            {lang === 'hi' ? ride.descriptionHi : ride.description}
                          </p>

                          <div className="flex justify-between items-center text-[9px] text-stone-400 pt-1.5 border-t border-stone-50 dark:border-stone-700/50">
                            <span>{new Date(ride.timestamp).toLocaleString()}</span>
                            <span className="flex items-center text-amber-500 gap-0.5">
                              ★ 4.8 <span className="text-stone-400 font-bold ml-1">Rating Given</span>
                            </span>
                          </div>
                        </div>
                      ))}

                    <div className="bg-white dark:bg-stone-800 p-3.5 rounded-2xl border border-stone-200/80 dark:border-stone-700 shadow-xs flex flex-col space-y-2">
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-bold text-stone-800 dark:text-stone-100">Ride #1019</span>
                        <span className="font-bold text-stone-500">₹30</span>
                      </div>
                      <p className="text-[10px] text-stone-500 dark:text-stone-400 truncate">
                        Connaught Place to Railway Station
                      </p>
                      <div className="flex justify-between items-center text-[9px] text-stone-400 pt-1.5 border-t border-stone-50 dark:border-stone-700/50">
                        <span>04 Jul, 04:15 PM</span>
                        <span className="flex items-center text-amber-500 gap-0.5">
                          ★ 5.0 <span className="text-stone-400 font-bold ml-1">Completed</span>
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: WALLET */}
              {activeTab === 'wallet' && (
                <div className="flex-grow p-4 space-y-4">
                  {/* Premium balance display card */}
                  <div className="bg-emerald-600 text-white p-5 rounded-3xl shadow-md space-y-4 select-none relative overflow-hidden">
                    <div className="absolute right-0 top-0 translate-x-4 -translate-y-4 opacity-10">
                      <Wallet className="w-32 h-32" />
                    </div>
                    
                    <div className="relative">
                      <p className="text-[10px] uppercase font-bold tracking-widest opacity-80">{t.walletTitle}</p>
                      <h2 className="text-3xl font-black font-mono tracking-tight mt-1">₹{walletBalance.toFixed(2)}</h2>
                    </div>

                    <div className="relative pt-2 flex gap-2">
                      <button
                        onClick={() => { playChime('button'); setShowAddMoneyModal(true); }}
                        className="bg-white text-emerald-700 font-extrabold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow-sm active:scale-95 transition-all"
                      >
                        <Plus className="w-4 h-4 text-emerald-600 stroke-[3]" />
                        {t.addMoney}
                      </button>
                    </div>
                  </div>

                  {/* Referral Card */}
                  <div className="bg-stone-100 dark:bg-stone-800 border border-stone-200/50 dark:border-stone-700 p-3.5 rounded-2xl space-y-1.5">
                    <div className="flex justify-between items-center">
                      <h4 className="text-xs font-bold text-stone-700 dark:text-stone-200 flex items-center gap-1">
                        🎁 {t.referralCode}
                      </h4>
                      <span className="font-mono font-bold bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400 px-2.5 py-0.5 rounded-full text-[10px] tracking-wider uppercase">
                        RICKSHAW50
                      </span>
                    </div>
                    <p className="text-[10px] text-stone-500 dark:text-stone-400 leading-tight">
                      {t.referralMessage}
                    </p>
                  </div>

                  {/* Transactions Ledger */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-black text-stone-500 uppercase tracking-wider">{t.recentTransactions}</h4>
                    
                    <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                      {transactions.map((tx) => (
                        <div key={tx.id} className="bg-white dark:bg-stone-800 p-3 rounded-xl border border-stone-200/60 dark:border-stone-700/60 flex justify-between items-center text-xs">
                          <div className="space-y-0.5">
                            <p className="font-bold text-stone-800 dark:text-stone-200 truncate max-w-[170px]">
                              {lang === 'hi' ? tx.descriptionHi : tx.description}
                            </p>
                            <p className="text-[8px] text-stone-400 font-mono font-bold">
                              {t.transactionId}: {tx.id} • {new Date(tx.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                            </p>
                          </div>
                          <span className={`font-mono font-black ${tx.type === 'credit' ? 'text-emerald-600' : 'text-stone-600 dark:text-stone-300'}`}>
                            {tx.type === 'credit' ? '+' : '-'}₹{tx.amount}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 4: NOTIFICATIONS */}
              {activeTab === 'notifications' && (
                <div className="flex-grow p-4 space-y-4">
                  <h3 className="text-sm font-black text-stone-700 dark:text-stone-200 uppercase tracking-wide">
                    {t.notifications}
                  </h3>

                  <div className="space-y-2.5 max-h-[520px] overflow-y-auto">
                    {notifications.map((n) => (
                      <div
                        key={n.id}
                        className={`p-3.5 rounded-2xl border flex gap-3 shadow-xs ${
                          n.type === 'promo'
                            ? 'bg-emerald-50/40 dark:bg-emerald-950/20 border-emerald-100 dark:border-emerald-900/30'
                            : 'bg-white dark:bg-stone-800 border-stone-200/80 dark:border-stone-700'
                        }`}
                      >
                        <div className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-950 shrink-0 flex items-center justify-center text-emerald-600 dark:text-emerald-400 mt-0.5">
                          <Bell className="w-4 h-4" />
                        </div>
                        <div className="space-y-1">
                          <div className="flex justify-between items-baseline gap-2">
                            <h4 className="font-bold text-xs text-stone-800 dark:text-stone-100 leading-tight">
                              {lang === 'hi' ? n.titleHi : n.title}
                            </h4>
                            <span className="text-[8px] text-stone-400 font-bold font-sans whitespace-nowrap">{n.time}</span>
                          </div>
                          <p className="text-[10px] text-stone-500 dark:text-stone-400 leading-normal">
                            {lang === 'hi' ? n.bodyHi : n.body}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 5: SETTINGS */}
              {activeTab === 'settings' && (
                <div className="flex-grow p-4 space-y-4">
                  <h3 className="text-sm font-black text-stone-700 dark:text-stone-200 uppercase tracking-wide">
                    {t.settings}
                  </h3>

                  {/* Profile Summary */}
                  <div className="bg-white dark:bg-stone-800 p-4 rounded-2xl border border-stone-200/80 dark:border-stone-700 shadow-xs flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-950 flex items-center justify-center text-emerald-700 dark:text-emerald-400 font-extrabold text-lg shadow-sm">
                      CU
                    </div>
                    <div>
                      <h4 className="font-extrabold text-xs text-stone-800 dark:text-stone-100">Customer User</h4>
                      <p className="text-[10px] text-stone-400 font-bold mt-0.5">+91 {phoneNumber || "9876543210"}</p>
                      <p className="text-[9px] text-emerald-600 font-bold bg-emerald-50 dark:bg-emerald-950/40 px-1.5 py-0.2 rounded w-max mt-1">Level 1: Eco Cadet</p>
                    </div>
                  </div>

                  {/* Settings Preferences Panel */}
                  <div className="bg-white dark:bg-stone-800 rounded-2xl border border-stone-200/80 dark:border-stone-700 shadow-xs divide-y divide-stone-100 dark:divide-stone-700">
                    {/* Language Toggler */}
                    <div className="p-3.5 flex justify-between items-center text-xs">
                      <div className="space-y-0.5 font-bold">
                        <p className="text-stone-700 dark:text-stone-200 flex items-center gap-1.5">
                          <Globe className="w-4 h-4 text-stone-400" />
                          {t.language}
                        </p>
                        <p className="text-[9px] text-stone-400 font-medium">Select Hindi or English support</p>
                      </div>
                      <div className="flex bg-stone-100 dark:bg-stone-700 p-1 rounded-xl">
                        <button
                          onClick={() => { playChime('button'); setLang('en'); }}
                          className={`px-3 py-1 text-[10px] font-extrabold rounded-lg transition-all ${
                            lang === 'en' ? 'bg-white dark:bg-stone-600 text-emerald-600 dark:text-white shadow-xs' : 'text-stone-500'
                          }`}
                        >
                          EN
                        </button>
                        <button
                          onClick={() => { playChime('button'); setLang('hi'); }}
                          className={`px-3 py-1 text-[10px] font-extrabold rounded-lg transition-all ${
                            lang === 'hi' ? 'bg-white dark:bg-stone-600 text-emerald-600 dark:text-white shadow-xs' : 'text-stone-500'
                          }`}
                        >
                          हिन्दी
                        </button>
                      </div>
                    </div>

                    {/* Dark Mode Toggler */}
                    <div className="p-3.5 flex justify-between items-center text-xs">
                      <div className="space-y-0.5 font-bold">
                        <p className="text-stone-700 dark:text-stone-200 flex items-center gap-1.5">
                          {darkMode ? <Moon className="w-4 h-4 text-emerald-500" /> : <Sun className="w-4 h-4 text-amber-500" />}
                          {t.darkMode}
                        </p>
                        <p className="text-[9px] text-stone-400 font-medium">Toggle night mode</p>
                      </div>
                      <button
                        onClick={() => { playChime('button'); setDarkMode(!darkMode); }}
                        className="w-12 h-6 bg-stone-100 dark:bg-stone-700 rounded-full p-1 relative transition-all"
                      >
                        <div className={`w-4 h-4 rounded-full bg-emerald-600 transition-all ${darkMode ? 'translate-x-6' : 'translate-x-0'}`} />
                      </button>
                    </div>

                    {/* Customer Support Chat */}
                    <div className="p-3.5 flex justify-between items-center text-xs hover:bg-stone-50 dark:hover:bg-stone-700/55 cursor-pointer" onClick={() => alert("Connecting you with E-Rickshaw Helpline Customer Support...")}>
                      <div className="space-y-0.5 font-bold">
                        <p className="text-stone-700 dark:text-stone-200">Customer Support Chat</p>
                        <p className="text-[9px] text-stone-400 font-medium">Instant help, FAQs, ticket lodging</p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-stone-400" />
                    </div>

                    {/* Log out */}
                    <div
                      className="p-3.5 flex justify-between items-center text-xs text-red-500 hover:bg-red-50/50 dark:hover:bg-red-950/10 cursor-pointer"
                      onClick={() => { playChime('alert'); setIsLoggedIn(false); }}
                    >
                      <span className="font-bold flex items-center gap-1.5">
                        <LogOut className="w-4 h-4" />
                        {t.logout}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}

          {/* ADD MONEY WALLET MODAL DIALOG */}
          {showAddMoneyModal && (
            <div className="absolute inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-end justify-center">
              <div className="bg-white dark:bg-stone-800 w-full rounded-t-[32px] p-6 space-y-4 animate-slide-up border-t border-stone-200 dark:border-stone-700">
                <div className="flex justify-between items-center">
                  <h4 className="font-extrabold text-sm text-stone-800 dark:text-stone-100">{t.addMoney}</h4>
                  <button onClick={() => setShowAddMoneyModal(false)} className="text-stone-400 hover:text-stone-600 text-xs font-bold">Cancel</button>
                </div>

                <div className="space-y-2">
                  <p className="text-[10px] text-stone-400 font-bold uppercase">Enter Amount (₹)</p>
                  <input
                    type="number"
                    placeholder="e.g. ₹200"
                    value={addMoneyAmount}
                    onChange={(e) => setAddMoneyAmount(e.target.value)}
                    className="w-full p-3 bg-stone-50 dark:bg-stone-700 border border-stone-200/80 dark:border-stone-600 rounded-xl text-sm font-bold focus:outline-none focus:border-emerald-500 dark:text-white"
                  />
                  {/* Preset amounts chips */}
                  <div className="flex gap-2">
                    {[100, 200, 500].map((amt) => (
                      <button
                        key={amt}
                        onClick={() => { playChime('button'); setAddMoneyAmount(String(amt)); }}
                        className="bg-stone-100 dark:bg-stone-700 hover:bg-stone-200 dark:hover:bg-stone-600 text-stone-700 dark:text-stone-200 text-xs font-bold px-3 py-1.5 rounded-lg border border-stone-200/50 dark:border-stone-600"
                      >
                        +₹{amt}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Gateway channels simulator */}
                <div className="space-y-2">
                  <p className="text-[10px] text-stone-400 font-bold uppercase">Payment Mode</p>
                  <div className="grid grid-cols-2 gap-2">
                    {['upi', 'phonepe', 'gpay', 'paytm'].map((mode) => (
                      <button
                        key={mode}
                        onClick={() => { playChime('button'); setAddMoneyMethod(mode as any); }}
                        className={`p-2.5 rounded-xl border text-xs font-black uppercase flex items-center justify-center gap-1.5 ${
                          addMoneyMethod === mode
                            ? 'bg-emerald-600 text-white border-emerald-500 shadow-sm'
                            : 'bg-stone-50 dark:bg-stone-700/50 border-stone-200 dark:border-stone-600 text-stone-600 dark:text-stone-300'
                        }`}
                      >
                        {mode === 'upi' && "UPI Pay"}
                        {mode === 'phonepe' && "PhonePe"}
                        {mode === 'gpay' && "Google Pay"}
                        {mode === 'paytm' && "Paytm"}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  onClick={handleAddFunds}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold py-3 rounded-xl text-xs shadow-md shadow-emerald-600/15"
                >
                  Pay & Load Wallet
                </button>
              </div>
            </div>
          )}

          {/* ACTIVE COUPON DRAWER */}
          {showCouponDrawer && (
            <div className="absolute inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-end justify-center">
              <div className="bg-white dark:bg-stone-800 w-full rounded-t-[32px] p-6 space-y-4 max-h-[80%] overflow-y-auto animate-slide-up border-t border-stone-200 dark:border-stone-700">
                <div className="flex justify-between items-center pb-2 border-b border-stone-100 dark:border-stone-700">
                  <h4 className="font-extrabold text-sm text-stone-800 dark:text-stone-100">Select Promo Coupon</h4>
                  <button onClick={() => setShowCouponDrawer(false)} className="text-stone-400 hover:text-stone-600 text-xs font-bold">Close</button>
                </div>

                <div className="space-y-3">
                  {coupons.map((coupon) => (
                    <div
                      key={coupon.code}
                      onClick={() => {
                        playChime('success');
                        setSelectedCoupon(coupon);
                        setShowCouponDrawer(false);
                      }}
                      className="border border-emerald-500/30 bg-emerald-50/10 dark:bg-emerald-950/10 p-3.5 rounded-2xl cursor-pointer hover:bg-emerald-50/30 transition-all flex justify-between items-center"
                    >
                      <div className="space-y-1">
                        <span className="font-mono font-bold bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 px-2.5 py-0.5 rounded-lg text-[10px] tracking-wider">
                          {coupon.code}
                        </span>
                        <p className="text-xs font-bold text-stone-700 dark:text-stone-200 mt-1">
                          {lang === 'hi' ? coupon.descriptionHi : coupon.description}
                        </p>
                        <p className="text-[9px] text-stone-400">Min booking amount: ₹{coupon.minFare}</p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-stone-400" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

        </div>
      )}

      {/* 4. Bottom Tab Navigator (Only when logged in and ride is not active/searching) */}
      {isLoggedIn && !activeRide && (
        <div className="absolute bottom-0 inset-x-0 bg-white dark:bg-stone-800 border-t border-stone-200/80 dark:border-stone-700 py-2.5 px-4 flex justify-between items-center z-30 select-none">
          {[
            { id: 'home', icon: Navigation, label: t.home },
            { id: 'history', icon: Clock, label: t.history },
            { id: 'wallet', icon: Wallet, label: t.wallet },
            { id: 'notifications', icon: Bell, label: t.notifications },
            { id: 'settings', icon: Settings, iconLabel: t.settings },
          ].map((tab) => {
            const isSel = activeTab === tab.id;
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => { playChime('button'); setActiveTab(tab.id as any); }}
                className={`flex flex-col items-center gap-0.5 justify-center flex-grow transition-all duration-150 ${
                  isSel ? 'text-emerald-600 dark:text-emerald-400 scale-105' : 'text-stone-400 hover:text-stone-500'
                }`}
              >
                <Icon className="w-4.5 h-4.5" />
                <span className="text-[8px] font-bold tracking-tight">{tab.label || (tab as any).iconLabel}</span>
              </button>
            );
          })}
        </div>
      )}

    </div>
  );
};
