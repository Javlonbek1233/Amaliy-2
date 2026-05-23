import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";
import { SAMPLE_RESTAURANTS } from "./src/data/restaurants";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini Client safely
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;
if (apiKey) {
  ai = new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
} else {
  console.warn("WARNING: GEMINI_API_KEY is not defined in the environment secrets. AI functions will run in simulation mode.");
}

// 1. Get List of Restaurants
app.get("/api/restaurants", (req, res) => {
  res.json(SAMPLE_RESTAURANTS);
});

// 2. AI Cuisine & Profile Matching scoring
app.post("/api/gemini/matching", async (req, res) => {
  const { mood, diet, craving, budget, currentSelectedCuisine } = req.body;

  if (!ai) {
    // Graceful simulation fallback if no Gemini key is provided
    const mockScores = SAMPLE_RESTAURANTS.map((rest) => {
      let score = 70 + Math.floor(Math.random() * 25);
      // Boost based on matching inputs
      if (craving && rest.description.toLowerCase().includes(craving.toLowerCase())) score += 5;
      if (diet && rest.tags.some(t => t.toLowerCase().includes(diet.toLowerCase()))) score += 10;
      if (budget && rest.priceLevel === budget) score += 8;
      if (currentSelectedCuisine && rest.cuisine.toLowerCase() === currentSelectedCuisine.toLowerCase()) score += 12;
      
      score = Math.min(score, 99);
      return {
        id: rest.id,
        matchScore: score,
        aiReason: `Simulated Matching: Fits your crave for ${craving || "tasty food"} coupled with ${mood || "neutral"} mood under your ${budget || "flexible"} budget limit.`
      };
    });
    return res.json({ matches: mockScores, isSimulated: true });
  }

  try {
    // Let's call Gemini to grade all 6 restaurants based on user inputs
    const restaurantSummariesStr = SAMPLE_RESTAURANTS.map(
      r => `ID: "${r.id}", Name: "${r.name}", Cuisine: "${r.cuisine}", Price: "${r.priceLevel}", Tags: [${r.tags.join(", ")}], Description: "${r.description}"`
    ).join("\n---\n");

    const prompt = `Grade each of the following restaurants on a scale of 0-100 indicating how well they match the following user culinary profile:
- Current Mood: "${mood || "Adventurous"}"
- Craving/Flavors details: "${craving || "Delicious high quality dishes"}"
- Dietary needs / Restrictions: "${diet || "None"}"
- Target Budget Bracket: "${budget || "Flexible"}"
- Preferred Cuisine Category: "${currentSelectedCuisine || "No preference"}"

For each restaurant, return the match score out of 100, and a concise, engaging, witty 1-2 sentence explanation written directly to the user detailing why they will (or won't) love it based on their profile.

Restaurants list:
${restaurantSummariesStr}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are FoodieMatch, an expert epicurean matching system. Grade and reason about each restaurant according to user criteria. Keep matchScore as integers between 10 and 100. Write explanations inside 'aiReason' directly to the user in a visually delicious, premium tone.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            matches: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING, description: "The ID of the restaurant matched." },
                  matchScore: { type: Type.INTEGER, description: "Integer suitability score from 10 to 100." },
                  aiReason: { type: Type.STRING, description: "Witty personalized foodie explanation." }
                },
                required: ["id", "matchScore", "aiReason"]
              }
            }
          },
          required: ["matches"]
        }
      }
    });

    const textResult = response.text || "{}";
    const data = JSON.parse(textResult.trim());
    res.json({ matches: data.matches || [], isSimulated: false });
  } catch (error) {
    console.error("Gemini matching API failed:", error);
    res.status(500).json({ error: error instanceof Error ? error.message : "Internal Error" });
  }
});

// 3. AI Food Advisor chatbot
app.post("/api/gemini/advisor", async (req, res) => {
  const { messages, userProfile } = req.body;
  
  if (!ai) {
    // Graceful simulation fallback
    const lastMsg = messages[messages.length - 1];
    const text = lastMsg ? lastMsg.text.toLowerCase() : "";
    let reply = "I would highly recommend experiencing the **Sakura Omakase Atelier** for absolute sushi art or **Trattoria Bella Napoli** for beautiful authentic wood-fired Margherita pizza!";
    
    if (text.includes("sweet") || text.includes("dessert") || text.includes("matcha")) {
      reply = "Since you have a sweet tooth, head straight to **Matcha & Mochi Atelier** on Kearny Street! Their *Uji Matcha Soufflé Pancakes* are legendary and shake like cute soft clouds.";
    } else if (text.includes("heavy") || text.includes("meat") || text.includes("steak") || text.includes("burger")) {
      reply = "For heavy savory bites, the dry-aged tomhawk steaks at **Flame & Crafted Charcoal** inside their gothic retro basement is the perfect culinary venture.";
    } else if (text.includes("vegan") || text.includes("healthy") || text.includes("diet") || text.includes("salad")) {
      reply = "Check out the delightful nourishment at **The Organic Botanical Table**! Try the *Zen Garden Protein Bowl* drizzled in fresh avocado herbs; it's visually stunning and healthy.";
    }
    
    return res.json({
      text: `[Advisor Preview Mode]\n\n${reply}\n\n*Note: Add your GEMINI_API_KEY in the Secrets panel to activate full artificial intelligence!*`,
      suggestedRestaurants: text.includes("sushi") ? ["rest-1"] : text.includes("pizza") ? ["rest-3"] : []
    });
  }

  try {
    const chatConfig = {
      systemInstruction: `You are GourmetAI, a premium friendly culinary advisor for "FoodMap AI" platform. 
We have these 6 live restaurants in San Francisco:
- Sakura Omakase Atelier (rest-1) [Japanese, Omakase, sushi, expensive]
- L'Ambrois Modern Craft (rest-2) [French premium, haute cuisine, fine dining]
- Trattoria Bella Napoli (rest-3) [Italian comfort, Napolitan pizzas, gnocchi, affordable]
- The Organic Botanical Table (rest-4) [Vegan, nutrient bowls, healthy green, mid-tier]
- Flame & Crafted Charcoal (rest-5) [Steakhouse, dry aged, gothic basement bar, premium]
- Matcha & Mochi Atelier (rest-6) [Japanese desserts, mochi, soufflé cakes, sweet, budget]

Guidance:
1. Recommend specific restaurants from the 6 above whenever possible. Explicitly mention their names in bold.
2. Maintain a premium, delicious, visual food aesthetic tone.
3. Keep answers concise, helpful, and scannable with bullet points if explaining menus.
4. If you suggest any restaurant from the list above, you MUST respond at the end with a list of restaurant IDs that match, formatted inside a custom json segment so the server can extract it.
Wait, instead of custom json inside text, we will let you write the text and return matched restaurant IDs if applicable in a JSON output. Yes, let's specify a JSON schema so you can structure the reply and suggest specific items.`
    };

    // Format historical messages
    const formattedContents = messages.map((m: any) => ({
      role: m.sender === "user" ? "user" : "model",
      parts: [{ text: m.text }]
    }));

    // Generate output schema
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: formattedContents,
      config: {
        systemInstruction: chatConfig.systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            text: { type: Type.STRING, description: "The conversational response written beautifully in Markdown." },
            suggestedRestaurants: {
              type: Type.ARRAY,
              items: { type: Type.STRING, description: "The restaurant IDs associated with the suggestion (e.g., ['rest-1', 'rest-6'])" }
            }
          },
          required: ["text", "suggestedRestaurants"]
        }
      }
    });

    const data = JSON.parse(response.text || "{}");
    res.json({
      text: data.text || "I recommend checking our featured gourmet catalog!",
      suggestedRestaurants: data.suggestedRestaurants || []
    });
  } catch (error) {
    console.error("Gemini Advisor API failed:", error);
    res.status(500).json({ error: error instanceof Error ? error.message : "Internal Error" });
  }
});

// Setup Vite Dev Server
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`FoodMap AI Server is running securely on port ${PORT}`);
  });
}

startServer();
