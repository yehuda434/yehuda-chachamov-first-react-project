import React, { useState, useMemo } from 'react';
import { type Expense, CATEGORIES } from '../types';
import { jsPDF } from 'jspdf';

interface ChartsTabProps {
  expenses: Expense[];
}

interface CategoryData {
  category: string;
  amount: number;
  percentage: number;
  color: string;
}

interface MonthlyData {
  monthKey: string; // YYYY-MM
  label: string;    // MM/YYYY
  amount: number;
}

const CATEGORY_COLORS: { [key: string]: string } = {
  'מזון': '#ff6b6b',
  'דלק': '#4dabf7',
  'פנאי': '#ffd43b',
  'רשויות': '#20c997',
  'אחר': '#b197fc'
};

export const ChartsTab: React.FC<ChartsTabProps> = ({ expenses }) => {
  const [hoveredPieSlice, setHoveredPieSlice] = useState<CategoryData | null>(null);
  const [hoveredBar, setHoveredBar] = useState<MonthlyData | null>(null);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState<boolean>(false);

  // ----------------------------------------------------
  // 1. Data Processing for Pie Chart (by Category)
  // ----------------------------------------------------
  const totalAmount = useMemo(() => {
    return expenses.reduce((sum, exp) => sum + exp.amount, 0);
  }, [expenses]);

  const pieData = useMemo<CategoryData[]>(() => {
    if (totalAmount === 0) return [];

    const categorySums: { [key: string]: number } = {};
    CATEGORIES.forEach(cat => {
      categorySums[cat] = 0;
    });

    expenses.forEach(exp => {
      if (categorySums[exp.category] !== undefined) {
        categorySums[exp.category] += exp.amount;
      } else {
        categorySums['אחר'] += exp.amount;
      }
    });

    return Object.entries(categorySums)
      .map(([category, amount]) => ({
        category,
        amount,
        percentage: (amount / totalAmount) * 100,
        color: CATEGORY_COLORS[category] || '#ced4da'
      }))
      .filter(item => item.amount > 0); // Only show categories with expenses
  }, [expenses, totalAmount]);

  // ----------------------------------------------------
  // 2. Data Processing for Bar Chart (by Month)
  // ----------------------------------------------------
  const barData = useMemo<MonthlyData[]>(() => {
    if (expenses.length === 0) return [];

    const monthlySums: { [key: string]: number } = {};

    expenses.forEach(exp => {
      // Date is in YYYY-MM-DD format
      const monthKey = exp.date.substring(0, 7); // YYYY-MM
      monthlySums[monthKey] = (monthlySums[monthKey] || 0) + exp.amount;
    });

    // Sort months chronologically
    const sortedMonthKeys = Object.keys(monthlySums).sort();

    // Map to monthly data items
    return sortedMonthKeys.map(key => {
      const [year, month] = key.split('-');
      return {
        monthKey: key,
        label: `${month}/${year}`,
        amount: monthlySums[key]
      };
    });
  }, [expenses]);

  const maxMonthlyAmount = useMemo(() => {
    if (barData.length === 0) return 0;
    return Math.max(...barData.map(d => d.amount));
  }, [barData]);

  // ----------------------------------------------------
  // 3. Export to CSV (Hebrew Excel Friendly)
  // ----------------------------------------------------
  const handleExportCSV = () => {
    if (expenses.length === 0) return;

    // Define CSV header and rows
    const headers = ['תאריך', 'קטגוריה', 'תיאור', 'סכום (₪)'];
    const rows = expenses.map(exp => [
      exp.date.split('-').reverse().join('/'),
      exp.category,
      exp.description ? `"${exp.description.replace(/"/g, '""')}"` : '',
      exp.amount
    ]);

    // Build CSV content with BOM (\uFEFF) for Hebrew support in Excel
    const csvContent = '\uFEFF' + [
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\n');

    // Trigger download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const todayStr = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.download = `expense_report_${todayStr}.csv`;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // ----------------------------------------------------
  // 4. Export to PDF (Canvas screenshots to handle Hebrew RTL)
  // ----------------------------------------------------
  const handleExportPDF = async () => {
    if (expenses.length === 0) return;
    setIsGeneratingPDF(true);

    // Wait a brief tick to allow loading state to render
    setTimeout(() => {
      try {
        const doc = new jsPDF('p', 'mm', 'a4');
        const pdfWidth = 210; // A4 width in mm
        const pdfHeight = 297; // A4 height in mm
        
        // Define canvas sizing (A4 proportions: 800 x 1130 pixels is standard for 72DPI equivalent)
        const canvasWidth = 800;
        const canvasHeight = 1130;

        // Group expenses to draw them page by page
        const itemsPerPage = 22; // How many table rows per page
        const totalPages = Math.max(1, Math.ceil(expenses.length / itemsPerPage));

        for (let pageNum = 0; pageNum < totalPages; pageNum++) {
          if (pageNum > 0) {
            doc.addPage();
          }

          // Create an offscreen canvas
          const canvas = document.createElement('canvas');
          canvas.width = canvasWidth;
          canvas.height = canvasHeight;
          const ctx = canvas.getContext('2d');

          if (!ctx) continue;

          // Fill background white
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, canvasWidth, canvasHeight);

          // Draw Page Border / Decorative elements
          ctx.strokeStyle = '#e9ecef';
          ctx.lineWidth = 15;
          ctx.strokeRect(10, 10, canvasWidth - 20, canvasHeight - 20);

          ctx.strokeStyle = '#4dabf7';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(30, 20);
          ctx.lineTo(canvasWidth - 30, 20);
          ctx.stroke();

          // Set Hebrew Support
          ctx.direction = 'rtl';

          // --- HEADER SECTION (First Page Only) ---
          let startY = 60;
          if (pageNum === 0) {
            // Document Title
            ctx.fillStyle = '#212529';
            ctx.font = 'bold 28px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('דו"ח סיכום הוצאות אישיות', canvasWidth / 2, 70);

            // Date of generation
            ctx.fillStyle = '#868e96';
            ctx.font = '14px Arial';
            ctx.fillText(`תאריך הפקה: ${new Date().toLocaleDateString('he-IL')}`, canvasWidth / 2, 95);

            // Summary Stats Cards
            ctx.fillStyle = '#f8f9fa';
            ctx.fillRect(40, 120, canvasWidth - 80, 80);
            ctx.strokeStyle = '#dee2e6';
            ctx.lineWidth = 1;
            ctx.strokeRect(40, 120, canvasWidth - 80, 80);

            // Print summary text inside the card
            ctx.fillStyle = '#495057';
            ctx.font = 'bold 16px Arial';
            ctx.textAlign = 'right';
            
            // X coordinates for columns in RTL: right to left
            ctx.fillText(`סה"כ הוצאות מתועדות: ${expenses.length}`, canvasWidth - 70, 165);
            ctx.fillText(`סך הכל סכום הוצאות: ₪${totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}`, canvasWidth - 380, 165);

            startY = 240;
          } else {
            // Header for subsequent pages
            ctx.fillStyle = '#495057';
            ctx.font = 'bold 14px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('דו"ח סיכום הוצאות אישיות (המשך)', canvasWidth / 2, 50);
            
            startY = 80;
          }

          // --- TABLE SECTION ---
          // Draw table headers
          const colX = {
            date: canvasWidth - 60,       // Date column (Right aligned in RTL)
            category: canvasWidth - 200,   // Category
            description: canvasWidth - 380, // Description
            amount: 60                    // Amount (Left aligned in RTL - usually at the left end)
          };

          // Headers box
          ctx.fillStyle = '#f1f3f5';
          ctx.fillRect(40, startY, canvasWidth - 80, 35);
          ctx.fillStyle = '#343a40';
          ctx.font = 'bold 14px Arial';
          ctx.textAlign = 'right';

          ctx.fillText('תאריך', colX.date, startY + 23);
          ctx.fillText('קטגוריה', colX.category, startY + 23);
          ctx.fillText('תיאור הוצאה', colX.description, startY + 23);
          ctx.textAlign = 'left';
          ctx.fillText('סכום', colX.amount, startY + 23);

          let currentY = startY + 35;
          const pageExpenses = expenses.slice(pageNum * itemsPerPage, (pageNum + 1) * itemsPerPage);

          pageExpenses.forEach((exp, index) => {
            // Alternate row background colors
            if (index % 2 === 1) {
              ctx.fillStyle = '#f8f9fa';
              ctx.fillRect(40, currentY, canvasWidth - 80, 30);
            }

            ctx.fillStyle = '#495057';
            ctx.font = '13px Arial';
            
            // Draw Date
            ctx.textAlign = 'right';
            const formattedDate = exp.date.split('-').reverse().join('/');
            ctx.fillText(formattedDate, colX.date, currentY + 20);

            // Draw Category
            ctx.fillText(exp.category, colX.category, currentY + 20);

            // Draw Description (Truncate if too long)
            let desc = exp.description || '-';
            if (desc.length > 35) {
              desc = desc.substring(0, 32) + '...';
            }
            ctx.fillText(desc, colX.description, currentY + 20);

            // Draw Amount
            ctx.textAlign = 'left';
            ctx.fillText(`₪${exp.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}`, colX.amount, currentY + 20);

            // Draw row separator line
            ctx.strokeStyle = '#e9ecef';
            ctx.lineWidth = 0.5;
            ctx.beginPath();
            ctx.moveTo(40, currentY + 30);
            ctx.lineTo(canvasWidth - 40, currentY + 30);
            ctx.stroke();

            currentY += 30;
          });

          // Draw Page Footer inside Canvas
          ctx.fillStyle = '#868e96';
          ctx.font = '12px Arial';
          ctx.textAlign = 'center';
          ctx.fillText(`עמוד ${pageNum + 1} מתוך ${totalPages}`, canvasWidth / 2, canvasHeight - 40);

          // Convert canvas to image and add to PDF
          const imgData = canvas.toDataURL('image/jpeg', 0.95);
          doc.addImage(imgData, 'JPEG', 0, 0, pdfWidth, pdfHeight);
        }

        // Save the PDF
        const todayStr = new Date().toISOString().slice(0, 10);
        doc.save(`expense_report_${todayStr}.pdf`);
      } catch (err) {
        console.error('Error generating PDF:', err);
        alert('שגיאה ביצירת קובץ ה-PDF. אנא נסה שנית.');
      } finally {
        setIsGeneratingPDF(false);
      }
    }, 100);
  };

  // ----------------------------------------------------
  // SVG Arc Math Helper for Pie Chart
  // ----------------------------------------------------
  let accumulatedAngle = -Math.PI / 2; // Start from top (-90 degrees)

  return (
    <div className="charts-tab-container">
      {/* Reports Export Section */}
      <div className="reports-card card">
        <h2 className="card-title">דו"חות וייצוא נתונים</h2>
        <p className="card-subtitle">ייצא את נתוני ההוצאות שלך לקבצים לניתוח או גיבוי חיצוני.</p>
        <div className="export-actions">
          <button
            onClick={handleExportCSV}
            className="btn btn-primary btn-export"
            disabled={expenses.length === 0}
          >
            <span className="btn-icon">📥</span>
            ייצוא ל-CSV (Excel)
          </button>
          <button
            onClick={handleExportPDF}
            className="btn btn-accent btn-export"
            disabled={expenses.length === 0 || isGeneratingPDF}
          >
            <span className="btn-icon">📄</span>
            {isGeneratingPDF ? 'מייצר דו"ח PDF...' : 'ייצוא לדו"ח PDF'}
          </button>
        </div>
        {expenses.length === 0 && (
          <p className="no-data-warning">יש להוסיף הוצאות במערכת כדי לאפשר ייצוא דו"חות.</p>
        )}
      </div>

      {expenses.length === 0 ? (
        <div className="empty-state card">
          <h3>אין נתוני גרפים להצגה</h3>
          <p>הוסף הוצאות בדף הבית כדי לצפות בניתוח ההוצאות שלך.</p>
        </div>
      ) : (
        <div className="charts-grid">
          {/* Pie Chart (Expenses by Category) */}
          <div className="chart-card card">
            <h2 className="card-title">פילוח הוצאות לפי קטגוריות</h2>
            <div className="chart-wrapper">
              <div className="svg-container">
                <svg width="240" height="240" viewBox="0 0 240 240" className="pie-chart-svg">
                  {pieData.map((item, index) => {
                    const cx = 120;
                    const cy = 120;
                    const r = 80;
                    
                    const sliceAngle = (item.percentage / 100) * 360 * (Math.PI / 180);
                    const startAngle = accumulatedAngle;
                    const endAngle = startAngle + sliceAngle;
                    accumulatedAngle = endAngle;

                    // Arc coordinates
                    const x1 = cx + r * Math.cos(startAngle);
                    const y1 = cy + r * Math.sin(startAngle);
                    const x2 = cx + r * Math.cos(endAngle);
                    const y2 = cy + r * Math.sin(endAngle);

                    const largeArcFlag = item.percentage > 50 ? 1 : 0;

                    // Create path
                    const pathData = `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArcFlag} 1 ${x2} ${y2} Z`;

                    return (
                      <path
                        key={index}
                        d={pathData}
                        fill={item.color}
                        className="pie-slice"
                        onMouseEnter={() => setHoveredPieSlice(item)}
                        onMouseLeave={() => setHoveredPieSlice(null)}
                        style={{
                          transformOrigin: '120px 120px',
                          transition: 'all 0.2s ease',
                          cursor: 'pointer'
                        }}
                      />
                    );
                  })}
                  {/* Inner circle for donut styling */}
                  <circle cx="120" cy="120" r="45" fill="var(--card-bg)" />
                </svg>

                {/* Pie Chart Tooltip overlay */}
                <div className="pie-tooltip-content">
                  {hoveredPieSlice ? (
                    <div className="pie-tooltip">
                      <span className="tooltip-cat" style={{ color: hoveredPieSlice.color }}>
                        {hoveredPieSlice.category}
                      </span>
                      <span className="tooltip-amount">₪{hoveredPieSlice.amount.toLocaleString()}</span>
                      <span className="tooltip-pct">{hoveredPieSlice.percentage.toFixed(1)}%</span>
                    </div>
                  ) : (
                    <div className="pie-tooltip-default">
                      <span className="tooltip-title">סה"כ הוצאות</span>
                      <span className="tooltip-total">₪{totalAmount.toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Legend */}
              <div className="chart-legend">
                {pieData.map((item, index) => (
                  <div
                    key={index}
                    className="legend-item"
                    onMouseEnter={() => setHoveredPieSlice(item)}
                    onMouseLeave={() => setHoveredPieSlice(null)}
                    style={{ cursor: 'pointer', opacity: hoveredPieSlice && hoveredPieSlice.category !== item.category ? 0.5 : 1 }}
                  >
                    <span className="legend-dot" style={{ backgroundColor: item.color }} />
                    <span className="legend-label">{item.category}</span>
                    <span className="legend-value">({item.percentage.toFixed(1)}%)</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Bar Chart (Expenses by Month) */}
          <div className="chart-card card">
            <h2 className="card-title">התפלגות הוצאות לאורך זמן (חודשית)</h2>
            <div className="chart-wrapper column-direction">
              {barData.length === 0 ? (
                <div className="empty-state">אין מספיק נתונים לחלוקה חודשית</div>
              ) : (
                <div className="bar-chart-container">
                  <svg width="100%" height="220" viewBox="0 0 500 220" preserveAspectRatio="xMidYMid meet" className="bar-chart-svg">
                    {/* Grid lines */}
                    {[0, 0.25, 0.5, 0.75, 1].map((ratio, index) => {
                      const y = 180 - ratio * 150;
                      return (
                        <g key={index}>
                          <line
                            x1="40"
                            y1={y}
                            x2="480"
                            y2={y}
                            stroke="var(--border-color)"
                            strokeDasharray="4 4"
                          />
                          {maxMonthlyAmount > 0 && (
                            <text
                              x="35"
                              y={y + 4}
                              textAnchor="end"
                              className="axis-text"
                            >
                              ₪{Math.round(maxMonthlyAmount * ratio).toLocaleString(undefined, { notation: 'compact', compactDisplay: 'short' })}
                            </text>
                          )}
                        </g>
                      );
                    })}

                    {/* X & Y Axes */}
                    <line x1="40" y1="180" x2="480" y2="180" stroke="var(--text-color)" strokeWidth="1.5" />
                    <line x1="40" y1="30" x2="40" y2="180" stroke="var(--text-color)" strokeWidth="1.5" />

                    {/* Draw Bars */}
                    {barData.map((data, index) => {
                      const totalBars = barData.length;
                      const chartWidth = 440; // 480 - 40
                      const barSpacing = chartWidth / totalBars;
                      const barWidth = Math.max(10, Math.min(40, barSpacing * 0.6));
                      const x = 40 + index * barSpacing + (barSpacing - barWidth) / 2;
                      
                      // Calculate height based on max monthly amount
                      const barHeight = maxMonthlyAmount > 0 ? (data.amount / maxMonthlyAmount) * 150 : 0;
                      const y = 180 - barHeight;

                      return (
                        <g key={index} className="bar-group">
                          <rect
                            x={x}
                            y={y}
                            width={barWidth}
                            height={barHeight}
                            fill="url(#barGradient)"
                            rx="4"
                            ry="4"
                            className="chart-bar"
                            onMouseEnter={() => setHoveredBar(data)}
                            onMouseLeave={() => setHoveredBar(null)}
                            style={{ cursor: 'pointer', transition: 'all 0.2s ease' }}
                          />
                          {/* Label under the bar */}
                          <text
                            x={x + barWidth / 2}
                            y="195"
                            textAnchor="middle"
                            className="axis-text label-text"
                          >
                            {data.label}
                          </text>
                        </g>
                      );
                    })}

                    {/* Gradients definition */}
                    <defs>
                      <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#4dabf7" />
                        <stop offset="100%" stopColor="#3b5bdb" />
                      </linearGradient>
                    </defs>
                  </svg>

                  {/* Bar Chart Tooltip overlay */}
                  <div className="bar-tooltip-wrapper" style={{ minHeight: '35px' }}>
                    {hoveredBar ? (
                      <div className="bar-tooltip">
                        <span className="tooltip-month">חודש {hoveredBar.label}:</span>
                        <strong className="tooltip-amount highlight-text">₪{hoveredBar.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</strong>
                      </div>
                    ) : (
                      <span className="bar-tooltip-help">עמוד עם העכבר מעל עמודה כדי לראות סכום מדויק</span>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
