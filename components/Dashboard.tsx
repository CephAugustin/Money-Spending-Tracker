
import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import { Transaction, BudgetSummary, Category } from '../types';

interface DashboardProps {
  transactions: Transaction[];
  summary: BudgetSummary;
}

const Dashboard: React.FC<DashboardProps> = ({ transactions, summary }) => {
  const COLORS = ['#d946ef', '#06b6d4', '#8b5cf6', '#ef4444', '#10b981', '#f59e0b', '#f43f5e', '#3b82f6'];

  const categoryData = Object.values(Category).map((cat) => {
    const total = transactions
      .filter((t) => t.category === cat && t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
    return { name: cat, value: total };
  }).filter(item => item.value > 0);

  const incomeData = Object.values(Category).map((cat) => {
    const total = transactions
      .filter((t) => t.category === cat && t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
    return { name: cat, value: total };
  }).filter(item => item.value > 0);

  return (
    <div className="space-y-6 mb-8">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-zinc-900 p-6 rounded-2xl border border-zinc-800 shadow-xl group hover:border-fuchsia-500/50 transition-colors">
          <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Net Revenue</p>
          <p className={`text-2xl font-bold mt-1 mono ${summary.balance >= 0 ? 'text-white' : 'text-red-500'}`}>
            ${summary.balance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </p>
        </div>
        <div className="bg-zinc-900 p-6 rounded-2xl border border-zinc-800 shadow-xl group hover:border-cyan-500/50 transition-colors">
          <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Gross Income</p>
          <p className="text-2xl font-bold mt-1 text-cyan-400 mono">
            +${summary.totalIncome.toLocaleString()}
          </p>
        </div>
        <div className="bg-zinc-900 p-6 rounded-2xl border border-zinc-800 shadow-xl group hover:border-red-500/50 transition-colors">
          <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Overhead</p>
          <p className="text-2xl font-bold mt-1 text-red-400 mono">
            -${summary.totalExpenses.toLocaleString()}
          </p>
        </div>
        <div className="bg-zinc-900 p-6 rounded-2xl border border-zinc-800 shadow-xl group hover:border-indigo-500/50 transition-colors">
          <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Profit Margin</p>
          <div className="mt-2 w-full bg-black rounded-full h-1.5 overflow-hidden">
            <div 
              className="bg-indigo-500 h-full transition-all duration-1000 ease-out shadow-[0_0_10px_#6366f1]" 
              style={{ width: `${Math.min(Math.max(summary.savingsRate, 0), 100)}%` }}
            ></div>
          </div>
          <p className="text-xs font-bold mt-2 text-indigo-400 mono">{summary.savingsRate.toFixed(1)}%</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-zinc-900 p-6 rounded-2xl border border-zinc-800 shadow-xl min-h-[400px]">
          <div className="flex justify-between items-center mb-8">
            <h4 className="text-sm font-bold text-white uppercase tracking-widest">Expense Distribution</h4>
            <span className="text-[10px] text-zinc-500 uppercase">Operational Costs</span>
          </div>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
            <BarChart data={categoryData}>
                <XAxis dataKey="name" fontSize={10} tick={{fill: '#71717a'}} tickLine={false} axisLine={false} />
                <YAxis fontSize={10} tick={{fill: '#71717a'}} tickLine={false} axisLine={false} tickFormatter={(val) => `$${val}`} />
                <Tooltip 
                    cursor={{fill: 'rgba(255,255,255,0.05)'}} 
                    contentStyle={{backgroundColor: '#18181b', borderRadius: '12px', border: '1px solid #27272a', color: '#fff'}} 
                />
                <Bar dataKey="value" fill="#d946ef" radius={[4, 4, 0, 0]} />
            </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-zinc-900 p-6 rounded-2xl border border-zinc-800 shadow-xl min-h-[400px]">
          <div className="flex justify-between items-center mb-8">
            <h4 className="text-sm font-bold text-white uppercase tracking-widest">Income Mix</h4>
            <span className="text-[10px] text-zinc-500 uppercase">Project Profit</span>
          </div>
          <div className="h-80 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
            <PieChart>
                <Pie
                    data={incomeData.length > 0 ? incomeData : [{name: 'Empty', value: 1}]}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={8}
                    dataKey="value"
                    stroke="none"
                >
                    {incomeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                    {incomeData.length === 0 && <Cell fill="#27272a" />}
                </Pie>
                <Tooltip 
                    contentStyle={{backgroundColor: '#18181b', borderRadius: '12px', border: '1px solid #27272a', color: '#fff'}} 
                />
                <Legend iconType="circle" wrapperStyle={{fontSize: '10px', paddingTop: '20px'}} />
            </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
