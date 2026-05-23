export interface MenuItem {
  id: string;
  name: string;
  price: string;
  category: string;
  description: string;
  image: string;
}

export interface Review {
  id: string;
  userName: string;
  avatar: string;
  rating: number;
  date: string;
  comment: string;
}

export interface Restaurant {
  id: string;
  name: string;
  cuisine: string;
  rating: number;
  reviewsCount: number;
  priceLevel: "$$" | "$$$" | "$$$$" | "$";
  address: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  image: string;
  description: string;
  distance: string; // e.g. "0.4 miles"
  phone: string;
  tags: string[];
  features: string[];
  matchScore?: number; // Calculated dynamically by AI matching
  aiReason?: string; // AI generated text personalized to the user's mood
  menu: MenuItem[];
  reviews: Review[];
  isTrending?: boolean;
}

export interface Reservation {
  id: string;
  restaurantId: string;
  restaurantName: string;
  date: string;
  time: string;
  guests: number;
  specialRequests?: string;
  status: "confirmed" | "completed" | "cancelled";
}

export interface OrderTrack {
  restaurantId: string;
  restaurantName: string;
  status: "placed" | "preparing" | "on_the_way" | "delivered";
  driverName?: string;
  driverPhone?: string;
  progress: number; // 0 to 100
  estimatedMinutes: number;
  routeCoordinates: { lat: number; lng: number }[];
  currentDriverPosition: { lat: number; lng: number };
}

export interface AIAssistantMessage {
  id: string;
  sender: "user" | "ai";
  text: string;
  timestamp: string;
  suggestedRestaurants?: string[]; // IDs of matching restaurants
}
