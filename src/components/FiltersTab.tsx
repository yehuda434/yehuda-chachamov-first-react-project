import React, { useState, useMemo } from 'react';
import type { Expense } from '../types';

interface FiltersTabProps {
  expenses: Expense[];
}

const MONTH_NAMES = [
  { value: '01', label: 'ינואר (01)' },
  { value: '02', label: 'פברואר (02)' },
  { value: '03', label: 'מרץ (03)' },
  { value: '04', label: 'אפריל (04)' },
  { value: '05', label: 'מאי (05)' },
  { value: '06', label: 'יוני (06)' },
  { value: '07', label: 'יולי (07)' },
  { value: '08', label: 'אוגוסט (08)' },
  { value: '09', label: 'ספטמבר (09)' },
  { value: '10', label: 'אוקטובר (10)' },
  { value: '11', label: 'נובמבר (11)' },
  { value: '12', label: 'דצמבר (12)' },
];

export const FiltersTab: React.FC<FiltersTabProps> = ({ expenses }) => {
  const [selectedYear, setSelectedYear] = useState<string>('');
  const [selectedMonth, setSelectedMonth] = useState<string>('');
  const [selectedDay, setSelectedDay] = useState<string>('');
  const [maxAmount, setMaxAmount] = useState<string>('');

  // Get list of unique years in descending order from the expenses
  const availableYears = useMemo(() => {
    const years = expenses.map(exp => exp.date.split('-')[0]);
    return Array.from(new Set(years)).sort((a, b) => b.localeCompare(a));
  }, [expenses]);

  // Reset dependent filters when year changes
  const handleYearChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedYear(e.target.value);
    setSelectedMonth('');
    setSelectedDay('');
  };

  // Reset dependent filters when month changes
  const handleMonthChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedMonth(e.target.value);
    setSelectedDay('');
  };

  // Days list 01-31 (padded)
  const daysList = useMemo(() => {
    const list = [];
    for (let i = 1; i <= 31; i++) {
      list.push(String(i).padStart(2, '0'));
    }
    return list;
  }, []);

  // Filtered expenses logic
  const filteredExpenses = useMemo(() => {
    return expenses.filter((expense) => {
      const [year, month, day] = expense.date.split('-');

      // Year filter
      if (selectedYear && year !== selectedYear) {
        return false;
      }

      // Month filter (requires Year to be selected as per "בחירת שנה + חודש")
      if (selectedYear && selectedMonth && month !== selectedMonth) {
        return false;
      }

      // Day filter (requires Year and Month to be selected as per "בחירת שנה + חודש + יום")
      if (selectedYear && selectedMonth && selectedDay && day !== selectedDay) {
        return false;
      }

      // Max Amount filter
      if (maxAmount) {
        const max = Number(maxAmount);
        if (!isNaN(max) && expense.amount > max) {
          return false;
        }
      }

      return true;
    });
  }, [expenses, selectedYear, selectedMonth, selectedDay, maxAmount]);

  // Total sum of filtered expenses
  const filteredTotal = useMemo(() => {
    return filteredExpenses.reduce((sum, exp) => sum + exp.amount, 0);
  }, [filteredExpenses]);

  const handleReset = () => {
    setSelectedYear('');
    setSelectedMonth('');
    setSelectedDay('');
    setMaxAmount('');
  };

  return (
    <div className="filters-tab-container">
      <div className="filters-card card">
        <h2 className="card-title">סינון הוצאות מתקדם</h2>
        <div className="filters-grid">
          {/* Year Filter */}
          <div className="form-group">
            <label htmlFor="filter-year">שנה</label>
            <select
              id="filter-year"
              value={selectedYear}
              onChange={handleYearChange}
            >
              <option value="">כל השנים</option>
              {availableYears.map(year => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
          </div>

          {/* Month Filter (Enabled only if Year is selected) */}
          <div className="form-group">
            <label htmlFor="filter-month">חודש</label>
            <select
              id="filter-month"
              value={selectedMonth}
              onChange={handleMonthChange}
              disabled={!selectedYear}
            >
              <option value="">כל החודשים</option>
              {MONTH_NAMES.map(m => (
                <option key={m.value} value={m.value}>{m.label}</option>
              ))}
            </select>
          </div>

          {/* Day Filter (Enabled only if Year and Month are selected) */}
          <div className="form-group">
            <label htmlFor="filter-day">יום</label>
            <select
              id="filter-day"
              value={selectedDay}
              onChange={(e) => setSelectedDay(e.target.value)}
              disabled={!selectedYear || !selectedMonth}
            >
              <option value="">כל הימים</option>
              {daysList.map(day => (
                <option key={day} value={day}>{day}</option>
              ))}
            </select>
          </div>

          {/* Max Amount Filter */}
          <div className="form-group">
            <label htmlFor="filter-max-amount">סכום מקסימלי (₪)</label>
            <input
              type="number"
              id="filter-max-amount"
              value={maxAmount}
              onChange={(e) => setMaxAmount(e.target.value)}
              placeholder="הזן גובה הוצאה מקסימלי..."
              min="0"
            />
          </div>
        </div>

        <div className="filters-actions">
          <button onClick={handleReset} className="btn btn-secondary">
            איפוס מסננים
          </button>
        </div>
      </div>

      <div className="results-card card">
        <div className="results-header">
          <h2 className="card-title">תוצאות סינון</h2>
          <div className="results-summary">
            <span>נמצאו <strong>{filteredExpenses.length}</strong> הוצאות</span>
            <span className="divider">|</span>
            <span>סך הכל: <strong className="highlight-text">₪{filteredTotal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong></span>
          </div>
        </div>

        {filteredExpenses.length === 0 ? (
          <div className="empty-state">
            <p>אין הוצאות התואמות את מסנני החיפוש שנבחרו.</p>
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
                </tr>
              </thead>
              <tbody>
                {filteredExpenses.map((expense) => (
                  <tr key={expense.id}>
                    <td>{expense.date.split('-').reverse().join('/')}</td>
                    <td>
                      <span className={`badge badge-${expense.category}`}>
                        {expense.category}
                      </span>
                    </td>
                    <td className="description-cell">{expense.description || '-'}</td>
                    <td className="amount-cell">₪{expense.amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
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
