import React, { useState, useEffect, useRef } from 'react';
import {
  Power,
  Navigation2,
  Clock,
  Wallet,
  CheckCircle,
  MessageSquare,
  Phone,
  Send,
  Star,
  Settings,
  XCircle,
  TrendingUp,
  MapPin,
  HelpCircle,
  ArrowRight,
  LogOut,
  Moon,
  Sun,
  Globe
} from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip } from 'recharts';
import { translations } from '../data/translations';
import { SimulatorMap } from './SimulatorMap';
import { Ride, Driver, ChatMessage, Transaction } from '../types';

interface DriverAppProps {
  lang: 'en' | 'hi';
  setLang: (lang: 'en' | 'hi') => void;
  darkMode: boolean;
  setDarkMode: (dark: boolean) => void;
  activeRide: Ride | null;
  driverState: Driver | null;
  toggleOnlineStatus: () => void;
  acceptRideRequest: () => void;
  rejectRideRequest: () => void;
  advanceRideStage: () => void; // Starts / Arrives / Completes
  chatMessages: ChatMessage[];
  sendChatMessage: (text: string) => void;
  withdrawEarnings: (amount: number, upi: string) => void;
}

export const DriverApp: React.FC<DriverAppProps> = ({
  lang,
  setLang,
  darkMode,
  setDarkMode,
  activeRide,
  driverState,
  toggleOnlineStatus,
  acceptRideRequest,
  rejectRideRequest,
  advanceRideStage,
  chatMessages,
  sendChatMessage,
  withdrawEarnings,
}) => {
  const t = translations[lang];

  // Auth & UI tabs
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [phone, setPhone] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [activeTab, setActiveTab] = useState<'dashboard' | 'history' | 'wallet' | 'profile'>('dashboard');

  // Withdrawal form
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [withdrawUpi, setWithdrawUpi] = useState('');
  const [withdrawSuccessMsg, setWithdrawSuccessMsg] = useState(false);

  // Chat drawers
  const [showChat, setShowChat] = useState(false);
  const [chatText, setChatText] = useState('');

  const chatEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll chat
  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages]);

  // Audio beep oscillator chime for incoming rides
  useEffect(() => {
    let intervalId: any;
    if (activeRide && activeRide.status === 'searching' && driverState?.status === 'online') {
      // Ring the bell sound
      const playBeep = () => {
        try {
          const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
          const osc = audioCtx.createOscillator();
          const gainNode = audioCtx.createGain();
          osc.connect(gainNode);
          gainNode.connect(audioCtx.destination);
          
          osc.type = 'sine';
          osc.frequency.setValueAtTime(880, audioCtx.currentTime); // High pitch A5
          gainNode.gain.setValueAtTime(0.08, audioCtx.currentTime);
          
          osc.start();
          osc.stop(audioCtx.currentTime + 0.15);
        } catch (e) {}
      };

      // Play initially and every 1.5 seconds
      playBeep();
      intervalId = setInterval(playBeep, 1500);
    }
    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [activeRide, driverState?.status]);

  if (!driverState) return null;

  // Static mock chart data for earnings
  const chartData = [
    { day: 'Mon', earnings: 450 },
    { day: 'Tue', earnings: 620 },
    { day: 'Wed', earnings: 510 },
    { day: 'Thu', earnings: 780 },
    { day: 'Fri', earnings: 850 },
    { day: 'Sat', earnings: 920 },
    { day: 'Sun', earnings: driverState.earningsToday || 550 },
  ];

  const handleSendOtp = () => {
    if (phone.length === 10) {
      setOtpSent(true);
    } else {
      alert("Please enter a valid 10-digit number");
    }
  };

  const handleVerifyOtp = () => {
    if (otpCode === '1234' || otpCode.length === 4) {
      setIsLoggedIn(true);
    } else {
      alert("Invalid OTP! Use 1234 to login.");
    }
  };

  const handleWithdraw = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(withdrawAmount);
    if (!withdrawUpi) {
      alert("Please enter a valid UPI ID");
      return;
    }
    if (amt > 0 && amt <= driverState.walletBalance) {
      withdrawEarnings(amt, withdrawUpi);
      setWithdrawSuccessMsg(true);
      setWithdrawAmount('');
      setTimeout(() => {
        setWithdrawSuccessMsg(false);
      }, 4000);
    } else {
      alert("Invalid withdrawal amount. Must be less than wallet balance.");
    }
  };

  // Compute step-by-step navigation help texts based on progress
  const navigationInstructions = () => {
    if (!activeRide) return "";
    const progress = activeRide.pathProgress || 0;
    
    if (activeRide.status === 'accepted' || activeRide.status === 'arriving') {
      if (progress < 0.3) return `${t.navigatingPickup}: Straight 100m, bypass Karol Bagh Circle.`;
      if (progress < 0.7) return `${t.navigatingPickup}: Turn left near New Delhi Railway Station.`;
      return `${t.navigatingPickup}: Slow down. Customer pickup is 20m ahead near Connaught Place.`;
    }

    if (activeRide.status === 'started') {
      if (progress < 0.3) return `${t.navigatingDest}: Head South towards Janpath Marg.`;
      if (progress < 0.7) return `${t.navigatingDest}: Pass the India Gate roundabout traffic.`;
      return `${t.navigatingDest}: Arriving at destination soon. Pull over safely.`;
    }

    return "";
  };

  return (
    <div className={`w-full max-w-[375px] h-[780px] rounded-[40px] border-[10px] border-stone-800 bg-stone-50 shadow-2xl overflow-hidden flex flex-col relative font-sans transition-colors duration-300 ${darkMode ? 'dark bg-stone-900 text-stone-100' : 'text-stone-800'}`}>
      
      {/* status bar */}
      <div className="bg-stone-950 text-white px-6 py-2.5 flex justify-between items-center text-xs font-mono select-none z-30 shrink-0">
        <div className="font-bold flex items-center gap-1">
          <span>09:41</span>
          <span className="text-[9px] bg-stone-800 px-1 py-0.2 rounded font-sans tracking-tight">UTC</span>
        </div>
        <div className="w-16 h-4 bg-black/20 rounded-full flex items-center justify-center pointer-events-none">
          <div className="w-8 h-1 bg-white/30 rounded-full" />
        </div>
        <div className="flex items-center gap-1.5 font-bold">
          <span>5G</span>
          <div className="w-5 h-2.5 border border-white/60 rounded-sm p-[1px] flex items-center">
            <div className="h-full w-4/5 bg-white rounded-2xs" />
          </div>
        </div>
      </div>

      {/* Login Screen overlay */}
      {!isLoggedIn && (
        <div className="absolute inset-x-0 bottom-0 top-[37px] bg-white dark:bg-stone-900 z-40 flex flex-col justify-between p-6">
          <div className="flex flex-col items-center pt-8">
            <div className="w-20 h-20 bg-emerald-100 dark:bg-emerald-950/60 rounded-full flex items-center justify-center shadow-md border-2 border-emerald-500 text-emerald-600 mb-4 animate-bounce">
              <Power className="w-10 h-10" />
            </div>
            <h1 className="text-xl font-bold font-sans text-center text-emerald-800 dark:text-emerald-400">
              E-Rickshaw Driver Portal
            </h1>
            <p className="text-xs text-stone-500 text-center mt-1">
              Join Delhi's largest battery-powered e-rickshaw network
            </p>
          </div>

          <div className="space-y-4">
            {!otpSent ? (
              <div className="space-y-3">
                <h3 className="text-xs font-bold text-stone-700 dark:text-stone-300">DRIVER LOGIN</h3>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-stone-400 font-bold text-sm">+91</span>
                  <input
                    type="tel"
                    maxLength={10}
                    placeholder="Enter driver mobile number"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                    className="w-full pl-12 pr-4 py-3 bg-stone-100 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl text-sm font-semibold focus:outline-none dark:text-white"
                  />
                </div>
                <button
                  onClick={handleSendOtp}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-xl text-xs"
                >
                  Request OTP Code
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <h3 className="text-xs font-bold text-stone-700 dark:text-stone-300">VERIFY CODE</h3>
                <p className="text-[10px] text-stone-400 leading-tight">
                  Enter 4-digit code sent to driver number. <span className="text-emerald-600 font-bold">Use 1234 to login.</span>
                </p>
                <input
                  type="text"
                  maxLength={4}
                  placeholder="Enter OTP"
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                  className="w-full tracking-[1.5em] text-center py-3 bg-stone-100 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl text-lg font-black focus:outline-none dark:text-white"
                />
                <button
                  onClick={handleVerifyOtp}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-xl text-xs"
                >
                  Verify driver account
                </button>
              </div>
            )}
          </div>

          <div className="text-center">
            <p className="text-[9px] text-stone-400 leading-normal">
              Need help onboarding? Contact nearest E-Rickshaw Admin hub to submit electric rickshaw certificates & permit documents.
            </p>
          </div>
        </div>
      )}

      {/* Main Viewport */}
      {isLoggedIn && (
        <div className="flex-grow overflow-y-auto flex flex-col pb-16">
          
          {/* Header */}
          <div className="bg-[#2A2E35] text-white p-4 pt-3 flex justify-between items-center select-none shadow-md shrink-0">
            <div className="flex items-center gap-2">
              <div className="relative">
                <div className={`absolute -right-0.5 -bottom-0.5 w-3 h-3 rounded-full border-2 border-[#2A2E35] ${driverState.status === 'online' ? 'bg-emerald-500' : 'bg-red-500'}`} />
                <img
                  src={driverState.documentUrl}
                  alt="Avatar"
                  referrerPolicy="no-referrer"
                  className="w-9 h-9 rounded-full object-cover border border-stone-600"
                />
              </div>
              <div>
                <p className="text-xs font-black">{driverState.name}</p>
                <p className="text-[9px] font-mono font-bold text-emerald-400">{driverState.vehicleNumber}</p>
              </div>
            </div>

            {/* Online toggler bar */}
            <button
              onClick={toggleOnlineStatus}
              className={`px-4 py-1.5 rounded-full text-[10px] font-black tracking-wide flex items-center gap-1.5 transition-all ${
                driverState.status === 'online'
                  ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/20'
                  : 'bg-stone-700 text-stone-300'
              }`}
            >
              <Power className="w-3 h-3" />
              {driverState.status === 'online' ? t.driverOnline : t.driverOffline}
            </button>
          </div>

          {/* ACTIVE RIDE WORKFLOW (Intercepts Dashboard if Driver has active ride) */}
          {activeRide && (activeRide.status !== 'searching' && activeRide.status !== 'completed' && activeRide.status !== 'cancelled') ? (
            <div className="flex-grow flex flex-col p-4 space-y-4">
              
              {/* Navigation instructions */}
              <div className="bg-[#3B82F6] text-white p-3.5 rounded-2xl shadow-sm flex items-start gap-2.5 animate-pulse">
                <Navigation2 className="w-5 h-5 stroke-[3] shrink-0 transform rotate-45" />
                <div>
                  <p className="text-[10px] uppercase font-bold opacity-80">Navigation Assistance</p>
                  <p className="text-xs font-bold leading-tight mt-0.5">{navigationInstructions()}</p>
                </div>
              </div>

              {/* Dynamic Map viewport */}
              <div className="h-56 rounded-2xl overflow-hidden shadow-sm relative">
                <SimulatorMap
                  pickupCoords={activeRide.startCoords}
                  destinationCoords={activeRide.endCoords}
                  driverCoords={driverState.currentCoords}
                  rideProgress={activeRide.pathProgress}
                  status={activeRide.status}
                />
              </div>

              {/* Passenger Info card */}
              <div className="bg-white dark:bg-stone-800 p-4 rounded-2xl border border-stone-200/80 dark:border-stone-700 shadow-sm space-y-3">
                <div className="flex items-center justify-between pb-2.5 border-b border-stone-100 dark:border-stone-700">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-950 flex items-center justify-center font-bold text-emerald-700 dark:text-emerald-400 text-xs">
                      {activeRide.customerName.charAt(0)}
                    </div>
                    <div>
                      <p className="text-[9px] text-stone-400 font-bold leading-none">PASSENGER</p>
                      <h4 className="font-extrabold text-xs text-stone-800 dark:text-stone-100">{activeRide.customerName}</h4>
                    </div>
                  </div>
                  
                  {/* Call simulation triggers */}
                  <button
                    onClick={() => alert(`Dialing passenger ${activeRide.customerName} at +91 ${activeRide.customerPhone}`)}
                    className="p-2 rounded-xl bg-stone-100 dark:bg-stone-700 text-stone-600 hover:text-stone-800 hover:bg-stone-200 dark:text-stone-200 dark:hover:bg-stone-600 transition-all"
                  >
                    <Phone className="w-4 h-4 text-emerald-600" />
                  </button>
                </div>

                <div className="space-y-1.5 text-xs font-medium text-stone-600 dark:text-stone-300">
                  <p className="truncate flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    <strong>From:</strong> {activeRide.pickup}
                  </p>
                  <p className="truncate flex items-center gap-1">
                    <span className="w-2 h-2 rounded bg-blue-500" />
                    <strong>To:</strong> {activeRide.destination}
                  </p>
                </div>

                <div className="flex justify-between items-center pt-2.5 border-t border-stone-100 dark:border-stone-700/80">
                  <div>
                    <p className="text-[9px] text-stone-400">COLLECT FARE</p>
                    <p className="text-base font-extrabold text-emerald-600">₹{activeRide.fare}</p>
                  </div>
                  <div>
                    <p className="text-[9px] text-stone-400 text-right">METHOD</p>
                    <p className="text-xs font-bold uppercase text-stone-700 dark:text-stone-200">
                      {activeRide.paymentMethod}
                    </p>
                  </div>
                </div>
              </div>

              {/* Chat drawer trigger & control buttons */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setShowChat(!showChat)}
                  className="py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 hover:bg-stone-50 dark:hover:bg-stone-800 text-stone-600 dark:text-stone-200 text-xs font-bold flex items-center justify-center gap-1.5"
                >
                  <MessageSquare className="w-4 h-4 text-emerald-500" />
                  Message Customer ({chatMessages.length})
                </button>

                <button
                  onClick={advanceRideStage}
                  className="py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold shadow-sm active:scale-[0.98] transition-all flex items-center justify-center gap-1.5"
                >
                  <CheckCircle className="w-4 h-4" />
                  {activeRide.status === 'accepted' && t.arriveAtPickup}
                  {activeRide.status === 'arriving' && t.startRide}
                  {activeRide.status === 'started' && t.completeRide}
                </button>
              </div>

              {/* Chat Modal Panel for Driver App */}
              {showChat && (
                <div className="bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-2xl p-4 shadow-md flex flex-col h-56 animate-slide-up">
                  <div className="flex justify-between items-center pb-2 border-b border-stone-100 dark:border-stone-700">
                    <h5 className="font-bold text-xs text-stone-700 dark:text-stone-200">Chatting with Passenger</h5>
                    <button onClick={() => setShowChat(false)} className="text-stone-400 hover:text-stone-600 text-xs font-bold">Close</button>
                  </div>

                  <div className="flex-grow overflow-y-auto py-2 space-y-2">
                    {chatMessages.map((m, i) => (
                      <div key={i} className={`flex flex-col ${m.sender === 'driver' ? 'items-end' : m.sender === 'system' ? 'items-center' : 'items-start'}`}>
                        <div className={`p-2.5 rounded-2xl max-w-[85%] text-xs ${
                          m.sender === 'driver'
                            ? 'bg-[#2A2E35] text-white rounded-tr-none'
                            : m.sender === 'system'
                            ? 'bg-stone-100 dark:bg-stone-700 text-stone-400 text-[9px] text-center px-3 py-0.5 rounded-full'
                            : 'bg-stone-100 dark:bg-stone-700 text-stone-800 dark:text-stone-100 rounded-tl-none'
                        }`}>
                          <p>{m.text}</p>
                        </div>
                        <span className="text-[8px] text-stone-400 mt-0.5 px-1">{m.timestamp}</span>
                      </div>
                    ))}
                    <div ref={chatEndRef} />
                  </div>

                  {/* Preset quick driver messages */}
                  <div className="flex gap-1 overflow-x-auto pb-1 shrink-0">
                    {["I have arrived", "Ok copy", "Wait 1 min", "Traffic jam"].map((preset) => (
                      <button
                        key={preset}
                        onClick={() => sendChatMessage(preset)}
                        className="bg-stone-100 dark:bg-stone-700 hover:bg-stone-200 dark:hover:bg-stone-600 text-stone-600 dark:text-stone-200 text-[9px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap"
                      >
                        {preset}
                      </button>
                    ))}
                  </div>

                  <div className="flex gap-2 shrink-0">
                    <input
                      type="text"
                      placeholder="Type a fast message..."
                      value={chatText}
                      onChange={(e) => setChatText(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && chatText.trim()) {
                          sendChatMessage(chatText);
                          setChatText('');
                        }
                      }}
                      className="flex-grow px-3 py-1.5 bg-stone-50 dark:bg-stone-700/50 border border-stone-200 dark:border-stone-600 rounded-xl text-xs focus:outline-none focus:border-emerald-500 dark:text-white"
                    />
                    <button
                      onClick={() => {
                        if (chatText.trim()) {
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
            </div>
          ) : (
            <>
              {/* TAB 1: DASHBOARD */}
              {activeTab === 'dashboard' && (
                <div className="flex-grow p-4 space-y-4">
                  {/* Status Indicator */}
                  {driverState.status === 'offline' ? (
                    <div className="bg-amber-50/50 dark:bg-amber-950/20 border-2 border-dashed border-amber-300 dark:border-amber-900/50 p-6 rounded-2xl text-center space-y-2">
                      <HelpCircle className="w-10 h-10 text-amber-500 mx-auto animate-pulse" />
                      <h3 className="font-extrabold text-sm text-amber-800 dark:text-amber-400">{t.goOffline}</h3>
                      <p className="text-[10px] text-stone-500 dark:text-stone-400">
                        {t.goOnline}
                      </p>
                    </div>
                  ) : (
                    <div className="bg-emerald-50/40 dark:bg-emerald-950/20 border-2 border-emerald-500/30 p-5 rounded-2xl text-center space-y-1.5 relative overflow-hidden select-none">
                      <div className="absolute inset-0 bg-emerald-500/5 animate-pulse" />
                      <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full inline-block animate-ping mr-1" />
                      <h3 className="font-extrabold text-sm text-emerald-800 dark:text-emerald-400">{t.driverOnline}</h3>
                      <p className="text-[10px] text-emerald-600 dark:text-emerald-500 font-bold">
                        Awaiting incoming eco-friendly rides near you...
                      </p>
                    </div>
                  )}

                  {/* Incoming ride request alert notification panel */}
                  {activeRide && activeRide.status === 'searching' && driverState.status === 'online' && (
                    <div className="bg-white dark:bg-stone-800 border-2 border-blue-500 rounded-2xl p-4 shadow-xl space-y-4 relative overflow-hidden animate-bounce select-none">
                      {/* Top ribbon alert */}
                      <div className="bg-blue-600 text-white -mx-4 -mt-4 px-4 py-2 flex justify-between items-center text-xs font-black">
                        <span className="flex items-center gap-1">
                          🔔 {t.rideRequest}
                        </span>
                        <span className="bg-blue-700 px-2 py-0.5 rounded animate-pulse">15s Left</span>
                      </div>

                      {/* Locations details */}
                      <div className="space-y-1.5 text-xs">
                        <div className="flex gap-1.5 items-center">
                          <MapPin className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                          <p className="truncate text-stone-700 dark:text-stone-200">
                            <strong>Pickup:</strong> {activeRide.pickup}
                          </p>
                        </div>
                        <div className="flex gap-1.5 items-center">
                          <MapPin className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                          <p className="truncate text-stone-700 dark:text-stone-200">
                            <strong>Drop:</strong> {activeRide.destination}
                          </p>
                        </div>
                      </div>

                      {/* Earnings estimation info */}
                      <div className="bg-stone-50 dark:bg-stone-700/50 p-2.5 rounded-xl flex justify-between items-center text-xs font-bold">
                        <div>
                          <p className="text-[9px] text-stone-400 leading-none">EST. EARNINGS</p>
                          <p className="text-sm text-emerald-600 mt-0.5">₹{(activeRide.fare * 0.9).toFixed(1)} <span className="text-[10px] text-stone-400 font-medium">(90%)</span></p>
                        </div>
                        <div>
                          <p className="text-[9px] text-stone-400 leading-none text-right">COMMISSION</p>
                          <p className="text-sm text-stone-500 mt-0.5">₹{(activeRide.fare * 0.1).toFixed(1)} <span className="text-[10px] text-stone-400 font-medium">(10%)</span></p>
                        </div>
                      </div>

                      {/* Buttons */}
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          onClick={rejectRideRequest}
                          className="py-2.5 border border-stone-200 dark:border-stone-700 rounded-xl text-stone-500 hover:bg-red-50 hover:text-red-600 text-xs font-bold transition-all flex items-center justify-center gap-1"
                        >
                          <XCircle className="w-4 h-4" />
                          {t.reject}
                        </button>
                        <button
                          onClick={acceptRideRequest}
                          className="py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-black shadow-md shadow-blue-500/10 transition-all flex items-center justify-center gap-1 animate-pulse"
                        >
                          <CheckCircle className="w-4 h-4" />
                          {t.accept}
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Earnings Metrics Cards */}
                  <div className="grid grid-cols-2 gap-3.5 select-none">
                    <div className="bg-white dark:bg-stone-800 p-4 rounded-2xl border border-stone-200/80 dark:border-stone-700 shadow-xs text-center space-y-1">
                      <p className="text-[9px] text-stone-400 font-bold uppercase">{t.todayEarnings}</p>
                      <h4 className="text-xl font-extrabold text-emerald-600 dark:text-emerald-400">₹{driverState.earningsToday}</h4>
                    </div>
                    
                    <div className="bg-white dark:bg-stone-800 p-4 rounded-2xl border border-stone-200/80 dark:border-stone-700 shadow-xs text-center space-y-1">
                      <p className="text-[9px] text-stone-400 font-bold uppercase">{t.totalTrips}</p>
                      <h4 className="text-xl font-extrabold text-stone-700 dark:text-stone-200">{driverState.totalRides}</h4>
                    </div>
                  </div>

                  {/* Weekly Charts Recharts */}
                  <div className="bg-white dark:bg-stone-800 p-4 rounded-2xl border border-stone-200/80 dark:border-stone-700 shadow-xs space-y-2 select-none">
                    <h4 className="text-xs font-black text-stone-500 uppercase tracking-wide flex items-center gap-1">
                      <TrendingUp className="w-4 h-4 text-emerald-600" />
                      {t.weeklyChart}
                    </h4>
                    <div className="h-32 w-full text-[9px] font-mono">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={chartData} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                          <defs>
                            <linearGradient id="earningsColor" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#10B981" stopOpacity={0.4}/>
                              <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                            </linearGradient>
                          </defs>
                          <XAxis dataKey="day" stroke="#A8A29E" />
                          <YAxis stroke="#A8A29E" />
                          <Tooltip />
                          <Area type="monotone" dataKey="earnings" stroke="#10B981" strokeWidth={2} fillOpacity={1} fill="url(#earningsColor)" />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: HISTORY */}
              {activeTab === 'history' && (
                <div className="flex-grow p-4 space-y-4">
                  <h3 className="text-xs font-black text-stone-500 uppercase tracking-wide">
                    {t.history}
                  </h3>

                  <div className="space-y-2.5 max-h-[500px] overflow-y-auto">
                    <div className="bg-white dark:bg-stone-800 p-3 rounded-xl border border-stone-200 dark:border-stone-700 flex justify-between items-center text-xs">
                      <div>
                        <p className="font-bold text-stone-800 dark:text-stone-200">Chandni Chowk Market to Railway Stn</p>
                        <p className="text-[9px] text-stone-400 mt-0.5">05 Jul, 12:45 PM • Cash Paid</p>
                      </div>
                      <div className="text-right">
                        <p className="font-mono font-bold text-emerald-600">+₹45</p>
                        <p className="text-[9px] text-stone-400 font-bold">★ 5.0</p>
                      </div>
                    </div>

                    <div className="bg-white dark:bg-stone-800 p-3 rounded-xl border border-stone-200 dark:border-stone-700 flex justify-between items-center text-xs">
                      <div>
                        <p className="font-bold text-stone-800 dark:text-stone-200">Karol Bagh to Connaught Place</p>
                        <p className="text-[9px] text-stone-400 mt-0.5">04 Jul, 06:15 PM • Wallet Paid</p>
                      </div>
                      <div className="text-right">
                        <p className="font-mono font-bold text-emerald-600">+₹72</p>
                        <p className="text-[9px] text-stone-400 font-bold">★ 4.8</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: WALLET */}
              {activeTab === 'wallet' && (
                <div className="flex-grow p-4 space-y-4">
                  {/* Balance details */}
                  <div className="bg-emerald-600 text-white p-5 rounded-2xl shadow-sm relative overflow-hidden select-none">
                    <div className="absolute right-0 top-0 opacity-10">
                      <Wallet className="w-24 h-24" />
                    </div>
                    <p className="text-[9px] uppercase font-bold tracking-widest opacity-80">{t.driverWallet}</p>
                    <h3 className="text-2xl font-black font-mono tracking-tight mt-1">₹{driverState.walletBalance}</h3>
                  </div>

                  {/* Withdraw Form */}
                  <div className="bg-white dark:bg-stone-800 p-4 rounded-2xl border border-stone-200 dark:border-stone-700 shadow-xs space-y-3">
                    <h4 className="text-xs font-black text-stone-500 uppercase tracking-wide">
                      {t.withdraw}
                    </h4>

                    {withdrawSuccessMsg && (
                      <div className="bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 p-2.5 rounded-lg text-[10px] font-bold border border-emerald-100">
                        {t.withdrawnSuccess.replace('{amount}', withdrawAmount || '100')}
                      </div>
                    )}

                    <form onSubmit={handleWithdraw} className="space-y-3">
                      <div>
                        <label className="text-[9px] text-stone-400 font-bold uppercase block mb-1">Amount to Transfer (₹)</label>
                        <input
                          type="number"
                          placeholder="e.g. ₹500"
                          value={withdrawAmount}
                          onChange={(e) => setWithdrawAmount(e.target.value)}
                          max={driverState.walletBalance}
                          className="w-full px-3 py-2 bg-stone-50 dark:bg-stone-700 border border-stone-200 dark:border-stone-600 rounded-xl text-xs font-bold focus:outline-none dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="text-[9px] text-stone-400 font-bold uppercase block mb-1">UPI ID or Bank Account No.</label>
                        <input
                          type="text"
                          placeholder="e.g. drivername@ybl"
                          value={withdrawUpi}
                          onChange={(e) => setWithdrawUpi(e.target.value)}
                          className="w-full px-3 py-2 bg-stone-50 dark:bg-stone-700 border border-stone-200 dark:border-stone-600 rounded-xl text-xs focus:outline-none dark:text-white"
                        />
                      </div>
                      <button
                        type="submit"
                        className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-sm transition-all active:scale-[0.98]"
                      >
                        Initiate Instant Withdrawal
                      </button>
                    </form>
                  </div>
                </div>
              )}

              {/* TAB 4: PROFILE & PREFERENCES */}
              {activeTab === 'profile' && (
                <div className="flex-grow p-4 space-y-4">
                  <h3 className="text-xs font-black text-stone-500 uppercase tracking-wide">
                    Settings & Profile
                  </h3>

                  {/* Toggle preferences panel */}
                  <div className="bg-white dark:bg-stone-800 rounded-2xl border border-stone-200 dark:border-stone-700 divide-y divide-stone-100 dark:divide-stone-700">
                    
                    {/* Hindi EN switcher */}
                    <div className="p-3.5 flex justify-between items-center text-xs">
                      <div className="space-y-0.5 font-bold">
                        <p className="text-stone-700 dark:text-stone-200 flex items-center gap-1.5">
                          <Globe className="w-4 h-4 text-stone-400" />
                          Language / भाषा
                        </p>
                      </div>
                      <div className="flex bg-stone-100 dark:bg-stone-700 p-1 rounded-xl">
                        <button
                          onClick={() => setLang('en')}
                          className={`px-3 py-1 text-[10px] font-extrabold rounded-lg transition-all ${
                            lang === 'en' ? 'bg-white dark:bg-stone-600 text-emerald-600 dark:text-white' : 'text-stone-500'
                          }`}
                        >
                          EN
                        </button>
                        <button
                          onClick={() => setLang('hi')}
                          className={`px-3 py-1 text-[10px] font-extrabold rounded-lg transition-all ${
                            lang === 'hi' ? 'bg-white dark:bg-stone-600 text-emerald-600 dark:text-white' : 'text-stone-500'
                          }`}
                        >
                          हिन्दी
                        </button>
                      </div>
                    </div>

                    {/* Dark mode switcher */}
                    <div className="p-3.5 flex justify-between items-center text-xs">
                      <div className="space-y-0.5 font-bold">
                        <p className="text-stone-700 dark:text-stone-200 flex items-center gap-1.5">
                          {darkMode ? <Moon className="w-4 h-4 text-emerald-500" /> : <Sun className="w-4 h-4 text-amber-500" />}
                          Dark Mode
                        </p>
                      </div>
                      <button
                        onClick={() => setDarkMode(!darkMode)}
                        className="w-12 h-6 bg-stone-100 dark:bg-stone-700 rounded-full p-1 relative transition-all"
                      >
                        <div className={`w-4 h-4 rounded-full bg-emerald-600 transition-all ${darkMode ? 'translate-x-6' : 'translate-x-0'}`} />
                      </button>
                    </div>

                    <div
                      onClick={() => setIsLoggedIn(false)}
                      className="p-3.5 flex justify-between items-center text-xs text-red-500 hover:bg-red-50/50 cursor-pointer font-bold"
                    >
                      <span className="flex items-center gap-1.5">
                        <LogOut className="w-4 h-4" />
                        Log out Driver Portal
                      </span>
                    </div>

                  </div>
                </div>
              )}
            </>
          )}

        </div>
      )}

      {/* Tab bar (when logged in and not active ride) */}
      {isLoggedIn && !activeRide && (
        <div className="absolute bottom-0 inset-x-0 bg-white dark:bg-stone-800 border-t border-stone-200/80 dark:border-stone-700 py-2.5 px-4 flex justify-between items-center z-30 select-none">
          {[
            { id: 'dashboard', icon: Navigation2, label: 'Drive' },
            { id: 'history', icon: Clock, label: 'Rides' },
            { id: 'wallet', icon: Wallet, label: 'Wallet' },
            { id: 'profile', icon: Settings, label: 'Profile' },
          ].map((tab) => {
            const isSel = activeTab === tab.id;
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex flex-col items-center gap-0.5 justify-center flex-grow transition-all duration-150 ${
                  isSel ? 'text-emerald-600 dark:text-emerald-400 scale-105' : 'text-stone-400 hover:text-stone-500'
                }`}
              >
                <Icon className="w-4.5 h-4.5" />
                <span className="text-[8px] font-bold tracking-tight">{tab.label}</span>
              </button>
            );
          })}
        </div>
      )}

    </div>
  );
};
