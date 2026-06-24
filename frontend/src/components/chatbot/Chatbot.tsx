'use client';

import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { MessageCircle, X, Send, Sparkles, Bot } from 'lucide-react';

interface ChatMessage {
  role: 'user' | 'model';
  parts: string;
}

export const Chatbot: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'model', parts: 'Namaste! Welcome to the CMS Store. I am your AI assistant. How can I help you find school uniforms, select sizes, or track orders today?' }
  ]);
  const [loading, setLoading] = useState(false);
  
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Scroll chat window to bottom on new messages
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = input.trim();
    setInput('');
    
    // Add user message to local state
    const updatedMessages = [...messages, { role: 'user', parts: userMessage } as ChatMessage];
    setMessages(updatedMessages);
    setLoading(true);

    try {
      // Exclude initial message when mapping history to backend to save tokens
      const apiHistory = messages.slice(1);
      
      const response = await axios.post('/api/ai/chat', {
        message: userMessage,
        history: apiHistory
      });

      setMessages(prev => [...prev, { role: 'model', parts: response.data.reply }]);
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, { 
        role: 'model', 
        parts: 'I apologize, but I am facing temporary connection issues. Please try again or reach out to support@cmsstore.com.' 
      }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-40 font-sans">
      
      {/* 1. Chat floating bubble trigger */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="h-14 w-14 bg-cmsBlue text-cmsGold rounded-full flex items-center justify-center shadow-2xl hover:scale-110 active:scale-95 transition-all duration-300 border border-cmsBlue-light relative group"
        >
          <MessageCircle className="h-6 w-6 text-white" />
          <span className="absolute -top-1 -right-1 h-3.5 w-3.5 bg-cmsGold border border-cmsBlue rounded-full flex items-center justify-center text-[8px] font-extrabold text-cmsBlue animate-bounce">1</span>
        </button>
      )}

      {/* 2. Expanded Chat Drawer Panel */}
      {isOpen && (
        <div className="bg-white rounded-2xl w-96 max-w-[90vw] h-[500px] shadow-2xl border border-gray-150 flex flex-col overflow-hidden animate-in slide-in-from-bottom-5 duration-300">
          
          {/* Header Banner info */}
          <div className="bg-gradient-to-r from-cmsBlue to-cmsBlue-light p-4 flex items-center justify-between text-white border-b border-cmsBlue-dark">
            <div className="flex items-center gap-3">
              <div className="bg-cmsGold p-2 rounded-xl text-cmsBlue">
                <Bot className="h-5 w-5" />
              </div>
              <div className="text-left">
                <h4 className="font-outfit text-sm font-extrabold text-white leading-none">CMS Assistant</h4>
                <span className="text-[10px] text-green-400 font-semibold flex items-center gap-1 mt-1">
                  <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-ping"></span> Online support
                </span>
              </div>
            </div>
            <button 
              onClick={() => setIsOpen(false)}
              className="text-gray-300 hover:text-white p-1 rounded-lg hover:bg-white/10 transition"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Messages list panel */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-gray-50/50">
            {messages.map((msg, index) => (
              <div 
                key={index} 
                className={`flex gap-2 max-w-[85%] ${msg.role === 'user' ? 'ml-auto flex-row-reverse' : 'mr-auto'}`}
              >
                {/* Avatar icon */}
                {msg.role === 'model' ? (
                  <div className="h-7 w-7 rounded-lg bg-cmsBlue text-cmsGold border border-cmsBlue-light flex items-center justify-center text-[10px] font-bold shadow-inner flex-shrink-0">
                    AI
                  </div>
                ) : (
                  <div className="h-7 w-7 rounded-lg bg-cmsGold text-cmsBlue border border-cmsGold-dark flex items-center justify-center text-[10px] font-bold shadow-inner flex-shrink-0">
                    ME
                  </div>
                )}

                {/* Bubble dialog */}
                <div 
                  className={`p-3 rounded-2xl text-xs leading-relaxed font-medium shadow-sm border ${
                    msg.role === 'user' 
                      ? 'bg-cmsBlue text-white border-cmsBlue-light rounded-tr-none' 
                      : 'bg-white text-gray-800 border-gray-150 rounded-tl-none'
                  }`}
                >
                  <p>{msg.parts}</p>
                </div>
              </div>
            ))}

            {/* AI Typing Indicator */}
            {loading && (
              <div className="flex gap-2 max-w-[80%] mr-auto items-center">
                <div className="h-7 w-7 rounded-lg bg-cmsBlue text-cmsGold border border-cmsBlue-light flex items-center justify-center text-[10px] font-bold shadow-inner flex-shrink-0">
                  AI
                </div>
                <div className="bg-white border border-gray-150 p-3 rounded-2xl rounded-tl-none flex items-center gap-1 shadow-sm">
                  <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                  <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                  <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                </div>
              </div>
            )}
            
            <div ref={bottomRef} />
          </div>

          {/* Form sender inputs */}
          <form onSubmit={handleSend} className="p-3 border-t border-gray-150 bg-white flex gap-2">
            <input
              type="text"
              required
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about sizes, locations, returns..."
              className="flex-1 border border-gray-300 rounded-xl py-2 px-3.5 outline-none focus:ring-2 focus:ring-cmsBlue text-xs transition"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="p-2.5 bg-cmsBlue text-white hover:bg-cmsBlue-hover rounded-xl shadow-md transition disabled:opacity-50 flex items-center justify-center"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>

        </div>
      )}

    </div>
  );
};
export default Chatbot;
