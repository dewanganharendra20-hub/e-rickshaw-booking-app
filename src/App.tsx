import React, { useState, useEffect } from 'react';
import {
  Smartphone,
  ShieldCheck,
  Globe,
  Sun,
  Moon,
  Info,
  CheckCircle,
  TrendingUp,
  Award,
  BookOpen,
  LayoutGrid,
  MapPin,
  Sparkles
} from 'lucide-react';
import { CustomerApp } from './components/CustomerApp';
import { DriverApp } from './components/DriverApp';
import { AdminPanel } from './components/AdminPanel';
import {
  initialDrivers,
  initialCoupons,
  initialNotifications,
  initialTransactions,
  mockLocations
} from './data/mockData';
import { Ride, Driver, Coupon, Notification, Transaction, LocationSuggestion, ChatMessage } from './types';
import { translations } from './data/translations';

export default function App() {
  // Global simulation states
  const [drivers, setDrivers] = useState<Driver[]>(initialDrivers);
  const [coupons, setCoupons] = useState<Coupon[]>(initialCoupons);
  const [notifications, setNotifications] = useState<Notification[]>(initialNotifications);
  
  // Shared Active Ride state
  const [activeRide, setActiveRide] = useState<Ride | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  
  // Customer personal ledger & wallet
  const [walletBalance, setWalletBalance] = useState<number>(320.00);
  const [transactions, setTransactions] = useState<Transaction[]>(initialTransactions);
  const [totalPlatformEarnings, setTotalPlatformEarnings] = useState<number>(1450);

  // Layout View mode state
  const [workspaceMode, setWorkspaceMode] = useState<'grid' | 'customer' | 'driver' | 'admin'>('grid');
  
  // System preferences
  const [globalLang, setGlobalLang] = useState<'en' | 'hi'>('en');
  const [globalDarkMode, setGlobalDarkMode] = useState<boolean>(false);

  const t = translations[globalLang];

  // Tick timer loop for simulating vehicle movement and ride progress
  useEffect(() => {
    let timerId: any;
    
    if (activeRide && activeRide.status !== 'idle' && activeRide.status !== 'searching' && activeRide.status !== 'completed' && activeRide.status !== 'cancelled') {
      timerId = setInterval(() => {
        setActiveRide((prevRide) => {
          if (!prevRide) return null;
          
          const currentProgress = prevRide.pathProgress || 0;
          
          if (currentProgress >= 1.0) {
            // Reached destination segment
            if (prevRide.status === 'accepted') {
              // Driver has arrived at pickup point!
              // Send an automated driver chat message
              const systemMsg: ChatMessage = {
                id: `msg_sys_${Date.now()}`,
                sender: 'driver',
                text: "I have arrived at your pickup location! Please stand nearby.",
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              };
              setChatMessages((msgs) => [...msgs, systemMsg]);
              
              return {
                ...prevRide,
                status: 'arriving',
                eta: 0,
                pathProgress: 1.0,
              };
            }
            return prevRide; // Await driver to trigger next action manually
          }
          
          // Increment progress smoothly
          // Speed up simulation: 10% progress per second
          const newProgress = Math.min(1.0, currentProgress + 0.1);
          
          // Compute a dynamic mock ETA
          const remainingMins = prevRide.status === 'started'
            ? Math.max(1, Math.round((1 - newProgress) * 5))
            : Math.max(1, Math.round((1 - newProgress) * 3));
            
          return {
            ...prevRide,
            pathProgress: newProgress,
            eta: remainingMins,
          };
        });
      }, 1200);
    }

    return () => {
      if (timerId) clearInterval(timerId);
    };
  }, [activeRide?.status]);

  // Synchronize driver coordinates moving based on active ride progress
  useEffect(() => {
    if (activeRide && activeRide.status !== 'idle' && activeRide.status !== 'completed' && activeRide.status !== 'cancelled') {
      const prog = activeRide.pathProgress || 0;
      const start = activeRide.status === 'started' ? activeRide.startCoords : (drivers.find(d => d.id === activeRide.driverId)?.currentCoords || [45, 48]);
      const end = activeRide.status === 'started' ? activeRide.endCoords : activeRide.startCoords;
      
      const x = start[0] + (end[0] - start[0]) * prog;
      const y = start[1] + (end[1] - start[1]) * prog;

      setDrivers((prevDrivers) =>
        prevDrivers.map((d) =>
          d.id === activeRide.driverId
            ? { ...d, currentCoords: [parseFloat(x.toFixed(1)), parseFloat(y.toFixed(1))] }
            : d
        )
      );
    }
  }, [activeRide?.pathProgress]);

  // Find assigned driver details helper
  const activeDriverDetails = activeRide?.driverId
    ? drivers.find(d => d.id === activeRide.driverId) || null
    : null;

  // WORKFLOW 1: Customer books ride
  const handleCustomerBookRide = (
    pickup: LocationSuggestion,
    dest: LocationSuggestion,
    fare: number,
    paymentMethod: string,
    couponCode?: string
  ) => {
    const newRide: Ride = {
      id: `ride_${Date.now().toString().substring(6)}`,
      customerId: "cust_1",
      customerName: "Siddharth Sen",
      customerPhone: "9876543210",
      pickup: pickup.name,
      destination: dest.name,
      fare: fare,
      status: 'searching', // Initiates matchmaking search alert
      paymentMethod: paymentMethod,
      timestamp: new Date().toISOString(),
      eta: 4,
      startCoords: pickup.coords,
      endCoords: dest.coords,
      pathProgress: 0,
      couponApplied: couponCode,
    };
    
    // Clear chat
    setChatMessages([
      {
        id: "msg_init",
        sender: 'system',
        text: "E-Rickshaw Booking Requested. Finding nearest drivers...",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      }
    ]);
    setActiveRide(newRide);
  };

  // WORKFLOW 2: Cancel Ride
  const handleCancelRide = () => {
    setActiveRide(null);
    setChatMessages([]);
  };

  // WORKFLOW 3: Driver accepts Ride Request
  const handleDriverAcceptRide = () => {
    if (!activeRide) return;
    
    // Assign Rajesh Kumar (drv_1) as the default nearest eco driver
    const assignedDriver = drivers.find(d => d.status === 'online') || drivers[0];
    
    setActiveRide((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        status: 'accepted',
        driverId: assignedDriver.id,
        driverName: assignedDriver.name,
        driverPhone: assignedDriver.phone,
        eta: 3,
        pathProgress: 0,
      };
    });

    setChatMessages((prev) => [
      ...prev,
      {
        id: `msg_acc_${Date.now()}`,
        sender: 'system',
        text: `Eco Driver ${assignedDriver.name} has accepted your request and is arriving!`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      }
    ]);
  };

  // WORKFLOW 4: Driver rejects request
  const handleDriverRejectRide = () => {
    // Simulated: Just search again or show alert
    alert("Driver rejected the request. Auto-searching for another available driver...");
    // Auto-accept after 2 seconds by next driver
    setTimeout(() => {
      handleDriverAcceptRide();
    }, 2000);
  };

  // WORKFLOW 5: Driver moves ride through stages
  const handleAdvanceRideStage = () => {
    if (!activeRide) return;

    if (activeRide.status === 'accepted') {
      // Fast forward arrived
      setActiveRide(prev => prev ? { ...prev, status: 'arriving', pathProgress: 1.0, eta: 0 } : null);
    } else if (activeRide.status === 'arriving') {
      // Start Ride
      setActiveRide(prev => prev ? { ...prev, status: 'started', pathProgress: 0.0, eta: 5 } : null);
      setChatMessages(prev => [
        ...prev,
        {
          id: `msg_started_${Date.now()}`,
          sender: 'system',
          text: "Ride started! Keep safe inside the eco-cabin. Share live tracking with family.",
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        }
      ]);
    } else if (activeRide.status === 'started') {
      // Complete Ride
      setActiveRide(prev => prev ? { ...prev, status: 'completed', eta: 0 } : null);
      
      // Update ledger based on payment
      const fareAmount = activeRide.fare;
      
      // Deduct from wallet if wallet selected
      if (activeRide.paymentMethod === 'wallet') {
        setWalletBalance(prev => Math.max(0, prev - fareAmount));
        const newTx: Transaction = {
          id: `tx_${Date.now().toString().substring(8)}`,
          amount: fareAmount,
          type: 'debit',
          description: `Paid for Ride from ${activeRide.pickup.substring(0,15)}...`,
          descriptionHi: `${activeRide.pickup.substring(0,12)}... से यात्रा का भुगतान`,
          timestamp: new Date().toISOString()
        };
        setTransactions(prev => [newTx, ...prev]);
      } else {
        // Cash or UPI payment
        const newTx: Transaction = {
          id: `tx_${Date.now().toString().substring(8)}`,
          amount: fareAmount,
          type: 'debit',
          description: `Ride complete via ${activeRide.paymentMethod.toUpperCase()}`,
          descriptionHi: `${activeRide.paymentMethod.toUpperCase()} के माध्यम से यात्रा पूरी हुई`,
          timestamp: new Date().toISOString()
        };
        setTransactions(prev => [newTx, ...prev]);
      }

      // Update platforms metrics
      setTotalPlatformEarnings(prev => prev + fareAmount);
      
      // Update driver earnings & wallet balance
      setDrivers(prevDrivers =>
        prevDrivers.map(d =>
          d.id === activeRide.driverId
            ? {
                ...d,
                walletBalance: d.walletBalance + fareAmount * 0.9,
                earningsToday: d.earningsToday + fareAmount * 0.9,
                totalRides: d.totalRides + 1,
              }
            : d
        )
      );
    }
  };

  // WORKFLOW 6: Customer submits review & closes receipt
  const handleRateRide = (rating: number, review: string) => {
    if (!activeRide) return;
    
    // Update driver ratings
    setDrivers(prev =>
      prev.map(d => {
        if (d.id === activeRide.driverId) {
          const totalRatingPoints = d.rating * d.totalRides + rating;
          const newRating = parseFloat((totalRatingPoints / (d.totalRides + 1)).toFixed(1));
          return {
            ...d,
            rating: newRating,
          };
        }
        return d;
      })
    );

    // Clear active ride
    setActiveRide(null);
    setChatMessages([]);
  };

  // WORKFLOW 7: Load funds into wallet
  const handleAddWalletFunds = (amount: number, method: string) => {
    setWalletBalance(prev => prev + amount);
    const newTx: Transaction = {
      id: `tx_cred_${Date.now().toString().substring(8)}`,
      amount: amount,
      type: 'credit',
      description: `Loaded money via ${method}`,
      descriptionHi: `${method} के माध्यम से पैसे जोड़े गए`,
      timestamp: new Date().toISOString()
    };
    setTransactions(prev => [newTx, ...prev]);
  };

  // WORKFLOW 8: Toggle Favorite Driver
  const handleToggleFavoriteDriver = (driverId: string) => {
    setDrivers(prev =>
      prev.map(d => (d.id === driverId ? { ...d, isFavorite: !d.isFavorite } : d))
    );
  };

  // WORKFLOW 9: Chat messaging
  const handleSendChatMessage = (text: string, sender: 'customer' | 'driver' = 'customer') => {
    const newMsg: ChatMessage = {
      id: `msg_${Date.now()}`,
      sender: sender,
      text: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setChatMessages((prev) => [...prev, newMsg]);

    // Simulated Auto response helper for customer messages
    if (sender === 'customer') {
      setTimeout(() => {
        const responses = [
          "Yes, I am heading towards you.",
          "Ok, copy that.",
          "Traffic is clear, arriving in 1 min.",
          "Thank you for booking battery-powered ride!"
        ];
        const randomRes = responses[Math.floor(Math.random() * responses.length)];
        const drvMsg: ChatMessage = {
          id: `msg_drv_${Date.now()}`,
          sender: 'driver',
          text: randomRes,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        setChatMessages((prev) => [...prev, drvMsg]);
      }, 3000);
    }
  };

  // WORKFLOW 10: Toggle Online Status
  const handleToggleOnlineStatus = () => {
    setDrivers((prev) =>
      prev.map((d) => (d.id === 'drv_1' ? { ...d, status: d.status === 'online' ? 'offline' : 'online' } : d))
    );
  };

  // WORKFLOW 11: Admin Approves Driver
  const handleAdminApproveDriver = (id: string) => {
    setDrivers((prev) =>
      prev.map((d) => (d.id === id ? { ...d, approved: true } : d))
    );
  };

  // WORKFLOW 12: Admin Bans/Unbans Customer
  const handleAdminBanCustomer = (id: string, isBanned: boolean) => {
    alert("Simulated Customer access status toggled successfully!");
  };

  // WORKFLOW 13: Coupons CRUD
  const handleCreateCoupon = (coupon: Coupon) => {
    setCoupons((prev) => [coupon, ...prev]);
  };

  const handleDeleteCoupon = (code: string) => {
    setCoupons((prev) => prev.filter((c) => c.code !== code));
  };

  // WORKFLOW 14: Send Broadcast push notification
  const handleSendBroadcast = (title: string, titleHi: string, body: string, bodyHi: string) => {
    const newNotif: Notification = {
      id: `not_${Date.now()}`,
      title,
      titleHi,
      body,
      bodyHi,
      time: "Just now",
      type: "system"
    };
    setNotifications((prev) => [newNotif, ...prev]);
  };

  // SOS button mock
  const handleTriggerSOS = () => {
    // Generate automated emergency SMS simulation
    console.log("SOS Alert Broadcasted!");
  };

  // Share ride details mock
  const handleShareRideDetails = () => {
    navigator.clipboard.writeText(`https://ais-pre-tudyyvjoa7f3pvdycyr4tu.run.app/live-tracking/${activeRide?.id}`);
  };

  // Driver Withdraw money from wallet
  const handleWithdrawEarnings = (amount: number, upi: string) => {
    setDrivers(prev =>
      prev.map(d => (d.id === 'drv_1' ? { ...d, walletBalance: d.walletBalance - amount } : d))
    );
  };

  return (
    <div className={`min-h-screen bg-stone-100 dark:bg-stone-950 font-sans transition-colors duration-300 pb-12 flex flex-col ${globalDarkMode ? 'dark text-white' : 'text-stone-900'}`}>
      
      {/* 1. Global Navigation Navbar */}
      <nav className="bg-white dark:bg-stone-900 border-b border-stone-200 dark:border-stone-800 shadow-xs px-6 py-4 select-none sticky top-0 z-30 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-emerald-600 rounded-2xl flex items-center justify-center text-white shadow-md shadow-emerald-500/10">
            <svg viewBox="0 0 24 24" className="w-6 h-6 fill-current">
              <path d="M19 13H5v-2h14v2zm-2-7H7V4h10v2zm-2 11c0 1.1-.9 2-2 2s-2-.9-2-2 .9-2 2-2 2 .9 2 2zm-8 0c0 1.1-.9 2-2 2s-2-.9-2-2 .9-2 2-2 2 .9 2 2zM12 2C6.5 2 2 6.5 2 12s4.5 10 10 10 10-4.5 10-10S17.5 2 12 2zm0 18c-4.4 0-8-3.6-8-8s3.6-8 8-8 8 3.6 8 8-3.6 8-8 8z" />
            </svg>
          </div>
          <div>
            <h1 className="text-lg font-black tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-emerald-600 to-teal-500 dark:from-emerald-400 dark:to-teal-300">
              {t.appName}
            </h1>
            <p className="text-[10px] text-stone-400 font-bold tracking-wider uppercase leading-none mt-0.5">Ecosystem Dispatch Simulator</p>
          </div>
        </div>

        {/* Global Workspace layout toggler */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Layout switches */}
          <div className="flex bg-stone-100 dark:bg-stone-800 p-1 rounded-xl text-xs font-bold gap-1 border border-stone-200 dark:border-stone-700">
            <button
              onClick={() => setWorkspaceMode('grid')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg transition-all ${
                workspaceMode === 'grid'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-stone-500 hover:text-stone-700 dark:text-stone-400'
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
              <span>Multi-Device Simulation Grid</span>
            </button>
            <button
              onClick={() => setWorkspaceMode('customer')}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg transition-all ${
                workspaceMode === 'customer'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-stone-500 hover:text-stone-700 dark:text-stone-400'
              }`}
            >
              <Smartphone className="w-4 h-4" />
              <span>Customer Mobile Only</span>
            </button>
            <button
              onClick={() => setWorkspaceMode('driver')}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg transition-all ${
                workspaceMode === 'driver'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-stone-500 hover:text-stone-700 dark:text-stone-400'
              }`}
            >
              <Smartphone className="w-4 h-4" />
              <span>Driver Mobile Only</span>
            </button>
            <button
              onClick={() => setWorkspaceMode('admin')}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg transition-all ${
                workspaceMode === 'admin'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-stone-500 hover:text-stone-700 dark:text-stone-400'
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Admin Web Portal Only</span>
            </button>
          </div>

          {/* Quick Lang Switch */}
          <button
            onClick={() => setGlobalLang(globalLang === 'en' ? 'hi' : 'en')}
            className="p-2.5 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-950 text-stone-600 hover:text-stone-800 dark:text-stone-300 dark:hover:text-stone-100 flex items-center justify-center gap-1.5 text-xs font-bold transition-all shadow-sm"
            title="Switch Language globally"
          >
            <Globe className="w-4.5 h-4.5 text-emerald-600" />
            <span>{globalLang === 'en' ? 'HI' : 'EN'}</span>
          </button>

          {/* Dark Mode switcher */}
          <button
            onClick={() => setGlobalDarkMode(!globalDarkMode)}
            className="p-2.5 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-950 text-stone-600 hover:text-stone-800 dark:text-stone-300 dark:hover:text-stone-100 flex items-center justify-center transition-all shadow-sm"
            title="Toggle theme globally"
          >
            {globalDarkMode ? <Sun className="w-4.5 h-4.5 text-amber-500" /> : <Moon className="w-4.5 h-4.5 text-emerald-600" />}
          </button>
        </div>
      </nav>

      {/* 2. Interactive System Simulator guide/watermark block */}
      <div className="max-w-7xl mx-auto px-6 pt-6 w-full select-none">
        <div className="bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-500/20 rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-emerald-500/10 rounded-xl text-emerald-600 dark:text-emerald-400 mt-0.5 shrink-0">
              <Sparkles className="w-5 h-5 animate-pulse" />
            </div>
            <div className="space-y-0.5">
              <h4 className="font-extrabold text-xs text-emerald-800 dark:text-emerald-400 uppercase tracking-wide">
                Interactive State-Synced Sandbox
              </h4>
              <p className="text-[11px] text-stone-600 dark:text-stone-400 leading-normal max-w-2xl">
                This is a fully synchronized simulation. Selecting <strong>Connaught Place</strong> to <strong>India Gate</strong> and tapping <strong>"Book Now"</strong> on the Customer Mobile immediately triggers a ringing alarm popup on the Driver's mobile, which then registers earnings directly inside the Admin Dashboard. Try switching views or interacting across devices!
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2.5 font-mono text-[9px] font-black tracking-tight bg-emerald-100 dark:bg-emerald-900/40 px-3 py-2 rounded-xl text-emerald-800 dark:text-emerald-300">
            <span className="flex items-center gap-1">🟢 Sync Status: ACTIVE</span>
            <span className="opacity-40">|</span>
            <span className="flex items-center gap-1">⚡ Battery Power: 100%</span>
          </div>
        </div>
      </div>

      {/* 3. Grid Workspace Simulator View */}
      <main className="max-w-7xl mx-auto px-6 pt-6 flex-grow w-full">
        {workspaceMode === 'grid' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Customer Device Emulator column */}
            <div className="lg:col-span-4 flex flex-col items-center">
              <div className="mb-2 flex items-center gap-1.5 font-sans font-bold text-xs text-stone-500">
                <Smartphone className="w-4 h-4 text-emerald-600" />
                <span>CUSTOMER SCREEN EMULATOR</span>
              </div>
              <CustomerApp
                lang={globalLang}
                setLang={setGlobalLang}
                darkMode={globalDarkMode}
                setDarkMode={setGlobalDarkMode}
                activeRide={activeRide}
                bookRide={handleCustomerBookRide}
                cancelRide={handleCancelRide}
                rateRide={handleRateRide}
                walletBalance={walletBalance}
                addWalletFunds={handleAddWalletFunds}
                transactions={transactions}
                notifications={notifications}
                coupons={coupons}
                drivers={drivers}
                toggleFavoriteDriver={handleToggleFavoriteDriver}
                activeDriverDetails={activeDriverDetails}
                chatMessages={chatMessages}
                sendChatMessage={(txt) => handleSendChatMessage(txt, 'customer')}
                triggerSOS={handleTriggerSOS}
                shareRideDetails={handleShareRideDetails}
              />
            </div>

            {/* Driver Device Emulator column */}
            <div className="lg:col-span-4 flex flex-col items-center">
              <div className="mb-2 flex items-center gap-1.5 font-sans font-bold text-xs text-stone-500">
                <Smartphone className="w-4 h-4 text-emerald-600" />
                <span>DRIVER SCREEN EMULATOR (RAJESH KUMAR)</span>
              </div>
              <DriverApp
                lang={globalLang}
                setLang={setGlobalLang}
                darkMode={globalDarkMode}
                setDarkMode={setGlobalDarkMode}
                activeRide={activeRide}
                driverState={drivers.find(d => d.id === 'drv_1') || null}
                toggleOnlineStatus={handleToggleOnlineStatus}
                acceptRideRequest={handleDriverAcceptRide}
                rejectRideRequest={handleDriverRejectRide}
                advanceRideStage={handleAdvanceRideStage}
                chatMessages={chatMessages}
                sendChatMessage={(txt) => handleSendChatMessage(txt, 'driver')}
                withdrawEarnings={handleWithdrawEarnings}
              />
            </div>

            {/* Admin Dashboard Console (Widescreen) */}
            <div className="lg:col-span-4 xl:col-span-4 w-full self-stretch min-h-[780px]">
              <div className="mb-2 flex items-center gap-1.5 font-sans font-bold text-xs text-stone-500">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>CENTRAL COMPLIANCE PANEL</span>
              </div>
              <AdminPanel
                drivers={drivers}
                approveDriver={handleAdminApproveDriver}
                banCustomer={handleAdminBanCustomer}
                activeRides={activeRide ? [activeRide] : []}
                coupons={coupons}
                createCoupon={handleCreateCoupon}
                deleteCoupon={handleDeleteCoupon}
                sendBroadcastNotification={handleSendBroadcast}
                totalEarnings={totalPlatformEarnings}
              />
            </div>

          </div>
        ) : (
          /* Focused single view role presentation modes */
          <div className="w-full flex justify-center py-6">
            {workspaceMode === 'customer' && (
              <CustomerApp
                lang={globalLang}
                setLang={setGlobalLang}
                darkMode={globalDarkMode}
                setDarkMode={setGlobalDarkMode}
                activeRide={activeRide}
                bookRide={handleCustomerBookRide}
                cancelRide={handleCancelRide}
                rateRide={handleRateRide}
                walletBalance={walletBalance}
                addWalletFunds={handleAddWalletFunds}
                transactions={transactions}
                notifications={notifications}
                coupons={coupons}
                drivers={drivers}
                toggleFavoriteDriver={handleToggleFavoriteDriver}
                activeDriverDetails={activeDriverDetails}
                chatMessages={chatMessages}
                sendChatMessage={(txt) => handleSendChatMessage(txt, 'customer')}
                triggerSOS={handleTriggerSOS}
                shareRideDetails={handleShareRideDetails}
              />
            )}

            {workspaceMode === 'driver' && (
              <DriverApp
                lang={globalLang}
                setLang={setGlobalLang}
                darkMode={globalDarkMode}
                setDarkMode={setGlobalDarkMode}
                activeRide={activeRide}
                driverState={drivers.find(d => d.id === 'drv_1') || null}
                toggleOnlineStatus={handleToggleOnlineStatus}
                acceptRideRequest={handleDriverAcceptRide}
                rejectRideRequest={handleDriverRejectRide}
                advanceRideStage={handleAdvanceRideStage}
                chatMessages={chatMessages}
                sendChatMessage={(txt) => handleSendChatMessage(txt, 'driver')}
                withdrawEarnings={handleWithdrawEarnings}
              />
            )}

            {workspaceMode === 'admin' && (
              <div className="w-full max-w-5xl h-[780px]">
                <AdminPanel
                  drivers={drivers}
                  approveDriver={handleAdminApproveDriver}
                  banCustomer={handleAdminBanCustomer}
                  activeRides={activeRide ? [activeRide] : []}
                  coupons={coupons}
                  createCoupon={handleCreateCoupon}
                  deleteCoupon={handleDeleteCoupon}
                  sendBroadcastNotification={handleSendBroadcast}
                  totalEarnings={totalPlatformEarnings}
                />
              </div>
            )}
          </div>
        )}
      </main>

    </div>
  );
}
