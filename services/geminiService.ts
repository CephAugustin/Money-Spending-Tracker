
import { GoogleGenAI, Type } from "@google/genai";
import { Transaction } from "../types";

// Always use process.env.API_KEY directly for initialization
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getSpendingInsights = async (transactions: Transaction[], monthlyIncome: number) => {
  if (transactions.length === 0) return "Record your first project or tool expense to unlock AI Business Insights!";

  const summary = transactions.map(t => `${t.date}: ${t.type} of $${t.amount} for ${t.description} (${t.category})`).join('\n');
  
  const prompt = `
    I am a professional copywriter. Here is my business and personal financial log for the month.
    My base projected revenue/salary: $${monthlyIncome}
    
    Transactions:
    ${summary}
    
    Act as a Copywriting Business Consultant. Provide:
    1. Analysis of my "Deliverable Mix" (which projects are making most money vs costs).
    2. Analysis of my "Tech Stack ROI" (AI/Research tool costs vs income).
    3. Three specific growth hacks to increase my margins or scale my client work.
    4. A "Business Vitality Score" from 1-100.
    
    Tone: Direct, entrepreneurial, and highly professional. Use formatting for readability.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    // Use .text property to extract response string
    return response.text;
  } catch (error) {
    console.error("Gemini Insight Error:", error);
    return "Error generating business report. Ensure your API key is valid.";
  }
};

export const autoCategorize = async (description: string): Promise<string> => {
    const prompt = `Categorize this copywriting business transaction: "${description}". Return ONLY one word from this list: Emails, LandingPage, VSLScript, AdScripts, SalesLetter, Newsletter, Retainer, AITools, SoftwareCRM, Research, Education, Hosting, LivingExpenses, Transport, Health, Other.`;
    
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: prompt,
        });
        const result = response.text.trim();
        return result;
    } catch (error) {
        return "Other";
    }
}
