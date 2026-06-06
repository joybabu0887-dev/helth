import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini API client securely
let ai: GoogleGenAI | null = null;
try {
  const geminiKey = process.env.GEMINI_API_KEY;
  if (geminiKey && geminiKey !== "MY_GEMINI_API_KEY") {
    ai = new GoogleGenAI({
      apiKey: geminiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
    console.log("Secure Gemini AI Client initialized successfully.");
  } else {
    console.warn("GEMINI_API_KEY is missing or carries placeholder value.");
  }
} catch (error) {
  console.error("Failed to initialize Gemini AI Client:", error);
}

// 1. API Route: AI-powered Nutrition & Diet Chat in Bengali
app.post("/api/workout-diet-chat", async (req, res) => {
  const { message, chatHistory } = req.body;

  if (!message) {
    return res.status(400).json({ error: "বার্তা প্রদান করা আবশ্যক।" });
  }

  if (!ai) {
    // Elegant fallback guidance if API key is not ready or configured
    return res.json({
      reply: "দুঃখিত, বর্তমানে এআই চ্যাটটি নিষ্ক্রিয় রয়েছে (API Key সেট করা হয়নি)। তবে আমাদের অফলাইন ক্যালোরি ট্র্যাকার এবং ডায়েট প্ল্যানার অ্যাপের সাহায্যে আপনি আপনার পুষ্টি ও ওজন নিয়ন্ত্রণের গাইডলাইন সম্পূর্ণ ব্যবহার করতে পারবেন!",
    });
  }

  try {
    const formattedHistory = (chatHistory || []).map((msg: any) => ({
      role: msg.role === "user" ? "user" : "model",
      parts: [{ text: msg.text }],
    }));

    // Add system-level context and current message
    const systemInstruction = `আপনি একজন সার্টিফাইড পুষ্টিবিদ (Dieting & Nutritionist) এবং ফিটনেস গবেষক। আপনার উদ্দেশ্য হলো ব্যবহারকারীকে স্বাস্থ্যকর খাবার নির্বাচন, পুষ্টিগুণ রক্ষা, ক্যালরি নিয়ন্ত্রণ এবং বিশেষ করে নিরাপদ উপায়ে মোটা থেকে চিকন (ওজন কমানো বা মেদ ঝরানো) হবার ক্ষেত্রে বিজ্ঞানসম্মত ও সহজ গাইডলাইন প্রদান করা।
আপনার সমস্ত বার্তা অবশ্যই স্পষ্ট, সুন্দর এবং আকর্ষণীয় বাংলা ভাষায় উপস্থাপন করবেন।
যে বিষয়গুলো মাথায় রাখবেন:
১. খাবারগুলোর পুষ্টিগুণ ও ক্যালোরি হিসেব করে বাঙালি চালচলন ও খাদ্যাভ্যাসের সাথে সামঞ্জস্যপূর্ণ খাবারের পরামর্শ দেবেন (যেমন: লাল চালের ভাত, ডিম, শাকসবজি, মাছ, ডাল ইত্যাদি)।
২. ওজন হ্রাসের জন্য ক্র্যাশ ডায়েট (Crash Dieting) নিরুৎসাহিত করবেন। বরং সুষম খাবার ও নিয়মিত শারীরিক পরিশ্রমের টেকসই অভ্যাসের কথা যুক্তি দিয়ে বোঝাবেন।
৩. কোনো ক্ষতিকর বা অস্বাস্থ্যকর পরামর্শ দেবেন না। মিষ্টি, ফাস্টফুড, প্রসেসড ফুড এড়িয়ে চলার জন্য মোটিভেট করবেন।
৪. উত্তর সংক্ষিপ্ত ও পড়তে সহজ করার জন্য বুলেট পয়েন্ট এবং প্রয়োজনীয় ইমোজি ব্যবহার করতে পারেন।`;

    const chatInstance = ai.chats.create({
      model: "gemini-3.5-flash",
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.7,
      },
      history: formattedHistory,
    });

    const result = await chatInstance.sendMessage({ message: message });
    return res.json({ reply: result.text });
  } catch (error: any) {
    console.error("Error calling Gemini API:", error);
    return res.status(500).json({
      error: "Gemini API-র সাথে যোগাযোগ করতে সমস্যা হচ্ছে। অনুগ্রহ করে পুনরায় চেষ্টা করুন।",
      details: error.message,
    });
  }
});

// Serve assets based on environment
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    // Connect Vite Dev Middleware
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite development server integration active.");
  } else {
    // Serve static files in production
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Directing app to serve compiled static assets.");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Web application is successfully running on http://localhost:${PORT}`);
  });
}

startServer();
