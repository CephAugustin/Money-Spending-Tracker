
import React, { useState, useEffect } from 'react';
import { Category, Transaction, TransactionType } from '../types';
import { autoCategorize } from '../services/geminiService';

interface TransactionFormProps {
  onAdd: (transaction: Transaction) => void;
  initialDate?: string;
}

const TransactionForm: React.FC<TransactionFormProps> = ({ onAdd, initialDate }) => {
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<TransactionType>('expense');
  const [category, setCategory] = useState<Category>(Category.Other);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [isSuggesting, setIsSuggesting] = useState(false);

  useEffect(() => {
    if (initialDate) {
      setDate(initialDate.split('T')[0]);
    }
  }, [initialDate]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description || !amount) return;

    const newTransaction: Transaction = {
      id: crypto.randomUUID(),
      description,
      amount: parseFloat(amount),
      type,
      category,
      date: new Date(date).toISOString(),
    };

    onAdd(newTransaction);
    setDescription('');
    setAmount('');
    setCategory(Category.Other);
  };

  const handleSmartCategory = async () => {
    if (!description || isSuggesting) return;
    setIsSuggesting(true);
    const suggested = await autoCategorize(description);
    const found = Object.values(Category).find(c => c.toLowerCase().includes(suggested.toLowerCase()));
    if (found) {
        setCategory(found as Category);
    }
    setIsSuggesting(false);
  };

  return (
    <form onSubmit={handleSubmit} className="bg-zinc-900 p-6 rounded-2xl shadow-2xl border border-zinc-800 mb-8">
      <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-indigo-500 shadow-[0_0_8px_#6366f1]"></span>
        New Ledger Entry
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1.5">Project / Tool</label>
          <div className="relative">
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-4 py-2.5 bg-black border border-zinc-800 rounded-xl focus:border-indigo-500 outline-none transition-all text-white placeholder-zinc-700"
              placeholder="e.g. VSL Script v1"
              onBlur={handleSmartCategory}
            />
            {isSuggesting && (
                <span className="absolute right-3 top-3 text-[9px] text-indigo-400 animate-pulse font-mono uppercase">Analyzing...</span>
            )}
          </div>
        </div>
        <div>
          <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1.5">Date</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full px-4 py-2.5 bg-black border border-zinc-800 rounded-xl focus:border-indigo-500 outline-none transition-all text-white [color-scheme:dark]"
          />
        </div>
        <div>
          <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1.5">Fee / Cost ($)</label>
          <input
            type="number"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full px-4 py-2.5 bg-black border border-zinc-800 rounded-xl focus:border-indigo-500 outline-none transition-all text-white placeholder-zinc-700 mono"
            placeholder="0.00"
          />
        </div>
        <div>
          <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1.5">Category</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as Category)}
            className="w-full px-4 py-2.5 bg-black border border-zinc-800 rounded-xl focus:border-indigo-500 outline-none transition-all text-white text-sm"
          >
            {Object.values(Category).map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>
        <div className="md:col-span-2">
          <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1.5">Entry Direction</label>
          <div className="flex gap-2 p-1 bg-black border border-zinc-800 rounded-xl">
            <button
              type="button"
              onClick={() => setType('expense')}
              className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${
                type === 'expense' ? 'bg-fuchsia-500 text-white shadow-[0_0_15px_rgba(217,70,239,0.3)]' : 'text-zinc-600 hover:text-zinc-400'
              }`}
            >
              OUTGOING
            </button>
            <button
              type="button"
              onClick={() => setType('income')}
              className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${
                type === 'income' ? 'bg-cyan-500 text-white shadow-[0_0_15px_rgba(6,182,212,0.3)]' : 'text-zinc-600 hover:text-zinc-400'
              }`}
            >
              INCOMING
            </button>
          </div>
        </div>
      </div>
      <button
        type="submit"
        className="mt-6 w-full py-4 bg-white text-black rounded-xl font-black uppercase tracking-[0.2em] text-xs hover:bg-zinc-200 transition-all shadow-xl active:scale-95"
      >
        Commit to Ledger
      </button>
    </form>
  );
};

export default TransactionForm;
