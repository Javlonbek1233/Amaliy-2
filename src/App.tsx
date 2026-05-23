import { useState, useEffect } from "react";
import { SAMPLE_RESTAURANTS } from "./data/restaurants";
import { Restaurant, Reservation, OrderTrack } from "./types";
import MapMock from "./components/MapMock";
import MapReal from "./components/MapReal";
import AIAdvisor from "./components/AIAdvisor";
import RestaurantDetail from "./components/RestaurantDetail";
import {
  MapPin, Star, Filter, Sparkles, ChefHat, BookOpen, AlertCircle, 
  HelpCircle, Compass, Flame, Smile, Search, Briefcase, Heart, RefreshCw, Key
} from "lucide-react";

export default function App() {
  const [restaurants, setRestaurants] = useState<Restaurant[]>(SAMPLE_RESTAURANTS);
  const [selectedId, setSelectedId] = useState<string | null>("rest-1");
  const [searchQuery, setSearchQuery] = useState("");
  const [filterCuisine, setFilterCuisine] = useState<string>("All Cuisines");
  const [filterDiet, setFilterDiet] = useState<string>("All Diets");
  const [filterBudget, setFilterBudget] = useState<string>("All Budgets");
  
  // Custom AI matchmaking input states
  const [userMood, setUserMood] = useState<string>("Adventurous");
  const [userCraving, setUserCraving] = useState<string>("");
  const [aiMatchingLoading, setAiMatchingLoading] = useState(false);

  // Persistence for user bookings & delivery
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [activeDelivery, setActiveDelivery] = useState<OrderTrack | null>(null);

  // Map representation tab
  const [activeMapTab, setActiveMapTab] = useState<"mock" | "real">("mock");

  // Load from localStorage on boot
  useEffect(() => {
    const cachedBookings = localStorage.getItem("foodmap_bookings");
    if (cachedBookings) {
      try {
        setReservations(JSON.parse(cachedBookings));
      } catch (e) {
        console.error("Cache corrupted, rebooting bookings", e);
      }
    }
  }, []);

  // Save to localStorage
  const saveBookings = (updated: Reservation[]) => {
    setReservations(updated);
    localStorage.setItem("foodmap_bookings", JSON.stringify(updated));
  };

  // Automated Progress simulated clock for delivery shipments
  useEffect(() => {
    let interval: any;
    if (activeDelivery && activeDelivery.progress < 100) {
      interval = setInterval(() => {
        setActiveDelivery((prev) => {
          if (!prev) return null;
          const nextProgress = Math.min(100, prev.progress + 5);
          let newStatus = prev.status;
          
          if (nextProgress >= 100) {
            newStatus = "delivered";
          } else if (nextProgress >= 65) {
            newStatus = "on_the_way";
          } else if (nextProgress >= 30) {
            newStatus = "preparing";
          } else {
            newStatus = "placed";
          }

          return {
            ...prev,
            progress: nextProgress,
            status: newStatus,
            estimatedMinutes: Math.max(0, Math.round(25 * (1 - nextProgress / 100)))
          };
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [activeDelivery]);

  // Handle AI Matching Event (Cuisine selection, mood constraints)
  const triggerAiProfileMatching = async () => {
    setAiMatchingLoading(true);
    try {
      const response = await fetch("/api/gemini/matching", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mood: userMood,
          diet: filterDiet === "All Diets" ? "" : filterDiet,
          craving: userCraving,
          budget: filterBudget === "All Budgets" ? "" : filterBudget,
          currentSelectedCuisine: filterCuisine === "All Cuisines" ? "" : filterCuisine
        })
      });

      if (!response.ok) {
        throw new Error("Failed matching calculations");
      }

      const report = await response.json();
      
      // Merge matching parameters with restaurants
      if (report.matches && report.matches.length > 0) {
        const graded = SAMPLE_RESTAURANTS.map((rest) => {
          const matchMeta = report.matches.find((m: any) => m.id === rest.id);
          return {
            ...rest,
            matchScore: matchMeta ? matchMeta.matchScore : 50,
            aiReason: matchMeta ? matchMeta.aiReason : "Gourmet baseline suitability metrics apply."
          };
        }).sort((a, b) => (b.matchScore || 0) - (a.matchScore || 0)); // Sort by best suitability

        setRestaurants(graded);
        if (graded.length > 0) {
          setSelectedId(graded[0].id); // Autoselect most recommended cuisine
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setAiMatchingLoading(false);
    }
  };

  // Re-run matching on change of core filters to personalize cuisine rankings
  useEffect(() => {
    triggerAiProfileMatching();
  }, [filterCuisine, filterDiet, filterBudget]);

  const handleBookReservation = (newRes: Omit<Reservation, "id" | "status">) => {
    const booking: Reservation = {
      ...newRes,
      id: `booking-${Date.now()}`,
      status: "confirmed"
    };
    saveBookings([...reservations, booking]);
  };

  const handleStartDelivery = (order: OrderTrack) => {
    setActiveDelivery(order);
  };

  const handleSelectRestaurant = (id: string) => {
    setSelectedId(id);
  };

  const handleAdvisorSuggestedIds = (ids: string[]) => {
    // Top suggested ID is selected on UI, while other options are matched
    if (ids.length > 0) {
      const targetId = ids[0];
      const match = restaurants.find(r => r.id === targetId);
      if (match) {
        setSelectedId(targetId);
      }
    }
  };

  // Apply textual search inputs and UI filters
  const filteredRestaurants = restaurants.filter((rest) => {
    const matchesSearch = rest.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          rest.cuisine.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          rest.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));
    
    // Core filters
    const matchesCuisine = filterCuisine === "All Cuisines" || rest.cuisine === filterCuisine;
    const matchesDiet = filterDiet === "All Diets" || rest.tags.includes(filterDiet) || rest.description.toLowerCase().includes(filterDiet.toLowerCase());
    const matchesBudget = filterBudget === "All Budgets" || rest.priceLevel === filterBudget;

    return matchesSearch && matchesCuisine && matchesDiet && matchesBudget;
  });

  const selectedRestaurant = restaurants.find((r) => r.id === selectedId) || restaurants[0];

  return (
    <div className="min-h-screen bg-[#0A0A0B] text-slate-100 flex flex-col font-sans select-none antialiased selection:bg-orange-500 selection:text-white">
      {/* Header Navigation in Bento theme */}
      <nav className="h-20 px-8 flex items-center justify-between border-b border-white/5 bg-black/20 backdrop-blur-md sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-tr from-orange-500 to-rose-600 rounded-xl flex items-center justify-center shadow-lg shadow-orange-500/20">
            <ChefHat className="w-6 h-6 text-white" />
          </div>
          <span className="text-2xl font-bold tracking-tight text-white">
            FoodMap <span className="text-orange-500">AI</span>
          </span>
        </div>
        
        <div className="flex-1 max-w-xl px-12 hidden md:block">
          <div className="relative">
            <input 
              type="text" 
              placeholder="Search your cravings..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-full py-2.5 px-12 focus:outline-none focus:ring-2 focus:ring-orange-500/40 text-sm placeholder:text-white/35"
            />
            <Search className="w-5 h-5 absolute left-4 top-3.5 text-white/30" />
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="hidden lg:flex items-center gap-6 text-xs font-mono pr-6 border-r border-white/15">
            <div className="flex flex-col items-end">
              <span className="text-white/40 text-[10px] uppercase">Gourmet Spots</span>
              <span className="text-orange-400 font-bold">{restaurants.length} ATELIERS ACTIVE</span>
            </div>
            <div className="w-px h-8 bg-white/10" />
            <div className="flex flex-col items-end">
              <span className="text-white/40 text-[10px] uppercase">Bookings</span>
              <span className="text-emerald-400 font-bold">{reservations.length} RESERVED</span>
            </div>
          </div>
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 border-2 border-white/10 shadow-lg shrink-0"></div>
        </div>
      </nav>

      {/* Main Core Full Height dashboard Panel but with Bento box classes */}
      <main className="flex-1 max-w-7xl mx-auto w-full p-4 lg:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start h-[calc(100vh-80px)] overflow-hidden">
        
        {/* L1: Search Discovery Sidebar (Col-Span 4) */}
        <div className="lg:col-span-4 flex flex-col gap-4 h-full overflow-y-auto pr-1">
          {/* Quick AI matching Controls - bento cell */}
          <div className="bg-zinc-900 border border-white/10 rounded-3xl p-5 space-y-4 relative overflow-hidden shadow-xl">
            {/* Ambient matching laser bar */}
            {aiMatchingLoading && (
              <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-orange-500 via-rose-500 to-orange-500 animate-pulse" />
            )}

            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-1.5 font-sans">
                <Sparkles className="w-4 h-4 text-orange-500 animate-spin" style={{ animationDuration: "8s" }} />
                Mood Matcher
              </h3>
              <p className="text-[10px] font-mono text-orange-400 bg-orange-500/15 py-0.5 px-2 rounded-full border border-orange-500/20 uppercase tracking-widest">Gemini 3.5</p>
            </div>

            <div className="space-y-3.5">
              <div>
                <label className="block text-[10px] font-mono font-bold text-white/50 uppercase mb-1.5">State your Mood</label>
                <select
                  value={userMood}
                  onChange={(e) => setUserMood(e.target.value)}
                  className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl py-2 px-3 text-xs text-slate-200 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/10 font-sans font-medium"
                >
                  <option value="Adventurous">🧭 Adventurous (Exotic dishes)</option>
                  <option value="Romantic Date">🥂 Romantic Date (Elegant atmospheres)</option>
                  <option value="Exhausted Workday">💼 Exhausted (Heavy savory comfort food)</option>
                  <option value="Wellness Recharge">🌱 Wellness (Wholesome organic nutrients)</option>
                  <option value="Late Snack Crave">🧁 Late Night Sweets (Desserts & mocha)</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-mono font-bold text-white/50 uppercase mb-1.5">Specific Cravings (Witty details)</label>
                <div className="relative">
                  <input
                    type="text"
                    value={userCraving}
                    onChange={(e) => setUserCraving(e.target.value)}
                    placeholder="e.g. 'thin crust, black sesame'..."
                    className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl py-2 px-3 text-xs text-slate-250 placeholder-slate-600 focus:outline-none focus:border-orange-500 shadow-inner"
                  />
                  <button
                    onClick={triggerAiProfileMatching}
                    disabled={aiMatchingLoading}
                    className="absolute right-1.5 top-1 bg-gradient-to-tr from-orange-500 to-rose-600 hover:from-orange-450 hover:to-rose-550 text-white text-[10px] font-bold tracking-widest uppercase px-2.5 py-1 rounded-lg transition-all disabled:opacity-40 cursor-pointer"
                  >
                    {aiMatchingLoading ? "MATCHING..." : "CALCULATE"}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Catalog Selection Controllers - bento cell */}
          <div className="bg-zinc-900 border border-white/10 rounded-3xl p-5 space-y-4 shadow-xl">
            {/* Show search bar on mobile, synched */}
            <div className="relative md:hidden">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-white/30" />
              <input
                type="text"
                placeholder="Search cravings..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl py-2 pl-9 pr-3 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-orange-500 font-sans"
              />
            </div>

            {/* Structured Quick Selectors */}
            <div className="grid grid-cols-3 gap-2 text-[10px] font-mono font-bold">
              <div>
                <label className="block text-white/40 uppercase mb-1.5">Cuisine</label>
                <select
                  value={filterCuisine}
                  onChange={(e) => setFilterCuisine(e.target.value)}
                  className="w-full bg-[#0A0A0B] border border-white/10 rounded-lg py-1.5 px-2 text-slate-300 focus:outline-none font-sans text-xs"
                >
                  <option>All Cuisines</option>
                  <option>Japanese</option>
                  <option>French</option>
                  <option>Italian</option>
                  <option>Vegan</option>
                  <option>Steakhouse</option>
                  <option>Desserts</option>
                </select>
              </div>

              <div>
                <label className="block text-white/40 uppercase mb-1.5">Dietary</label>
                <select
                  value={filterDiet}
                  onChange={(e) => setFilterDiet(e.target.value)}
                  className="w-full bg-[#0A0A0B] border border-white/10 rounded-lg py-1.5 px-2 text-slate-300 focus:outline-none font-sans text-xs"
                >
                  <option>All Diets</option>
                  <option>Omakase</option>
                  <option>Gluten-Free</option>
                  <option>100% Plant-Based</option>
                  <option>Organic</option>
                  <option>Dry-Aged</option>
                </select>
              </div>

              <div>
                <label className="block text-white/40 uppercase mb-1.5">Budget</label>
                <select
                  value={filterBudget}
                  onChange={(e) => setFilterBudget(e.target.value)}
                  className="w-full bg-[#0A0A0B] border border-white/10 rounded-lg py-1.5 px-2 text-slate-300 focus:outline-none font-sans text-xs"
                >
                  <option>All Budgets</option>
                  <option>$</option>
                  <option>$$</option>
                  <option>$$$</option>
                  <option>$$$$</option>
                </select>
              </div>
            </div>
          </div>

          {/* List of nearby restaurants */}
          <div className="flex-1 space-y-3.5 overflow-y-auto scrollbar-thin scrollbar-thumb-zinc-850">
            <div className="text-[11px] font-mono text-white/40 uppercase tracking-widest flex items-center justify-between font-bold px-1 select-none">
              <span>EXPLORE {filteredRestaurants.length} ATELIERS</span>
              <span>Sorted by suitability</span>
            </div>

            {filteredRestaurants.length === 0 ? (
              <div className="bg-zinc-900 border border-white/10 rounded-3xl p-6 text-center space-y-2">
                <AlertCircle className="w-8 h-8 text-orange-500/60 mx-auto" />
                <p className="text-xs text-white/50">No restaurants match your selected cravings or filter boundaries.</p>
                <button
                  onClick={() => {
                    setFilterCuisine("All Cuisines");
                    setFilterDiet("All Diets");
                    setFilterBudget("All Budgets");
                    setSearchQuery("");
                  }}
                  className="text-orange-400 hover:underline text-[11px] font-mono font-bold"
                >
                  Clear Discovery Filters
                </button>
              </div>
            ) : (
              filteredRestaurants.map((rest) => {
                const isSelected = rest.id === selectedId;
                const matchScore = rest.matchScore || 0;
                
                return (
                  <div
                    key={rest.id}
                    onClick={() => handleSelectRestaurant(rest.id)}
                    className={`rounded-3xl p-3.5 border cursor-pointer transition-all duration-300 flex gap-4.5 relative overflow-hidden group ${
                      isSelected 
                        ? "bg-zinc-900 border-orange-500/80 shadow-lg ring-1 ring-orange-500/20" 
                        : "bg-zinc-900/60 hover:bg-zinc-900 border-white/5 hover:border-white/10"
                    }`}
                  >
                    {/* Visual trending ribbon tag */}
                    {rest.isTrending && (
                      <div className="absolute top-0 right-0 bg-gradient-to-tr from-orange-500 to-rose-600 text-white text-[9px] font-mono font-extrabold px-2 py-0.5 rounded-bl-xl uppercase tracking-wider">
                        TRENDING
                      </div>
                    )}

                    {/* Left image catalog with overlay */}
                    <div className="w-16 h-16 sm:w-20 sm:h-20 bg-[#0A0A0B] rounded-2xl overflow-hidden flex-shrink-0 border border-white/5">
                      <img
                        src={rest.image}
                        alt="Restaurant Cover"
                        aria-label={rest.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                    </div>

                    <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] bg-[#0A0A0B] text-white/50 font-bold px-2 py-0.5 rounded-lg border border-white/5 font-sans">
                            {rest.cuisine}
                          </span>
                          <span className="text-white/40 font-mono text-[10px]">{rest.distance}</span>
                        </div>
                        <h4 className="text-sm font-sans font-bold text-white group-hover:text-orange-400 transition-colors truncate">
                          {rest.name}
                        </h4>
                      </div>

                      <div className="flex items-center justify-between mt-1">
                        <div className="flex items-center text-white/60 text-xs">
                          <Star className="w-3.5 h-3.5 fill-orange-500 text-orange-500 mr-1" />
                          <span className="font-semibold">{rest.rating}</span>
                        </div>

                        {matchScore > 0 && (
                          <div className={`text-[10px] font-mono font-extrabold px-2 py-0.5 rounded-lg border ${
                            matchScore >= 85 
                              ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" 
                              : "bg-orange-500/10 text-orange-400 border-orange-500/20"
                          }`}>
                            AI MATCH: {matchScore}%
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* L2: Live Interactive Maps Column (Col-Span 5) */}
        <div className="lg:col-span-5 flex flex-col gap-4 h-full">
          {/* Map Representation Controllers - bento cell */}
          <div className="bg-zinc-900 border border-white/10 rounded-3xl p-3 flex items-center justify-between">
            <span className="text-xs font-mono font-bold text-white/50 px-3 flex items-center gap-1.5 uppercase font-sans tracking-wide">
              <Compass className="w-4 h-4 text-orange-500 animate-spin" style={{ animationDuration: "12s" }} />
              MAP ENGINE SELECT
            </span>
            
            <div className="bg-[#0A0A0B] p-1 rounded-2xl border border-white/5 flex gap-1 text-[11px] font-mono">
              <button
                onClick={() => setActiveMapTab("mock")}
                className={`px-3 py-1.5 rounded-xl transition-all ${
                  activeMapTab === "mock" ? "bg-gradient-to-tr from-orange-500 to-rose-600 text-white font-extrabold shadow-md" : "text-white/50 hover:text-white"
                }`}
              >
                🗺️ VECTOR RADAR
              </button>
              <button
                onClick={() => setActiveMapTab("real")}
                className={`px-3 py-1.5 rounded-xl transition-all flex items-center gap-1 ${
                  activeMapTab === "real" ? "bg-gradient-to-tr from-orange-500 to-rose-600 text-white font-extrabold shadow-md" : "text-white/50 hover:text-white"
                }`}
              >
                🛰️ GOOGLE SATELLITE
              </button>
            </div>
          </div>

          {/* Interactive map renders */}
          <div className="flex-1 min-h-[320px] rounded-3xl overflow-hidden relative border border-white/10 shadow-xl bg-[#0A0A0B]">
            {activeMapTab === "mock" ? (
              <MapMock
                restaurants={filteredRestaurants}
                selectedId={selectedId}
                onSelectRestaurant={handleSelectRestaurant}
                activeDeliveryId={activeDelivery ? activeDelivery.restaurantId : null}
                deliveryProgress={activeDelivery ? activeDelivery.progress : 0}
              />
            ) : (
              <MapReal
                restaurants={filteredRestaurants}
                selectedId={selectedId}
                onSelectRestaurant={handleSelectRestaurant}
              />
            )}
          </div>

          {/* AI Advisor chatbot drawer */}
          <div className="h-[280px] sm:h-[320px]">
            <AIAdvisor 
              onSuggestRestaurants={handleAdvisorSuggestedIds} 
              selectedRestaurantName={selectedRestaurant ? selectedRestaurant.name : null}
            />
          </div>
        </div>

        {/* L3: Restaurant Details Drawer/Form panel (Col-Span 3) */}
        <div className="lg:col-span-3 h-full overflow-y-auto pr-1">
          {selectedRestaurant ? (
            <div className="space-y-4">
              <RestaurantDetail
                restaurant={selectedRestaurant}
                onBookReservation={handleBookReservation}
                onStartDeliverySimulator={handleStartDelivery}
                activeDelivery={activeDelivery && activeDelivery.restaurantId === selectedRestaurant.id ? activeDelivery : null}
                reservations={reservations}
              />
              
              {/* Delivery Driver live tracker float if active elsewhere */}
              {activeDelivery && activeDelivery.restaurantId !== selectedRestaurant.id && (
                <div className="bg-zinc-900 border border-orange-500/20 rounded-3xl p-4 space-y-3 font-sans relative shadow-xl">
                  <div className="absolute top-0 right-0 bg-gradient-to-tr from-orange-500 to-rose-600 text-white text-[9px] font-mono font-bold px-2.5 py-1 rounded-bl-xl uppercase">ACTIVE DISPATCH</div>
                  <h5 className="text-xs font-bold text-orange-500 uppercase flex items-center gap-1 font-mono">
                    🏍️ Delivery tracking active
                  </h5>
                  <p className="text-[11px] text-white/50 leading-relaxed font-sans">
                    Your meal is actively commuting from <strong>{activeDelivery.restaurantName}</strong>! Estimated {activeDelivery.estimatedMinutes} minutes. Follow on map.
                  </p>
                  <button
                    onClick={() => setSelectedId(activeDelivery.restaurantId)}
                    className="w-full bg-[#0A0A0B] hover:bg-[#0A0A0B]/80 text-[10px] font-mono text-white/60 hover:text-orange-400 py-2 rounded-xl border border-white/5 transition-colors"
                  >
                    SELECT RESTAURANT TO TRACK
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-zinc-900 border border-white/10 rounded-3xl p-6 text-center text-xs text-white/50 flex flex-col items-center justify-center space-y-3 h-[400px]">
              <ChefHat className="w-10 h-10 text-white/30" />
              <p>Select a gourmet restaurant on the explorer bar to view their signature menus, customer critiques, booking forms, and delivery options.</p>
            </div>
          )}
        </div>

      </main>
    </div>
  );
}
