import React, { useState, useRef, useEffect } from "react";
import { Send, User, Bot, Dumbbell, Terminal, Sparkles, MessageCircle, RefreshCw } from "lucide-react";
import { ChatMessage } from "../types";
import { motion } from "motion/react";

export default function AIChat() {
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    const saved = localStorage.getItem("diet_chat_history");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return parsed.map((m: any) => ({ ...m, timestamp: new Date(m.timestamp) }));
      } catch (e) {
        return [];
      }
    }
    return [
      {
        id: "welcome",
        role: "model",
        text: "আসসালামু আলাইকুম! আমি আপনার স্বাস্থ্য, খাদ্য ও ওজন কমানোর ডিজিটাল এআই সহকারী। মোটা শরীর স্লিম ও সুঠাম করতে আপনার কী ধরনের পরামর্শ বা ডায়েট প্ল্যান প্রয়োজন? আমাকে নির্দ্বিধায় কোনো খাবার সম্পর্কে জিজ্ঞেস করুন!",
        timestamp: new Date()
      }
    ];
  });

  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Quick suggestions for user
  const suggestions = [
    "মোটা থেকে চিকন হওয়ার ২ মাসের দ্রুত গাইডলাইন কী?",
    "বাঙালি খাবারে ভাতের ৩টি সেরা বিকল্প স্বাস্থ্যকর খাবার কী?",
    "ওজন কমাতে সকালের ডিম খাওয়ার সর্বোত্তম নিয়ম কী?",
    "দাঁড়িয়ে কায়িক পরিশ্রম ও ব্যায়াম ছাড়া কি মেদ ঝরানো সম্ভব?",
    "দিনের ১০০০ ক্যালরির একটি নমুনা বাজেট বৈজ্ঞানিক চার্ট দিন।"
  ];

  useEffect(() => {
    localStorage.setItem("diet_chat_history", JSON.stringify(messages));
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || isLoading) return;

    const userMessage: ChatMessage = {
      id: Math.random().toString(),
      role: "user",
      text: textToSend,
      timestamp: new Date()
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputMessage("");
    setIsLoading(true);
    setErrorMessage("");

    try {
      const response = await fetch("/api/workout-diet-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: textToSend,
          chatHistory: messages.slice(-10) // Send trailing conversation context to preserve memory
        })
      });

      if (!response.ok) {
        throw new Error("সার্ভার থেকে সফল উত্তর পাওয়া যায়নি।");
      }

      const data = await response.json();
      
      if (data.error) {
        throw new Error(data.error);
      }

      const modelMessage: ChatMessage = {
        id: Math.random().toString(),
        role: "model",
        text: data.reply,
        timestamp: new Date()
      };

      setMessages((prev) => [...prev, modelMessage]);
    } catch (e: any) {
      console.error(e);
      setErrorMessage(e.message || "এআই-এর সাথে সংযোগ করা যাচ্ছে না। অনুগ্রহ করে পুনরায় চেক করুন।");
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearHistory = () => {
    if (window.confirm("আপনি কি চ্যাট হিস্ট্রি সম্পূর্ণ পরিষ্কার করতে চান?")) {
      setMessages([
        {
          id: "welcome",
          role: "model",
          text: "চ্যাট হিস্ট্রি সফলভাবে রিমুভ করা হয়েছে! আপনাকে পুনরায় মোটা থেকে চিকন হওয়ার কার্যকরী ডায়েরি এবং রেসিপি তৈরিতে সাহায্য করতে প্রস্তুত। আপনার প্রশ্নটি করুন:",
          timestamp: new Date()
        }
      ]);
    }
  };

  // Helper to format basic markdown responses gracefully inside React
  const renderMessageContent = (text: string) => {
    const lines = text.split("\n");
    return lines.map((line, idx) => {
      // Bullets check
      let currentLine = line;
      let isBullet = false;
      if (currentLine.startsWith("* ") || currentLine.startsWith("- ")) {
        currentLine = currentLine.substring(2);
        isBullet = true;
      }

      // Strong / bold check e.g., **text**
      const parts = currentLine.split(/\*\*([\s\S]*?)\*\*/g);
      const renderedLine = parts.map((part, pIdx) => {
        if (pIdx % 2 === 1) {
          return <strong key={pIdx} className="font-bold text-gray-900 dark:text-white bg-indigo-50/50 dark:bg-slate-700/60 px-1 rounded">{part}</strong>;
        }
        return part;
      });

      if (isBullet) {
        return (
          <div key={idx} className="flex gap-2.5 items-start pl-2 text-xs leading-relaxed mt-1.5 mb-1 text-gray-700 dark:text-gray-200">
            <span className="block w-1.5 h-1.5 bg-emerald-500 rounded-full mt-1.5 shrink-0" />
            <span>{renderedLine}</span>
          </div>
        );
      }

      return (
        <span key={idx} className="block text-xs leading-relaxed text-gray-700 dark:text-gray-300 mt-1 first:mt-0">
          {renderedLine}
        </span>
      );
    });
  };

  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 shadow-xs flex flex-col h-[650px]" id="ai-chat-master-container">
      
      {/* Header section */}
      <div className="p-4 border-b border-gray-50 dark:border-slate-700/80 flex justify-between items-center bg-gray-50/50 dark:bg-slate-900/10">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="p-2.5 bg-indigo-500 text-white rounded-xl shadow-xs">
              <Bot className="w-5 h-5 animate-pulse" />
            </div>
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-white dark:border-slate-800" />
          </div>
          <div>
            <h3 className="font-bold text-gray-900 dark:text-gray-100 text-sm flex items-center gap-1.5">
              খাদ্য ও পুষ্টি সহকারী AI <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
            </h3>
            <p className="text-[10px] text-gray-400 font-semibold uppercase">ক্র্যাশ ডায়েট এড়িয়ে ওজন কমানোর স্মার্ট পরামর্শক</p>
          </div>
        </div>

        {messages.length > 1 && (
          <button
            onClick={handleClearHistory}
            className="p-1 px-2.5 rounded-lg border border-gray-150 text-[10px] text-gray-500 hover:text-rose-500 cursor-pointer"
          >
            পরিষ্কার করুন
          </button>
        )}
      </div>

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto p-5 space-y-4" id="messages-scroller">
        {messages.map((msg) => (
          <div 
            key={msg.id}
            className={`flex gap-3 max-w-[85%] ${
              msg.role === "user" ? "ml-auto flex-row-reverse" : "mr-auto"
            }`}
          >
            {/* Avatar */}
            <div className={`p-2 rounded-xl shrink-0 h-9 w-9 flex items-center justify-center ${
              msg.role === "user" 
                ? "bg-slate-900 text-white font-bold" 
                : "bg-indigo-500 text-white"
            }`}>
              {msg.role === "user" ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
            </div>

            {/* Bubble */}
            <div className={`p-3.5 rounded-2xl border text-xs leading-relaxed space-y-1 ${
              msg.role === "user"
                ? "bg-slate-50 dark:bg-slate-900 border-gray-150 text-gray-800 rounded-tr-xs"
                : "bg-indigo-50/20 dark:bg-slate-950/20 border-indigo-100/50 dark:border-slate-800 text-gray-800 dark:text-gray-100 rounded-tl-xs"
            }`}>
              {renderMessageContent(msg.text)}
              <span className="block text-[8px] text-gray-400 text-right mt-1.5 font-mono">
                {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex gap-3 max-w-[85%] mr-auto">
            <div className="p-2 bg-indigo-500 text-white rounded-xl h-9 w-9 flex items-center justify-center">
              <Bot className="w-4 h-4" />
            </div>
            <div className="p-4 rounded-2xl bg-indigo-50/20 dark:bg-slate-950/20 border border-indigo-100/30 flex items-center gap-1.5">
              <span className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" />
              <span className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce [animation-delay:0.2s]" />
              <span className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce [animation-delay:0.4s]" />
            </div>
          </div>
        )}

        {errorMessage && (
          <p className="text-xs text-rose-500 text-center font-bold bg-rose-50 dark:bg-rose-950/20 p-2 rounded-lg border border-rose-200/50">
            {errorMessage}
          </p>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested prompts list (Only show when message count is low or empty) */}
      {messages.length <= 2 && (
        <div className="px-5 pb-3 pt-2 border-t border-gray-50 dark:border-slate-700/40">
          <p className="text-[10px] text-gray-400 font-bold mb-1.5">💡 দ্রুত প্রশ্ন করতে যেকোনো একটিতে ক্লিক করুন:</p>
          <div className="flex gap-1.5 flex-wrap">
            {suggestions.map((suggestion, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSendMessage(suggestion)}
                className="text-[10px] text-indigo-700 dark:text-indigo-300 bg-indigo-50/40 dark:bg-slate-900 border border-indigo-100/50 dark:border-slate-800 px-2.5 py-1.5 rounded-lg hover:bg-indigo-50 font-bold transition-all cursor-pointer text-left"
              >
                {suggestion}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input area */}
      <div className="p-4 border-t border-gray-50 dark:border-slate-700/80 bg-gray-50/50 dark:bg-slate-900/10">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage(inputMessage);
          }}
          className="flex gap-2"
        >
          <input
            type="text"
            className="flex-1 text-xs p-3.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-gray-800 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:border-indigo-500"
            placeholder="আপনার প্রশ্নটি করুন (যেমন: ওজন কমাতে গ্রিন টির ভূমিকা কী?)..."
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            disabled={isLoading}
          />
          <button
            type="submit"
            className="p-3 px-4.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold flex items-center justify-center cursor-pointer transition-colors disabled:opacity-40"
            disabled={isLoading || !inputMessage.trim()}
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>

    </div>
  );
}
