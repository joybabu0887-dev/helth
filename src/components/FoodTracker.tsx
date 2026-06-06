import React, { useState, useEffect } from "react";
import { 
  Plus, 
  Trash2, 
  Search, 
  PlusCircle, 
  Flame, 
  Calculator as CalcIcon, 
  UtensilsCrossed, 
  Info,
  Layers,
  ChevronDown,
  ChevronUp
} from "lucide-react";
import { FoodItem, FoodLogEntry } from "../types";
import { BENGALI_FOOD_DATABASE } from "../data";
import { motion, AnimatePresence } from "motion/react";

interface FoodTrackerProps {
  calorieGoal: number;
}

export default function FoodTracker({ calorieGoal }: FoodTrackerProps) {
  // Persistence state
  const [dbFoods, setDbFoods] = useState<FoodItem[]>(() => {
    const saved = localStorage.getItem("diet_db_foods");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return BENGALI_FOOD_DATABASE;
      }
    }
    return BENGALI_FOOD_DATABASE;
  });

  const [logs, setLogs] = useState<FoodLogEntry[]>(() => {
    const saved = localStorage.getItem("diet_logs");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return [];
      }
    }
    return [];
  });

  // Saving states to LS
  useEffect(() => {
    localStorage.setItem("diet_db_foods", JSON.stringify(dbFoods));
  }, [dbFoods]);

  useEffect(() => {
    localStorage.setItem("diet_logs", JSON.stringify(logs));
  }, [logs]);

  // Form states and search state
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedMealType, setSelectedMealType] = useState<FoodLogEntry["mealType"]>("সকালের নাশতা");
  const [servingCountRaw, setServingCountRaw] = useState("1");

  // Custom Food Form popup state
  const [isAddingCustomFood, setIsAddingCustomFood] = useState(false);
  const [newFoodName, setNewFoodName] = useState("");
  const [newFoodCategory, setNewFoodCategory] = useState<FoodItem["category"]>("ভাত-রুটি");
  const [newFoodCalories, setNewFoodCalories] = useState("");
  const [newFoodProtein, setNewFoodProtein] = useState("");
  const [newFoodCarbs, setNewFoodCarbs] = useState("");
  const [newFoodFat, setNewFoodFat] = useState("");
  const [newFoodUnit, setNewFoodUnit] = useState("১০০ গ্রাম/১ পিস");
  const [newFoodWeight, setNewFoodWeight] = useState("100");

  const [formError, setFormError] = useState("");
  const [formSuccess, setFormSuccess] = useState("");

  // Calculations
  const totalCalories = logs.reduce((sum, item) => sum + (item.calories * item.servingCount), 0);
  const totalProtein = logs.reduce((sum, item) => sum + (item.protein * item.servingCount), 0);
  const totalCarbs = logs.reduce((sum, item) => sum + (item.carbs * item.servingCount), 0);
  const totalFat = logs.reduce((sum, item) => sum + (item.fat * item.servingCount), 0);

  // Targets based on Calorie Goal
  // Standard recommended breakdown for losing weight:
  // Protein: 30% of energy, Fat: 25% of energy, Carbs: 45% of energy
  // Grams calculation: Protein = 4 kcal/g, Carbs = 4 kcal/g, Fat = 9 kcal/g
  const targetProtein = Math.round((calorieGoal * 0.30) / 4);
  const targetCarbs = Math.round((calorieGoal * 0.45) / 4);
  const targetFat = Math.round((calorieGoal * 0.25) / 9);

  // Filter foods for search
  const filteredFoods = dbFoods.filter((food) => {
    const text = (food.name + " " + food.englishName + " " + food.category).toLowerCase();
    return text.includes(searchTerm.toLowerCase());
  });

  // Log food to tracker
  const handleLogFood = (food: FoodItem) => {
    const qty = parseFloat(servingCountRaw) || 1;
    const newEntry: FoodLogEntry = {
      id: Math.random().toString(36).substring(2, 9),
      foodId: food.id,
      name: food.name,
      category: food.category,
      calories: food.calories,
      protein: food.protein,
      carbs: food.carbs,
      fat: food.fat,
      servingCount: qty,
      totalWeight: qty * food.servingWeightGrams,
      mealType: selectedMealType,
      loggedAt: new Date().toISOString()
    };

    setLogs([newEntry, ...logs]);
    setSearchTerm(""); // Reset search after add
    setServingCountRaw("1"); // Reset servings
  };

  // Delete logged item
  const handleDeleteLog = (id: string) => {
    setLogs(logs.filter((log) => log.id !== id));
  };

  // Clear all logs
  const handleClearLogs = () => {
    if (window.confirm("আপনি কি আজকের সব খাবারের হিসাব মুছে ফেলতে চান?")) {
      setLogs([]);
    }
  };

  // Add custom food to local database
  const handleCreateCustomFood = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setFormSuccess("");

    if (!newFoodName.trim()) {
      setFormError("খাবারের বাংলা নামটি অবশ্যই প্রদান করুন।");
      return;
    }
    const calories = parseFloat(newFoodCalories);
    const protein = parseFloat(newFoodProtein) || 0;
    const carbs = parseFloat(newFoodCarbs) || 0;
    const fat = parseFloat(newFoodFat) || 0;

    if (isNaN(calories) || calories < 0) {
      setFormError("দয়া করে সঠিক ক্যালরির পরিমাণ বসান।");
      return;
    }

    const uniqueId = `custom-food-${Date.now()}`;
    const customFood: FoodItem = {
      id: uniqueId,
      name: newFoodName,
      englishName: "Custom User Food",
      category: newFoodCategory,
      calories: calories,
      protein: protein,
      carbs: carbs,
      fat: fat,
      servingUnit: newFoodUnit.trim() || "১ পিস",
      servingWeightGrams: parseFloat(newFoodWeight) || 100,
      isCustom: true
    };

    setDbFoods([customFood, ...dbFoods]);
    setFormSuccess("খাবারটি সফলভাবে আপনার তালিকায় যুক্ত হয়েছে! এবার সার্চ করে যোগ করতে পারবেন।");

    // Clean form fields
    setNewFoodName("");
    setNewFoodCalories("");
    setNewFoodProtein("");
    setNewFoodCarbs("");
    setNewFoodFat("");
    setNewFoodUnit("১ বাটি / ১ পিস");
    setNewFoodWeight("100");

    // Close window after short delay
    setTimeout(() => {
      setIsAddingCustomFood(false);
      setFormSuccess("");
    }, 2000);
  };

  const deleteCustomFoodFromDb = (foodId: string, e: React.MouseEvent) => {
    e.stopPropagation(); // Avoid triggering click
    if (window.confirm("আপনি কি এই কাস্টম খাবারটি স্থায়ীভাবে ডাটাবেজ থেকে মুছে ফেলতে চান?")) {
      setDbFoods(dbFoods.filter((f) => f.id !== foodId));
    }
  };

  const getMealEntries = (type: FoodLogEntry["mealType"]) => {
    return logs.filter((log) => log.mealType === type);
  };

  const getMealCalories = (type: FoodLogEntry["mealType"]) => {
    return getMealEntries(type).reduce((sum, item) => sum + (item.calories * item.servingCount), 0);
  };

  const mealTypes: FoodLogEntry["mealType"][] = [
    "সকালের নাশতা",
    "দুপুরের খাবার",
    "বিকেলের নাশতা",
    "রাতের খাবার"
  ];

  return (
    <div className="space-y-8" id="food-tracker-container">
      
      {/* 1. TOP STATS RADAR (Calorie and macro bar progress) */}
      <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-gray-100 dark:border-slate-700 shadow-xs" id="quick-progress-radar">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 pb-6 border-b border-gray-100 dark:border-slate-700/60 mb-6">
          <div className="space-y-1">
            <span className="text-xs uppercase font-bold text-gray-400 tracking-wider">আজকের পুষ্টির গতিধারা</span>
            <div className="flex items-baseline gap-2.5">
              <h2 className="text-3xl font-black text-gray-900 dark:text-gray-100 tracking-tight">
                {Math.round(totalCalories)} <span className="text-base font-medium text-gray-500">Kcal খাওয়া হয়েছে</span>
              </h2>
            </div>
            <p className="text-xs text-gray-500">
              দৈনিক ক্যালরি সীমা: <strong>{calorieGoal} Kcal</strong> {totalCalories > calorieGoal && <span className="text-rose-500 font-bold ml-1"> (লিমিট ছাড়িয়েছে!)</span>}
            </p>
          </div>

          <div className="flex-1 w-full md:max-w-md space-y-2">
            <div className="flex justify-between text-xs font-bold text-gray-700 dark:text-gray-300">
              <span>ক্যালরি সীমা অগ্রগতি</span>
              <span>{Math.round((totalCalories / calorieGoal) * 100)}%</span>
            </div>
            <div className="h-3 w-full bg-gray-100 dark:bg-slate-700 rounded-full overflow-hidden">
              <div 
                className={`h-full transition-all duration-300 rounded-full ${
                  totalCalories > calorieGoal ? "bg-rose-500" : "bg-emerald-500"
                }`} 
                style={{ width: `${Math.min(100, (totalCalories / calorieGoal) * 100)}%` }}
              />
            </div>
          </div>
        </div>

        {/* Macros Breakdown */}
        <div className="grid grid-cols-3 gap-4 text-center">
          {/* Protein */}
          <div className="bg-indigo-50/30 dark:bg-slate-900/40 p-4 rounded-xl border border-indigo-100/30 relative">
            <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">প্রোটিন (Protein)</span>
            <span className="text-lg font-black text-indigo-600 block mt-1">{Math.round(totalProtein)}g / {targetProtein}g</span>
            <div className="h-1.5 w-full bg-gray-100 dark:bg-slate-700 rounded-full mt-2.5 overflow-hidden">
              <div className="h-full bg-indigo-500 rounded-full transition-all" style={{ width: `${Math.min(100, (totalProtein / targetProtein) * 100)}%` }} />
            </div>
          </div>

          {/* Carbs */}
          <div className="bg-amber-50/20 dark:bg-slate-900/40 p-4 rounded-xl border border-amber-100/30 relative">
            <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">শর্করা (Carbs)</span>
            <span className="text-lg font-black text-amber-600 block mt-1">{Math.round(totalCarbs)}g / {targetCarbs}g</span>
            <div className="h-1.5 w-full bg-gray-100 dark:bg-slate-700 rounded-full mt-2.5 overflow-hidden">
              <div className="h-full bg-amber-500 rounded-full transition-all" style={{ width: `${Math.min(100, (totalCarbs / targetCarbs) * 100)}%` }} />
            </div>
          </div>

          {/* Fat */}
          <div className="bg-rose-50/20 dark:bg-slate-900/40 p-4 rounded-xl border border-rose-100/30 relative">
            <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">স্নেহ/চর্বি (Fats)</span>
            <span className="text-lg font-black text-rose-600 block mt-1">{Math.round(totalFat)}g / {targetFat}g</span>
            <div className="h-1.5 w-full bg-gray-100 dark:bg-slate-700 rounded-full mt-2.5 overflow-hidden">
              <div className="h-full bg-rose-500 rounded-full transition-all" style={{ width: `${Math.min(100, (totalFat / targetFat) * 100)}%` }} />
            </div>
          </div>
        </div>
      </div>

      {/* 2. FOOD SEARCH & LOG / CREATE CUSTOM FOOD LAYOUT */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left: Food Finder and creator */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-gray-100 dark:border-slate-700/60 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-gray-900 dark:text-gray-100 text-base">খাবার খুঁজুন ও হিসাব করুন</h3>
              <button 
                onClick={() => setIsAddingCustomFood(!isAddingCustomFood)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 rounded-lg hover:bg-indigo-100 cursor-pointer"
                id="create-custom-food-btn"
              >
                <Plus className="w-3.5 h-3.5" /> নতুন খাবার তৈরি
              </button>
            </div>

            {/* Custom food registration panel (Collapsible) */}
            <AnimatePresence>
              {isAddingCustomFood && (
                <motion.form 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  onSubmit={handleCreateCustomFood}
                  className="bg-indigo-50/20 dark:bg-slate-950/20 p-4 rounded-xl border border-indigo-150/40 dark:border-slate-900 space-y-3.5 overflow-hidden text-xs"
                >
                  <h4 className="font-bold text-indigo-900 dark:text-indigo-400">কাস্টম খাদ্য আইটেম তৈরির ফর্ম</h4>
                  
                  {formError && <p className="text-rose-500 text-[11px] font-semibold">{formError}</p>}
                  {formSuccess && <p className="text-emerald-600 dark:text-emerald-400 text-[11px] font-semibold">{formSuccess}</p>}

                  <div>
                    <label className="block text-[10px] uppercase font-bold text-gray-500 mb-1">খাবারের বাংলা নাম *</label>
                    <input 
                      type="text" 
                      placeholder="যেমন: মসুর ডাল ঘন কারি" 
                      value={newFoodName}
                      onChange={(e) => setNewFoodName(e.target.value)}
                      className="w-full text-xs p-2 rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-800 dark:text-gray-200"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10px] uppercase font-bold text-gray-500 mb-1">ক্যাটাগরি</label>
                      <select
                        value={newFoodCategory}
                        onChange={(e) => setNewFoodCategory(e.target.value as any)}
                        className="w-full text-xs p-2 rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-800 dark:text-gray-200"
                      >
                        <option value="ভাত-রুটি">ভাত-রুটি</option>
                        <option value="প্রোটিন-মাংস-ডিম">প্রোটিন-মাংস-ডিম</option>
                        <option value="শাকসবজি-ডাল">শাকসবজি-ডাল</option>
                        <option value="ফলমূল">ফলমূল</option>
                        <option value="দুধ-ডেইরি">দুধ-ডেইরি</option>
                        <option value="অন্যান্য/স্ন্যাক্স">স্ন্যাক্স ও অন্যান্য</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase font-bold text-gray-500 mb-1">ক্যালরি (Kcal) *</label>
                      <input 
                        type="number" 
                        placeholder="যেমন: ৮৫" 
                        value={newFoodCalories}
                        onChange={(e) => setNewFoodCalories(e.target.value)}
                        className="w-full text-xs p-2 rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-800 dark:text-gray-200"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-1.5 text-center">
                    <div>
                      <label className="block text-[9px] uppercase font-bold text-gray-500 mb-1">প্রোটিন (g)</label>
                      <input 
                        type="number" 
                        step="0.1"
                        placeholder="জি" 
                        value={newFoodProtein}
                        onChange={(e) => setNewFoodProtein(e.target.value)}
                        className="w-full text-xs p-1.5 rounded-lg border border-gray-200 dark:border-slate-700 bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] uppercase font-bold text-gray-500 mb-1">কার্বস (g)</label>
                      <input 
                        type="number" 
                        step="0.1"
                        placeholder="জি" 
                        value={newFoodCarbs}
                        onChange={(e) => setNewFoodCarbs(e.target.value)}
                        className="w-full text-xs p-1.5 rounded-lg border border-gray-200 dark:border-slate-700 bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] uppercase font-bold text-gray-500 mb-1">ফ্যাট (g)</label>
                      <input 
                        type="number" 
                        step="0.1"
                        placeholder="জি" 
                        value={newFoodFat}
                        onChange={(e) => setNewFoodFat(e.target.value)}
                        className="w-full text-xs p-1.5 rounded-lg border border-gray-200 dark:border-slate-700 bg-white"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10px] uppercase font-bold text-gray-500 mb-1">পরিবেশনের একক</label>
                      <input 
                        type="text" 
                        placeholder="যেমন: ১ বাটি" 
                        value={newFoodUnit}
                        onChange={(e) => setNewFoodUnit(e.target.value)}
                        className="w-full text-xs p-2 rounded-lg border border-gray-200"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase font-bold text-gray-500 mb-1">ওজন (গ্রাম)</label>
                      <input 
                        type="number" 
                        placeholder="১০০" 
                        value={newFoodWeight}
                        onChange={(e) => setNewFoodWeight(e.target.value)}
                        className="w-full text-xs p-2 rounded-lg border border-gray-200"
                      />
                    </div>
                  </div>

                  <div className="flex gap-2 pt-1">
                    <button 
                      type="submit" 
                      className="flex-1 py-2 text-xs font-bold rounded-lg text-white bg-indigo-600 hover:bg-indigo-700 cursor-pointer"
                    >
                      যুক্ত করুন
                    </button>
                    <button 
                      type="button" 
                      onClick={() => setIsAddingCustomFood(false)}
                      className="py-2 px-3 text-xs font-bold rounded-lg bg-gray-100 hover:bg-gray-200 cursor-pointer text-gray-600"
                    >
                      বাতিল
                    </button>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>

            {/* Selection Setup: Where is this tracked? */}
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <label className="block text-[10px] uppercase font-bold text-gray-400 mb-1">বেলা নির্বাচন</label>
                <select
                  value={selectedMealType}
                  onChange={(e) => setSelectedMealType(e.target.value as any)}
                  className="w-full text-xs p-2 rounded-lg border border-gray-200 bg-gray-50 dark:bg-slate-900 font-bold text-gray-700 dark:text-gray-200 cursor-pointer"
                >
                  <option value="সকালের নাশতা">সকালের নাশতা</option>
                  <option value="দুপুরের খাবার">দুপুরের খাবার</option>
                  <option value="বিকেলের নাশতা">বিকেলের নাশতা</option>
                  <option value="রাতের খাবার">রাতের খাবার</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold text-gray-400 mb-1">পরিমাণ (গুণক)</label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.25"
                    min="0.25"
                    value={servingCountRaw}
                    onChange={(e) => setServingCountRaw(e.target.value)}
                    className="w-full text-xs p-2 rounded-lg border border-gray-200 bg-gray-50 dark:bg-slate-900 text-gray-800 pr-10"
                  />
                  <span className="absolute right-2 top-2 text-[10px] text-gray-400 font-extrabold uppercase">গুণ</span>
                </div>
              </div>
            </div>

            {/* Search Input */}
            <div className="relative text-xs">
              <span className="absolute left-2.5 top-3 text-gray-400">
                <Search className="w-4 h-4" />
              </span>
              <input
                type="text"
                placeholder="খাবারের নাম লিখে খুঁজুন (যেমন: ভাত, রুটি, ডিম)..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-8 pr-2.5 py-2.5 text-xs rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50/30 dark:bg-slate-900"
              />
            </div>

            {/* Food items result list */}
            <div className="max-h-80 overflow-y-auto space-y-1.5 pr-1 text-xs" id="food-search-results">
              {filteredFoods.length > 0 ? (
                filteredFoods.map((food) => (
                  <button
                    key={food.id}
                    onClick={() => handleLogFood(food)}
                    className="w-full text-left p-3 rounded-lg border border-gray-100 dark:border-slate-800/80 bg-gray-50/50 hover:bg-emerald-50/50 dark:hover:bg-slate-900 hover:border-emerald-200 dark:hover:border-emerald-900/40 transition-colors flex justify-between items-center group cursor-pointer"
                  >
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-gray-800 dark:text-gray-100">{food.name}</span>
                        {food.isCustom && (
                          <span className="text-[9px] bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 px-1 rounded">কাস্টম</span>
                        )}
                      </div>
                      <p className="text-[10px] text-gray-400 mt-1">
                        ১ পরিবেশন ({food.servingUnit} ~ {food.servingWeightGrams}গ্রাম) : {food.calories} Kcal
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <div className="text-right shrink-0">
                        <span className="inline-block px-1.5 py-0.5 rounded-sm bg-emerald-50 dark:bg-slate-800 text-[10px] font-bold text-emerald-600 dark:text-emerald-400 text-center">
                          +{Math.round(food.calories * (parseFloat(servingCountRaw) || 1))} Kcal
                        </span>
                      </div>
                      
                      {food.isCustom && (
                        <span 
                          onClick={(e) => deleteCustomFoodFromDb(food.id, e)}
                          className="p-1 text-rose-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-all cursor-pointer opacity-0 group-hover:opacity-100"
                          title="ডাটাবেজ থেকে মুছুন"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </span>
                      )}

                      <span className="p-1 bg-white hover:bg-emerald-500 hover:text-white rounded-md border border-gray-100 font-black text-emerald-600">
                        <Plus className="w-3.5 h-3.5" />
                      </span>
                    </div>

                  </button>
                ))
              ) : (
                <div className="p-4 text-center text-gray-400 bg-gray-50 dark:bg-slate-900[0.2] rounded-lg">
                  কোনো খাবার খুঁজে পাওয়া যায়নি। আপনি উপরে "নতুন খাবার তৈরি" বাটনে ক্লিক করে নিজের মতো খাবার যুক্ত করতে পারেন।
                </div>
              )}
            </div>

            <p className="text-[10px] text-gray-400 leading-relaxed bg-gray-50 dark:bg-slate-900/20 p-2.5 rounded-lg flex gap-1 items-start">
              <Info className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
              <span>উপরে আপনার বেলা সিলেক্ট করুন, গুণক নির্বাচন করুন (যেমন ডেড় বাটি খেলে ১.৫ বসান) এবং খাবার নামের পাশের (+) এ ক্লিক করুন।</span>
            </p>

          </div>
        </div>

        {/* Right: Current selection logs group */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-gray-100 dark:border-slate-700/60 shadow-xs space-y-6" id="todays-logs-panel">
            <div className="flex items-center justify-between border-b border-gray-100 dark:border-slate-700/60 pb-4">
              <div>
                <h3 className="font-extrabold text-gray-900 dark:text-gray-100 text-lg flex items-center gap-1.5">
                  <UtensilsCrossed className="w-5 h-5 text-indigo-500" /> আজকের খাদ্য তালিকা ও ক্যালরি লগ
                </h3>
                <p className="text-xs text-gray-500 mt-1">মোটা থেকে চিকন হওয়ার বৈজ্ঞানিক অনুপাত মেপে ট্র্যাকিং</p>
              </div>

              {logs.length > 0 && (
                <button
                  onClick={handleClearLogs}
                  className="px-3 py-1.5 text-xs font-semibold text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-md border border-rose-100/40 cursor-pointer transition-colors"
                >
                  সব মুছুন
                </button>
              )}
            </div>

            {/* List logs per meal type */}
            <div className="space-y-6">
              {mealTypes.map((mealType) => {
                const entries = getMealEntries(mealType);
                const mealCal = getMealCalories(mealType);

                return (
                  <div key={mealType} className="border-b border-gray-50 dark:border-slate-800/40 pb-4 last:border-0 last:pb-0">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <span className="block w-2.5 h-2.5 rounded-full bg-indigo-500" />
                        <h4 className="font-extrabold text-gray-800 dark:text-gray-100 text-sm">{mealType}</h4>
                        <span className="text-xs text-gray-400">({entries.length}টি খাবার)</span>
                      </div>
                      <span className="text-xs font-bold px-2.5 py-1 bg-gray-50 dark:bg-slate-900 text-gray-700 dark:text-gray-300 rounded-md">
                        {Math.round(mealCal)} Kcal
                      </span>
                    </div>

                    {entries.length > 0 ? (
                      <div className="space-y-1.5 pl-4 text-xs">
                        {entries.map((item) => (
                          <div 
                            key={item.id}
                            className="p-3 bg-gray-50/50 dark:bg-slate-700/20 rounded-xl border border-gray-100/40 dark:border-slate-700/30 flex justify-between items-center hover:border-gray-200 hover:bg-gray-50 transition-colors"
                            id={`log-row-${item.id}`}
                          >
                            <div className="space-y-1">
                              <div className="flex items-baseline gap-1.5">
                                <span className="font-bold text-gray-800 dark:text-gray-200">{item.name}</span>
                                <span className="text-[10px] text-gray-400 font-semibold bg-gray-100 dark:bg-slate-800 px-1 py-0.5 rounded">
                                  {item.servingCount} গুণ
                                </span>
                              </div>
                              <p className="text-[10px] text-gray-400">
                                আনুমানিক ওজন: {Math.round(item.totalWeight)} গ্রাম | প্রোটিন: {Math.round(item.protein * item.servingCount)}g • শর্করা: {Math.round(item.carbs * item.servingCount)}g • ফ্যাট: {Math.round(item.fat * item.servingCount)}g
                              </p>
                            </div>

                            <div className="flex items-center gap-4 shrink-0">
                              <span className="font-bold text-gray-800 dark:text-white">
                                {Math.round(item.calories * item.servingCount)} Kcal
                              </span>
                              <button
                                onClick={() => handleDeleteLog(item.id)}
                                className="p-1 px-1.5 text-gray-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-md transition-colors cursor-pointer"
                                title="হিসাব থেকে বাদ দিন"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-gray-400 italic pl-4">বেলার খাদ্য ক্যাটালগে এখনো কোনো খাবার যুক্ত করা হয়নি।</p>
                    )}
                  </div>
                );
              })}
            </div>

            {logs.length === 0 && (
              <div className="py-12 border-2 border-dashed border-gray-100 dark:border-slate-800 rounded-xl text-center space-y-3">
                <p className="text-sm text-gray-400">আপনার আজকের খাদ্য তালিকায় কোনো আইটেম যোগ করা নেই।</p>
                <p className="text-xs text-gray-400">বাম পাশের সার্চ প্যানেল থেকে খাবার খুঁজে অথবা নতুন কাস্টম খাবার তৈরি করে যোগ করুন!</p>
              </div>
            )}

          </div>
        </div>

      </div>

    </div>
  );
}
