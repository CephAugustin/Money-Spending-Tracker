
import React, { useState, useEffect, useMemo } from 'react';
import { Transaction, BudgetSummary, AppMode } from './types';
import Dashboard from './components/Dashboard';
import TransactionForm from './components/TransactionForm';
import TransactionList from './components/TransactionList';
import Insights from './components/Insights';
import Calendar from './components/Calendar';
import WeeklySnapshot from './components/WeeklySnapshot';
import StudentMode from './components/StudentMode';

const App: React.FC = () => {
  const [activeMode, setActiveMode] = useState<AppMode>(() => {
    const saved = localStorage.getItem('copypulse_active_mode');
    return (saved as AppMode) || 'consultant';
  });

  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('copypulse_transactions');
    return saved ? JSON.parse(saved) : [];
  });

  const [studentTransactions, setStudentTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('copypulse_student_transactions');
    return saved ? JSON.parse(saved) : [];
  });

  const [consultantMonthlyRevenue, setConsultantMonthlyRevenue] = useState<Record<string, number>>(() => {
    const saved = localStorage.getItem('copypulse_consultant_revenue');
    return saved ? JSON.parse(saved) : {};
  });

  const [studentDailyIncomes, setStudentDailyIncomes] = useState<Record<string, number>>(() => {
    const saved = localStorage.getItem('copypulse_student_daily_incomes');
    return saved ? JSON.parse(saved) : {};
  });

  const [viewingDate, setViewingDate] = useState(new Date());

  useEffect(() => {
    localStorage.setItem('copypulse_active_mode', activeMode);
    localStorage.setItem('copypulse_transactions', JSON.stringify(transactions));
    localStorage.setItem('copypulse_student_transactions', JSON.stringify(studentTransactions));
    localStorage.setItem('copypulse_consultant_revenue', JSON.stringify(consultantMonthlyRevenue));
    localStorage.setItem('copypulse_student_daily_incomes', JSON.stringify(studentDailyIncomes));
  }, [activeMode, transactions, studentTransactions, consultantMonthlyRevenue, studentDailyIncomes]);

  const monthKey = `${viewingDate.getFullYear()}-${viewingDate.getMonth()}`;
  const currentConsultantRevenue = consultantMonthlyRevenue[monthKey] || 0;

  const filteredConsultantTransactions = useMemo(() => {
    return transactions.filter(t => {
      const d = new Date(t.date);
      return d.getMonth() === viewingDate.getMonth() && d.getFullYear() === viewingDate.getFullYear();
    });
  }, [transactions, viewingDate]);

  const summary: BudgetSummary = useMemo(() => {
    const totalExpenses = filteredConsultantTransactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
    const bonusIn = filteredConsultantTransactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
    const totalIncome = currentConsultantRevenue + bonusIn;
    const balance = totalIncome - totalExpenses;
    const savingsRate = totalIncome > 0 ? (balance / totalIncome) * 100 : 0;
    return { totalIncome, totalExpenses, balance, savingsRate };
  }, [filteredConsultantTransactions, currentConsultantRevenue]);

  return (
    <div className={`min-h-screen bg-black text-white pb-20 transition-all duration-700 ${activeMode === 'student' ? 'selection:bg-emerald-500/30' : 'selection:bg-indigo-500/30'}`}>
      <header className="bg-black/80 backdrop-blur-md border-b border-zinc-900 sticky top-0 z-30 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-xl ${activeMode === 'consultant' ? 'bg-indigo-600' : 'bg-emerald-600'} transition-all`}>
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            </div>
            <h1 className="text-lg font-black italic uppercase tracking-tighter">CopyPulse<span className={activeMode === 'consultant' ? 'text-indigo-500' : 'text-emerald-500'}>OS</span></h1>
          </div>

          <div className="flex bg-zinc-900 rounded-2xl p-1 gap-1 border border-zinc-800">
            <button onClick={() => setActiveMode('consultant')} className={`px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all ${activeMode === 'consultant' ? 'bg-zinc-800 text-white' : 'text-zinc-600'}`}>Consultant</button>
            <button onClick={() => setActiveMode('student')} className={`px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all ${activeMode === 'student' ? 'bg-zinc-800 text-white' : 'text-zinc-600'}`}>Student</button>
          </div>

          {activeMode === 'consultant' && (
            <div className="flex items-center bg-zinc-900 border border-zinc-800 rounded-xl px-2 py-1 gap-2">
                <button onClick={() => setViewingDate(new Date(viewingDate.getFullYear(), viewingDate.getMonth() - 1, 1))} className="p-1 text-zinc-500 hover:text-white"><svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M15 19l-7-7 7-7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg></button>
                <span className="text-[9px] font-black uppercase mono min-w-[70px] text-center">{viewingDate.toLocaleString('default', { month: 'short', year: 'numeric' })}</span>
                <button onClick={() => setViewingDate(new Date(viewingDate.getFullYear(), viewingDate.getMonth() + 1, 1))} className="p-1 text-zinc-500 hover:text-white"><svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg></button>
            </div>
          )}
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 pt-10">
        {activeMode === 'consultant' ? (
          <div className="space-y-10">
            {/* Consultant Revenue Setter (Month Specific) */}
            <div className="bg-zinc-900 border border-zinc-800 p-8 rounded-[2rem] flex flex-col md:flex-row justify-between items-center gap-6">
                <div>
                    <h2 className="text-xl font-black text-white uppercase italic">Monthly Revenue Settlement</h2>
                    <p className="text-xs text-zinc-500">How much total did you invoice this month?</p>
                </div>
                <div className="flex gap-4">
                    <input 
                        type="number" 
                        value={currentConsultantRevenue || ''}
                        onChange={(e) => setConsultantMonthlyRevenue(p => ({...p, [monthKey]: parseFloat(e.target.value) || 0}))}
                        className="bg-black border border-zinc-800 px-6 py-4 rounded-2xl text-2xl font-black mono focus:border-indigo-500 outline-none w-48"
                        placeholder="0.00"
                    />
                    <div className="bg-indigo-500/10 border border-indigo-500/20 px-6 py-4 rounded-2xl flex flex-col justify-center">
                        <p className="text-[8px] font-black text-indigo-400 uppercase tracking-widest">Logged for</p>
                        <p className="text-sm font-bold text-white">{viewingDate.toLocaleString('default', { month: 'long' })}</p>
                    </div>
                </div>
            </div>

            <Insights transactions={filteredConsultantTransactions} summary={summary} />
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
              <div className="lg:col-span-8 space-y-10">
                <Dashboard transactions={filteredConsultantTransactions} summary={summary} />
                <Calendar currentDate={viewingDate} transactions={transactions} onDayClick={() => {}} />
              </div>
              <div className="lg:col-span-4 space-y-10">
                <TransactionForm onAdd={(t) => setTransactions(p => [...p, t])} />
                <TransactionList 
                  transactions={filteredConsultantTransactions} 
                  onDelete={(id) => setTransactions(p => p.filter(t => t.id !== id))} 
                  onUpdate={(u) => setTransactions(p => p.map(t => t.id === u.id ? u : t))} 
                />
              </div>
            </div>
          </div>
        ) : (
          <StudentMode 
            transactions={studentTransactions}
            dailyIncomes={studentDailyIncomes}
            onAddTransaction={(t) => setStudentTransactions(p => [...p, t])}
            onDeleteTransaction={(id) => setStudentTransactions(p => p.filter(t => t.id !== id))}
            onSetDailyIncome={(date, amount) => setStudentDailyIncomes(p => ({...p, [date]: amount}))}
          />
        )}
      </main>
    </div>
  );
};

export default App;
