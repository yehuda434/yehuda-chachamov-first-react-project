export interface Expense {
  id: string;
  category: string;     // קטגוריה: מזון, דלק, פנאי, רשויות, אחר
  description: string;  // תיאור ההוצאה (חובה אם הקטגוריה היא "אחר")
  amount: number;       // גובה ההוצאה (חיובי, עד 100,000)
  date: string;         // תאריך ההוצאה (פורמט YYYY-MM-DD, היום או בעבר)
}

export type Category = 'מזון' | 'דלק' | 'פנאי' | 'רשויות' | 'אחר';

export const CATEGORIES: Category[] = ['מזון', 'דלק', 'פנאי', 'רשויות', 'אחר'];
