import { APIProvider, Map, AdvancedMarker, Pin, InfoWindow, useAdvancedMarkerRef } from "@vis.gl/react-google-maps";
import { useState } from "react";
import { Restaurant } from "../types";
import { Sparkles, MapPin, Key } from "lucide-react";

const API_KEY =
  process.env.GOOGLE_MAPS_PLATFORM_KEY ||
  (import.meta as any).env?.VITE_GOOGLE_MAPS_PLATFORM_KEY ||
  (globalThis as any).GOOGLE_MAPS_PLATFORM_KEY ||
  "";

const hasValidKey = Boolean(API_KEY) && API_KEY !== "YOUR_API_KEY" && API_KEY !== "";

interface MapRealProps {
  restaurants: Restaurant[];
  selectedId: string | null;
  onSelectRestaurant: (id: string | null) => void;
}

export default function MapReal({ restaurants, selectedId, onSelectRestaurant }: MapRealProps) {
  const [activeMarkerId, setActiveMarkerId] = useState<string | null>(null);

  if (!hasValidKey) {
    return (
      <div className="w-full h-full min-h-[480px] bg-slate-950 rounded-3xl border border-slate-800 p-8 flex flex-col items-center justify-center text-center shadow-2xl relative overflow-hidden">
        {/* Ambient glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="z-10 max-w-md space-y-5">
          <div className="w-14 h-14 bg-amber-500/10 rounded-2xl flex items-center justify-center mx-auto border border-amber-500/20">
            <Key className="w-6 h-6 text-amber-500 animate-pulse" />
          </div>
          
          <h2 className="text-xl font-sans font-semibold tracking-tight text-slate-150">
            Google Maps API Key Required
          </h2>
          
          <p className="text-sm text-slate-400 leading-relaxed">
            Verify map explorations on real terrain! Provide a Google Maps API Key to unlock interactive location satellite views, street details, and real route overlays.
          </p>

          <div className="bg-slate-900/95 backdrop-blur-md rounded-2xl p-4 border border-slate-800 text-left text-xs font-mono space-y-3 shadow-md">
            <div className="flex items-start gap-2 text-slate-300">
              <span className="text-amber-500 font-extrabold font-sans">Step 1:</span>
              <span>
                <a 
                  href="https://console.cloud.google.com/google/maps-apis/start?utm_campaign=gmp-code-assist-ais" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-amber-400 hover:underline inline-flex items-center gap-1 font-bold font-sans"
                >
                  Get a Google Maps API Key
                </a>
              </span>
            </div>
            <div className="flex items-start gap-2 text-slate-300">
              <span className="text-amber-500 font-extrabold font-sans">Step 2:</span>
              <span className="flex-1 font-sans">
                Type <code className="bg-slate-950 text-emerald-400 px-1.5 py-0.5 rounded text-[11px] font-mono border border-slate-800">GOOGLE_MAPS_PLATFORM_KEY</code> under AI Studio Secrets.
              </span>
            </div>
          </div>

          <p className="text-[11px] text-slate-500 leading-normal font-sans">
            * Our premium <strong>Interactive Vector Grid Radar</strong> is pre-activated on the nearby dashboard! Use that view to explore restaurants offline in high fidelity.
          </p>
        </div>
      </div>
    );
  }

  // SF Center
  const defaultCenter = { lat: 37.7909, lng: -122.4055 };

  return (
    <div className="w-full h-full min-h-[480px] bg-slate-950 rounded-3xl overflow-hidden border border-slate-800 shadow-2xl relative">
      <APIProvider apiKey={API_KEY} version="weekly">
        <Map
          defaultCenter={defaultCenter}
          defaultZoom={14}
          mapId="DEMO_MAP_ID"
          internalUsageAttributionIds={["gmp_mcp_codeassist_v1_aistudio"]}
          style={{ width: "100%", height: "100%" }}
          className="rounded-3xl"
        >
          {restaurants.map((rest) => {
            const isSelected = rest.id === selectedId;
            const matchScore = rest.matchScore || 0;

            return (
              <AdvancedMarker
                key={rest.id}
                position={{ lat: rest.coordinates.lat, lng: rest.coordinates.lng }}
                onClick={() => {
                  onSelectRestaurant(rest.id);
                  setActiveMarkerId(rest.id);
                }}
              >
                <Pin 
                  background={isSelected ? "#f59e0b" : matchScore >= 85 ? "#10b981" : "#3b82f6"} 
                  glyphColor="#fff" 
                  scale={isSelected ? 1.25 : 1}
                />
              </AdvancedMarker>
            );
          })}
        </Map>
      </APIProvider>
    </div>
  );
}
