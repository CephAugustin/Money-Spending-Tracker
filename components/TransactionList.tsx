
import React, { useState } from 'react';
import { Transaction, Category, TransactionType } from '../types';

interface TransactionListProps {
  transactions: Transaction[];
  onDelete: (id: string) => void;
  onUpdate: (updated: Transaction) => void;
}

const TransactionList: React.FC<TransactionListProps> = ({ transactions, onDelete, onUpdate }) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValues, setEditValues] = useState<Transaction | null>(null);

  const sortedTransactions = [...transactions].sort((a, b) => 
    new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  const handleStartEdit = (t: Transaction) => {
    setEditingId(t.id);
    setEditValues({ ...t });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditValues(null);
  };

  const handleSaveEdit = () => {
    if (editValues) {
      onUpdate(editValues);
      handleCancelEdit();
    }
  };

  return (
    <div className="bg-zinc-900 rounded-2xl shadow-2xl border border-zinc-800 overflow-hidden">
      <div className="p-6 border-b border-zinc-800 flex justify-between items-center bg-zinc-900/50">
        <h3 className="text-sm font-bold text-white uppercase tracking-widest">Business Ledger</h3>
        <span className="text-[10px] font-mono text-zinc-500 uppercase">{transactions.length} records</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead className="bg-black/40 text-zinc-500 uppercase text-[10px] font-bold tracking-widest">
            <tr>
              <th className="px-6 py-4">Date</th>
              <th className="px-6 py-4">Deliverable / Tool</th>
              <th className="px-6 py-4">Category</th>
              <th className="px-6 py-4 text-right">Amount</th>
              <th className="px-6 py-4"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800">
            {sortedTransactions.length === 0 ? (
                <tr>
                    <td colSpan={5} className="px-6 py-16 text-center text-zinc-600 italic text-sm">No activity recorded for this period.</td>
                </tr>
            ) : (
                sortedTransactions.map((t) => {
                    const isEditing = editingId === t.id;
                    
                    if (isEditing && editValues) {
                        return (
                            <tr key={t.id} className="bg-fuchsia-500/5">
                                <td className="px-6 py-4 text-xs font-mono text-zinc-500 whitespace-nowrap">
                                    {new Date(t.date).toLocaleDateString()}
                                </td>
                                <td className="px-6 py-4">
                                    <input 
                                        type="text"
                                        className="w-full px-3 py-1.5 bg-black border border-zinc-700 rounded-lg text-white focus:border-fuchsia-500 outline-none text-sm"
                                        value={editValues.description}
                                        onChange={(e) => setEditValues({...editValues, description: e.target.value})}
                                    />
                                </td>
                                <td className="px-6 py-4">
                                    <select
                                        className="w-full px-2 py-1.5 bg-black border border-zinc-700 rounded-lg text-white text-xs outline-none focus:border-fuchsia-500"
                                        value={editValues.category}
                                        onChange={(e) => setEditValues({...editValues, category: e.target.value as Category})}
                                    >
                                        {Object.values(Category).map((cat) => (
                                            <option key={cat} value={cat}>{cat}</option>
                                        ))}
                                    </select>
                                </td>
                                <td className="px-6 py-4 text-right">
                                    <div className="flex flex-col items-end gap-2">
                                        <input 
                                            type="number"
                                            step="0.01"
                                            className="w-24 px-3 py-1.5 bg-black border border-zinc-700 rounded-lg text-right text-white focus:border-fuchsia-500 outline-none text-sm mono"
                                            value={editValues.amount}
                                            onChange={(e) => setEditValues({...editValues, amount: parseFloat(e.target.value) || 0})}
                                        />
                                        <div className="flex gap-1">
                                            <button 
                                                className={`text-[8px] font-bold px-2 py-1 rounded-md transition-all ${editValues.type === 'expense' ? 'bg-red-500 text-white shadow-[0_0_8px_rgba(239,68,68,0.4)]' : 'bg-zinc-800 text-zinc-500'}`}
                                                onClick={() => setEditValues({...editValues, type: 'expense'})}
                                            >OUT</button>
                                            <button 
                                                className={`text-[8px] font-bold px-2 py-1 rounded-md transition-all ${editValues.type === 'income' ? 'bg-cyan-500 text-white shadow-[0_0_8px_rgba(6,182,212,0.4)]' : 'bg-zinc-800 text-zinc-500'}`}
                                                onClick={() => setEditValues({...editValues, type: 'income'})}
                                            >IN</button>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-4 text-right">
                                    <div className="flex gap-3 justify-end">
                                        <button onClick={handleSaveEdit} className="text-cyan-400 hover:text-cyan-300">
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" /></svg>
                                        </button>
                                        <button onClick={handleCancelEdit} className="text-zinc-600 hover:text-zinc-400">
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        );
                    }

                    return (
                        <tr key={t.id} className="hover:bg-zinc-800/30 transition-all group">
                            <td className="px-6 py-4 text-[10px] font-mono text-zinc-500 whitespace-nowrap">
                                {new Date(t.date).toLocaleDateString()}
                            </td>
                            <td className="px-6 py-4 font-medium text-zinc-200 text-sm">{t.description}</td>
                            <td className="px-6 py-4">
                                <span className="px-2 py-0.5 rounded-md bg-zinc-800 text-zinc-400 text-[9px] font-bold uppercase tracking-widest border border-zinc-700/50">
                                    {t.category}
                                </span>
                            </td>
                            <td className={`px-6 py-4 text-right font-bold mono text-sm ${t.type === 'income' ? 'text-cyan-400' : 'text-red-400'}`}>
                                {t.type === 'income' ? '+' : '-'}${Math.abs(t.amount).toFixed(2)}
                            </td>
                            <td className="px-6 py-4 text-right">
                                <div className="flex gap-3 justify-end opacity-0 group-hover:opacity-100 transition-all translate-x-2 group-hover:translate-x-0">
                                    <button
                                        onClick={() => handleStartEdit(t)}
                                        className="text-zinc-500 hover:text-fuchsia-400 transition-colors"
                                        title="Edit record"
                                    >
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                                    </button>
                                    <button
                                        onClick={() => onDelete(t.id)}
                                        className="text-zinc-500 hover:text-red-500 transition-colors"
                                        title="Delete record"
                                    >
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                    </button>
                                </div>
                            </td>
                        </tr>
                    );
                })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TransactionList;
