import React, { useMemo } from 'react';
import { Driver } from '../types';

interface SimulatorMapProps {
  pickupCoords?: [number, number];
  destinationCoords?: [number, number];
  driverCoords?: [number, number];
  drivers?: Driver[];
  rideProgress?: number; // 0 to 1
  status?: string;
  height?: string | number;
}

export const SimulatorMap: React.FC<SimulatorMapProps> = ({
  pickupCoords,
  destinationCoords,
  driverCoords,
  drivers = [],
  rideProgress = 0,
  status = 'idle',
  height = '100%',
}) => {
  // Define static grid of streets for a beautiful, realistic map look
  const streets = useMemo(() => {
    return [
      // Horizontal streets
      { y: 20, name: "Chandni Chowk Lane" },
      { y: 40, name: "Station Road" },
      { y: 60, name: "Rajpath Avenue" },
      { y: 80, name: "Ring Road Bypass" },
      // Vertical streets
      { x: 20, name: "Karol Bagh Road" },
      { x: 40, name: "Paharganj Marg" },
      { x: 60, name: "Janpath Marg" },
      { x: 80, name: "Lajpat Street" },
      // Diagonal or circular accents
      { cx: 50, cy: 50, r: 10, name: "Connaught Circle" },
    ];
  }, []);

  // Parks and landmarks for visual decoration
  const landmarks = useMemo(() => {
    return [
      { x: 10, y: 10, w: 25, h: 20, label: "Red Fort Zone", color: "bg-red-50/70 text-red-600/70 border-red-100" },
      { x: 65, y: 10, w: 25, h: 25, label: "Central Green Park", color: "bg-green-50/70 text-green-600/70 border-green-100" },
      { x: 15, y: 65, w: 20, h: 25, label: "Sports Complex", color: "bg-emerald-50/70 text-emerald-600/70 border-emerald-100" },
      { x: 65, y: 65, w: 25, h: 20, label: "AIIMS Medical Center", color: "bg-blue-50/70 text-blue-600/70 border-blue-100" },
    ];
  }, []);

  // Calculate current interpolated coordinates of the active rickshaw
  const currentRickshawPos = useMemo((): [number, number] | null => {
    if (status === 'idle' || status === 'searching' || status === 'cancelled') {
      return null;
    }

    if (status === 'accepted' || status === 'arriving') {
      // Moving from driver origin to pickup
      if (!driverCoords || !pickupCoords) return driverCoords || pickupCoords || null;
      const x = driverCoords[0] + (pickupCoords[0] - driverCoords[0]) * rideProgress;
      const y = driverCoords[1] + (pickupCoords[1] - driverCoords[1]) * rideProgress;
      return [x, y];
    }

    if (status === 'started') {
      // Moving from pickup to destination
      if (!pickupCoords || !destinationCoords) return pickupCoords || destinationCoords || null;
      const x = pickupCoords[0] + (destinationCoords[0] - pickupCoords[0]) * rideProgress;
      const y = pickupCoords[1] + (destinationCoords[1] - pickupCoords[1]) * rideProgress;
      return [x, y];
    }

    if (status === 'completed') {
      return destinationCoords || null;
    }

    return null;
  }, [status, pickupCoords, destinationCoords, driverCoords, rideProgress]);

  // Nearby active drivers to display on the map when idle
  const idleDrivers = useMemo(() => {
    if (status !== 'idle' && status !== 'searching') return [];
    return drivers.filter(d => d.status === 'online');
  }, [drivers, status]);

  return (
    <div className="relative w-full rounded-2xl overflow-hidden bg-[#F6F4ED] border border-stone-200/60 shadow-inner" style={{ height }}>
      {/* Grid Pattern Background */}
      <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 select-none">
        <defs>
          <pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse">
            <path d="M 10 0 L 0 0 0 10" fill="none" stroke="rgba(0,0,0,0.015)" strokeWidth="0.5" />
          </pattern>
        </defs>
        <rect width="100" height="100" fill="url(#grid)" />
      </svg>

      {/* Styled Landscaping Blocks */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden select-none">
        {landmarks.map((l, i) => (
          <div
            key={i}
            className={`absolute border rounded-xl flex items-center justify-center p-2 text-center font-sans font-medium tracking-tight text-[10px] ${l.color} shadow-sm backdrop-blur-[1px]`}
            style={{
              left: `${l.x}%`,
              top: `${l.y}%`,
              width: `${l.w}%`,
              height: `${l.h}%`,
            }}
          >
            {l.label}
          </div>
        ))}
      </div>

      {/* Road Networks Vector */}
      <svg width="100%" height="100%" viewBox="0 0 100 100" className="absolute inset-0 pointer-events-none select-none">
        {/* Horizontal & Vertical Streets */}
        {streets.map((street, i) => {
          if ('y' in street) {
            return (
              <g key={`h-${i}`}>
                {/* Outer street track */}
                <line x1="0" y1={street.y} x2="100" y2={street.y} stroke="#FFF" strokeWidth="6" strokeLinecap="round" />
                {/* Inner dashed line */}
                <line x1="0" y1={street.y} x2="100" y2={street.y} stroke="#DDD" strokeWidth="0.8" strokeDasharray="1,2" />
              </g>
            );
          } else if ('x' in street) {
            return (
              <g key={`v-${i}`}>
                <line x1={street.x} y1="0" x2={street.x} y2="100" stroke="#FFF" strokeWidth="6" strokeLinecap="round" />
                <line x1={street.x} y1="0" x2={street.x} y2="100" stroke="#DDD" strokeWidth="0.8" strokeDasharray="1,2" />
              </g>
            );
          } else if ('cx' in street) {
            return (
              <g key={`c-${i}`}>
                {/* Roundabout track */}
                <circle cx={street.cx} cy={street.cy} r={street.r} fill="none" stroke="#FFF" strokeWidth="8" />
                <circle cx={street.cx} cy={street.cy} r={street.r} fill="none" stroke="#DDD" strokeWidth="0.8" strokeDasharray="1,2" />
                {/* Inner Circle Park */}
                <circle cx={street.cx} cy={street.cy} r={street.r - 4} fill="#E2ECE0" stroke="#C0D4BC" strokeWidth="0.5" />
              </g>
            );
          }
          return null;
        })}

        {/* Drawn Route Path (when ride active) */}
        {pickupCoords && destinationCoords && (status === 'started' || status === 'completed') && (
          <path
            d={`M ${pickupCoords[0]} ${pickupCoords[1]} L ${destinationCoords[0]} ${destinationCoords[1]}`}
            fill="none"
            stroke="#10B981"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="4,3"
            className="animate-[dash_20s_linear_infinite]"
          />
        )}

        {/* Driver path to Customer */}
        {driverCoords && pickupCoords && (status === 'accepted' || status === 'arriving') && (
          <path
            d={`M ${driverCoords[0]} ${driverCoords[1]} L ${pickupCoords[0]} ${pickupCoords[1]}`}
            fill="none"
            stroke="#3B82F6"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="4,3"
          />
        )}
      </svg>

      {/* Street labels */}
      <div className="absolute inset-0 pointer-events-none select-none font-mono text-[8px] text-stone-400">
        <div className="absolute left-[41%] top-[53%] font-sans font-bold text-[9px] text-[#2C5E1A]">Connaught Circle</div>
        <div className="absolute left-[3%] top-[17%] rotate-0">Chandni Chowk Lane</div>
        <div className="absolute left-[63%] top-[37%] rotate-0">Station Road</div>
        <div className="absolute left-[22%] top-[35%] -rotate-90">Karol Bagh Rd</div>
        <div className="absolute left-[62%] top-[72%] -rotate-90">Janpath Marg</div>
      </div>

      {/* Live Map Items (Rendered with absolute divs for crisp CSS styling) */}

      {/* 1. Idle Drivers */}
      {idleDrivers.map((driver) => (
        <div
          key={driver.id}
          className="absolute transform -translate-x-1/2 -translate-y-1/2 transition-all duration-1000 ease-in-out cursor-pointer group"
          style={{
            left: `${driver.currentCoords[0]}%`,
            top: `${driver.currentCoords[1]}%`,
          }}
          title={`${driver.name} (${driver.vehicleNumber})`}
        >
          {/* Rickshaw pulse */}
          <div className="absolute inset-0 w-8 h-8 -left-2 -top-2 rounded-full bg-emerald-500/20 animate-ping" />
          
          {/* Premium custom e-rickshaw marker */}
          <div className="w-8 h-8 rounded-full bg-emerald-600 border-2 border-white shadow-md flex items-center justify-center text-white transform hover:scale-110 duration-200">
            <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current">
              <path d="M19 13H5v-2h14v2zm-2-7H7V4h10v2zm-2 11c0 1.1-.9 2-2 2s-2-.9-2-2 .9-2 2-2 2 .9 2 2zm-8 0c0 1.1-.9 2-2 2s-2-.9-2-2 .9-2 2-2 2 .9 2 2zM12 2C6.5 2 2 6.5 2 12s4.5 10 10 10 10-4.5 10-10S17.5 2 12 2zm0 18c-4.4 0-8-3.6-8-8s3.6-8 8-8 8 3.6 8 8-3.6 8-8 8z" />
            </svg>
          </div>
          {/* Tiny popup name */}
          <div className="absolute bottom-9 left-1/2 transform -translate-x-1/2 bg-stone-900 text-white text-[7px] font-sans px-1.5 py-0.5 rounded shadow opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap">
            {driver.name} ★{driver.rating}
          </div>
        </div>
      ))}

      {/* 2. Pickup Location Marker (Green PIN) */}
      {pickupCoords && (status === 'searching' || status === 'accepted' || status === 'arriving' || status === 'started') && (
        <div
          className="absolute transform -translate-x-1/2 -translate-y-full animate-bounce"
          style={{
            left: `${pickupCoords[0]}%`,
            top: `${pickupCoords[1]}%`,
          }}
        >
          <div className="flex flex-col items-center">
            <div className="bg-emerald-500 text-white text-[8px] font-bold font-sans px-1.5 py-0.5 rounded-full shadow-md whitespace-nowrap border border-emerald-400">
              Pickup
            </div>
            <div className="w-3 h-3 rounded-full bg-emerald-500 border-2 border-white shadow-lg -mt-1" />
            <div className="w-1 h-2 bg-emerald-500 shadow-sm" />
          </div>
        </div>
      )}

      {/* 3. Destination Location Marker (Blue Checked Flag) */}
      {destinationCoords && (status === 'searching' || status === 'accepted' || status === 'arriving' || status === 'started' || status === 'completed') && (
        <div
          className="absolute transform -translate-x-1/2 -translate-y-full"
          style={{
            left: `${destinationCoords[0]}%`,
            top: `${destinationCoords[1]}%`,
          }}
        >
          <div className="flex flex-col items-center">
            <div className="bg-blue-600 text-white text-[8px] font-bold font-sans px-1.5 py-0.5 rounded-full shadow-md whitespace-nowrap border border-blue-400">
              Drop
            </div>
            {/* Checked checkered style */}
            <div className="w-3 h-3 rounded bg-blue-600 border-2 border-white shadow-lg -mt-1 flex items-center justify-center text-[6px]">
              🏁
            </div>
            <div className="w-1 h-2 bg-blue-600 shadow-sm" />
          </div>
        </div>
      )}

      {/* 4. Active Animated Booking Rickshaw */}
      {currentRickshawPos && (
        <div
          className="absolute transform -translate-x-1/2 -translate-y-1/2 z-10"
          style={{
            left: `${currentRickshawPos[0]}%`,
            top: `${currentRickshawPos[1]}%`,
            transition: 'left 0.1s linear, top 0.1s linear',
          }}
        >
          <div className="relative">
            {/* Glowing active ring */}
            <div className="absolute -inset-1.5 rounded-full bg-blue-500/30 animate-pulse" />
            
            <div className="w-9 h-9 rounded-full bg-blue-600 border-2 border-white shadow-lg flex items-center justify-center text-white">
              {/* E Rickshaw animated icon */}
              <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current">
                <path d="M19 13H5v-2h14v2zm-2-7H7V4h10v2zm-2 11c0 1.1-.9 2-2 2s-2-.9-2-2 .9-2 2-2 2 .9 2 2zm-8 0c0 1.1-.9 2-2 2s-2-.9-2-2 .9-2 2-2 2 .9 2 2zM12 2C6.5 2 2 6.5 2 12s4.5 10 10 10 10-4.5 10-10S17.5 2 12 2zm0 18c-4.4 0-8-3.6-8-8s3.6-8 8-8 8 3.6 8 8-3.6 8-8 8z" />
              </svg>
            </div>
            {/* Banner status text */}
            <div className="absolute -bottom-6 left-1/2 transform -translate-x-1/2 bg-blue-900 text-white text-[8px] font-sans font-medium px-1 py-0.5 rounded shadow whitespace-nowrap">
              {status === 'accepted' || status === 'arriving' ? 'On Way' : 'On Trip'}
            </div>
          </div>
        </div>
      )}

      {/* User Centered Location (if search active or idle) */}
      {!currentRickshawPos && pickupCoords && status === 'idle' && (
        <div
          className="absolute transform -translate-x-1/2 -translate-y-1/2"
          style={{
            left: `${pickupCoords[0]}%`,
            top: `${pickupCoords[1]}%`,
          }}
        >
          <div className="relative">
            <div className="absolute -inset-1 rounded-full bg-emerald-500/40 animate-ping" />
            <div className="w-4 h-4 rounded-full bg-emerald-600 border-2 border-white shadow-md" />
          </div>
        </div>
      )}

      {/* Map watermark overlay */}
      <div className="absolute bottom-2 left-2 bg-white/80 backdrop-blur-sm border border-stone-200/50 rounded px-1.5 py-0.5 font-sans font-semibold text-[8px] tracking-tight text-stone-500 shadow-sm pointer-events-none">
        🌿 Eco-Map Active
      </div>
    </div>
  );
};
