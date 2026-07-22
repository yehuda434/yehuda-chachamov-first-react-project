import React, { useState } from 'react';
import { type Expense, CATEGORIES } from '../types';

interface HomeTabProps {
  expenses: Expense[];
  onAddExpense: (expense: Omit<Expense, 'id'>) => void;
  onUpdateExpense: (id: string, expense: Omit<Expense, 'id'>) => void;
  onDeleteExpense: (id: string) => void;
}

export const HomeTab: React.FC<HomeTabProps> = ({
  expenses,
  onAddExpense,
  onUpdateExpense,
  onDeleteExpense,
}) => {
  const [category, setCategory] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [amount, setAmount] = useState<string>('');
  const [date, setDate] = useState<string>('');
  const [editId, setEditId] = useState<string | null>(null);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const getTodayString = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  // Populate form for editing
  const handleEdit = (expense: Expense) => {
    setCategory(expense.category);
    setDescription(expense.description);
    setAmount(expense.amount.toString());
    setDate(expense.date);
    setEditId(expense.id);
    setErrors({});
  };

  const handleCancelEdit = () => {
    resetForm();
  };

  const resetForm = () => {
    setCategory('');
    setDescription('');
    setAmount('');
    setDate('');
    setEditId(null);
    setErrors({});
  };

  const validate = (): boolean => {
    const tempErrors: { [key: string]: string } = {};
    const todayStr = getTodayString();

    // 1. Required fields: Category, Amount, Date
    if (!category) {
      tempErrors.category = 'קטגוריית ההוצאה היא שדה חובה.';
    }

    if (!amount) {
      tempErrors.amount = 'גובה ההוצאה הוא שדה חובה.';
    } else {
      const parsedAmount = Number(amount);
      if (isNaN(parsedAmount) || parsedAmount <= 0) {
        tempErrors.amount = 'גובה ההוצאה חייב להיות מספר חיובי.';
      } else if (parsedAmount > 100000) {
        tempErrors.amount = 'גובה ההוצאה אינו יכול לעלות על 100,000 ש"ח.';
      }
    }

    if (!date) {
      tempErrors.date = 'תאריך ההוצאה הוא שדה חובה.';
    } else if (date > todayStr) {
      tempErrors.date = 'תאריך ההוצאה אינו יכול להיות תאריך עתידי.';
    }

    // 2. Conditional description validation
    if (category === 'אחר' && !description.trim()) {
      tempErrors.description = 'חובה להזין תיאור עבור קטגוריית "אחר".';
    }

    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const expenseData = {
      category,
      description: description.trim(),
      amount: Number(amount),
      date,
    };

    if (editId) {
      onUpdateExpense(editId, expenseData);
    } else {
      onAddExpense(expenseData);
    }

    resetForm();
  };

  return (
    <div className="home-tab-container">
      <div className="form-card card">
        <h2 className="card-title">
          {editId ? 'עדכון הוצאה קיימת' : 'הוספת הוצאה חדשה'}
        </h2>
        <form onSubmit={handleSubmit} className="expense-form" noValidate>
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="category">קטגוריה <span className="required">*</span></label>
              <select
                id="category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className={errors.category ? 'input-error' : ''}
              >
                <option value="">בחר קטגוריה...</option>
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              {errors.category && <span className="error-text">{errors.category}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="amount">גובה ההוצאה (ש"ח) <span className="required">*</span></label>
              <input
                type="number"
                id="amount"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="לדוגמה: 350"
                min="0.01"
                max="100000"
                step="any"
                className={errors.amount ? 'input-error' : ''}
              />
              {errors.amount && <span className="error-text">{errors.amount}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="date">תאריך ההוצאה <span className="required">*</span></label>
              <input
                type="date"
                id="date"
                value={date}
                max={getTodayString()}
                onChange={(e) => setDate(e.target.value)}
                className={errors.date ? 'input-error' : ''}
              />
              {errors.date && <span className="error-text">{errors.date}</span>}
            </div>

            <div className="form-group full-width">
              <label htmlFor="description">
                תיאור ההוצאה {category === 'אחר' && <span className="required">*</span>}
              </label>
              <input
                type="text"
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={category === 'אחר' ? 'חובה להזין פירוט עבור קטגוריית "אחר"' : 'לדוגמה: קניות שבועיות בסופר'}
                className={errors.description ? 'input-error' : ''}
              />
              {errors.description && <span className="error-text">{errors.description}</span>}
            </div>
          </div>

          <div className="form-actions">
            <button type="submit" className="btn btn-primary">
              {editId ? 'עדכן הוצאה' : 'הוסף הוצאה'}
            </button>
            {editId && (
              <button type="button" onClick={handleCancelEdit} className="btn btn-secondary">
                ביטול
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="table-card card">
        <h2 className="card-title">רשימת ההוצאות</h2>
        {expenses.length === 0 ? (
          <div className="empty-state">
            <p>אין הוצאות מתועדות במערכת. השתמש בטופס שלמעלה כדי להוסיף הוצאה.</p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="expenses-table">
              <thead>
                <tr>
                  <th>תאריך</th>
                  <th>קטגוריה</th>
                  <th>תיאור</th>
                  <th>סכום</th>
                  <th className="actions-header">פעולות</th>
                </tr>
              </thead>
              <tbody>
                {expenses.map((expense) => (
                  <tr key={expense.id} className={editId === expense.id ? 'editing-row' : ''}>
                    <td>{expense.date.split('-').reverse().join('/')}</td>
                    <td>
                      <span className={`badge badge-${expense.category}`}>
                        {expense.category}
                      </span>
                    </td>
                    <td className="description-cell">{expense.description || '-'}</td>
                    <td className="amount-cell">₪{expense.amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                    <td className="actions-cell">
                      <button
                        onClick={() => handleEdit(expense)}
                        className="btn-action btn-edit"
                        title="עדכון הוצאה"
                      >
                        עדכון
                      </button>
                      <button
                        onClick={() => {
                          if (window.confirm('האם אתה בטוח שברצונך למחוק הוצאה זו?')) {
                            onDeleteExpense(expense.id);
                            if (editId === expense.id) {
                              resetForm();
                            }
                          }
                        }}
                        className="btn-action btn-delete"
                        title="מחיקת הוצאה"
                      >
                        מחיקה
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
