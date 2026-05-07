import { useState, FormEvent } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Bot, X, Send } from "lucide-react";
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export default function AIAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{role: 'user'|'ai', text: string}[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const sendMessage = async (e: FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput("");
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setIsLoading(true);

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `You are an AI assistant for Thiran360Ai, a global software powerhouse. 
        Answer the following user query briefly and helpfully.
        User query: ${userMessage}`
      });
      if (response.text) {
        setMessages(prev => [...prev, { role: 'ai', text: response.text || "" }]);
      } else {
        setMessages(prev => [...prev, { role: 'ai', text: "Error: Could not generate response." }]);
      }
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, { role: 'ai', text: "Error: Could not connect to AI." }]);
    }
    setIsLoading(false);
  };

  return (
    <>
      <button 
        className="fixed bottom-6 right-6 w-14 h-14 bg-brand-800 text-white rounded-full flex items-center justify-center shadow-[0_0_20px_rgba(136,96,208,0.5)] hover:scale-110 transition-transform z-50"
        onClick={() => setIsOpen(true)}
      >
        <Bot className="w-7 h-7" />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.9 }}
            className="fixed bottom-24 right-6 w-80 sm:w-96 bg-black/90 backdrop-blur-xl border border-white/10 rounded-2xl shadow-[0_0_30px_rgba(0,0,0,0.5)] z-50 overflow-hidden flex flex-col"
          >
            <div className="p-4 border-b border-white/10 bg-brand-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bot className="w-5 h-5 text-white" />
                <span className="font-bold text-white">Thiran360 Assistant</span>
              </div>
              <button className="text-white/80 hover:text-white" onClick={() => setIsOpen(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="h-80 overflow-y-auto p-4 flex flex-col gap-3">
              {messages.length === 0 && (
                <div className="text-white/60 text-sm text-center my-auto">
                  Hi! I'm the Thiran360 AI Assistant. How can I help you today?
                </div>
              )}
              {messages.map((msg, idx) => (
                <div key={idx} className={`max-w-[85%] p-3 rounded-2xl text-sm ${msg.role === 'user' ? 'bg-brand-600 text-white self-end rounded-br-sm' : 'bg-white/10 text-white/90 self-start rounded-bl-sm'}`}>
                  {msg.text}
                </div>
              ))}
              {isLoading && (
                <div className="bg-white/10 text-white/90 self-start rounded-2xl rounded-bl-sm p-3 text-sm">
                  <div className="flex gap-1 items-center h-4">
                    <span className="w-1.5 h-1.5 bg-white/60 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                    <span className="w-1.5 h-1.5 bg-white/60 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                    <span className="w-1.5 h-1.5 bg-white/60 rounded-full animate-bounce"></span>
                  </div>
                </div>
              )}
            </div>

            <form onSubmit={sendMessage} className="p-3 border-t border-white/10 flex items-center gap-2">
              <input 
                type="text" 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask something..."
                className="flex-1 bg-white/5 border border-white/10 rounded-full px-4 py-2 text-sm text-white focus:outline-none focus:border-brand-600 transition-colors"
              />
              <button 
                type="submit" 
                disabled={!input.trim() || isLoading}
                className="w-9 h-9 rounded-full bg-brand-800 text-white flex items-center justify-center disabled:opacity-50 transition-opacity"
              >
                <Send className="w-4 h-4 ml-0.5" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
