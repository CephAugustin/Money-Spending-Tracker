
export type TransactionType = 'income' | 'expense';
export type AppMode = 'consultant' | 'student';

export enum Category {
  Emails = 'Emails',
  LandingPage = 'Landing Page',
  VSLScript = 'VSL Script',
  AdScripts = 'Ad Scripts',
  SalesLetter = 'Sales Letter',
  Newsletter = 'Newsletter',
  Retainer = 'Monthly Retainer',
  AITools = 'AI Tools (Claude/GPT)',
  SoftwareCRM = 'CRM / Software',
  Research = 'Research Tools',
  Education = 'Courses / Books',
  Hosting = 'Hosting / Web',
  LivingExpenses = 'Living (Rent/Food)',
  Transport = 'Transport',
  Health = 'Health',
  Other = 'Other'
}

export enum StudentCategory {
  Food = 'Food & Drinks',
  StudyTools = 'Study Materials',
  Commute = 'Commute',
  Leisure = 'Fun / Leisure',
  Subscriptions = 'Subscriptions',
  Rent = 'Dorm / Rent',
  Other = 'Misc Student'
}

export interface Transaction {
  id: string;
  amount: number;
  description: string;
  category: Category | StudentCategory;
  date: string; // ISO string
  type: TransactionType;
}

export interface BudgetSummary {
  totalIncome: number;
  totalExpenses: number;
  balance: number;
  savingsRate: number;
}
