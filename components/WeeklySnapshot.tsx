
import React, { useMemo } from 'react';
import { Transaction, Category } from '../types';

interface WeeklySnapshotProps {
  transactions: Transaction[];
}

const WeeklySnapshot: React.FC<WeeklySnapshotProps> = ({ transactions }) => {
  const weeklyStats = useMemo(() => {
    const now = new Date();
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay());
    startOfWeek.setHours(0, 0, 0, 0);

    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);
    endOfWeek.setHours(23, 59, 59, 999);

    const weekTransactions = transactions.filter(t => {
      const d = new Date(t.date);
      return d >= startOfWeek && d <= endOfWeek;
    });

    const income = weekTransactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
    
    const expenses = weekTransactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);

    // Find top income/expense categories
    const categories: Record<string, { income: number; expense: number }> = {};
    weekTransactions.forEach(t => {
      if (!categories[t.category]) categories[t.category] = { income: 0, expense: 0 };
      if (t.type === 'income') categories[t.category].income += t.amount;
      else categories[t.category].expense += t.amount;
    });

    const topIncome = Object.entries(categories)
      .sort((a, b) => b[1].income - a[1].income)[0];
    
    const topExpense = Object.entries(categories)
      .sort((a, b) => b[1].expense - a[1].expense)[0];

    return { 
      income, 
      expenses, 
      balance: income - expenses,
      topIncome: topIncome && topIncome[1].income > 0 ? topIncome : null,
      topExpense: topExpense && topExpense[1].expense > 0 ? topExpense : null,
      count: weekTransactions.length
    };
  }, [transactions]);

  if (weeklyStats.count === 0) return null;

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
      <div className="md:col-span-3">
        <h3 className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.3em] mb-4 flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse"></span>
            Weekly Velocity Snapshot
        </h3>
      </div>
      
      <div className="bg-zinc-900/50 border border-zinc-800 p-5 rounded-2xl relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-2 opacity-10 group-hover:opacity-30 transition-opacity">
            <svg className="w-8 h-8 text-cyan-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
        </div>
        <p className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest mb-1">Weekly Profit</p>
        <p className={`text-xl font-black mono ${weeklyStats.balance >= 0 ? 'text-cyan-400' : 'text-fuchsia-400'}`}>
            {weeklyStats.balance >= 0 ? '+' : '-'}${Math.abs(weeklyStats.balance).toFixed(2)}
        </p>
        <div className="mt-3 h-1 w-full bg-black rounded-full overflow-hidden">
            <div 
                className="bg-cyan-500 h-full shadow-[0_0_8px_#06b6d4]" 
                style={{ width: `${Math.min(100, (weeklyStats.income / (weeklyStats.expenses || 1)) * 50)}%` }}
            ></div>
        </div>
      </div>

      <div className="bg-zinc-900/50 border border-zinc-800 p-5 rounded-2xl">
        <p className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest mb-1">Top Revenue Stream</p>
        {weeklyStats.topIncome ? (
            <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white truncate max-w-[120px]">{weeklyStats.topIncome[0]}</span>
                <span className="text-xs font-black text-cyan-400 mono">+${weeklyStats.topIncome[1].income.toFixed(0)}</span>
            </div>
        ) : (
            <span className="text-xs text-zinc-700 italic">No income this week</span>
        )}
      </div>

      <div className="bg-zinc-900/50 border border-zinc-800 p-5 rounded-2xl">
        <p className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest mb-1">Burn Category</p>
        {weeklyStats.topExpense ? (
            <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white truncate max-w-[120px]">{weeklyStats.topExpense[0]}</span>
                <span className="text-xs font-black text-fuchsia-400 mono">-${weeklyStats.topExpense[1].expense.toFixed(0)}</span>
            </div>
        ) : (
            <span className="text-xs text-zinc-700 italic">No expenses this week</span>
        )}
      </div>
    </div>
  );
};

export default WeeklySnapshot;
