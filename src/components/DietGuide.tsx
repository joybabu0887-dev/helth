import React, { useState } from "react";
import { 
  Flame, 
  Activity, 
  ClipboardList, 
  Droplet, 
  CheckCircle, 
  XCircle, 
  Target, 
  ChevronRight, 
  Award,
  Sparkles
} from "lucide-react";
import { WEIGHT_LOSS_GUIDELINES, WEIGHT_LOSS_TIPS_QUICK } from "../data";
import { motion } from "motion/react";

export default function DietGuide() {
  const [selectedTipIndex, setSelectedTipIndex] = useState(0);
  const [checklist, setChecklist] = useState([
    { id: 1, text: "আজ অন্তত ৩ লিটার পানি পান করেছি", completed: false },
    { id: 2, text: "খাদ্যতালিকায় কোনো মিষ্টি বা কোমল পানীয় রাখিনি", completed: false },
    { id: 3, text: "অন্তত ৩০ মিনিট হাঁটা বা ঘাম ঝরানো ব্যায়াম করেছি", completed: false },
    { id: 4, text: "দুপুরে ভাতের চেয়ে ডাল, সবজি ও সালাদের অনুপাত দ্বিগুণ ছিল", completed: false },
    { id: 5, text: "রাতের খাবার ঘুমানোর ২ ঘণ্টা আগে সম্পন্ন করেছি", completed: false },
    { id: 6, text: "পর্যাপ্ত ৭-৮ ঘণ্টার ঘুমের প্রস্তুতি নিয়েছি", completed: false },
  ]);

  const toggleCheck = (id: number) => {
    setChecklist(
      checklist.map((item) =>
        item.id === id ? { ...item, completed: !item.completed } : item
      )
    );
  };

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case "Flame":
        return <Flame className="w-6 h-6 text-orange-500" />;
      case "Activity":
        return <Activity className="w-6 h-6 text-emerald-500" />;
      case "ClipboardList":
        return <ClipboardList className="w-6 h-6 text-indigo-500" />;
      case "Droplet":
        return <Droplet className="w-6 h-6 text-blue-500" />;
      case "XCircle":
        return <XCircle className="w-6 h-6 text-rose-500" />;
      default:
        return <Target className="w-6 h-6 text-amber-500" />;
    }
  };

  const completedCount = checklist.filter((item) => item.completed).length;

  return (
    <div className="space-y-8" id="diet-guide-container">
      {/* Hero Tip Section */}
      <div className="bg-gradient-to-r from-teal-50 to-emerald-100 dark:from-slate-800 dark:to-emerald-950 p-6 rounded-2xl shadow-sm border border-emerald-200/50 relative overflow-hidden" id="hero-tip-banner">
        <div className="flex items-start md:items-center justify-between gap-4">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500 text-white">
              <Sparkles className="w-3 h-3" /> দিনের সেরা টিপস
            </span>
            <p className="text-gray-800 dark:text-gray-100 text-lg font-medium leading-relaxed">
              "{WEIGHT_LOSS_TIPS_QUICK[selectedTipIndex]}"
            </p>
          </div>
          <button
            onClick={() => setSelectedTipIndex((prev) => (prev + 1) % WEIGHT_LOSS_TIPS_QUICK.length)}
            className="shrink-0 p-3 bg-white dark:bg-slate-700 hover:bg-emerald-550 hover:text-white dark:hover:bg-emerald-600 rounded-xl shadow-xs border border-emerald-100 dark:border-emerald-900 transition-colors cursor-pointer text-emerald-600 font-semibold text-sm flex items-center gap-1"
            id="next-tip-btn"
          >
            পরবর্তী টিপস <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Grid for Guides and Checklist */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Guidelines List */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center gap-2 mb-2">
            <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 tracking-tight">
              মোটা থেকে চিকন হওয়ার বিজ্ঞানসম্মত গাইডলাইন ও নিয়মাবলী
            </h2>
          </div>
          
          <div className="space-y-4">
            {WEIGHT_LOSS_GUIDELINES.map((guide, idx) => (
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: idx * 0.05 }}
                key={idx}
                className="bg-white dark:bg-slate-800 p-5 rounded-xl border border-gray-100 dark:border-slate-700/50 shadow-xs hover:shadow-sm transition-shadow"
                id={`guide-card-${idx}`}
              >
                <div className="flex items-center gap-4 mb-3 border-b border-gray-100 dark:border-slate-700/60 pb-3">
                  <div className="p-2.5 bg-gray-50 dark:bg-slate-700 rounded-lg">
                    {getIcon(guide.iconName)}
                  </div>
                  <h3 className="font-bold text-gray-800 dark:text-gray-100 text-base">
                    {guide.title}
                  </h3>
                </div>
                <ul className="space-y-2.5 pl-2">
                  {guide.points.map((point, ptIdx) => (
                    <li key={ptIdx} className="flex gap-2.5 text-sm text-gray-600 dark:text-gray-300 leading-relaxed items-start">
                      <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500 mt-2 shrink-0"></span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Dynamic Habit Commitment Checklist */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-gray-100 dark:border-slate-700/50 shadow-xs" id="commitment-checklist-box">
            <div className="flex items-center justify-between border-b border-gray-100 dark:border-slate-700/80 pb-4 mb-4">
              <div>
                <h3 className="font-bold text-gray-900 dark:text-gray-100 text-lg flex items-center gap-2">
                  <Award className="w-5 h-5 text-indigo-500" /> আজকের সুস্থতার অঙ্গীকার
                </h3>
                <p className="text-xs text-gray-500 mt-1">চিকন ও ফিট হওয়ার দৈনন্দিন লক্ষ্যসমূহ</p>
              </div>
              <span className="text-xs font-bold px-2 py-1 bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 rounded-md">
                {completedCount}/{checklist.length} পূর্ণ
              </span>
            </div>

            {/* Progress bar */}
            <div className="h-2 w-full bg-gray-100 dark:bg-slate-700 rounded-full mb-6 overflow-hidden">
              <div 
                className="h-full bg-indigo-500 transition-all duration-300 rounded-full" 
                style={{ width: `${(completedCount / checklist.length) * 100}%` }}
              />
            </div>

            <div className="space-y-3.5">
              {checklist.map((item) => (
                <button
                  key={item.id}
                  onClick={() => toggleCheck(item.id)}
                  className={`w-full text-left flex items-start gap-3 p-3 rounded-lg border text-sm transition-all cursor-pointer ${
                    item.completed
                      ? "bg-indigo-50/40 dark:bg-indigo-950/20 border-indigo-200 dark:border-indigo-900/40 text-gray-500 dark:text-gray-400 line-through"
                      : "bg-gray-50/50 dark:bg-slate-700/30 border-gray-100 dark:border-slate-700/30 hover:border-indigo-200 dark:hover:border-indigo-900 text-gray-700 dark:text-gray-300"
                  }`}
                  id={`checklist-item-${item.id}`}
                >
                  <span className="shrink-0 mt-0.5">
                    {item.completed ? (
                      <CheckCircle className="w-4 h-4 text-indigo-500" />
                    ) : (
                      <span className="block w-4 h-4 rounded-full border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-800" />
                    )}
                  </span>
                  <span>{item.text}</span>
                </button>
              ))}
            </div>

            {completedCount === checklist.length && (
              <motion.div 
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="mt-6 p-3 bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/50 rounded-lg text-xs text-indigo-700 dark:text-indigo-400 text-center font-medium"
              >
                🎉 চমৎকার! আপনি আজকের সমস্ত সুস্থতার লক্ষ্য অর্জন করেছেন। প্রতিদিন এই শৃঙ্খলা রক্ষা করলে মেদ ঝরে আপনি দ্রুতই ফিট হয়ে উঠবেন!
              </motion.div>
            )}
          </div>

          {/* Calorie Deficit Tip Widget */}
          <div className="bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200/50 dark:border-amber-900/30 p-5 rounded-xl space-y-3" id="quick-tip-card">
            <h4 className="font-bold text-amber-800 dark:text-amber-400 text-sm flex items-center gap-2">
              ⚠️ সতর্কবার্তা ও সঠিক ধারণা
            </h4>
            <p className="text-gray-700 dark:text-gray-300 text-xs leading-relaxed">
              সরাসরি না খেয়ে থাকা বা ক্র্যাশ ডায়েট ওজন কমানোর সঠিক উপায় নয়। এতে পেশী দুর্বল হয় ও পুষ্টিহীনতা দেখা দেয়। আসল রহস্য হলো পুষ্টিকর খাবার খেয়ে ক্যালরি ঘাটতি (Calorie Deficit) তৈরি করা। আমাদের <strong>ক্যালকুলেটর</strong> ট্যাবের সাহায্য নিয়ে সঠিক দৈনিক ক্যালরি মেপে খাবার যোগ করুন।
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
