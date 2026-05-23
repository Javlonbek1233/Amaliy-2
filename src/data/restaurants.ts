import { Restaurant } from "../types";

export const SAMPLE_RESTAURANTS: Restaurant[] = [
  {
    id: "rest-1",
    name: "Sakura Omakase Atelier",
    cuisine: "Japanese",
    rating: 4.8,
    reviewsCount: 312,
    priceLevel: "$$$$",
    address: "582 Sakura Lane, San Francisco, CA 94108",
    coordinates: { lat: 37.7925, lng: -122.4055 },
    image: "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=800&q=80",
    description: "An intimate 12-seat Japanese sushi counter serving seasonal Chef's choices, premium imported ingredients, and curated sakes in a quiet minimalist setting.",
    distance: "0.2 mi",
    phone: "(415) 555-8921",
    tags: ["Omakase", "Fine Dining", "Sushi", "Intimate"],
    features: ["Valet Parking", "Sake Pairing", "Chef Table", "Aesthetic Interior"],
    isTrending: true,
    menu: [
      {
        id: "menu-1-1",
        name: "Chef's 18-Course Omakase",
        price: "$185",
        category: "Main",
        description: "Exquisite hand-formed nigiri, premium A5 Wagyu beef courses, seasonal sashimi, and hand-whisked Kyoto matcha.",
        image: "https://images.unsplash.com/photo-1611143669185-af224c5e3252?auto=format&fit=crop&w=400&q=80"
      },
      {
        id: "menu-1-2",
        name: "Hokkaido Uni Gunkan",
        price: "$24",
        category: "A La Carte",
        description: "Rich and buttery sea urchin from Hokkaido wrapped in crisp nori topped with gold flakes.",
        image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=400&q=80"
      },
      {
        id: "menu-1-3",
        name: "Toro Carpaccio with Truffle",
        price: "$32",
        category: "Appetizer",
        description: "Seared fatty tuna drizzled in white truffle oil, yuzu ponzu, and shaved mountain scallions.",
        image: "https://images.unsplash.com/photo-1534482421-64566f976cfa?auto=format&fit=crop&w=400&q=80"
      }
    ],
    reviews: [
      {
        id: "rev-1-1",
        userName: "Elena Rostova",
        avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=100&q=80",
        rating: 5,
        date: "2 days ago",
        comment: "Absolute perfection. Each piece of nigiri was a work of art. The truffle toro literally dissolved on the tongue. Easily one of the best sushis in Northern California!"
      },
      {
        id: "rev-1-1b",
        userName: "Marc Henderson",
        avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=100&q=80",
        rating: 4,
        date: "1 week ago",
        comment: "Excellent high-end dining, though it is quite difficult to secure a slot. The sake recommendations paired beautifully with each flight."
      }
    ]
  },
  {
    id: "rest-2",
    name: "L'Ambrois Modern Craft",
    cuisine: "French",
    rating: 4.9,
    reviewsCount: 184,
    priceLevel: "$$$$",
    address: "931 Pine Hill Boulevard, San Francisco, CA 94109",
    coordinates: { lat: 37.7885, lng: -122.4112 },
    image: "https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&w=800&q=80",
    description: "Contemporary French bistro specializing in progressive wine parings, botanical reductions, and artisanal desserts styled around high modern luxury.",
    distance: "0.5 mi",
    phone: "(415) 555-1204",
    tags: ["Michelin Style", "Wine Cellar", "Gourmet", "Luxury"],
    features: ["Outdoor Garden", "Sommelier Service", "Tasting Menus", "Private Dining"],
    isTrending: true,
    menu: [
      {
        id: "menu-2-1",
        name: "L'Ambrois Tasting Flight",
        price: "$145",
        category: "Main",
        description: "7-course culinary exploration encompassing hand-dived scallops, roasted duck breast, and lavender infused soufflé.",
        image: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=400&q=80"
      },
      {
        id: "menu-2-2",
        name: "Foie Gras with Cherry Jus",
        price: "$39",
        category: "Appetizer",
        description: "Pan-seared artisanal foie gras served with caramelized sour cherries and warm salted brioche.",
        image: "https://images.unsplash.com/photo-1600891964599-f61ba0e24092?auto=format&fit=crop&w=400&q=80"
      }
    ],
    reviews: [
      {
        id: "rev-2-1",
        userName: "Chef Justin Miller",
        avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=100&q=80",
        rating: 5,
        date: "3 days ago",
        comment: "Splendid mastery of traditional reduction methods combined with avant-garde herbal infusions. The wine selection is truly world-class."
      }
    ]
  },
  {
    id: "rest-3",
    name: "Trattoria Bella Napoli",
    cuisine: "Italian",
    rating: 4.6,
    reviewsCount: 542,
    priceLevel: "$$",
    address: "104 Stockton Street, San Francisco, CA 94108",
    coordinates: { lat: 37.7858, lng: -122.4068 },
    image: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80",
    description: "Vibrant family-run trattoria bringing Naples flavor with handmade sourdough pizzas, creamy fresh pastas, and authentic campania wines.",
    distance: "0.3 mi",
    phone: "(415) 555-4590",
    tags: ["Wood-fired Pizza", "Handmade Pasta", "Cozy", "Family Friendly"],
    features: ["Casual Dining", "Takeout Available", "Kids Friendly", "Gluten-Free Options"],
    menu: [
      {
        id: "menu-3-1",
        name: "Napoli Margherita D.O.C.",
        price: "$21",
        category: "Pizza",
        description: "San Marzano tomatoes, fresh buffalo mozzarella, aromatic sweet basil leaves, and cold-pressed extra virgin olive oil.",
        image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=400&q=80"
      },
      {
        id: "menu-3-2",
        name: "Truffle Gnocchi di Patate",
        price: "$26",
        category: "Pasta",
        description: "Soft pillow-like potato gnocchi tossed in a decadent Parmigiano Reggiano and white truffle cream sauce.",
        image: "https://images.unsplash.com/photo-1645112411341-6c4fd023714a?auto=format&fit=crop&w=400&q=80"
      }
    ],
    reviews: [
      {
        id: "rev-3-1",
        userName: "Sofia Lorenti",
        avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80",
        rating: 5,
        date: "Last month",
        comment: "This pizza base is exceptionally fluffy and charred in the best way imaginable. It transported me directly back to Campania! Excellent service."
      }
    ]
  },
  {
    id: "rest-4",
    name: "The Organic Botanical Table",
    cuisine: "Vegan",
    rating: 4.7,
    reviewsCount: 228,
    priceLevel: "$$",
    address: "240 Sutter Street, San Francisco, CA 94108",
    coordinates: { lat: 37.7901, lng: -122.4042 },
    image: "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=800&q=80",
    description: "A bright, glass-green organic greenhouse cafe offering fully plant-based nourish bowls, coldpress immunities, and edible-flower pastries.",
    distance: "0.4 mi",
    phone: "(415) 555-8811",
    tags: ["100% Plant-Based", "Organic", "Gluten-Free", "Healthy Boost"],
    features: ["Eco Friendly", "Free Wi-Fi", "Pet-Friendly Patio", "Sustainably Sourced"],
    menu: [
      {
        id: "menu-4-1",
        name: "Zen Garden Protein Bowl",
        price: "$19",
        category: "Main",
        description: "Quinoa base, roasted maple chickpeas, avocado cream, pickled ginger, sea veg, and garden herb dressing.",
        image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=400&q=80"
      },
      {
        id: "menu-4-2",
        name: "Blue Spirulina Elixir",
        price: "$9",
        category: "Beverage",
        description: "Fresh coconut water blended with botanical extracts, blue spirulina powders, ginger root, and raw active honey.",
        image: "https://images.unsplash.com/photo-1556881286-fc6915169721?auto=format&fit=crop&w=400&q=80"
      }
    ],
    reviews: [
      {
        id: "rev-4-1",
        userName: "Chloe Vance",
        avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=100&q=80",
        rating: 5,
        date: "5 days ago",
        comment: "Mind-blowingly aesthetic and incredibly flavorful! As someone who eats dairy-free, finding a place this dedicated and gourmet is rare."
      }
    ]
  },
  {
    id: "rest-5",
    name: "Flame & Crafted Charcoal",
    cuisine: "Steakhouse",
    rating: 4.8,
    reviewsCount: 290,
    priceLevel: "$$$",
    address: "415 Pine Street, San Francisco, CA 94104",
    coordinates: { lat: 37.7918, lng: -122.4022 },
    image: "https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=800&q=80",
    description: "An upscale oak-wood-fired grill house designed inside a gothic mid-century cellar. Specializes in dry-aged tomahawks and craft bourbon mixers.",
    distance: "0.3 mi",
    phone: "(415) 555-9031",
    tags: ["Dry-Aged", "Whiskey Bar", "Wood Grill", "Intense Flavor"],
    features: ["Moody Ambiance", "Bar Counter", "Signature Cocktails", "Late Night Dining"],
    menu: [
      {
        id: "menu-5-1",
        name: "45-Day Dry Aged Tomahawk",
        price: "$120",
        category: "Main",
        description: "Served on a hot volcanic block with cold-pressed herb butter and dry-rubbed salt crystals.",
        image: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=400&q=80"
      },
      {
        id: "menu-5-2",
        name: "Smoked Stout Mac & Cheese",
        price: "$16",
        category: "Side",
        description: "Creamy aged white cheddar cheese folded with oatmeal stout porter, topped with crunchy smoked pork pancetta.",
        image: "https://images.unsplash.com/photo-1543339494-b4cd4f7ba686?auto=format&fit=crop&w=400&q=80"
      }
    ],
    reviews: [
      {
        id: "rev-5-1",
        userName: "Dr. Arthur Pendelton",
        avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=100&q=80",
        rating: 5,
        date: "3 weeks ago",
        comment: "The tomahawk was smoked to a spectacular medium-rare perfection. Highly recommends the smoked cherry infusion cocktail."
      }
    ]
  },
  {
    id: "rest-6",
    name: "Matcha & Mochi Atelier",
    cuisine: "Desserts",
    rating: 4.5,
    reviewsCount: 421,
    priceLevel: "$",
    address: "710 Kearny Street, San Francisco, CA 94108",
    coordinates: { lat: 37.7932, lng: -122.4048 },
    image: "https://images.unsplash.com/photo-1536184071535-7890667e79f9?auto=format&fit=crop&w=800&q=80",
    description: "A calming warm-wood bakery serving Japanese matcha crafts, soft cloud fluffy cotton pancakes, and freshly beaten mochi in various seasonal toppings.",
    distance: "0.1 mi",
    phone: "(415) 555-0012",
    tags: ["Japanese Pastry", "Matcha Latte", "Aesthetic Desserts", "Cozy Corner"],
    features: ["Aesthetic Seating", "Custom Gift Sets", "Vegan Options Available", "Merchandise Shop"],
    menu: [
      {
        id: "menu-6-1",
        name: "Uji Matcha soufflé Pancake",
        price: "$18",
        category: "Dessert",
        description: "Three layers of thick jiggling pancakes infused with ceremonial grade Uji matcha, served with fresh whipped vanilla creams.",
        image: "https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?auto=format&fit=crop&w=400&q=80"
      },
      {
        id: "menu-6-2",
        name: "Sesame Charcoal Mochi",
        price: "$8",
        category: "Dessert",
        description: "Squishy charcoal-infused glutinous outer skin with a luscious black sesame seed inner paste.",
        image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=400&q=80"
      }
    ],
    reviews: [
      {
        id: "rev-6-1",
        userName: "Yuki Tanaka",
        avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=100&q=80",
        rating: 5,
        date: "2 weeks ago",
        comment: "The matcha flavor is exceptionally deep and bitter-sweet-just as it should be. Not overly sugary or sweet. Clean serene atmosphere inside!"
      }
    ]
  }
];
