
import React from 'react';
import { Transaction, Category } from '../types';

interface CalendarProps {
  currentDate: Date;
  transactions: Transaction[];
  onDayClick: (date: string) => void;
}

const Calendar: React.FC<CalendarProps> = ({ currentDate, transactions, onDayClick }) => {
  const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay();
  
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const blanks = Array.from({ length: firstDayOfMonth }, (_, i) => i);

  const getDayTransactions = (day: number) => {
    return transactions.filter(t => {
      const d = new Date(t.date);
      return d.getDate() === day && 
             d.getMonth() === currentDate.getMonth() && 
             d.getFullYear() === currentDate.getFullYear();
    });
  };

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-2xl overflow-hidden">
      <div className="grid grid-cols-7 gap-px bg-zinc-800 rounded-lg overflow-hidden border border-zinc-800">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
          <div key={day} className="bg-black/40 py-2 text-center text-[10px] font-bold text-zinc-500 uppercase tracking-widest">
            {day}
          </div>
        ))}
        {blanks.map(b => (
          <div key={`blank-${b}`} className="bg-black/20 h-24 p-2 border border-zinc-900/50"></div>
        ))}
        {days.map(day => {
          const dayTx = getDayTransactions(day);
          const hasIncome = dayTx.some(t => t.type === 'income');
          const hasExpense = dayTx.some(t => t.type === 'expense');
          const totalDay = dayTx.reduce((acc, t) => acc + (t.type === 'income' ? t.amount : -t.amount), 0);

          return (
            <div 
              key={day} 
              onClick={() => onDayClick(new Date(currentDate.getFullYear(), currentDate.getMonth(), day).toISOString())}
              className="bg-zinc-900/50 h-24 p-2 border border-zinc-900/50 hover:bg-zinc-800/80 transition-colors cursor-pointer group relative"
            >
              <span className="text-[10px] font-mono text-zinc-500 group-hover:text-white transition-colors">
                {day.toString().padStart(2, '0')}
              </span>
              
              <div className="mt-1 space-y-1">
                {hasIncome && (
                  <div className="h-1 w-full bg-cyan-500 rounded-full shadow-[0_0_8px_rgba(6,182,212,0.6)]"></div>
                )}
                {hasExpense && (
                  <div className="h-1 w-full bg-fuchsia-500 rounded-full shadow-[0_0_8px_rgba(217,70,239,0.6)]"></div>
                )}
              </div>

              {dayTx.length > 0 && (
                <div className={`mt-2 text-[9px] font-black mono text-right ${totalDay >= 0 ? 'text-cyan-400' : 'text-fuchsia-400'}`}>
                  {totalDay >= 0 ? '+' : '-'}${Math.abs(totalDay).toFixed(0)}
                </div>
              )}
            </div>
          );
        })}
      </div>
      <div className="mt-4 flex gap-4 justify-center">
        <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-cyan-500"></div>
            <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest">Project Income</span>
        </div>
        <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-fuchsia-500"></div>
            <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest">Overhead</span>
        </div>
      </div>
    </div>
  );
};

export default Calendar;
