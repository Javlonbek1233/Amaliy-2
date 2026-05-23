import { useState, useEffect } from "react";
import { Restaurant } from "../types";
import { SAMPLE_RESTAURANTS } from "../data/restaurants";
import { MapPin, Compass, Navigation, Car, Sparkles, Award } from "lucide-react";

interface MapMockProps {
  restaurants: Restaurant[];
  selectedId: string | null;
  onSelectRestaurant: (id: string) => void;
  activeDeliveryId?: string | null;
  deliveryProgress?: number;
}

// Map dimensions inside SVG
const MAP_WIDTH = 800;
const MAP_HEIGHT = 600;

// Projected coordinates on Mock Map
// Custom mapping of lat/lng to nice-looking SVG positions
const getSVGCoords = (lat: number, lng: number) => {
  // Center: SF coordinates around lat: 37.79, lng: -122.405
  const centerLat = 37.7909;
  const centerLng = -122.4055;
  
  // Scales to fit beautifully in 800x600 with margins
  const x = MAP_WIDTH / 2 + (lng - centerLng) * 18000;
  const y = MAP_HEIGHT / 2 - (lat - centerLat) * 22000;
  
  return { x: Math.max(80, Math.min(MAP_WIDTH - 80, x)), y: Math.max(80, Math.min(MAP_HEIGHT - 80, y)) };
};

export default function MapMock({
  restaurants,
  selectedId,
  onSelectRestaurant,
  activeDeliveryId,
  deliveryProgress = 0,
}: MapMockProps) {
  const [radarAngle, setRadarAngle] = useState(0);
  const [isSearching, setIsSearching] = useState(false);

  // Rotate radar sweep
  useEffect(() => {
    const interval = setInterval(() => {
      setRadarAngle((prev) => (prev + 1.2) % 360);
    }, 16);
    return () => clearInterval(interval);
  }, []);

  const triggerRadarPulse = () => {
    setIsSearching(true);
    setTimeout(() => setIsSearching(false), 2000);
  };

  // Find delivery restaurant coordinates and generate path
  const deliveryRestaurant = restaurants.find(r => r.id === activeDeliveryId);
  const userHomeCoords = { x: MAP_WIDTH / 2 + 50, y: MAP_HEIGHT / 2 + 100 }; // User is placed in the lower-middle

  let deliveryBikeCoords = { x: 0, y: 0 };
  let deliveryPath = "";
  
  if (deliveryRestaurant) {
    const restCoords = getSVGCoords(deliveryRestaurant.coordinates.lat, deliveryRestaurant.coordinates.lng);
    
    // We create a nice 2-legged delivery path (grid style)
    const midX = restCoords.x;
    const midY = userHomeCoords.y;
    
    deliveryPath = `M ${restCoords.x} ${restCoords.y} L ${midX} ${midY} L ${userHomeCoords.x} ${userHomeCoords.y}`;
    
    // Calculate current position of bike based on progress (0 - 100)
    const progressFraction = deliveryProgress / 100;
    if (progressFraction <= 0.5) {
      // First leg (Y direction)
      const ratio = progressFraction / 0.5;
      deliveryBikeCoords.x = restCoords.x;
      deliveryBikeCoords.y = restCoords.y + (midY - restCoords.y) * ratio;
    } else {
      // Second leg (X direction)
      const ratio = (progressFraction - 0.5) / 0.5;
      deliveryBikeCoords.x = midX + (userHomeCoords.x - midX) * ratio;
      deliveryBikeCoords.y = userHomeCoords.y;
    }
  }

  return (
    <div id="mock-radar-map" className="relative w-full h-full min-h-[480px] bg-[#0A0A0B] rounded-3xl overflow-hidden border border-white/10 shadow-2xl flex flex-col">
      {/* Top Map Header HUD */}
      <div className="absolute top-4 left-4 right-4 z-10 flex items-center justify-between pointer-events-none">
        <div className="bg-black/80 backdrop-blur-md px-4 py-2 rounded-xl border border-white/10 shadow-lg flex items-center gap-2.5 pointer-events-auto">
          <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-ping" />
          <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full absolute" />
          <span className="text-xs font-mono font-semibold tracking-wider text-white/80 uppercase">Interactive Food Radar</span>
        </div>

        <button
          onClick={triggerRadarPulse}
          className="bg-orange-550/10 hover:bg-orange-550/20 text-orange-400 font-mono text-[11px] font-bold tracking-widest uppercase px-3 py-2 rounded-xl border border-orange-500/25 active:scale-95 transition-all pointer-events-auto flex items-center gap-1.5 cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5" />
          AI SCAN DISTINGUISH
        </button>
      </div>

      {/* Compass HUD */}
      <div className="absolute bottom-4 right-4 z-10 bg-black/90 backdrop-blur-md p-2.5 rounded-xl border border-white/10 shadow-lg pointer-events-none flex items-center gap-2">
        <Compass className="w-4 h-4 text-orange-500 animate-spin" style={{ animationDuration: "10s" }} />
        <span className="text-[10px] font-mono font-medium text-white/40">SF BAY GRID VER. 2.1</span>
      </div>

      {/* Main Vector Grid Stage */}
      <div className="flex-1 relative w-full h-full select-none overflow-hidden cursor-crosshair">
        <svg
          viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
          className="w-full h-full object-cover transition-all duration-300"
        >
          {/* Subtle Grid Background */}
          <defs>
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#ffffff" strokeWidth="0.5" strokeOpacity="0.07" />
            </pattern>
            <radialGradient id="radar-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#f97316" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#020617" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Grid pattern fill */}
          <rect width="100%" height="100%" fill="url(#grid)" />

          {/* Radar Ambient Radial Center */}
          <circle cx={MAP_WIDTH / 2} cy={MAP_HEIGHT / 2} r="280" fill="url(#radar-glow)" />

          {/* Concentric Radar Rings */}
          <circle cx={MAP_WIDTH / 2} cy={MAP_HEIGHT / 2} r="100" stroke="#f97316" strokeWidth="1" strokeDasharray="3,6" strokeOpacity="0.15" fill="none" />
          <circle cx={MAP_WIDTH / 2} cy={MAP_HEIGHT / 2} r="180" stroke="#f97316" strokeWidth="1" strokeDasharray="4,8" strokeOpacity="0.1" fill="none" />
          <circle cx={MAP_WIDTH / 2} cy={MAP_HEIGHT / 2} r="260" stroke="#f97316" strokeWidth="1" strokeOpacity="0.08" fill="none" />

          {/* Animated Sweeper Needle */}
          <line
            x1={MAP_WIDTH / 2}
            y1={MAP_HEIGHT / 2}
            x2={MAP_WIDTH / 2 + Math.cos((radarAngle * Math.PI) / 180) * 280}
            y2={MAP_HEIGHT / 2 + Math.sin((radarAngle * Math.PI) / 180) * 280}
            stroke="url(#sweeper-gradient)"
            strokeWidth="2"
            strokeOpacity="0.3"
          />

          <defs>
            <linearGradient id="sweeper-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#09090b" />
              <stop offset="100%" stopColor="#f97316" />
            </linearGradient>
          </defs>

          {/* Scanning Overlay (AI Pulse) */}
          {isSearching && (
            <circle
              cx={MAP_WIDTH / 2}
              cy={MAP_HEIGHT / 2}
              r="280"
              fill="none"
              stroke="#f97316"
              strokeWidth="4"
              className="animate-ping"
              style={{ animationDuration: "2s" }}
            />
          )}

          {/* Street Roads Drawing */}
          {/* Main Diagonal Boulevard */}
          <path d="M 50 500 L 750 100" stroke="#1f1f23" strokeWidth="12" strokeLinecap="round" opacity="0.3" fill="none" />
          <path d="M 50 500 L 750 100" stroke="#2a2a30" strokeWidth="2" strokeDasharray="6,4" strokeLinecap="round" opacity="0.6" fill="none" />

          {/* Horizontal Market Street */}
          <path d="M 0 300 L 800 300" stroke="#1f1f23" strokeWidth="10" opacity="0.3" fill="none" />
          <path d="M 0 300 L 800 300" stroke="#2a2a30" strokeWidth="1.5" strokeDasharray="5,5" opacity="0.5" fill="none" />

          {/* Vertical Pine Avenue */}
          <path d="M 400 0 L 400 600" stroke="#1f1f23" strokeWidth="10" opacity="0.3" fill="none" />
          <path d="M 400 0 L 400 600" stroke="#2a2a30" strokeWidth="1.5" strokeDasharray="5,5" opacity="0.5" fill="none" />

          {/* Secondary streets */}
          <path d="M 120 100 L 120 500 L 680 500 L 680 100 Z" stroke="#1f1f23" strokeWidth="6" strokeLinejoin="round" opacity="0.2" fill="none" />

          {/* User Location Node */}
          <g>
            {/* Pulsating halo */}
            <circle cx={userHomeCoords.x} cy={userHomeCoords.y} r="16" fill="#f97316" fillOpacity="0.15" className="animate-pulse" />
            <circle cx={userHomeCoords.x} cy={userHomeCoords.y} r="8" fill="#f97316" fillOpacity="0.3" className="animate-ping" style={{ animationDuration: "3s" }} />
            <circle cx={userHomeCoords.x} cy={userHomeCoords.y} r="5" fill="#f97316" stroke="#fff" strokeWidth="1.5" />
            {/* Text Label */}
            <text x={userHomeCoords.x + 10} y={userHomeCoords.y + 4} fill="#f97316" fontSize="10" fontFamily="monospace" fontWeight="bold">YOU</text>
          </g>

          {/* Active Delivery Path and Driver Animation */}
          {activeDeliveryId && deliveryRestaurant && (
            <g>
              {/* Highlight whole delivery route */}
               <path
                d={deliveryPath}
                stroke="#f97316"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray="4,4"
                fill="none"
                opacity="0.85"
                className="animate-pulse"
              />

              {/* Little moving delivery bike node */}
              {deliveryBikeCoords.x > 0 && (
                <g transform={`translate(${deliveryBikeCoords.x - 12}, ${deliveryBikeCoords.y - 12})`}>
                  <circle cx="12" cy="12" r="14" fill="#fbbf24" fillOpacity="0.25" className="animate-ping" />
                  <circle cx="12" cy="12" r="11" fill="#fbbf24" stroke="#f97316" strokeWidth="1.5" />
                  {/* Delivery icon representation */}
                  <path d="M6,12 L10,12 L11,9 L14,9 L15,12 L18,12" stroke="#78350f" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                  <circle cx="9" cy="15" r="1.5" fill="#78350f" />
                  <circle cx="15" cy="15" r="1.5" fill="#78350f" />
                </g>
              )}
            </g>
          )}

          {/* Restaurant Pins Rendering */}
          {restaurants.map((rest) => {
            const { x, y } = getSVGCoords(rest.coordinates.lat, rest.coordinates.lng);
            const isSelected = rest.id === selectedId;
            const isDeliveryTarget = rest.id === activeDeliveryId;
            const matchScore = rest.matchScore || 0;

            // Custom category icon representation mapping
            let iconText = "🍲";
            if (rest.cuisine === "Japanese") iconText = "🍣";
            else if (rest.cuisine === "French") iconText = "🍷";
            else if (rest.cuisine === "Italian") iconText = "🍕";
            else if (rest.cuisine === "Vegan") iconText = "🥗";
            else if (rest.cuisine === "Steakhouse") iconText = "🥩";
            else if (rest.cuisine === "Desserts") iconText = "🧁";

            return (
              <g
                key={rest.id}
                onClick={() => onSelectRestaurant(rest.id)}
                className="cursor-pointer group select-none"
              >
                {/* Visual Glow for Selected Pin */}
                {isSelected && (
                  <circle
                    cx={x}
                    cy={y}
                    r="32"
                    fill="none"
                    stroke="#f97316"
                    strokeWidth="2"
                    strokeDasharray="4,4"
                    className="animate-spin"
                    style={{ animationDuration: "12s" }}
                  />
                )}

                {/* Pulsating Match Score Ripple (green if high score, orange otherwise) */}
                {matchScore >= 85 && (
                  <circle
                    cx={x}
                    cy={y}
                    r="24"
                    fill="none"
                    stroke="#10b981"
                    strokeWidth="1.5"
                    strokeOpacity="0.5"
                    className="animate-ping"
                    style={{ animationDuration: "2.5s" }}
                  />
                )}

                {/* Anchor Pin Frame */}
                {/* SVG Pins with interactive hover transitions */}
                <g transform={`translate(${x - 18}, ${y - 18})`}>
                  <rect
                    width="36"
                    height="36"
                    rx="12"
                    fill={isSelected ? "#ea580c" : isDeliveryTarget ? "#f97316" : "#27272a"}
                    stroke={isSelected ? "#fff" : matchScore >= 85 ? "#10b981" : "#52525b"}
                    strokeWidth={isSelected ? 2.5 : matchScore >= 85 ? 2.2 : 1.5}
                    className="transition-all duration-200 group-hover:scale-110 shadow-lg"
                  />
                  
                  {/* Category icon inside pin */}
                  <text
                    x="18"
                    y="24"
                    textAnchor="middle"
                    fontSize="18"
                    className="select-none pointer-events-none"
                  >
                    {iconText}
                  </text>

                  {/* Tiny floating AI suitability percentage badge on top right of pin */}
                  {matchScore > 0 && (
                    <g transform="translate(26, -6)">
                      <circle r="9" fill="#10b981" stroke="#09090b" strokeWidth="1.5" />
                      <text
                        textAnchor="middle"
                        y="3"
                        fill="#fff"
                        fontSize="7"
                        fontWeight="bold"
                        fontFamily="monospace"
                      >
                        {matchScore}
                      </text>
                    </g>
                  )}
                </g>

                {/* Floating tooltip labels on hover */}
                <g transform={`translate(${x}, ${y - 28})`} className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none">
                  {/* Label bubble bg */}
                  <rect
                    x="-75"
                    y="-32"
                    width="150"
                    height="26"
                    rx="6"
                    fill="#09090b"
                    stroke="#ea580c"
                    strokeWidth="1"
                    filter="drop-shadow(0 4px 6px rgba(0,0,0,0.5))"
                  />
                  {/* Triangle pointer */}
                  <polygon points="-5,-6 5,-6 0,0" fill="#09090b" stroke="#ea580c" strokeWidth="0.5" transform="translate(0, -6)" />
                  
                  <text
                    textAnchor="middle"
                    y="-15"
                    fill="#f8fafc"
                    fontSize="10"
                    fontWeight="bold"
                    fontFamily="sans-serif"
                  >
                    {rest.name}
                  </text>
                </g>
              </g>
            );
          })}
        </svg>

        {/* Dynamic Simulated Background Radar Line HUD overlay */}
        <div className="absolute top-1/2 left-8 -translate-y-1/2 z-0 font-mono text-[9px] text-white/10 font-semibold uppercase leading-4 tracking-wider pointer-events-none select-none">
          LAT: 37° 47&apos; 48&quot; N<br />
          LNG: 122° 24&apos; 19&quot; W<br />
          HDG: 226.4° SW<br />
          SAT: 08 ACTIVE
        </div>
      </div>

      {/* Map Footer status drawer */}
      <div className="bg-zinc-900 border-t border-white/10 p-3.5 flex items-center justify-between text-xs font-mono">
        <div className="flex items-center gap-3">
          <Navigation className="w-4 h-4 text-orange-500 animate-pulse" />
          <span className="text-white/60">
            {selectedId ? (
              <>
                Target: <span className="text-orange-450 font-bold text-orange-400">{restaurants.find(r => r.id === selectedId)?.name}</span>
              </>
            ) : (
              "Hover or click pins to analyze gourmet coordinates"
            )}
          </span>
        </div>
        <div className="text-white/40 text-[10px] uppercase">
          {activeDeliveryId ? (
            <span className="text-orange-400 font-black animate-pulse flex items-center gap-1.5">
              <Car className="w-3.5 h-3.5 mt-0.5" /> Delivery In Progress: {deliveryProgress}%
            </span>
          ) : (
            "No delivery transit"
          )}
        </div>
      </div>
    </div>
  );
}
