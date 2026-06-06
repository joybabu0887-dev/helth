import React, { useState, useEffect } from "react";
import { Calculator, ShieldAlert, CheckCircle, Scale, Flame, RefreshCw, Zap } from "lucide-react";
import { motion } from "motion/react";

interface CalculatorsProps {
  onSetCalorieGoal: (calories: number) => void;
  currentCalorieGoal: number;
}

export default function Calculators({ onSetCalorieGoal, currentCalorieGoal }: CalculatorsProps) {
  // BMI States
  const [bmiHeightUnit, setBmiHeightUnit] = useState<"ft" | "cm">("ft");
  const [weight, setWeight] = useState<string>("75");
  const [heightFeet, setHeightFeet] = useState<string>("5");
  const [heightInches, setHeightInches] = useState<string>("6");
  const [heightCm, setHeightCm] = useState<string>("168");
  
  const [bmiResult, setBmiResult] = useState<{
    score: number;
    category: string;
    colorClass: string;
    idealMin: number;
    idealMax: number;
    advice: string;
  } | null>(null);

  // Calorie States
  const [age, setAge] = useState<string>("28");
  const [gender, setGender] = useState<"male" | "female">("male");
  const [activity, setActivity] = useState<string>("sedentary"); // sedentary, light, active
  const [goal, setGoal] = useState<string>("lose_moderate"); // lose_moderate (-400 kcal), lose_rapid (-700 kcal), maintain

  const [calorieResult, setCalorieResult] = useState<{
    bmr: number;
    tdee: number;
    target: number;
    deficit: number;
  } | null>(null);

  const [goalSetSuccess, setGoalSetSuccess] = useState(false);

  // Calculators logic
  const calculateBMI = () => {
    const w = parseFloat(weight);
    if (!w || w <= 0) return;

    let hCm = 0;
    if (bmiHeightUnit === "ft") {
      const ft = parseFloat(heightFeet) || 0;
      const inch = parseFloat(heightInches) || 0;
      hCm = (ft * 12 + inch) * 2.54;
    } else {
      hCm = parseFloat(heightCm) || 0;
    }

    if (!hCm || hCm <= 0) return;

    const hM = hCm / 100;
    const bmi = w / (hM * hM);
    const score = parseFloat(bmi.toFixed(1));

    // Ideal Weights
    const idealMin = parseFloat((18.5 * hM * hM).toFixed(1));
    const idealMax = parseFloat((24.9 * hM * hM).toFixed(1));

    let category = "";
    let colorClass = "";
    let advice = "";

    if (score < 18.5) {
      category = "কম ওজন (Underweight)";
      colorClass = "text-blue-500 bg-blue-50 dark:bg-blue-950/30 border-blue-200";
      advice = "আপনার ওজন স্বাভাবিকের চেয়ে কম। পেশী বৃদ্ধি ও স্বাস্থ্যকর ওজন বাড়াতে পুষ্টিকর শর্করা এবং পর্যাপ্ত প্রোটিনসমৃদ্ধ খাবার গ্রহণ করুন।";
    } else if (score >= 18.5 && score <= 24.9) {
      category = "স্বাভাবিক ওজন (Normal)";
      colorClass = "text-emerald-600 bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200";
      advice = "অভিনন্দন! আপনার ওজন চমৎকার ভারসাম্যপূর্ণ অবস্থায় রয়েছে। এটি ধরে রাখতে স্বাস্থ্যকর খাদ্যাভ্যাস ও পরিমিত হাঁটার অভ্যাস বজায় রাখুন।";
    } else if (score >= 25 && score <= 29.9) {
      category = "অতিরিক্ত ওজন (Overweight - পূর্ব স্থূলতা)";
      colorClass = "text-amber-600 bg-amber-50 dark:bg-amber-950/30 border-amber-200";
      advice = "আপনার ওজন প্রয়োজনের চেয়ে বেশি। মেদ কমিয়ে ফিট হতে সামান্য ক্যালরি নিয়ন্ত্রণ (দৈনিক ৩০০-৫% ঘাটতি) এবং সপ্তাহে ১৫০ মিনিট হাঁটার চেষ্টা করুন।";
    } else {
      category = "স্থূলতা (Obesity) - স্বাস্থ্যঝুঁকি";
      colorClass = "text-rose-600 bg-rose-50 dark:bg-rose-950/30 border-rose-200";
      advice = "আপনার ওজন অতি-স্থূলতা কোঠায় পড়েছে। হৃদরোগ ও ডায়াবেটিসের ঝুঁকি এড়াতে অবিলম্বে মিষ্টি কমান, ভাত নিয়ন্ত্রণ করুন ও মেদ ঝরানোর জন্য একটি সুনির্দিষ্ট ডায়েট প্ল্যান মেনে চলুন।";
    }

    setBmiResult({
      score,
      category,
      colorClass,
      idealMin,
      idealMax,
      advice
    });
  };

  const calculateCalories = () => {
    const w = parseFloat(weight);
    const a = parseFloat(age);
    if (!w || !a) return;

    let hCm = 0;
    if (bmiHeightUnit === "ft") {
      const ft = parseFloat(heightFeet) || 0;
      const inch = parseFloat(heightInches) || 0;
      hCm = (ft * 12 + inch) * 2.54;
    } else {
      hCm = parseFloat(heightCm) || 0;
    }
    if (!hCm) return;

    // BMR formula
    let bmr = 0;
    if (gender === "male") {
      bmr = 88.362 + (13.397 * w) + (4.799 * hCm) - (5.677 * a);
    } else {
      bmr = 447.593 + (9.247 * w) + (3.098 * hCm) - (4.330 * a);
    }

    // TDEE Factor
    let factor = 1.2; // sedentary
    if (activity === "light") factor = 1.375;
    if (activity === "active") factor = 1.55;

    const tdee = bmr * factor;
    
    // Target
    let deficit = 0;
    let target = tdee;

    if (goal === "lose_moderate") {
      deficit = 400;
      target = tdee - 400;
    } else if (goal === "lose_rapid") {
      deficit = 700;
      target = tdee - 700;
    }

    // Limit floor for safety
    const floor = gender === "male" ? 1200 : 1000;
    if (target < floor) {
      target = floor;
    }

    setCalorieResult({
      bmr: Math.round(bmr),
      tdee: Math.round(tdee),
      target: Math.round(target),
      deficit: Math.round(tdee - target)
    });
  };

  useEffect(() => {
    calculateBMI();
    calculateCalories();
  }, [weight, heightFeet, heightInches, heightCm, bmiHeightUnit, age, gender, activity, goal]);

  const handleApplyGoal = () => {
    if (calorieResult) {
      onSetCalorieGoal(calorieResult.target);
      setGoalSetSuccess(true);
      setTimeout(() => setGoalSetSuccess(false), 3000);
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8" id="calculators-container">
      
      {/* 1. BMI CALCULATOR BOX */}
      <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-gray-100 dark:border-slate-700/60 shadow-xs space-y-6" id="bmi-calculator-box">
        <div className="flex items-center gap-3 border-b border-gray-100 dark:border-slate-700 pb-3">
          <div className="p-2 bg-indigo-50 dark:bg-slate-700 text-indigo-500 rounded-lg">
            <Calculator className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-gray-900 dark:text-gray-100 text-lg">BMI (বডি মাস ইনডেক্স) মেপে দেখুন</h3>
            <p className="text-xs text-gray-500">আপনার আদর্শ ওজন কত হওয়া উচিত তা নির্ধারণ করুন</p>
          </div>
        </div>

        {/* Height Unit selector */}
        <div className="flex gap-2">
          <button
            onClick={() => setBmiHeightUnit("ft")}
            className={`flex-1 py-1.5 px-3 text-xs font-semibold rounded-lg border cursor-pointer transition-colors ${
              bmiHeightUnit === "ft"
                ? "bg-indigo-500 text-white border-indigo-500"
                : "border-gray-200 dark:border-slate-700 text-gray-600 dark:text-gray-300 bg-white dark:bg-slate-800 hover:bg-gray-50"
            }`}
            id="unit-ft-btn"
          >
            ফুট ও ইঞ্চি হিসাব
          </button>
          <button
            onClick={() => setBmiHeightUnit("cm")}
            className={`flex-1 py-1.5 px-3 text-xs font-semibold rounded-lg border cursor-pointer transition-colors ${
              bmiHeightUnit === "cm"
                ? "bg-indigo-500 text-white border-indigo-500"
                : "border-gray-200 dark:border-slate-700 text-gray-600 dark:text-gray-300 bg-white dark:bg-slate-800 hover:bg-gray-50"
            }`}
            id="unit-cm-btn"
          >
            সেন্টিমিটার হিসাব (cm)
          </button>
        </div>

        {/* Height Form Row */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5">উচ্চতা</label>
            {bmiHeightUnit === "ft" ? (
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <input
                    type="number"
                    value={heightFeet}
                    onChange={(e) => setHeightFeet(e.target.value)}
                    className="w-full text-sm p-2.5 rounded-lg border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-900 text-gray-800 dark:text-gray-200 pr-7"
                    placeholder="ফুট"
                  />
                  <span className="absolute right-2.5 top-3.5 text-xs text-gray-400 font-bold">ft</span>
                </div>
                <div className="relative flex-1">
                  <input
                    type="number"
                    value={heightInches}
                    onChange={(e) => setHeightInches(e.target.value)}
                    className="w-full text-sm p-2.5 rounded-lg border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-900 text-gray-800 dark:text-gray-200 pr-7"
                    placeholder="ইঞ্চি"
                  />
                  <span className="absolute right-2.5 top-3.5 text-xs text-gray-400 font-bold">in</span>
                </div>
              </div>
            ) : (
              <div className="relative">
                <input
                  type="number"
                  value={heightCm}
                  onChange={(e) => setHeightCm(e.target.value)}
                  className="w-full text-sm p-2.5 rounded-lg border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-900 text-gray-800 dark:text-gray-200 pr-9"
                  placeholder="উচ্চতা সে.মি."
                />
                <span className="absolute right-2.5 top-3.5 text-xs text-gray-400 font-bold">cm</span>
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5">বর্তমান ওজন</label>
            <div className="relative">
              <input
                type="number"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                className="w-full text-sm p-2.5 rounded-lg border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-900 text-gray-800 dark:text-gray-200 pr-8"
                placeholder="কেজি"
              />
              <span className="absolute right-2.5 top-3.5 text-xs text-gray-400 font-bold">kg</span>
            </div>
          </div>
        </div>

        {/* BMI Results Output */}
        {bmiResult && (
          <div className="p-5 border rounded-xl space-y-4" id="bmi-result-panel">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <p className="text-xs text-gray-500 font-semibold uppercase tracking-wider">আপনার BMI স্কোর</p>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-extrabold text-indigo-600 tracking-tight">{bmiResult.score}</span>
                  <span className="text-xs text-gray-400">kg/m²</span>
                </div>
              </div>
              <div className={`px-3 py-2 rounded-xl border text-center font-bold text-xs ${bmiResult.colorClass}`}>
                {bmiResult.category}
              </div>
            </div>

            {/* Slider view of categories */}
            <div className="space-y-1">
              <div className="flex justify-between text-[10px] text-gray-400 font-bold">
                <span>&lt;১৮.৫ (অল্প)</span>
                <span>১৮.৫-২৪.৯ (স্বাভাবিক)</span>
                <span>২৫-২৯.৯ (বাড়তি)</span>
                <span>৩০+ (স্থূল)</span>
              </div>
              <div className="h-2 w-full bg-linear-to-r from-blue-300 via-emerald-400 via-amber-300 to-rose-400 rounded-full relative">
                {/* Visual marker inside the slider based on score */}
                <div 
                  className="absolute w-4 h-4 bg-slate-900 dark:bg-white rounded-full border-2 border-white dark:border-slate-800 -top-1 shadow-md transition-all duration-300"
                  style={{ 
                    left: `${Math.min(100, Math.max(0, ((bmiResult.score - 15) / 25) * 100))}%` 
                  }}
                />
              </div>
            </div>

            <div className="bg-gray-50 dark:bg-slate-900/50 p-3 rounded-lg border border-gray-100 dark:border-slate-700/60 text-xs flex gap-2.5 text-gray-600 dark:text-gray-300 leading-relaxed">
              <ShieldAlert className="w-5 h-5 text-indigo-500 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-gray-800 dark:text-gray-200 mb-1">পরামর্শ:</p>
                <p>{bmiResult.advice}</p>
              </div>
            </div>

            <div className="bg-indigo-50/30 dark:bg-slate-900/20 p-3 rounded-lg text-xs flex justify-between items-center text-gray-700 dark:text-gray-200">
              <span className="flex items-center gap-1 font-medium">
                <Scale className="w-4 h-4 text-emerald-500" /> আদর্শ ওজন সীমা:
              </span>
              <span className="font-bold text-emerald-600 dark:text-emerald-400">
                {bmiResult.idealMin} কেজি - {bmiResult.idealMax} কেজি
              </span>
            </div>
          </div>
        )}
      </div>

      {/* 2. CALORIE LIMIT PLANNER BOX */}
      <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-gray-100 dark:border-slate-700/60 shadow-xs space-y-6" id="calorie-planner-box">
        <div className="flex items-center gap-3 border-b border-gray-100 dark:border-slate-700 pb-3">
          <div className="p-2 bg-emerald-50 dark:bg-slate-700 text-emerald-500 rounded-lg">
            <Flame className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-gray-900 dark:text-gray-100 text-lg">মেদ ঝরানোর দৈনিক ক্যালরি চাহিদা নির্ধারণ</h3>
            <p className="text-xs text-gray-500">চিকন হওয়ার লক্ষ্য অনুযায়ী দৈনিক বরাদ্দ নির্ধারণ করুন</p>
          </div>
        </div>

        {/* Input variables */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5">লিঙ্গ</label>
            <div className="flex gap-2">
              <button
                onClick={() => setGender("male")}
                className={`flex-1 py-2 text-xs font-bold rounded-lg border cursor-pointer ${
                  gender === "male"
                    ? "bg-emerald-500 text-white border-emerald-500"
                    : "border-gray-100 dark:border-slate-700 text-gray-600 dark:text-gray-300 bg-gray-50 dark:bg-slate-900"
                }`}
              >
                পুরুষ
              </button>
              <button
                onClick={() => setGender("female")}
                className={`flex-1 py-2 text-xs font-bold rounded-lg border cursor-pointer ${
                  gender === "female"
                    ? "bg-emerald-500 text-white border-emerald-500"
                    : "border-gray-100 dark:border-slate-700 text-gray-600 dark:text-gray-300 bg-gray-50 dark:bg-slate-900"
                }`}
              >
                নারী
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5">বয়স</label>
            <input
              type="number"
              value={age}
              onChange={(e) => setAge(e.target.value)}
              className="w-full text-sm p-2 rounded-lg border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-900 text-gray-800 dark:text-gray-200"
              placeholder="বয়স"
              min="10"
              max="100"
            />
          </div>
        </div>

        {/* Activity Level */}
        <div>
          <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5">শারীরিক পরিশ্রমের মাত্রা</label>
          <select
            value={activity}
            onChange={(e) => setActivity(e.target.value)}
            className="w-full text-sm p-2.5 rounded-lg border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-900 text-gray-800 dark:text-gray-200 cursor-pointer"
          >
            <option value="sedentary">অলস জীবন (হাঁটাহাঁটিহীন ডেস্কে কাজ)</option>
            <option value="light">হালকা পরিশ্রম (সপ্তাহে ২-৩ দিন হাঁটা বা যোগব্যায়াম)</option>
            <option value="active">উচ্চ পরিশ্রমী (সপ্তাহে ৪-৫ দিন শক্ত কাজ বা দৌড়ানো)</option>
          </select>
        </div>

        {/* Goal Selector */}
        <div>
          <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5">আপনার চূড়ান্ত লক্ষ্য</label>
          <select
            value={goal}
            onChange={(e) => setGoal(e.target.value)}
            className="w-full text-sm p-2.5 rounded-lg border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-900 text-gray-800 dark:text-gray-200 cursor-pointer"
          >
            <option value="lose_moderate">পরিমিত ফ্যাট কাটিং (ওজন কমানো - ৪০০ Kcal কম)</option>
            <option value="lose_rapid">দ্রুত চর্বি গলাবেন (চিকন হওয়া - ৭০০ Kcal ঘাটতি ⚠️)</option>
            <option value="maintain">স্বাভাবিক ওজন ধরে রাখা (ওজন নিয়ন্ত্রণ করা)</option>
          </select>
        </div>

        {/* Goal Results Section */}
        {calorieResult && (
          <div className="bg-emerald-50/20 dark:bg-slate-900/40 p-5 rounded-xl border border-emerald-100 dark:border-slate-700/65 space-y-4" id="calorie-results-panel">
            <div className="grid grid-cols-2 gap-3 pb-3 border-b border-gray-100 dark:border-slate-700 text-center">
              <div>
                <p className="text-[10px] text-gray-400 font-bold uppercase">দাহ্য ক্ষমতা (BMR)</p>
                <p className="text-lg font-extrabold text-gray-700 dark:text-gray-200">{calorieResult.bmr} <span className="text-xs font-normal">ক্যালরি</span></p>
              </div>
              <div>
                <p className="text-[10px] text-gray-400 font-bold uppercase">দৈনিক মোট চাহিদা (TDEE)</p>
                <p className="text-lg font-extrabold text-gray-700 dark:text-gray-200">{calorieResult.tdee} <span className="text-xs font-normal">ক্যালরি</span></p>
              </div>
            </div>

            <div className="flex items-center justify-between p-3.5 bg-emerald-500 rounded-xl text-white shadow-xs">
              <div>
                <span className="text-xs opacity-90 font-medium block">প্রস্তাবিত দৈনিক ক্যালরি লক্ষ্য</span>
                <span className="text-2xl font-black tracking-tight">{calorieResult.target}</span>
                <span className="text-xs ml-1">Kcal / দিন</span>
              </div>
              <div className="text-right">
                <span className="text-[10px] bg-white/20 px-2 py-0.5 rounded-full inline-block font-bold">ঘাটতি অবসান</span>
                <p className="text-lg font-black mt-0.5">-{calorieResult.deficit} Kcal</p>
              </div>
            </div>

            {/* Set limit actions */}
            <button
              onClick={handleApplyGoal}
              className={`w-full py-3 px-4 rounded-xl font-bold text-sm tracking-tight transition-all cursor-pointer flex items-center justify-center gap-2 ${
                goalSetSuccess
                  ? "bg-emerald-600 text-white"
                  : "bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90 active:scale-98"
              }`}
              id="set-calorie-target-btn"
            >
              {goalSetSuccess ? (
                <>
                  <CheckCircle className="w-5 h-5 text-white animate-bounce" /> ক্যালরি লক্ষ্য সফলভাবে যুক্ত হয়েছে!
                </>
              ) : (
                <>
                  <Zap className="w-4 h-4 text-amber-400 fill-amber-400" /> ওজনের জন্য এই ক্যালরি লক্ষ্য সেট করুন
                </>
              )}
            </button>
            <p className="text-[10px] text-gray-400 text-center">
              (এটি সিলেক্ট করলে আপনার মূল <strong>খাদ্য তালিকা</strong> ট্র্যাকারটি স্বয়ংক্রিয়ভাবে {calorieResult.target} ক্যালরির টার্গেটে সেটিং হয়ে যাবে।)
            </p>
          </div>
        )}
      </div>

    </div>
  );
}
