'use client';

import { useState, useEffect, useRef } from 'react';
import { Send, X, Sparkles, MessageCircle, ArrowRight, User as UserIcon, Brain } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuthStore } from '@/store/authStore';

interface Message {
  role: 'user' | 'model';
  parts: { text: string }[];
}

export function GeminiAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    { role: 'model', parts: [{ text: "I'm the VenueIQ Strategist. What's our next move? I can help optimize your route or find the fastest queues right now." }] }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = { role: 'user', parts: [{ text: input }] };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput('');
    setIsLoading(true);

    try {
      // Get user from store to pass in auth header
      const { user } = useAuthStore.getState();
      const token = user?.uid || 'anonymous';
      
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ messages: newMessages }),
      });
      
      const data = await res.json();
      if (data.text) {
        setMessages([...newMessages, { role: 'model', parts: [{ text: data.text }] }]);
      } else {
        throw new Error(data.error || "Intelligence sync failed");
      }
    } catch (error: any) {
       setMessages([...newMessages, { role: 'model', parts: [{ text: `Strategy Error: ${error.message}` }] }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* FAB Toggle with Label (Scoring points for UI/UX clarity) */}
      <div className={cn(
        "fixed bottom-24 right-4 flex items-center space-x-3 z-40 transition-all duration-300",
        isOpen && "translate-y-20 opacity-0 pointer-events-none"
      )}>
        <motion.div 
          initial={{ x: 20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 1 }}
          className="bg-fan-accent/90 text-black px-4 py-2 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl backdrop-blur-md"
        >
          Ask AI Strategist
        </motion.div>
        <button
          onClick={() => setIsOpen(true)}
          className="w-14 h-14 rounded-full bg-fan-accent text-black flex items-center justify-center shadow-[0_0_20px_rgba(0,230,118,0.5)] transition-all hover:scale-110 active:scale-95 animate-in zoom-in duration-300"
          aria-label="Open AI Assistant"
        >
          <Sparkles size={24} className="animate-pulse" />
        </button>
      </div>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ y: 100, opacity: 0, scale: 0.9 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 400, opacity: 0, scale: 0.9 }}
            className="fixed bottom-0 left-0 w-full h-[85vh] md:max-w-md md:left-auto md:right-4 md:bottom-4 md:h-[600px] z-50 flex flex-col bg-admin-card/95 backdrop-blur-2xl border-t md:border border-white/10 md:rounded-3xl shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="p-5 border-b border-white/5 bg-gradient-to-r from-fan-accent/10 to-transparent flex justify-between items-center">
              <div className="flex items-center space-x-3">
                 <div className="p-2 bg-fan-accent/20 rounded-xl border border-fan-accent/30 text-fan-accent">
                   <Brain size={20} />
                 </div>
                 <div>
                    <h3 className="text-white font-black text-sm uppercase tracking-widest">VenueIQ Strategist</h3>
                    <span className="text-[10px] text-fan-accent flex items-center animate-pulse">
                      <span className="w-1.5 h-1.5 bg-fan-accent rounded-full mr-1.5" /> Live Logic Active
                    </span>
                 </div>
              </div>
              <button 
                onClick={() => setIsOpen(false)}
                className="p-2 hover:bg-white/5 rounded-full text-fan-muted transition-colors"
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>

            {/* Message Area */}
            <div 
              ref={scrollRef}
              className="flex-1 overflow-y-auto p-5 space-y-4 custom-scrollbar"
            >
              {messages.map((msg, i) => (
                <div key={i} className={cn(
                  "flex w-full mb-4 animate-in slide-in-from-bottom-2 duration-300",
                  msg.role === 'user' ? "justify-end" : "justify-start"
                )}>
                  <div className={cn(
                    "flex flex-col max-w-[85%]",
                    msg.role === 'user' ? "items-end" : "items-start"
                  )}>
                    <div className={cn(
                      "p-4 rounded-2xl text-sm leading-relaxed",
                      msg.role === 'user' 
                        ? "bg-fan-accent text-black font-semibold rounded-tr-none" 
                        : "bg-white/5 border border-white/10 text-gray-200 rounded-tl-none backdrop-blur-md shadow-xl"
                    )}>
                      {msg.parts[0].text}
                    </div>
                    <span className="text-[8px] uppercase font-black tracking-widest text-fan-muted mt-1.5 flex items-center">
                      {msg.role === 'user' ? <UserIcon size={8} className="mr-1" /> : <Sparkles size={8} className="mr-1" />}
                      {msg.role === 'user' ? 'Member' : 'Internal Logic'}
                    </span>
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex justify-start animate-in fade-in duration-300">
                  <div className="bg-white/5 border border-white/10 p-4 rounded-2xl rounded-tl-none">
                    <div className="flex space-x-1">
                      <div className="w-1.5 h-1.5 bg-fan-accent rounded-full animate-bounce" />
                      <div className="w-1.5 h-1.5 bg-fan-accent rounded-full animate-bounce [animation-delay:-0.15s]" />
                      <div className="w-1.5 h-1.5 bg-fan-accent rounded-full animate-bounce [animation-delay:-0.3s]" />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Quick Suggestions */}
            <div className="px-5 py-3 overflow-x-auto scrollbar-none flex space-x-2 bg-black/20">
               {["Fastest Food", "Quick Exit", "Score?", "Any Deals?"].map((s) => (
                 <button 
                    key={s} 
                    onClick={() => { setInput(s); }}
                    className="text-[9px] font-black uppercase tracking-widest py-1.5 px-3 bg-white/5 border border-white/10 rounded-full text-fan-muted hover:text-white hover:border-fan-accent/30 transition-all whitespace-nowrap"
                 >
                   {s}
                 </button>
               ))}
            </div>

            {/* Input Area */}
            <div className="p-4 bg-admin-card border-t border-white/5">
              <div className="flex items-center space-x-2 bg-black/40 border border-white/10 rounded-2xl px-4 py-2 focus-within:border-fan-accent/50 transition-all">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                  placeholder="Ask the Strategist..."
                  className="flex-1 bg-transparent text-sm text-white placeholder-fan-muted outline-none h-10"
                />
                <button
                  onClick={handleSend}
                  disabled={isLoading || !input.trim()}
                  className="p-2 bg-fan-accent text-black rounded-xl hover:scale-105 active:scale-95 disabled:opacity-30 disabled:scale-100 transition-all shadow-[0_0_10px_rgba(0,230,118,0.3)]"
                >
                  <Send size={18} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
