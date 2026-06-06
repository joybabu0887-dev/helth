export interface FoodItem {
  id: string; // Unique identifier
  name: string; // Name of food in Bengali
  englishName: string; // English counterpart
  category: "ভাত-রুটি" | "প্রোটিন-মাংস-ডিম" | "শাকসবজি-ডাল" | "ফলমূল" | "দুধ-ডেইরি" | "অন্যান্য/স্ন্যাক্স";
  calories: number; // Calories per 100g or per serving
  protein: number; // Protein in grams
  carbs: number; // Carbs in grams
  fat: number; // Fat in grams
  servingUnit: string; // Serving size text e.g., "১ বাটি", "১ পিস", "১০০ গ্রাম"
  servingWeightGrams: number; // Weight in grams for the servingUnit
  isCustom?: boolean; // If user added it
}

export interface FoodLogEntry {
  id: string;
  foodId: string;
  name: string;
  category: FoodItem["category"];
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  servingCount: number; // e.g. 1.5 servings
  totalWeight: number; // servingCount * servingWeightGrams
  mealType: "সকালের নাশতা" | "দুপুরের খাবার" | "বিকেলের নাশতা" | "রাতের খাবার";
  loggedAt: string; // ISO date string
}

export interface BMIRecord {
  weightKg: number;
  heightCm: number;
  bmi: number;
  status: "অল্প ওজন (Underweight)" | "স্বাভাবিক ওজন (Normal)" | "অতিরিক্ত ওজন (Overweight)" | "স্থূলতা (Obese)";
  statusColor: string;
  idealWeightRange: string;
  dailyGoalCalories: number;
}

export interface ChatMessage {
  id: string;
  role: "user" | "model";
  text: string;
  timestamp: Date;
}
