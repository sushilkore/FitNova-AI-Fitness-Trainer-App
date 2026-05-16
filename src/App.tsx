import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Activity, 
  Calculator, 
  Utensils, 
  Sparkles, 
  TrendingUp, 
  ChevronLeft,
  Dumbbell,
  Scale,
  BrainCircuit,
  PieChart,
  ArrowRight
} from "lucide-react";
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from "recharts";
import { cn } from "@/src/lib/utils";

// --- Types ---
type View = "splash" | "dashboard" | "workout" | "bmi" | "diet" | "ai" | "progress";

interface Recommendation {
  workoutPlan: string;
  dietTips: string[];
  motivationalQuote: string;
}

// --- Icons Map ---
const Icons = {
  workout: Dumbbell,
  bmi: Calculator,
  diet: Utensils,
  ai: BrainCircuit,
  progress: TrendingUp
};

export default function App() {
  const [view, setView] = useState<View>("splash");
  const [bmiData, setBmiData] = useState({ weight: "", height: "", result: null as number | null });
  const [aiLoading, setAiLoading] = useState(false);
  const [recommendation, setRecommendation] = useState<Recommendation | null>(null);

  // Splash Screen timer
  useEffect(() => {
    if (view === "splash") {
      const timer = setTimeout(() => setView("dashboard"), 3000);
      return () => clearTimeout(timer);
    }
  }, [view]);

  // --- Handlers ---
  const handleCalculateBMI = () => {
    const w = parseFloat(bmiData.weight);
    const h = parseFloat(bmiData.height) / 100;
    if (w > 0 && h > 0) {
      const bmi = w / (h * h);
      setBmiData(prev => ({ ...prev, result: parseFloat(bmi.toFixed(1)) }));
    }
  };

  const fetchAIRecommendations = async () => {
    setAiLoading(true);
    try {
      const res = await fetch("/api/recommendations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userProfile: {
            weight: bmiData.weight || "unknown",
            height: bmiData.height || "unknown",
            bmi: bmiData.result || "unknown",
            lastWorkout: "Chest & Triceps",
          }
        })
      });
      const data = await res.json();
      setRecommendation(data);
    } catch (err) {
      console.error(err);
    } finally {
      setAiLoading(false);
    }
  };

  // --- Components ---

  const ViewHeader = ({ title }: { title: string }) => (
    <div className="flex items-center gap-4 mb-8">
      <button 
        onClick={() => setView("dashboard")}
        className="p-2 hover:bg-slate-100 rounded-full transition-colors"
      >
        <ChevronLeft className="w-6 h-6" />
      </button>
      <h1 className="text-3xl font-bold text-slate-800">{title}</h1>
    </div>
  );

  return (
    <main className="min-h-screen bg-slate-50 font-sans selection:bg-blue-100">
      <AnimatePresence mode="wait">
        
        {/* Splash Screen */}
        {view === "splash" && (
          <motion.div
            key="splash"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.1 }}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-blue-700 text-white"
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2, type: "spring" }}
              className="mb-8"
            >
              <div className="p-6 bg-white/10 rounded-3xl backdrop-blur-xl">
                <Activity className="w-20 h-20 text-white" strokeWidth={1.5} />
              </div>
            </motion.div>
            <motion.h1 
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="text-5xl font-black tracking-tighter sm:text-7xl"
            >
              FITNOVA AI
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.7 }}
              transition={{ delay: 0.8 }}
              className="mt-4 text-xl font-medium"
            >
              Smart Fitness Trainer
            </motion.p>
          </motion.div>
        )}

        {/* Dashboard */}
        {view === "dashboard" && (
          <motion.div
            key="dashboard"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="max-w-4xl mx-auto px-6 py-12"
          >
            <header className="mb-12">
              <h2 className="text-blue-600 font-bold uppercase tracking-widest text-sm mb-2">Welcome Back</h2>
              <h1 className="text-4xl font-black text-slate-900 leading-tight">FitNova Dashboard</h1>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              <DashboardCard 
                title="Workout Plans" 
                icon={<Dumbbell className="text-blue-600" />} 
                desc="Curated exercise routines"
                onClick={() => setView("workout")}
                color="bg-blue-50 text-blue-700 border-blue-100"
              />

              <DashboardCard 
                title="BMI Calculator" 
                icon={<Calculator className="text-green-600" />} 
                desc="Track your body metrics"
                onClick={() => setView("bmi")}
                color="bg-green-50 text-green-700 border-green-100"
              />

              <DashboardCard 
                title="Diet Dashboard" 
                icon={<Utensils className="text-orange-600" />} 
                desc="Nutrition and meal plans"
                onClick={() => setView("diet")}
                color="bg-orange-50 text-orange-700 border-orange-100"
              />

              <DashboardCard 
                title="AI Recommendations" 
                icon={<BrainCircuit className="text-purple-600" />} 
                desc="Smart health insights"
                onClick={() => setView("ai")}
                color="bg-purple-50 text-purple-700 border-purple-100"
              />

              <DashboardCard 
                title="Progress Tracker" 
                icon={<TrendingUp className="text-rose-600" />} 
                desc="Visualize your journey"
                onClick={() => setView("progress")}
                color="bg-rose-50 text-rose-700 border-rose-100"
                className="md:col-span-2"
              />

            </div>
          </motion.div>
        )}

        {/* BMI Calculator */}
        {view === "bmi" && (
          <motion.div
            key="bmi"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="max-w-xl mx-auto px-6 py-12"
          >
            <ViewHeader title="BMI Calculator" />
            
            <div className="glass-card space-y-6">
              <div>
                <label className="block text-sm font-semibold text-slate-500 mb-2">Weight (kg)</label>
                <input 
                  type="number" 
                  value={bmiData.weight}
                  onChange={(e) => setBmiData(prev => ({...prev, weight: e.target.value}))}
                  placeholder="e.g. 75"
                  className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-500 mb-2">Height (cm)</label>
                <input 
                  type="number" 
                  value={bmiData.height}
                  onChange={(e) => setBmiData(prev => ({...prev, height: e.target.value}))}
                  placeholder="e.g. 180"
                  className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                />
              </div>

              <button 
                onClick={handleCalculateBMI}
                className="w-full p-4 gradient-blue text-white font-bold rounded-2xl shadow-lg shadow-blue-200 hover:shadow-xl transition-all active:scale-95"
              >
                Calculate BMI
              </button>

              {bmiData.result && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="pt-6 border-top border-slate-100 text-center"
                >
                  <p className="text-slate-500 font-medium">Your BMI Score</p>
                  <div className="text-6xl font-black text-blue-600 mt-2">{bmiData.result}</div>
                  <div className="mt-4 inline-block px-4 py-2 bg-blue-100 text-blue-700 rounded-full text-sm font-bold">
                    {bmiData.result < 18.5 ? "Underweight" : bmiData.result < 25 ? "Healthy Weight" : bmiData.result < 30 ? "Overweight" : "Obese"}
                  </div>
                </motion.div>
              )}
            </div>
          </motion.div>
        )}

        {/* Workout Plans */}
        {view === "workout" && (
          <motion.div
            key="workout"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="max-w-4xl mx-auto px-6 py-12"
          >
            <ViewHeader title="Workout Plans" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {[
                { title: "Chest Workout", count: "12 exercises", time: "45 min", intensity: "High" },
                { title: "Cardio Blitz", count: "5 rounds", time: "30 min", intensity: "Med" },
                { title: "Morning Yoga", count: "10 poses", time: "20 min", intensity: "Low" },
                { title: "HIIT Session", count: "15 rounds", time: "25 min", intensity: "Max" },
                { title: "Core Power", count: "8 exercises", time: "15 min", intensity: "Med" },
                { title: "Strength Basics", count: "6 exercises", time: "60 min", intensity: "High" },
              ].map((w, i) => (
                <motion.div 
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="glass-card hover:bg-slate-50 transition-colors cursor-pointer group"
                >
                  <h3 className="text-xl font-bold mb-3">{w.title}</h3>
                  <div className="flex flex-wrap gap-3">
                    <span className="px-3 py-1 bg-blue-50 text-blue-600 rounded-lg text-xs font-bold uppercase">{w.count}</span>
                    <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-lg text-xs font-bold uppercase">{w.time}</span>
                    <span className="px-3 py-1 bg-rose-50 text-rose-600 rounded-lg text-xs font-bold uppercase">{w.intensity}</span>
                  </div>
                  <div className="mt-4 flex items-center text-blue-600 font-bold text-sm opacity-0 group-hover:opacity-100 transition-opacity">
                    Start Workout <ArrowRight className="ml-2 w-4 h-4" />
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {/* AI Recommendations */}
        {view === "ai" && (
          <motion.div
            key="ai"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="max-w-2xl mx-auto px-6 py-12"
          >
            <ViewHeader title="AI Recommendations" />
            
            <div className="glass-card bg-purple-900 text-white mb-8 overflow-hidden relative">
              <div className="relative z-10">
                <BrainCircuit className="w-12 h-12 mb-4 text-purple-300" />
                <h3 className="text-2xl font-bold mb-2">Smart Insights</h3>
                <p className="text-purple-200">Our AI uses your data to craft the perfect routine.</p>
                <button 
                  onClick={fetchAIRecommendations}
                  disabled={aiLoading}
                  className="mt-6 px-6 py-3 bg-white text-purple-900 font-bold rounded-xl flex items-center gap-2 hover:bg-purple-100 transition-all disabled:opacity-50"
                >
                  {aiLoading ? <div className="animate-spin rounded-full h-4 w-4 border-2 border-purple-900 border-t-transparent" /> : <Sparkles className="w-4 h-4" />}
                  Generate My Plan
                </button>
              </div>
              <div className="absolute top-0 right-0 w-64 h-64 bg-purple-700/50 blur-3xl -mr-20 -mt-20"></div>
            </div>

            {recommendation && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                <div className="glass-card">
                  <h4 className="text-slate-500 font-bold uppercase text-xs mb-3 tracking-widest">Recommended Workout</h4>
                  <p className="text-lg font-medium text-slate-800 leading-relaxed">{recommendation.workoutPlan}</p>
                </div>

                <div className="glass-card">
                  <h4 className="text-slate-500 font-bold uppercase text-xs mb-3 tracking-widest">Diet Tips</h4>
                  <ul className="space-y-3">
                    {recommendation.dietTips.map((tip, i) => (
                      <li key={i} className="flex gap-3 text-slate-700">
                        <span className="text-purple-600 font-bold">•</span>
                        {tip}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="text-center italic text-slate-500 py-4">
                  "{recommendation.motivationalQuote}"
                </div>
              </motion.div>
            )}
          </motion.div>
        )}

        {/* Progress Tracker */}
        {view === "progress" && (
          <motion.div
            key="progress"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="max-w-4xl mx-auto px-6 py-12"
          >
            <ViewHeader title="Progress Tracker" />
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <div className="glass-card">
                <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                  <Activity className="w-5 h-5 text-blue-500" /> Weight Trend
                </h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={progressData}>
                      <defs>
                        <linearGradient id="colorWeight" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="name" hide />
                      <YAxis domain={['auto', 'auto']} hide />
                      <Tooltip />
                      <Area type="monotone" dataKey="weight" stroke="#3b82f6" fillOpacity={1} fill="url(#colorWeight)" strokeWidth={3} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="glass-card">
                <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-purple-500" /> Active Minutes
                </h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={progressData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="name" hide />
                      <YAxis hide />
                      <Tooltip />
                      <Line type="monotone" dataKey="active" stroke="#a855f7" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 8 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            <div className="glass-card">
              <h3 className="text-lg font-bold mb-6">Weekly Activity</h3>
              <div className="flex justify-between items-end gap-2 h-40">
                {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, i) => (
                  <div key={i} className="flex flex-col items-center gap-2 w-full">
                    <motion.div 
                      initial={{ height: 0 }}
                      animate={{ height: `${Math.random() * 80 + 20}%` }}
                      className="w-full bg-blue-500 rounded-t-lg"
                    ></motion.div>
                    <span className="text-xs font-bold text-slate-400">{day}</span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* Diet Dashboard */}
        {view === "diet" && (
          <motion.div
            key="diet"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="max-w-4xl mx-auto px-6 py-12"
          >
            <ViewHeader title="Diet Dashboard" />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="md:col-span-2 space-y-6">
                <div className="glass-card">
                  <h3 className="text-lg font-bold mb-4">Today's Meal Plan</h3>
                  <div className="space-y-4">
                    <MealRow time="08:00" type="Breakfast" name="Oatmeal with Blueberries" cal={350} />
                    <MealRow time="13:00" type="Lunch" name="Grilled Chicken Salad" cal={520} />
                    <MealRow time="16:00" type="Snack" name="Greek Yogurt & Nuts" cal={210} />
                    <MealRow time="19:30" type="Dinner" name="Salmon & Quinoa" cal={600} />
                  </div>
                </div>
              </div>
              <div className="space-y-6">
                <div className="glass-card bg-orange-500 text-white">
                  <PieChart className="w-8 h-8 mb-4 opacity-80" />
                  <h4 className="font-bold text-2xl">2,100</h4>
                  <p className="text-orange-100 text-sm">Calories Left</p>
                </div>
                <div className="glass-card bg-slate-900 text-white">
                  <h4 className="font-bold mb-2 text-slate-400 uppercase text-[10px]">Macro Split</h4>
                  <div className="space-y-3">
                    <MacroProgress label="Protien" val={40} color="bg-blue-400" />
                    <MacroProgress label="Carbs" val={35} color="bg-green-400" />
                    <MacroProgress label="Fats" val={25} color="bg-yellow-400" />
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}

      </AnimatePresence>
    </main>
  );
}

// --- Internal UI Components ---

function DashboardCard({ title, icon, desc, onClick, color, className }: any) {
  return (
    <motion.div 
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={cn(
        "nav-card rounded-3xl p-8 border-2 border-transparent transition-all",
        color,
        className
      )}
    >
      <div className="mb-4 inline-block p-4 bg-white rounded-2xl shadow-sm text-2xl">
        {icon}
      </div>
      <h3 className="text-2xl font-black mb-2">{title}</h3>
      <p className="opacity-70 font-medium">{desc}</p>
      <div className="absolute top-8 right-8 opacity-20">
        <ArrowRight className="w-8 h-8" />
      </div>
    </motion.div>
  );
}

function MealRow({ time, type, name, cal }: any) {
  return (
    <div className="flex items-center gap-4 p-4 rounded-2xl hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-100">
      <div className="text-xs font-black text-slate-400 w-12">{time}</div>
      <div className="flex-1">
        <p className="text-[10px] uppercase font-black text-orange-500 tracking-widest">{type}</p>
        <p className="font-bold text-slate-800">{name}</p>
      </div>
      <div className="text-xs font-bold text-slate-500">{cal} kcal</div>
    </div>
  );
}

function MacroProgress({ label, val, color }: any) {
  return (
    <div>
      <div className="flex justify-between text-[10px] font-bold mb-1 uppercase tracking-tighter">
        <span>{label}</span>
        <span>{val}%</span>
      </div>
      <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
        <div className={cn("h-full rounded-full", color)} style={{ width: `${val}%` }}></div>
      </div>
    </div>
  );
}

// --- Mock Data ---
const progressData = [
  { name: 'Mon', weight: 80.5, active: 45 },
  { name: 'Tue', weight: 80.2, active: 30 },
  { name: 'Wed', weight: 80.0, active: 60 },
  { name: 'Thu', weight: 79.8, active: 45 },
  { name: 'Fri', weight: 79.7, active: 90 },
  { name: 'Sat', weight: 79.5, active: 120 },
  { name: 'Sun', weight: 79.6, active: 40 },
];
