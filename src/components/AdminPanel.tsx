import React, { useState } from 'react';
import {
  Users,
  ShieldAlert,
  Percent,
  Bell,
  BarChart3,
  TrendingUp,
  Clock,
  Check,
  X,
  Plus,
  Trash2,
  DollarSign,
  UserCheck,
  Truck,
  Activity
} from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { Driver, Coupon, Ride, Notification } from '../types';

interface AdminPanelProps {
  drivers: Driver[];
  approveDriver: (id: string) => void;
  banCustomer: (id: string, isBanned: boolean) => void;
  activeRides: Ride[];
  coupons: Coupon[];
  createCoupon: (coupon: Coupon) => void;
  deleteCoupon: (code: string) => void;
  sendBroadcastNotification: (title: string, titleHi: string, body: string, bodyHi: string) => void;
  totalEarnings: number;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  drivers,
  approveDriver,
  banCustomer,
  activeRides,
  coupons,
  createCoupon,
  deleteCoupon,
  sendBroadcastNotification,
  totalEarnings,
}) => {
  // Coupon creation state
  const [newCode, setNewCode] = useState('');
  const [newDiscount, setNewDiscount] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newDescHi, setNewDescHi] = useState('');
  const [newMinFare, setNewMinFare] = useState('');

  // Notification broadcast state
  const [notifTitle, setNotifTitle] = useState('');
  const [notifTitleHi, setNotifTitleHi] = useState('');
  const [notifBody, setNotifBody] = useState('');
  const [notifBodyHi, setNotifBodyHi] = useState('');

  // Dashboard Tab active state
  const [adminTab, setAdminTab] = useState<'overview' | 'drivers' | 'coupons' | 'notifications'>('overview');

  // Static chart data for Admin
  const platformRevenueData = [
    { name: 'Week 1', revenue: 1500, trips: 45 },
    { name: 'Week 2', revenue: 2100, trips: 60 },
    { name: 'Week 3', revenue: 1800, trips: 52 },
    { name: 'Week 4', revenue: 2900, trips: 85 },
    { name: 'Week 5', revenue: 3400, trips: 104 },
  ];

  const peakDemandData = [
    { hour: '08:00 AM', rides: 42 },
    { hour: '11:00 AM', rides: 18 },
    { hour: '02:00 PM', rides: 25 },
    { hour: '05:00 PM', rides: 56 },
    { hour: '08:00 PM', rides: 68 },
    { hour: '11:00 PM', rides: 15 },
  ];

  const handleCreateCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCode || !newDiscount) return;
    const item: Coupon = {
      code: newCode.toUpperCase().replace(/\s+/g, ''),
      discount: parseFloat(newDiscount),
      description: newDesc || `₹${newDiscount} savings coupon`,
      descriptionHi: newDescHi || `₹${newDiscount} की छूट का कूपन`,
      minFare: parseFloat(newMinFare) || 50,
      isActive: true,
    };
    createCoupon(item);
    setNewCode('');
    setNewDiscount('');
    setNewDesc('');
    setNewDescHi('');
    setNewMinFare('');
    alert(`Success: Promo code "${item.code}" is now active in the platform!`);
  };

  const handleSendNotification = (e: React.FormEvent) => {
    e.preventDefault();
    if (!notifTitle || !notifBody) return;
    sendBroadcastNotification(
      notifTitle,
      notifTitleHi || notifTitle,
      notifBody,
      notifBodyHi || notifBody
    );
    setNotifTitle('');
    setNotifTitleHi('');
    setNotifBody('');
    setNotifBodyHi('');
    alert("Broadcasting push notification to all simulated devices!");
  };

  const commCollected = totalEarnings * 0.1;

  return (
    <div className="w-full h-full bg-stone-900 border border-stone-800 rounded-3xl overflow-hidden shadow-2xl flex flex-col font-sans text-stone-100">
      
      {/* 1. Header Area */}
      <div className="bg-[#1C1E22] p-5 border-b border-stone-800/80 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-ping" />
            <h2 className="text-base font-black tracking-tight flex items-center gap-2">
              🌿 <span className="bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-teal-300">E-Rickshaw System Admin Console</span>
            </h2>
          </div>
          <p className="text-[10px] text-stone-400 mt-0.5">Real-time dispatcher audit, commission reports, and compliance dashboards.</p>
        </div>

        {/* Tab triggers */}
        <div className="flex bg-stone-800 p-1 rounded-xl text-xs font-bold gap-1 shrink-0 border border-stone-700">
          {[
            { id: 'overview', icon: BarChart3, label: 'Dashboard' },
            { id: 'drivers', icon: Truck, label: 'Drivers & Customers' },
            { id: 'coupons', icon: Percent, label: 'Coupons & Deals' },
            { id: 'notifications', icon: Bell, label: 'Notifications Hub' },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setAdminTab(tab.id as any)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg transition-all ${
                  adminTab === tab.id
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-stone-400 hover:text-stone-200'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Main Analytics Workspace */}
      <div className="flex-grow p-6 overflow-y-auto space-y-6">

        {adminTab === 'overview' && (
          <>
            {/* Widget Cards Metrics */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              
              {/* Earnings */}
              <div className="bg-[#24262B] p-4 rounded-2xl border border-stone-800 flex items-center justify-between shadow-sm">
                <div className="space-y-1">
                  <p className="text-[10px] text-stone-400 font-bold uppercase">Platform Volume</p>
                  <h3 className="text-xl font-black font-mono">₹{totalEarnings}</h3>
                </div>
                <div className="w-10 h-10 bg-emerald-950 text-emerald-400 rounded-xl flex items-center justify-center">
                  <DollarSign className="w-5 h-5" />
                </div>
              </div>

              {/* Commission */}
              <div className="bg-[#24262B] p-4 rounded-2xl border border-stone-800 flex items-center justify-between shadow-sm">
                <div className="space-y-1">
                  <p className="text-[10px] text-stone-400 font-bold uppercase">Revenue Collected (10%)</p>
                  <h3 className="text-xl font-black font-mono text-emerald-400">₹{commCollected.toFixed(1)}</h3>
                </div>
                <div className="w-10 h-10 bg-[#1D322B] text-emerald-400 rounded-xl flex items-center justify-center">
                  <TrendingUp className="w-5 h-5" />
                </div>
              </div>

              {/* Active Drivers */}
              <div className="bg-[#24262B] p-4 rounded-2xl border border-stone-800 flex items-center justify-between shadow-sm">
                <div className="space-y-1">
                  <p className="text-[10px] text-stone-400 font-bold uppercase">Online Fleet Drivers</p>
                  <h3 className="text-xl font-black font-mono">
                    {drivers.filter(d => d.status === 'online').length} <span className="text-[10px] text-stone-500">/ {drivers.length}</span>
                  </h3>
                </div>
                <div className="w-10 h-10 bg-blue-950 text-blue-400 rounded-xl flex items-center justify-center">
                  <Truck className="w-5 h-5" />
                </div>
              </div>

              {/* Live Bookings */}
              <div className="bg-[#24262B] p-4 rounded-2xl border border-stone-800 flex items-center justify-between shadow-sm">
                <div className="space-y-1">
                  <p className="text-[10px] text-stone-400 font-bold uppercase">Simulated Rides Tracked</p>
                  <h3 className="text-xl font-black font-mono">
                    {activeRides.filter(r => r.status !== 'completed' && r.status !== 'cancelled').length}
                  </h3>
                </div>
                <div className="w-10 h-10 bg-purple-950 text-purple-400 rounded-xl flex items-center justify-center">
                  <Activity className="w-5 h-5 animate-pulse" />
                </div>
              </div>

            </div>

            {/* Platform Analytics Charts Area */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* Earnings Trend area chart */}
              <div className="bg-[#24262B] p-5 rounded-2xl border border-stone-800 space-y-3">
                <h3 className="text-xs font-black tracking-wide uppercase text-stone-400">Platform Revenue Trend</h3>
                <div className="h-48 text-[9px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={platformRevenueData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#2C2F36" />
                      <XAxis dataKey="name" stroke="#A8A29E" />
                      <YAxis stroke="#A8A29E" />
                      <Tooltip contentStyle={{ backgroundColor: '#1C1E22', borderColor: '#2C2F36' }} />
                      <Area type="monotone" dataKey="revenue" stroke="#10B981" fillOpacity={0.3} fill="#10B981" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Peak demand hours bar chart */}
              <div className="bg-[#24262B] p-5 rounded-2xl border border-stone-800 space-y-3">
                <h3 className="text-xs font-black tracking-wide uppercase text-stone-400">Peak Demand Hourly Traffic</h3>
                <div className="h-48 text-[9px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={peakDemandData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#2C2F36" />
                      <XAxis dataKey="hour" stroke="#A8A29E" />
                      <YAxis stroke="#A8A29E" />
                      <Tooltip contentStyle={{ backgroundColor: '#1C1E22', borderColor: '#2C2F36' }} />
                      <Bar dataKey="rides" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

            </div>

            {/* Real-time Simulated Dispatch Log monitoring */}
            <div className="bg-[#24262B] p-5 rounded-2xl border border-stone-800 space-y-3">
              <div className="flex justify-between items-center pb-2 border-b border-stone-800">
                <h3 className="text-xs font-black tracking-wide uppercase text-stone-400 flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-emerald-500 animate-spin" />
                  Live Dispatch Monitoring Feed
                </h3>
                <span className="text-[10px] text-stone-500 font-mono font-bold">Autopilot Active</span>
              </div>

              <div className="space-y-2 max-h-40 overflow-y-auto divide-y divide-stone-800/40 text-xs">
                {activeRides.length === 0 ? (
                  <p className="text-stone-500 py-3 text-center">No active bookings initiated yet. Book rides on the customer app phone!</p>
                ) : (
                  activeRides.map((ride) => (
                    <div key={ride.id} className="pt-2.5 flex justify-between items-center">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-stone-300">Ride #{ride.id.substring(4, 8)}</span>
                          <span className={`text-[9px] px-2 py-0.2 rounded-full font-bold uppercase ${
                            ride.status === 'completed' ? 'bg-emerald-950/50 text-emerald-400' :
                            ride.status === 'searching' ? 'bg-amber-950/50 text-amber-400' :
                            'bg-blue-950/50 text-blue-400'
                          }`}>
                            {ride.status}
                          </span>
                        </div>
                        <p className="text-[10px] text-stone-500 mt-1">
                          Pass: <strong className="text-stone-400">{ride.customerName}</strong> → Pickup: <strong className="text-stone-400">{ride.pickup}</strong>
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold font-mono text-emerald-400">₹{ride.fare}</p>
                        <p className="text-[9px] text-stone-500 mt-0.5 uppercase">{ride.paymentMethod}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </>
        )}

        {adminTab === 'drivers' && (
          <div className="space-y-6">
            
            {/* 1. Manage Drivers Compliance and Approval Flow */}
            <div className="bg-[#24262B] p-5 rounded-2xl border border-stone-800 space-y-4">
              <h3 className="text-xs font-black tracking-wide uppercase text-stone-400">Drivers Verification & Approval Portal</h3>
              
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-stone-800 text-stone-500 font-bold uppercase text-[10px]">
                      <th className="pb-2.5">Driver</th>
                      <th className="pb-2.5">Vehicle Plate</th>
                      <th className="pb-2.5">Weekly Trips</th>
                      <th className="pb-2.5">Status</th>
                      <th className="pb-2.5">Compliance Verification</th>
                      <th className="pb-2.5 text-right">Verification Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-800/40">
                    {drivers.map((driver) => (
                      <tr key={driver.id} className="hover:bg-stone-800/30">
                        <td className="py-3 flex items-center gap-2">
                          <img src={driver.documentUrl} alt="doc" className="w-7 h-7 rounded-full object-cover" />
                          <div>
                            <p className="font-bold text-stone-300">{driver.name}</p>
                            <p className="text-[9px] text-stone-500">+91 {driver.phone}</p>
                          </div>
                        </td>
                        <td className="py-3 font-mono text-[10px] font-bold text-emerald-400">{driver.vehicleNumber}</td>
                        <td className="py-3 font-semibold text-stone-400">{driver.totalRides} rides</td>
                        <td className="py-3">
                          <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                            driver.status === 'online' ? 'bg-emerald-950 text-emerald-400' : 'bg-stone-800 text-stone-400'
                          }`}>
                            {driver.status}
                          </span>
                        </td>
                        <td className="py-3 text-[10px] text-stone-400 font-medium">
                          {driver.approved ? (
                            <span className="text-emerald-400 flex items-center gap-1 font-bold">
                              <Check className="w-4.5 h-4.5" /> Approved / Electric Permit Verified
                            </span>
                          ) : (
                            <span className="text-amber-500 flex items-center gap-1 font-bold">
                              ⚠️ Pending Documents Audit
                            </span>
                          )}
                        </td>
                        <td className="py-3 text-right">
                          {!driver.approved ? (
                            <button
                              onClick={() => approveDriver(driver.id)}
                              className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[10px] font-bold shadow-md shadow-emerald-500/15"
                            >
                              Verify & Approve
                            </button>
                          ) : (
                            <span className="text-stone-500 text-[10px] font-bold">Complete ✔</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* 2. Customer accounts ban/unban controls */}
            <div className="bg-[#24262B] p-5 rounded-2xl border border-stone-800 space-y-4">
              <h3 className="text-xs font-black tracking-wide uppercase text-stone-400">Customer Accounts Registry</h3>
              
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-stone-800 text-stone-500 font-bold uppercase text-[10px]">
                      <th className="pb-2.5">Customer Name</th>
                      <th className="pb-2.5">Device Identifier</th>
                      <th className="pb-2.5">Simulated Role</th>
                      <th className="pb-2.5">Security Status</th>
                      <th className="pb-2.5 text-right">Security Operations</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-800/40">
                    <tr className="hover:bg-stone-800/20">
                      <td className="py-3 flex items-center gap-2">
                        <div className="w-6 h-6 bg-emerald-950 text-emerald-400 rounded-full flex items-center justify-center font-bold">
                          C
                        </div>
                        <div>
                          <p className="font-bold text-stone-300">Customer User (Self)</p>
                          <p className="text-[9px] text-stone-500">Registered today</p>
                        </div>
                      </td>
                      <td className="py-3 font-mono text-[10px] text-stone-500">DEV_SIM_77AB</td>
                      <td className="py-3 text-stone-400">Rider / Passenger</td>
                      <td className="py-3">
                        <span className="bg-emerald-950 text-emerald-400 px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase">
                          ACTIVE
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        <button
                          onClick={() => alert("Simulated account ban successfully!")}
                          className="px-2 py-1 text-red-500 border border-red-500/30 hover:bg-red-950/20 rounded-lg text-[10px] font-bold"
                        >
                          Ban User
                        </button>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        )}

        {adminTab === 'coupons' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Create promo offer coupon coupon */}
            <div className="bg-[#24262B] p-5 rounded-2xl border border-stone-800 space-y-4">
              <h3 className="text-xs font-black tracking-wide uppercase text-stone-400">Launch New Promotional Offer</h3>
              
              <form onSubmit={handleCreateCoupon} className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] text-stone-500 font-bold block mb-1 uppercase">Coupon Code</label>
                    <input
                      type="text"
                      placeholder="e.g. MONSOON40"
                      value={newCode}
                      onChange={(e) => setNewCode(e.target.value)}
                      className="w-full px-3 py-2 bg-stone-900 border border-stone-800 rounded-xl text-xs font-bold focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-stone-500 font-bold block mb-1 uppercase">Discount (₹)</label>
                    <input
                      type="number"
                      placeholder="e.g. 40"
                      value={newDiscount}
                      onChange={(e) => setNewDiscount(e.target.value)}
                      className="w-full px-3 py-2 bg-stone-900 border border-stone-800 rounded-xl text-xs font-bold focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] text-stone-500 font-bold block mb-1 uppercase">Min Booking Amt (₹)</label>
                    <input
                      type="number"
                      placeholder="e.g. 80"
                      value={newMinFare}
                      onChange={(e) => setNewMinFare(e.target.value)}
                      className="w-full px-3 py-2 bg-stone-900 border border-stone-800 rounded-xl text-xs font-bold focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div />
                </div>

                <div>
                  <label className="text-[10px] text-stone-500 font-bold block mb-1 uppercase">Description (English)</label>
                  <input
                    type="text"
                    placeholder="e.g. Get ₹40 off on your next trip"
                    value={newDesc}
                    onChange={(e) => setNewDesc(e.target.value)}
                    className="w-full px-3 py-2 bg-stone-900 border border-stone-800 rounded-xl text-xs focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="text-[10px] text-stone-500 font-bold block mb-1 uppercase">Description (Hindi)</label>
                  <input
                    type="text"
                    placeholder="e.g. अपनी अगली सवारी पर ₹40 की छूट पाएं"
                    value={newDescHi}
                    onChange={(e) => setNewDescHi(e.target.value)}
                    className="w-full px-3 py-2 bg-stone-900 border border-stone-800 rounded-xl text-xs focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-black rounded-xl text-xs shadow-md shadow-emerald-500/10 transition-all flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  Deploy Coupon Code
                </button>
              </form>
            </div>

            {/* Coupons list */}
            <div className="bg-[#24262B] p-5 rounded-2xl border border-stone-800 space-y-4">
              <h3 className="text-xs font-black tracking-wide uppercase text-stone-400">Platform Active Coupon Codes</h3>
              
              <div className="space-y-3 max-h-[300px] overflow-y-auto">
                {coupons.map((coupon) => (
                  <div key={coupon.code} className="border border-stone-800 p-3.5 rounded-xl flex justify-between items-center bg-stone-900 text-xs">
                    <div className="space-y-1">
                      <span className="font-mono font-black bg-emerald-950 text-emerald-400 px-2.5 py-0.5 rounded text-[9px] tracking-wider">
                        {coupon.code}
                      </span>
                      <p className="font-bold text-stone-300 mt-1">{coupon.description}</p>
                      <p className="text-[9px] text-stone-500 font-medium">Hindi: {coupon.descriptionHi}</p>
                      <p className="text-[9px] text-stone-500">Min Fare Threshold: ₹{coupon.minFare} • Discount value: ₹{coupon.discount}</p>
                    </div>
                    
                    <button
                      onClick={() => deleteCoupon(coupon.code)}
                      className="p-2 hover:bg-red-950/20 text-red-500 rounded-lg transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {adminTab === 'notifications' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Create/send notification */}
            <div className="bg-[#24262B] p-5 rounded-2xl border border-stone-800 space-y-4">
              <h3 className="text-xs font-black tracking-wide uppercase text-stone-400">Broadcast Push Notification Alert</h3>
              <p className="text-[10px] text-stone-500 leading-tight">Send instant high-priority mobile popups to all connected simulated passenger & driver devices.</p>

              <form onSubmit={handleSendNotification} className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] text-stone-500 font-bold block mb-1 uppercase">Title (EN)</label>
                    <input
                      type="text"
                      placeholder="e.g. Monsoon Rain Discounts!"
                      value={notifTitle}
                      onChange={(e) => setNotifTitle(e.target.value)}
                      className="w-full px-3 py-2 bg-stone-900 border border-stone-800 rounded-xl text-xs focus:outline-none focus:border-emerald-500 font-bold"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-stone-500 font-bold block mb-1 uppercase">Title (HI)</label>
                    <input
                      type="text"
                      placeholder="e.g. मानसून बारिश विशेष छूट!"
                      value={notifTitleHi}
                      onChange={(e) => setNotifTitleHi(e.target.value)}
                      className="w-full px-3 py-2 bg-stone-900 border border-stone-800 rounded-xl text-xs focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[10px] text-stone-500 font-bold block mb-1 uppercase">Alert Body message (EN)</label>
                  <textarea
                    placeholder="e.g. Heavy rain alert. Book safe covered battery-powered rides today at 20% flat discount!"
                    value={notifBody}
                    onChange={(e) => setNotifBody(e.target.value)}
                    className="w-full p-3 bg-stone-900 border border-stone-800 rounded-xl text-xs focus:outline-none focus:border-emerald-500 h-20"
                  />
                </div>

                <div>
                  <label className="text-[10px] text-stone-500 font-bold block mb-1 uppercase">Alert Body message (HI)</label>
                  <textarea
                    placeholder="e.g. भारी बारिश का अलर्ट। 20% सीधी छूट पर सुरक्षित बैटरी चालित रिक्शा बुक करें!"
                    value={notifBodyHi}
                    onChange={(e) => setNotifBodyHi(e.target.value)}
                    className="w-full p-3 bg-stone-900 border border-stone-800 rounded-xl text-xs focus:outline-none focus:border-emerald-500 h-20"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-[#3B82F6] hover:bg-[#2563EB] text-white font-black rounded-xl text-xs shadow-md shadow-blue-500/10 transition-all flex items-center justify-center gap-1.5"
                >
                  <Bell className="w-4 h-4 text-white" />
                  Broadcast Live Notification
                </button>
              </form>
            </div>

            {/* Simulated Notification audit ledger */}
            <div className="bg-[#24262B] p-5 rounded-2xl border border-stone-800 space-y-4">
              <h3 className="text-xs font-black tracking-wide uppercase text-stone-400">Push Notification Logs</h3>
              <p className="text-[10px] text-stone-500">Historically broadcasted logs tracked on user devices.</p>

              <div className="space-y-2 max-h-[300px] overflow-y-auto">
                <div className="p-3 rounded-xl border border-stone-800 bg-stone-900 text-xs">
                  <div className="flex justify-between items-center font-bold">
                    <span className="text-stone-300">Monsoon Rain Discounts!</span>
                    <span className="text-[9px] text-stone-500">Sent Now</span>
                  </div>
                  <p className="text-[10px] text-stone-500 mt-1">Heavy rain alert. Book safe covered battery-powered rides today at 20% flat discount!</p>
                </div>
                <div className="p-3 rounded-xl border border-stone-800 bg-stone-900 text-xs">
                  <div className="flex justify-between items-center font-bold">
                    <span className="text-stone-300">Go Green, Save Green!</span>
                    <span className="text-[9px] text-stone-500">2 hrs ago</span>
                  </div>
                  <p className="text-[10px] text-stone-500 mt-1">Use promo code GREEN50 and get ₹50 flat discount on your next e-rickshaw booking.</p>
                </div>
              </div>
            </div>

          </div>
        )}

      </div>

      {/* Footer Branding block */}
      <div className="bg-[#1C1E22] p-4 text-center border-t border-stone-800/80 text-stone-500 text-[10px] font-bold">
        🌿 Designed for Sustainable Cities • E-Rickshaw Control Core v4.1.2
      </div>

    </div>
  );
};
