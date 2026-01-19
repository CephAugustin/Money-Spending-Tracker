
import React, { useState, useMemo } from 'react';
import { Transaction, StudentCategory, TransactionType } from '../types';

interface StudentModeProps {
  transactions: Transaction[];
  dailyIncomes: Record<string, number>;
  onAddTransaction: (t: Transaction) => void;
  onDeleteTransaction: (id: string) => void;
  onSetDailyIncome: (date: string, amount: number) => void;
}

const StudentMode: React.FC<StudentModeProps> = ({ 
  transactions, 
  dailyIncomes, 
  onAddTransaction, 
  onDeleteTransaction, 
  onSetDailyIncome 
}) => {
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<TransactionType>('expense');
  const [category, setCategory] = useState<StudentCategory>(StudentCategory.Food);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [tempDailyIncome, setTempDailyIncome] = useState('');

  const currentDailyIncome = dailyIncomes[selectedDate] || 0;

  const dailyStats = useMemo(() => {
    const dayTransactions = transactions.filter(t => t.date.startsWith(selectedDate));
    const bonusIn = dayTransactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
    const out = dayTransactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
    const totalIn = currentDailyIncome + bonusIn;
    return { totalIn, out, profit: totalIn - out, list: dayTransactions };
  }, [transactions, selectedDate, currentDailyIncome]);

  const monthlyRollup = useMemo(() => {
    const now = new Date(selectedDate);
    const m = now.getMonth();
    const y = now.getFullYear();
    
    const monthTransactions = transactions.filter(t => {
      const d = new Date(t.date);
      return d.getMonth() === m && d.getFullYear() === y;
    });

    const monthDailyIncomes = Object.entries(dailyIncomes)
      .filter(([date]) => {
        const d = new Date(date);
        return d.getMonth() === m && d.getFullYear() === y;
      })
      // Fix: Cast val to number to resolve "Operator '+' cannot be applied to types 'number' and 'unknown'"
      .reduce((s, [_, val]) => s + (val as number), 0);

    const bonusIn = monthTransactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
    const totalIn = monthDailyIncomes + bonusIn;
    const totalOut = monthTransactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);

    return { totalIn, totalOut, profit: totalIn - totalOut };
  }, [transactions, dailyIncomes, selectedDate]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description || !amount) return;
    onAddTransaction({
      id: crypto.randomUUID(),
      description,
      amount: parseFloat(amount),
      category,
      type,
      date: new Date(selectedDate).toISOString()
    });
    setDescription('');
    setAmount('');
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      {/* Daily Configuration */}
      <div className="bg-zinc-900 border border-emerald-500/20 p-8 rounded-[2.5rem] shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/5 blur-[120px]"></div>
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10 mb-10">
          <div>
            <h2 className="text-3xl font-black italic uppercase tracking-tighter text-emerald-400">Daily Ops</h2>
            <p className="text-zinc-500 text-[10px] font-bold tracking-[0.3em] uppercase mt-1">Status: {new Date(selectedDate).toLocaleDateString(undefined, { weekday: 'long' })}</p>
          </div>
          <div className="flex items-center gap-4">
            <input 
              type="date" 
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="bg-black border border-zinc-800 rounded-xl px-4 py-2 text-xs font-black mono text-zinc-400 outline-none focus:border-emerald-500 [color-scheme:dark]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center relative z-10">
          <div className="md:col-span-5 bg-black/40 border border-zinc-800 p-6 rounded-3xl">
            <label className="block text-[10px] font-black text-emerald-500/60 uppercase tracking-widest mb-4">Money Received Today</label>
            <div className="flex gap-3">
              <input 
                type="number"
                placeholder="0.00"
                value={tempDailyIncome}
                onChange={(e) => setTempDailyIncome(e.target.value)}
                className="flex-1 bg-black border border-zinc-800 rounded-2xl px-5 py-4 text-2xl font-black mono text-white focus:border-emerald-500 outline-none"
              />
              <button 
                onClick={() => { onSetDailyIncome(selectedDate, parseFloat(tempDailyIncome) || 0); setTempDailyIncome(''); }}
                className="bg-emerald-500 text-black px-6 rounded-2xl font-black uppercase text-[10px] hover:bg-emerald-400 transition-all"
              >
                Set
              </button>
            </div>
            <p className="mt-3 text-[10px] mono text-zinc-600">Currently Logged: ${currentDailyIncome.toFixed(2)}</p>
          </div>

          <div className="md:col-span-7 grid grid-cols-3 gap-4">
            <div className="bg-black/20 p-5 rounded-2xl border border-zinc-800">
              <p className="text-[8px] font-bold text-zinc-500 uppercase tracking-widest mb-1">Daily Total In</p>
              <p className="text-xl font-black text-emerald-400 mono">${dailyStats.totalIn.toFixed(2)}</p>
            </div>
            <div className="bg-black/20 p-5 rounded-2xl border border-zinc-800">
              <p className="text-[8px] font-bold text-zinc-500 uppercase tracking-widest mb-1">Daily Total Out</p>
              <p className="text-xl font-black text-rose-400 mono">-${dailyStats.out.toFixed(2)}</p>
            </div>
            <div className={`p-5 rounded-2xl border ${dailyStats.profit >= 0 ? 'bg-emerald-500/5 border-emerald-500/30' : 'bg-rose-500/5 border-rose-500/30'}`}>
              <p className="text-[8px] font-bold text-zinc-500 uppercase tracking-widest mb-1">Daily Net</p>
              <p className={`text-xl font-black mono ${dailyStats.profit >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                ${dailyStats.profit.toFixed(2)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Monthly Rollup Box */}
      <div className="bg-gradient-to-r from-emerald-600/10 to-teal-600/10 border border-emerald-500/20 p-6 rounded-3xl flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <h3 className="text-sm font-black uppercase tracking-widest text-emerald-400">Monthly Projection</h3>
          <p className="text-xs text-zinc-500 italic">Aggregated daily allowance + transactions for this month</p>
        </div>
        <div className="flex gap-8">
            <div className="text-center">
                <p className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">Total Gained</p>
                <p className="text-lg font-black text-white mono">${monthlyRollup.totalIn.toFixed(2)}</p>
            </div>
            <div className="text-center">
                <p className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">Total Spent</p>
                <p className="text-lg font-black text-rose-400 mono">-${monthlyRollup.totalOut.toFixed(2)}</p>
            </div>
            <div className="text-center">
                <p className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">Net Margin</p>
                <p className={`text-lg font-black mono ${monthlyRollup.profit >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                    ${monthlyRollup.profit.toFixed(2)}
                </p>
            </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Entry Form */}
        <div className="lg:col-span-5">
          <form onSubmit={handleAdd} className="bg-zinc-900 border border-zinc-800 p-6 rounded-3xl sticky top-24">
            <h3 className="text-xs font-black uppercase tracking-widest text-zinc-400 mb-6">Record New Activity</h3>
            <div className="space-y-4">
              <input 
                type="text" 
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Transaction Detail..."
                className="w-full bg-black border border-zinc-800 rounded-xl px-4 py-3 text-sm focus:border-emerald-500 outline-none transition-all"
              />
              <div className="grid grid-cols-2 gap-4">
                <input 
                  type="number" 
                  step="0.01"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full bg-black border border-zinc-800 rounded-xl px-4 py-3 text-sm font-bold mono focus:border-emerald-500 outline-none"
                />
                <select 
                  value={category}
                  onChange={(e) => setCategory(e.target.value as StudentCategory)}
                  className="w-full bg-black border border-zinc-800 rounded-xl px-4 py-3 text-sm outline-none focus:border-emerald-500"
                >
                  {Object.values(StudentCategory).map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="flex gap-2 p-1 bg-black border border-zinc-800 rounded-xl">
                <button type="button" onClick={() => setType('expense')} className={`flex-1 py-2 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${type === 'expense' ? 'bg-rose-500 text-white' : 'text-zinc-600'}`}>Expense</button>
                <button type="button" onClick={() => setType('income')} className={`flex-1 py-2 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${type === 'income' ? 'bg-emerald-500 text-white' : 'text-zinc-600'}`}>Bonus In</button>
              </div>
              <button type="submit" className="w-full py-4 bg-emerald-500 text-black font-black uppercase tracking-[0.2em] text-[10px] rounded-xl transition-all shadow-xl shadow-emerald-500/10 mt-4">
                Commit Entry
              </button>
            </div>
          </form>
        </div>

        {/* List */}
        <div className="lg:col-span-7">
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl overflow-hidden min-h-[400px]">
            <div className="p-6 border-b border-zinc-800">
                <h3 className="text-xs font-black uppercase tracking-widest text-zinc-400">Ledger for {selectedDate}</h3>
            </div>
            <div className="divide-y divide-zinc-800/50">
                {dailyStats.list.length === 0 ? (
                    <div className="py-20 text-center text-zinc-600 text-sm italic">No specific transactions logged.</div>
                ) : (
                    dailyStats.list.map(t => (
                        <div key={t.id} className="p-5 flex items-center justify-between group">
                            <div className="flex items-center gap-4">
                                <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-[10px] font-black ${t.type === 'income' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-rose-500/10 text-rose-500'}`}>
                                    {t.type === 'income' ? 'IN' : 'OUT'}
                                </div>
                                <div>
                                    <p className="text-sm font-bold text-white">{t.description}</p>
                                    <p className="text-[9px] font-black uppercase text-zinc-600 tracking-widest">{t.category}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-4">
                                <p className={`text-sm font-black mono ${t.type === 'income' ? 'text-emerald-400' : 'text-rose-400'}`}>
                                    {t.type === 'income' ? '+' : '-'}${t.amount.toFixed(2)}
                                </p>
                                <button onClick={() => onDeleteTransaction(t.id)} className="p-2 text-zinc-800 hover:text-rose-500 transition-all">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentMode;
