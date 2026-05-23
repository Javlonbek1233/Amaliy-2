import { useState, useEffect, FormEvent } from "react";
import { Restaurant, Reservation, OrderTrack } from "../types";
import { 
  Star, Phone, MapPin, Calendar, Users, Clock, Info, 
  ChevronRight, Compass, ShieldCheck, Heart, ShoppingBag, Truck, Check, Sparkles, User
} from "lucide-react";

interface RestaurantDetailProps {
  restaurant: Restaurant;
  onBookReservation: (res: Omit<Reservation, "id" | "status">) => void;
  onStartDeliverySimulator: (order: OrderTrack) => void;
  activeDelivery?: OrderTrack | null;
  reservations: Reservation[];
}

export default function RestaurantDetail({
  restaurant,
  onBookReservation,
  onStartDeliverySimulator,
  activeDelivery,
  reservations,
}: RestaurantDetailProps) {
  const [activeTab, setActiveTab] = useState<"menu" | "reserve" | "reviews" | "delivery">("menu");
  
  // Reservation Form State
  const [bookingDate, setBookingDate] = useState("");
  const [bookingTime, setBookingTime] = useState("19:00");
  const [bookingGuests, setBookingGuests] = useState(2);
  const [bookingRequests, setBookingRequests] = useState("");
  const [bookingSubmitted, setBookingSubmitted] = useState(false);

  // Delivery simulation triggering
  const [isDeliverySimulating, setIsDeliverySimulating] = useState(false);

  // Check if booking was already created for this restaurant
  const bookedSlots = reservations.filter(r => r.restaurantId === restaurant.id);

  useEffect(() => {
    // Reset submitted states when restaurant changes
    setBookingSubmitted(false);
  }, [restaurant]);

  const handleBookingSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!bookingDate) return;

    onBookReservation({
      restaurantId: restaurant.id,
      restaurantName: restaurant.name,
      date: bookingDate,
      time: bookingTime,
      guests: bookingGuests,
      specialRequests: bookingRequests
    });

    setBookingSubmitted(true);
    setBookingRequests("");
  };

  const handleDeliveryTrigger = () => {
    setIsDeliverySimulating(true);
    
    // SF coordinates matching the mock radar map
    // Build simulated path coordinates from restaurant down to user at (450, 400)
    const order: OrderTrack = {
      restaurantId: restaurant.id,
      restaurantName: restaurant.name,
      status: "placed",
      progress: 0,
      estimatedMinutes: 25,
      driverName: "Daphne Vance",
      driverPhone: "+1 (415) 555-4029",
      routeCoordinates: [
        { lat: restaurant.coordinates.lat, lng: restaurant.coordinates.lng },
        { lat: 37.7858, lng: -122.4068 }, // Intermediate turn
        { lat: 37.7820, lng: -122.4047 }  // Home delivery coordinates (user)
      ],
      currentDriverPosition: { ...restaurant.coordinates }
    };

    onStartDeliverySimulator(order);
  };

  return (
    <div className="bg-zinc-900 border border-white/10 rounded-3xl overflow-hidden flex flex-col shadow-xl">
      {/* Visual cinematic banner */}
      <div className="relative h-48 sm:h-56 bg-black overflow-hidden">
        <img
          src={restaurant.image}
          aria-label={restaurant.name}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover opacity-90 transition-transform duration-700 hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-900 via-zinc-900/40 to-transparent" />
        
        {/* Quality match highlights */}
        {restaurant.matchScore && (
          <div className="absolute top-4 left-4 bg-gradient-to-tr from-orange-500 to-rose-600 text-white text-xs font-black px-3 py-1.5 rounded-xl border border-white/10 shadow-lg flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 fill-white text-white" />
            <span>AI MATCH: {restaurant.matchScore}%</span>
          </div>
        )}

        <div className="absolute bottom-4 left-4 right-4 text-slate-100 space-y-1">
          <div className="flex items-center gap-2">
            <span className="bg-orange-500/20 text-orange-400 text-[10px] font-mono font-bold tracking-widest uppercase px-2 py-0.5 rounded border border-orange-500/35">
              {restaurant.cuisine}
            </span>
            <span className="text-white/70 text-xs flex items-center font-semibold">
              <Star className="w-3.5 h-3.5 fill-orange-500 text-orange-500 mr-1" />
              {restaurant.rating} ({restaurant.reviewsCount} critiques)
            </span>
          </div>
          <h2 className="text-lg sm:text-xl font-sans font-bold tracking-tight text-white leading-tight">
            {restaurant.name}
          </h2>
        </div>
      </div>

      {/* Brief metadata specs */}
      <div className="p-4 border-b border-white/5 bg-black/40 grid grid-cols-2 gap-3 text-xs text-white/50">
        <div className="flex items-center gap-2">
          <MapPin className="w-4 h-4 text-orange-500 flex-shrink-0" />
          <span className="truncate">{restaurant.address}</span>
        </div>
        <div className="flex items-center gap-2 col-span-1 justify-end font-mono">
          <span className="text-white/30">Tier:</span>
          <span className="text-orange-400 font-bold">{restaurant.priceLevel}</span>
          <span className="text-white/20">|</span>
          <span className="bg-[#0A0A0B] px-1.5 py-0.5 rounded border border-white/5 text-[10px] uppercase">{restaurant.distance}</span>
        </div>
      </div>

      {restaurant.aiReason && (
        <div className="bg-orange-500/5 border-b border-white/5 p-4 flex items-start gap-2.5">
          <div className="w-6 h-6 rounded-lg bg-orange-500/10 border border-orange-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
            <Sparkles className="w-3.5 h-3.5 text-orange-500" />
          </div>
          <div className="text-xs">
            <span className="text-orange-400 font-bold font-sans">Matching Insight:</span>{" "}
            <span className="text-white/60 font-sans italic leading-relaxed">{restaurant.aiReason}</span>
          </div>
        </div>
      )}

      {/* Segmented interaction tabs */}
      <div className="flex border-b border-white/5 bg-black/40 font-sans font-semibold text-xs text-white/50">
        <button
          onClick={() => setActiveTab("menu")}
          className={`flex-1 py-3 text-center transition-all cursor-pointer ${activeTab === "menu" ? "text-orange-400 border-b-2 border-orange-500 bg-black/20" : "hover:text-white"}`}
        >
          🍴 Food Catalog
        </button>
        <button
          onClick={() => setActiveTab("reserve")}
          className={`flex-1 py-3 text-center transition-all cursor-pointer relative ${activeTab === "reserve" ? "text-orange-400 border-b-2 border-orange-500 bg-black/20" : "hover:text-white"}`}
        >
          📅 Reserve Slot
          {bookedSlots.length > 0 && (
            <span className="absolute top-1 right-2 w-2 h-2 bg-emerald-500 rounded-full" />
          )}
        </button>
        <button
          onClick={() => setActiveTab("reviews")}
          className={`flex-1 py-3 text-center transition-all cursor-pointer ${activeTab === "reviews" ? "text-orange-400 border-b-2 border-orange-500 bg-black/20" : "hover:text-white"}`}
        >
          ⭐ Reviews
        </button>
        <button
          onClick={() => setActiveTab("delivery")}
          className={`flex-1 py-3 text-center transition-all cursor-pointer ${activeTab === "delivery" ? "text-orange-400 border-b-2 border-orange-500 bg-black/20" : "hover:text-white"}`}
        >
          🛵 Speed Delivery
        </button>
      </div>

      {/* Main Tab panel box */}
      <div className="p-4 flex-1 h-[280px] sm:h-[320px] overflow-y-auto">
        {/* T1: Menu Gallery */}
        {activeTab === "menu" && (
          <div className="space-y-4">
            <div className="text-[11px] font-mono text-white/40 uppercase tracking-wider flex items-center justify-between">
              <span>Selected Signature Dishes</span>
              <span>Chef Handcrafted</span>
            </div>
            
            <div className="grid grid-cols-1 gap-3.5">
              {restaurant.menu.map((item) => (
                <div key={item.id} className="bg-black/20 hover:bg-black/40 rounded-2xl p-3 border border-white/5 flex gap-3 transition-colors">
                  <img
                    src={item.image}
                    aria-label={item.name}
                    referrerPolicy="no-referrer"
                    className="w-16 h-16 sm:w-20 sm:h-20 object-cover rounded-xl border border-white/5 flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-start justify-between">
                      <h4 className="text-xs sm:text-sm font-sans font-bold text-white truncate">{item.name}</h4>
                      <span className="text-orange-400 text-xs font-mono font-bold bg-orange-500/10 px-2 py-0.5 rounded border border-orange-500/20">{item.price}</span>
                    </div>
                    <p className="text-[11px] text-white/60 line-clamp-2 leading-relaxed font-sans">{item.description}</p>
                    <span className="inline-block text-[10px] font-mono text-white/40 uppercase font-bold tracking-widest">{item.category}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* T2: Reservation System */}
        {activeTab === "reserve" && (
          <div className="space-y-4">
            {bookingSubmitted ? (
              <div className="bg-emerald-500/5 rounded-2xl border border-emerald-500/20 p-5 text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center mx-auto text-emerald-400">
                  <ShieldCheck className="w-6 h-6 animate-bounce" />
                </div>
                <h4 className="text-sm font-bold text-emerald-400 font-sans">Gourmet Seat Confirmed!</h4>
                <p className="text-xs text-white/50 leading-relaxed font-sans">
                  Your premium dining booking for <strong>{bookingGuests} guests</strong> at <strong>{restaurant.name}</strong> has been secured for <strong>{bookingDate}</strong> at {bookingTime}. Welcome cocktail scheduled!
                </p>
                <button
                  type="button"
                  onClick={() => setBookingSubmitted(false)}
                  className="bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 text-xs font-semibold px-4 py-2 rounded-xl transition-all border border-emerald-500/20 active:scale-95 cursor-pointer"
                >
                  Book Another Slot
                </button>
              </div>
            ) : (
              <form onSubmit={handleBookingSubmit} className="space-y-3.5">
                <div className="text-[11px] font-mono text-white/40 uppercase tracking-widest flex items-center justify-between">
                  <span>Enter reservation specs</span>
                  <span>Instant Concierge Confirmation</span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-mono font-bold text-white/50 uppercase mb-1">Target Date</label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-2.5 w-4 h-4 text-white/40" />
                      <input
                        type="date"
                        required
                        value={bookingDate}
                        onChange={(e) => setBookingDate(e.target.value)}
                        className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl py-2 pl-9 pr-3 text-xs text-white focus:outline-none focus:border-orange-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono font-bold text-white/50 uppercase mb-1">Time Slot</label>
                    <div className="relative">
                      <Clock className="absolute left-3 top-2.5 w-4 h-4 text-white/40" />
                      <select
                        value={bookingTime}
                        onChange={(e) => setBookingTime(e.target.value)}
                        className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl py-2 pl-9 pr-3 text-xs text-white focus:outline-none focus:border-orange-500 font-sans"
                      >
                        <option value="17:00">5:00 PM</option>
                        <option value="18:00">6:00 PM</option>
                        <option value="19:00">7:00 PM (Prime)</option>
                        <option value="20:00">8:00 PM (Prime)</option>
                        <option value="21:00">9:00 PM</option>
                        <option value="22:00">10:00 PM</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-mono font-bold text-white/50 uppercase mb-1">Guests Group</label>
                    <div className="relative">
                      <Users className="absolute left-3 top-2.5 w-4 h-4 text-white/40" />
                      <input
                        type="number"
                        min="1"
                        max="12"
                        required
                        value={bookingGuests}
                        onChange={(e) => setBookingGuests(parseInt(e.target.value) || 2)}
                        className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl py-2 pl-9 pr-3 text-xs text-white focus:outline-none focus:border-orange-500 font-sans"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono font-bold text-white/50 uppercase mb-1">Special Cravings</label>
                    <input
                      type="text"
                      placeholder="e.g. window seat, allergic..."
                      value={bookingRequests}
                      onChange={(e) => setBookingRequests(e.target.value)}
                      className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:border-orange-500 font-sans"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full bg-gradient-to-tr from-orange-500 to-rose-600 text-white text-xs font-extrabold tracking-widest uppercase py-3 rounded-xl transition-all active:scale-95 shadow-md flex items-center justify-center gap-2 cursor-pointer hover:opacity-95"
                >
                  <Users className="w-4 h-4" />
                  INITIATE ATELIER BOOKING
                </button>
              </form>
            )}

            {/* List booked slots in history */}
            {bookedSlots.length > 0 && (
              <div className="mt-4 border-t border-white/5 pt-3">
                <span className="block text-[10px] font-mono text-white/40 uppercase tracking-widest mb-2 font-bold">Active Bookings At This Atelier</span>
                <div className="space-y-2">
                  {bookedSlots.map((res) => (
                    <div key={res.id} className="bg-black/45 border border-emerald-500/15 rounded-xl px-3.5 py-2 flex items-center justify-between text-xs font-mono">
                      <div className="flex items-center gap-2 text-white/70">
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Date: {res.date} @ {res.time}</span>
                      </div>
                      <span className="text-[10px] uppercase bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/20 font-sans font-bold">Confirmed</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* T3: Reviews Panel */}
        {activeTab === "reviews" && (
          <div className="space-y-4">
            <div className="text-[11px] font-mono text-white/40 uppercase tracking-widest flex items-center justify-between font-bold">
              <span>Customer Chronicles</span>
              <span>100% UNBIASED SATISFACTION</span>
            </div>

            <div className="space-y-3.5">
              {restaurant.reviews.map((rev) => (
                <div key={rev.id} className="bg-black/20 border border-white/5 rounded-2xl p-3 space-y-2 flex flex-col">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 bg-white/5 rounded-full overflow-hidden border border-white/10 flex items-center justify-center text-white/60">
                        {rev.avatar.startsWith("http") ? (
                          <img src={rev.avatar} alt="Avatar" className="w-full h-full object-cover" />
                        ) : (
                          <User className="w-full h-full p-1 text-white/60" />
                        )}
                      </div>
                      <div>
                        <span className="text-xs font-bold text-white block font-sans">{rev.userName}</span>
                        <span className="text-[9px] font-mono text-white/40 uppercase">{rev.date}</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center text-orange-400 font-mono text-xs font-bold bg-orange-500/15 border border-orange-550/20 py-0.5 px-2 rounded-lg">
                      <Star className="w-3 h-3 fill-orange-500 text-orange-500 mr-1" />
                      {rev.rating}.0
                    </div>
                  </div>
                  
                  <p className="text-white/70 text-xs leading-relaxed italic font-sans">{rev.comment}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* T4: Delivery speed Sim */}
        {activeTab === "delivery" && (
          <div className="space-y-4">
            <div className="text-[11px] font-mono text-white/40 uppercase tracking-widest flex items-center justify-between font-bold">
              <span>GPS Delivery Sim System</span>
              <span>Real-time coordinates</span>
            </div>

            {activeDelivery && activeDelivery.restaurantId === restaurant.id ? (
              <div className="bg-black/30 border border-orange-500/15 rounded-2xl p-4 space-y-4 text-center">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-white/40">Transit Status:</span>
                  <span className="text-orange-400 font-bold uppercase animate-pulse">
                    {activeDelivery.status === "placed" && "🥣 Preparing Box"}
                    {activeDelivery.status === "preparing" && "🔥 Cooking reduction"}
                    {activeDelivery.status === "on_the_way" && "🛵 Cruise Delivery"}
                    {activeDelivery.status === "delivered" && "🎉 Arrived & Served"}
                  </span>
                </div>

                {/* Progress bar container */}
                <div className="space-y-2">
                  <div className="w-full h-2.5 bg-[#0A0A0B] rounded-full overflow-hidden border border-white/5">
                    <div 
                      className="h-full bg-gradient-to-r from-orange-500 to-rose-600 transition-all duration-300" 
                      style={{ width: `${activeDelivery.progress}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[11px] font-mono text-white/40 font-bold">
                    <span>PROGRESS: {activeDelivery.progress}%</span>
                    <span>EST: {activeDelivery.estimatedMinutes} mins ready</span>
                  </div>
                </div>

                <div className="p-3 bg-black/40 border border-white/5 rounded-xl flex items-center gap-3 text-left">
                  <div className="w-9 h-9 bg-orange-500/15 rounded-lg flex items-center justify-center border border-orange-500/25 text-orange-400 flex-shrink-0">
                    <Truck className="w-5 h-5 animate-pulse" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="block text-xs font-bold text-white font-sans">{activeDelivery.driverName}</span>
                    <span className="block text-[10px] text-white/40 font-mono font-bold uppercase">{activeDelivery.driverPhone}</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-4 text-center py-2">
                <div className="w-14 h-14 bg-orange-500/10 rounded-2xl flex items-center justify-center mx-auto border border-orange-500/25">
                  <Truck className="w-7 h-7 text-orange-400" />
                </div>
                
                <h4 className="text-sm font-bold text-white font-sans">Simulate Delivery Ride</h4>
                
                <p className="text-xs text-white/50 leading-relaxed max-w-sm mx-auto font-sans">
                  Experience our instant simulated delivery route! Initiating a ride launches a GPS vehicle on the <strong>Food Radar map</strong>, moving in real-time along street coordinates to your home nodes.
                </p>

                <button
                  type="button"
                  onClick={handleDeliveryTrigger}
                  className="bg-gradient-to-tr from-orange-500 to-rose-600 text-white font-mono text-[11px] font-bold tracking-widest uppercase px-5 py-3 rounded-xl transition-all border border-orange-500/20 active:scale-95 shadow-lg inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" />
                  INITIATE SIMULATED COURIER
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
