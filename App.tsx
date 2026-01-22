
import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { MealTracker } from './components/MealTracker';
import { ProteinProgress } from './components/ProteinProgress';
import { Header } from './components/Header';
import { MealRecord, AnalysisStatus } from './types';
import { analyzeMealImage } from './geminiService';

const PROTEIN_TARGET = 137;

export default function App() {
  const [meals, setMeals] = useState<MealRecord[]>([]);
  const [status, setStatus] = useState<AnalysisStatus>(AnalysisStatus.IDLE);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem('protein_architect_data');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        const lastMealDate = parsed.length > 0 ? new Date(parsed[0].timestamp).toDateString() : null;
        const today = new Date().toDateString();
        
        if (lastMealDate === today) {
          setMeals(parsed);
        } else {
          localStorage.removeItem('protein_architect_data');
        }
      } catch (e) {
        console.error("Failed to load saved data", e);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('protein_architect_data', JSON.stringify(meals));
  }, [meals]);

  const totalProtein = meals.reduce((sum, m) => sum + m.totalProtein, 0);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setStatus(AnalysisStatus.LOADING);
    setError(null);

    try {
      const reader = new FileReader();
      reader.onload = async (e) => {
        const base64 = (e.target?.result as string).split(',')[1];
        const imageUrl = e.target?.result as string;
        
        try {
          const result = await analyzeMealImage(base64);
          
          const newMeal: MealRecord = {
            id: crypto.randomUUID(),
            timestamp: Date.now(),
            items: result.items || [],
            totalProtein: result.totalProtein || 0,
            pesScore: result.pesScore || 1,
            recommendation: result.recommendation,
            imageUrl
          };

          setMeals(prev => [newMeal, ...prev]);
          setStatus(AnalysisStatus.SUCCESS);
        } catch (err: any) {
          setError(err.message || "Architect failed to finalize quantification.");
          setStatus(AnalysisStatus.ERROR);
        }
      };
      reader.readAsDataURL(file);
    } catch (err: any) {
      setError("Critical I/O error reading meal scan.");
      setStatus(AnalysisStatus.ERROR);
    }
  };

  const removeMeal = (id: string) => {
    setMeals(prev => prev.filter(m => m.id !== id));
  };

  const resetDay = () => {
    if (confirm("Reset architect mission for current 24h cycle?")) {
      setMeals([]);
      localStorage.removeItem('protein_architect_data');
    }
  };

  return (
    <div className="flex h-screen bg-[#FDFDFF] overflow-hidden text-slate-900">
      <div className="hidden md:block">
        <Sidebar 
          totalProtein={totalProtein} 
          target={PROTEIN_TARGET} 
          mealsCount={meals.length}
          onReset={resetDay}
        />
      </div>

      <main className="flex-1 flex flex-col h-full overflow-y-auto">
        <Header onReset={resetDay} />
        
        <div className="p-4 md:p-10 max-w-6xl mx-auto w-full space-y-10">
          <div className="md:hidden">
            <ProteinProgress consumed={totalProtein} target={PROTEIN_TARGET} />
          </div>

          <section className="bg-white rounded-[2rem] shadow-2xl shadow-slate-200/50 border border-slate-100 p-8 md:p-12">
            <div className="flex flex-col items-center justify-center space-y-6">
              <div className="text-center space-y-2">
                <h2 className="text-3xl font-black text-slate-900 tracking-tight">Identify & Quantify</h2>
                <p className="text-slate-500 font-medium max-w-lg">
                  Initiate vision-scan of your Indore meal (Poha, Dal Bafla, Paneer) for precision protein architecting.
                </p>
              </div>
              
              <div className="relative group cursor-pointer w-full max-w-md">
                <input 
                  type="file" 
                  accept="image/*" 
                  onChange={handleFileUpload}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                  disabled={status === AnalysisStatus.LOADING}
                />
                <div className={`flex flex-col items-center px-16 py-12 border-4 border-dashed rounded-[2rem] transition-all duration-300 ${
                  status === AnalysisStatus.LOADING 
                  ? 'bg-slate-50 border-emerald-400' 
                  : 'bg-emerald-50/30 border-emerald-100 group-hover:border-emerald-400 group-hover:bg-emerald-50'
                }`}>
                  {status === AnalysisStatus.LOADING ? (
                    <div className="flex flex-col items-center space-y-4">
                      <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
                      <span className="text-emerald-700 font-black uppercase tracking-widest text-xs">Architect is Quantifying...</span>
                    </div>
                  ) : (
                    <>
                      <div className="w-20 h-20 bg-emerald-500 text-white rounded-3xl flex items-center justify-center shadow-lg shadow-emerald-200 mb-4 group-hover:scale-110 transition-transform">
                        <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                      </div>
                      <span className="text-emerald-800 font-black text-xl text-center leading-tight">SCAN MEAL PROTEIN</span>
                      <span className="text-emerald-600/60 text-[10px] font-bold uppercase tracking-widest mt-2">Vision Analysis v2.5</span>
                    </>
                  )}
                </div>
              </div>

              {error && (
                <div className="w-full max-w-md p-4 bg-rose-50 border border-rose-100 text-rose-600 rounded-2xl text-center font-bold text-sm">
                  {error}
                </div>
              )}
            </div>
          </section>

          <section className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex flex-col">
                <h2 className="text-2xl font-black text-slate-900 tracking-tight uppercase">Operational Log</h2>
                <span className="text-[10px] font-black text-emerald-600 uppercase tracking-[0.3em]">AITR Mission Live</span>
              </div>
              <div className="flex items-center space-x-2 bg-slate-100 px-4 py-1.5 rounded-full">
                <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Active Tracking</span>
              </div>
            </div>
            
            <MealTracker meals={meals} onRemove={removeMeal} />
          </section>
        </div>

        <footer className="mt-auto p-10 text-center border-t border-slate-100 bg-white">
          <p className="text-slate-400 font-bold uppercase tracking-[0.2em] text-[10px]">
            Powered by Gemini 3 Flash | Team Null Byte | AI Studio Deployment
          </p>
        </footer>
      </main>
    </div>
  );
}
