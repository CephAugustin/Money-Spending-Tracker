
import React, { useState } from 'react';
import { Transaction, BudgetSummary } from '../types';
import { getSpendingInsights } from '../services/geminiService';

interface InsightsProps {
  transactions: Transaction[];
  summary: BudgetSummary;
}

const Insights: React.FC<InsightsProps> = ({ transactions, summary }) => {
  const [insightText, setInsightText] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    setLoading(true);
    const result = await getSpendingInsights(transactions, summary.totalIncome);
    setInsightText(result);
    setLoading(false);
  };

  return (
    <div className="bg-zinc-900 border border-zinc-800 p-8 rounded-3xl shadow-2xl mb-8 text-white relative overflow-hidden group">
        {/* Neon Background Accents */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-fuchsia-600/10 rounded-full -mr-32 -mt-32 blur-[80px] group-hover:bg-fuchsia-600/20 transition-all duration-700"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-cyan-600/10 rounded-full -ml-32 -mb-32 blur-[80px] group-hover:bg-cyan-600/20 transition-all duration-700"></div>

      <div className="relative z-10">
        <div className="flex items-center gap-3 mb-6">
            <div className="bg-black border border-zinc-800 p-2.5 rounded-xl shadow-inner">
                <svg className="w-5 h-5 text-fuchsia-500 shadow-[0_0_10px_#d946ef]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
            </div>
            <h3 className="text-sm font-bold uppercase tracking-[0.2em] text-zinc-100">Consultant Mode</h3>
        </div>

        {!insightText && !loading ? (
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="space-y-1">
                  <p className="text-xl font-bold text-white">Optimize your copy business output.</p>
                  <p className="text-zinc-500 text-sm">Analyze margins across VSLs, emails, and landing pages vs tool overhead.</p>
                </div>
                <button
                onClick={handleGenerate}
                disabled={transactions.length === 0}
                className="bg-white text-black px-8 py-3 rounded-xl font-bold hover:bg-zinc-200 transition-all disabled:opacity-20 disabled:cursor-not-allowed shadow-[0_0_20px_rgba(255,255,255,0.15)] whitespace-nowrap uppercase text-xs tracking-widest"
                >
                Generate Audit
                </button>
            </div>
        ) : loading ? (
            <div className="flex flex-col items-center justify-center py-4 space-y-4">
                <div className="animate-spin h-6 w-6 border-2 border-fuchsia-500 border-t-transparent rounded-full shadow-[0_0_10px_#d946ef]"></div>
                <p className="text-xs font-mono text-fuchsia-400 uppercase tracking-widest">Crunching Client ROI Data...</p>
            </div>
        ) : (
            <div className="space-y-6">
                <div className="prose prose-invert max-w-none">
                    <div className="text-zinc-300 text-sm leading-relaxed whitespace-pre-wrap font-sans">
                        {insightText}
                    </div>
                </div>
                <button 
                    onClick={() => setInsightText(null)}
                    className="text-[10px] font-bold uppercase tracking-widest text-zinc-600 hover:text-zinc-400 transition-colors border-b border-zinc-800 pb-1"
                >
                    Dismiss Audit
                </button>
            </div>
        )}
      </div>
    </div>
  );
};

export default Insights;
