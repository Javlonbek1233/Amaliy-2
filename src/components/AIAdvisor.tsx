import { useState, useRef, useEffect } from "react";
import { AIAssistantMessage } from "../types";
import { Sparkles, Send, Brain, Utensils, Compass, Flame, AlertCircle } from "lucide-react";

interface AIAdvisorProps {
  onSuggestRestaurants: (ids: string[]) => void;
  selectedRestaurantName?: string | null;
}

const PRESET_PROMPTS = [
  { text: "🍣 Craving premium sushi Omakase", icon: "🍣" },
  { text: "🥩 Wood-grilled dry-aged steaks", icon: "🥩" },
  { text: "🌿 Looking for healthy plant-based options", icon: "🌿" },
  { text: "🧁 Calming aesthetic dessert lounges", icon: "🧁" },
  { text: "🍕 Fluffy Italian stone-baked wood pizza", icon: "🍕" }
];

export default function AIAdvisor({ onSuggestRestaurants, selectedRestaurantName }: AIAdvisorProps) {
  const [messages, setMessages] = useState<AIAssistantMessage[]>([
    {
      id: "msg-init",
      sender: "ai",
      text: "Bonjour food explorer! 🥂 I am **GourmetAI**, your premium concierge. Tell me your craving, current mood, or dietary needs, and I'll match you with the finest culinary ateliers in town.",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || isLoading) return;

    const userMsg: AIAssistantMessage = {
      id: `msg-user-${Date.now()}`,
      sender: "user",
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputValue("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/gemini/advisor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...messages, userMsg].map((m) => ({
            sender: m.sender,
            text: m.text
          }))
        })
      });

      if (!response.ok) {
        throw new Error("Gourmet server failed to elaborate");
      }

      const report = await response.json();
      
      const aiMsg: AIAssistantMessage = {
        id: `msg-ai-${Date.now()}`,
        sender: "ai",
        text: report.text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        suggestedRestaurants: report.suggestedRestaurants || []
      };

      setMessages((prev) => [...prev, aiMsg]);
      
      // Notify parent to filter/highlight suggested restaurants
      if (report.suggestedRestaurants && report.suggestedRestaurants.length > 0) {
        onSuggestRestaurants(report.suggestedRestaurants);
      }
    } catch (err) {
      console.error(err);
      const errorMsg: AIAssistantMessage = {
        id: `msg-err-${Date.now()}`,
        sender: "ai",
        text: "Pardon, I encountered a minor hiccup in my culinary calculations. Let me assist you shortly! Check your network or make sure the server is fully booted.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div id="ai-gourmet-advisor" className="h-[480px] bg-zinc-900 border border-white/10 rounded-3xl overflow-hidden flex flex-col shadow-xl">
      {/* Header HUD */}
      <div className="bg-black/20 border-b border-white/5 p-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 bg-orange-500/10 rounded-xl border border-orange-500/25 flex items-center justify-center">
            <Brain className="w-5 h-5 text-orange-500" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white flex items-center gap-1.5 font-sans">
              GourmetAI Advisor
              <span className="bg-orange-500/15 text-orange-400 text-[10px] font-mono uppercase tracking-widest px-1.5 py-0.5 rounded border border-orange-500/25">LIVE</span>
            </h3>
            <p className="text-[11px] text-white/50 font-sans">Personalized mood & epicurean pairing</p>
          </div>
        </div>

        {selectedRestaurantName && (
          <div className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 rounded-lg py-1 px-2 border border-emerald-500/20 max-w-[150px] truncate">
            Context: {selectedRestaurantName}
          </div>
        )}
      </div>

      {/* Messages Stream */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin scrollbar-thumb-zinc-800">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col max-w-[85%] ${msg.sender === "user" ? "ml-auto items-end" : "mr-auto items-start"}`}
          >
            {/* Bubble contents */}
            <div
              className={`rounded-2xl p-3.5 text-sm leading-relaxed ${
                msg.sender === "user"
                  ? "bg-gradient-to-tr from-orange-500 to-rose-600 text-white font-medium"
                  : "bg-black/30 border border-white/5 text-slate-300"
              }`}
            >
              {/* Parse bold strings formatting roughly */}
              <p className="whitespace-pre-line font-sans">
                {msg.text.split("**").map((chunk, idx) => 
                  idx % 2 === 1 ? <strong key={idx} className={msg.sender === "user" ? "text-white font-black" : "text-orange-400 font-bold"}>{chunk}</strong> : chunk
                )}
              </p>

              {/* Display quick visual cues of matching suggestions */}
              {msg.suggestedRestaurants && msg.suggestedRestaurants.length > 0 && (
                <div className="mt-2.5 border-t border-white/5 pt-2 flex flex-wrap gap-1.5 items-center">
                  <span className="text-[10px] font-mono uppercase text-white/40">Map highlights:</span>
                  {msg.suggestedRestaurants.map((rid) => (
                    <span
                      key={rid}
                      className="bg-emerald-500/10 text-emerald-400 text-[10px] font-sans font-semibold px-2 py-0.5 rounded border border-emerald-500/20 flex items-center gap-1"
                    >
                      🏷️ {rid === "rest-1" ? "Sushi Atelier" : rid === "rest-3" ? "Bella Napoli" : rid === "rest-4" ? "Organic Table" : rid === "rest-5" ? "Steakhouse" : rid === "rest-6" ? "Dessert Atelier" : "Restaurant"}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <span className="text-[10px] font-mono text-white/40 mt-1 uppercase px-1">{msg.timestamp}</span>
          </div>
        ))}

        {isLoading && (
          <div className="flex items-center gap-2 text-xs font-mono text-white/50 bg-black/30 border border-white/5 px-4 py-2.5 rounded-2xl w-max">
            <span className="w-1.5 h-1.5 bg-orange-500 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
            <span className="w-1.5 h-1.5 bg-orange-500 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
            <span className="w-1.5 h-1.5 bg-orange-500 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
            <span>GourmetAI is preparing recommendations...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Preset Cravings Pills */}
      <div className="px-4 py-2.5 border-t border-white/5 bg-black/40 flex gap-2 overflow-x-auto scrollbar-none select-none">
        {PRESET_PROMPTS.map((p, idx) => (
          <button
            key={idx}
            disabled={isLoading}
            onClick={() => handleSendMessage(p.text)}
            className="flex-shrink-0 bg-black/20 text-xs font-sans text-slate-350 hover:text-orange-400 border border-white/5 hover:border-white/10 rounded-xl px-3 py-1.5 transition-all active:scale-95 disabled:opacity-50 flex items-center gap-1.5 cursor-pointer"
          >
            <span>{p.icon}</span>
            <span>{p.text.length > 28 ? p.text.substring(2) : p.text}</span>
          </button>
        ))}
      </div>

      {/* Input box */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSendMessage(inputValue);
        }}
        className="p-3 border-t border-white/5 bg-black/40 flex items-center gap-2"
      >
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Ask e.g. 'Match me with low-carb Italian spots'... "
          className="flex-1 bg-[#0A0A0B] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-white/30 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/10 font-sans"
        />
        <button
          type="submit"
          disabled={!inputValue.trim() || isLoading}
          className="bg-gradient-to-tr from-orange-500 to-rose-600 text-white p-2.5 rounded-xl transition-all active:scale-95 disabled:opacity-45 flex items-center justify-center cursor-pointer shadow-md shadow-orange-550/10"
        >
          <Send className="w-4 h-4 font-bold" />
        </button>
      </form>
    </div>
  );
}
