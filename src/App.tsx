import React, { useState, useEffect } from "react";
import { 
  ClipboardList, 
  Utensils, 
  Calculator as CalcIcon, 
  Bot, 
  Sparkles, 
  Calendar, 
  Flame, 
  Heart,
  Scale
} from "lucide-react";
import DietGuide from "./components/DietGuide";
import FoodTracker from "./components/FoodTracker";
import Calculators from "./components/Calculators";
import AIChat from "./components/AIChat";

export default function App() {
  const [activeTab, setActiveTab] = useState<"guide" | "tracker" | "calculators" | "chat">("guide");
  
  // Calorie Goal shared state (persistable)
  const [calorieGoal, setCalorieGoal] = useState<number>(() => {
    const saved = localStorage.getItem("diet_calorie_goal");
    return saved ? parseInt(saved, 10) : 1500; // Default weight-loss recommendation for average target
  });

  const handleSetCalorieGoal = (calories: number) => {
    setCalorieGoal(calories);
    localStorage.setItem("diet_calorie_goal", calories.toString());
  };

  // Get current date banner in Bengali
  const getBengaliDate = () => {
    const months = [
      "জানুয়ারি", "ফেব্রুয়ারি", "মার্চ", "এপ্রিল", "মে", "জুন",
      "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "ডিসেম্বর"
    ];
    const days = [
      "রবিবার", "সোমবার", "মঙ্গলবার", "বুধবার", "বৃহস্পতি", "শুক্রবার", "শনিবার"
    ];
    const date = new Date();
    const dayName = days[date.getDay()];
    const dayNum = date.getDate().toLocaleString("bn-BD");
    const monthName = months[date.getMonth()];
    const year = date.getFullYear().toLocaleString("bn-BD");
    
    return `${dayName}, ${dayNum} ${monthName}, ${year}`;
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 dark:bg-slate-950 dark:text-slate-100 flex flex-col font-sans transition-colors duration-200">
      
      {/* 1. APP PRIMARY HEADER */}
      <header className="bg-white dark:bg-slate-900 border-b border-gray-100 dark:border-slate-800/80 sticky top-0 z-50 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row justify-between items-center gap-4">
          
          {/* Logo Brand */}
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-emerald-500 text-white rounded-xl shadow-xs">
              <Scale className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-black text-gray-900 dark:text-white tracking-tight flex items-center gap-1.5">
                স্লিম ফিট <span className="text-xs bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 font-bold px-2 py-0.5 rounded-sm">পুষ্টি ও ওজন কমানুর অ্যাপ</span>
              </h1>
              <p className="text-xs text-gray-400 mt-0.5">বিজ্ঞানসম্মত খাদ্য তালিকা ও মোটা থেকে চিকন হওয়ার সহজ গাইড</p>
            </div>
          </div>

          {/* Quick Metrics (Calorie limit & Date) */}
          <div className="flex items-center gap-6 text-xs font-semibold">
            <div className="flex items-center gap-2 bg-gray-50 dark:bg-slate-800 px-3 py-2 rounded-xl border border-gray-100 dark:border-slate-700">
              <Calendar className="w-4 h-4 text-emerald-500" />
              <span className="text-gray-600 dark:text-gray-300">{getBengaliDate()}</span>
            </div>

            <div className="flex items-center gap-2 bg-amber-500/10 text-amber-700 dark:text-amber-400 px-3 py-2 rounded-xl border border-amber-200/20">
              <Flame className="w-4 h-4 text-amber-500 fill-amber-500 animate-pulse" />
              <span>আজকের ক্যালরি লক্ষ্য: <strong className="font-extrabold">{calorieGoal} Kcal</strong></span>
            </div>
          </div>

        </div>
      </header>

      {/* 2. TAB SELECTION ZONE */}
      <section className="bg-white dark:bg-slate-900 border-b border-gray-100 dark:border-slate-800/50 py-1" id="tab-navigation">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
            
            {/* Tab 1: Weight Loss Guidelines */}
            <button
              onClick={() => setActiveTab("guide")}
              className={`flex items-center gap-2 px-5 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                activeTab === "guide"
                  ? "bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-sm"
                  : "text-gray-500 hover:text-gray-800 hover:bg-gray-50 dark:hover:bg-slate-800"
              }`}
              id="tab-guide-btn"
            >
              <ClipboardList className="w-4 h-4" />
              মেদ কমানোর গাইডলাইন ও চিরুনি চিয়ার্ট
            </button>

            {/* Tab 2: Food tracker & List customized */}
            <button
              onClick={() => setActiveTab("tracker")}
              className={`flex items-center gap-2 px-5 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                activeTab === "tracker"
                  ? "bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-sm"
                  : "text-gray-500 hover:text-gray-800 hover:bg-gray-50 dark:hover:bg-slate-800"
              }`}
              id="tab-tracker-btn"
            >
              <Utensils className="w-4 h-4" />
              খাদ্য তালিকা ও ক্যালরি হিসাবকারী
            </button>

            {/* Tab 3: BMI Measurement Calculators */}
            <button
              onClick={() => setActiveTab("calculators")}
              className={`flex items-center gap-2 px-5 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                activeTab === "calculators"
                  ? "bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-sm"
                  : "text-gray-500 hover:text-gray-800 hover:bg-gray-50 dark:hover:bg-slate-800"
              }`}
              id="tab-calculators-btn"
            >
              <CalcIcon className="w-4 h-4" />
              BMI ও লক্ষ্য নির্ধারক ক্যালকুলেটর
            </button>

            {/* Tab 4: AI Intelligent Assistant Advisor */}
            <button
              onClick={() => setActiveTab("chat")}
              className={`flex items-center gap-2 px-5 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                activeTab === "chat"
                  ? "bg-indigo-600 text-white shadow-sm hover:opacity-95"
                  : "text-gray-500 hover:text-indigo-600 hover:bg-indigo-50/50"
              }`}
              id="tab-chat-btn"
            >
              <Bot className="w-4 h-4" />
              খাদ্য ও পুষ্টি সহকারী AI
              <Sparkles className="w-3 h-3 text-amber-300 animate-bounce" />
            </button>

          </div>
        </div>
      </section>

      {/* 3. PRIMARY CONTENT PLAYGROUND */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {activeTab === "guide" && <DietGuide />}
        
        {activeTab === "tracker" && <FoodTracker calorieGoal={calorieGoal} />}

        {activeTab === "calculators" && (
          <Calculators 
            onSetCalorieGoal={handleSetCalorieGoal} 
            currentCalorieGoal={calorieGoal} 
          />
        )}

        {activeTab === "chat" && <AIChat />}

      </main>

      {/* 4. FOOTER FOOTPRINT */}
      <footer className="bg-white dark:bg-slate-900 border-t border-gray-150 dark:border-slate-800/80 py-6 mt-12 text-center text-xs text-gray-400">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p>© ২০২৬ স্লিম ফিট গাইড ডায়েরি। সুস্থ ও সুষম জীবন অভ্যাসের সঠিক সহায়িকা।</p>
          <div className="flex items-center gap-1 text-gray-500 justify-center">
            <span>তৈরি হয়েছে</span> <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" /> <span>সহজ সুস্বাস্থ্যের লক্ষ্যে।</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
