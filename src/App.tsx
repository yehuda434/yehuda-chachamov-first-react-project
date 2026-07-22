import { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { HomeTab } from './components/HomeTab';
import { FiltersTab } from './components/FiltersTab';
import { ChartsTab } from './components/ChartsTab';
import { AboutTab } from './components/AboutTab';
import type { Expense } from './types';
import './App.css';

function App() {
  const [activeTab, setActiveTab] = useState<string>('home');
  const [expenses, setExpenses] = useState<Expense[]>([]);

  // 1. Load initial data from localStorage on mount
  useEffect(() => {
    const savedExpenses = localStorage.getItem('expenses');
    if (savedExpenses) {
      try {
        setExpenses(JSON.parse(savedExpenses));
      } catch (e) {
        console.error('Failed to parse expenses from localStorage', e);
      }
    } else {
      // Mock data for initial presentation
      const initialMock: Expense[] = [
        { id: '1', category: 'מזון', description: 'קניות שבועיות בשופרסל', amount: 450.50, date: '2026-07-15' },
        { id: '2', category: 'דלק', description: 'תדלוק רכב פז', amount: 220.00, date: '2026-07-14' },
        { id: '3', category: 'פנאי', description: 'כרטיסים לסרט סינמה סיטי', amount: 88.00, date: '2026-07-12' },
        { id: '4', category: 'רשויות', description: 'תשלום ארנונה דו-חודשי', amount: 620.00, date: '2026-07-10' },
        { id: '5', category: 'אחר', description: 'תיקון פנצ\'ר בגלגל', amount: 150.00, date: '2026-07-08' }
      ];
      setExpenses(initialMock);
      localStorage.setItem('expenses', JSON.stringify(initialMock));
    }
  }, []);

  // Helper to update and save to localStorage
  const updateAndSaveExpenses = (newExpenses: Expense[]) => {
    setExpenses(newExpenses);
    localStorage.setItem('expenses', JSON.stringify(newExpenses));
  };

  // Add Expense
  const handleAddExpense = (expenseData: Omit<Expense, 'id'>) => {
    const newExpense: Expense = {
      ...expenseData,
      id: crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 9)
    };
    updateAndSaveExpenses([...expenses, newExpense]);
  };

  // Update Expense
  const handleUpdateExpense = (id: string, expenseData: Omit<Expense, 'id'>) => {
    const updated = expenses.map((exp) =>
      exp.id === id ? { ...exp, ...expenseData } : exp
    );
    updateAndSaveExpenses(updated);
  };

  // Delete Expense
  const handleDeleteExpense = (id: string) => {
    const updated = expenses.filter((exp) => exp.id !== id);
    updateAndSaveExpenses(updated);
  };

  // Render the current active tab content
  const renderTabContent = () => {
    switch (activeTab) {
      case 'home':
        return (
          <HomeTab
            expenses={expenses}
            onAddExpense={handleAddExpense}
            onUpdateExpense={handleUpdateExpense}
            onDeleteExpense={handleDeleteExpense}
          />
        );
      case 'filters':
        return <FiltersTab expenses={expenses} />;
      case 'charts':
        return <ChartsTab expenses={expenses} />;
      case 'about':
        return <AboutTab />;
      default:
        return <HomeTab
          expenses={expenses}
          onAddExpense={handleAddExpense}
          onUpdateExpense={handleUpdateExpense}
          onDeleteExpense={handleDeleteExpense}
        />;
    }
  };

  return (
    <Layout activeTab={activeTab} setActiveTab={setActiveTab}>
      {renderTabContent()}
    </Layout>
  );
}

export default App;
