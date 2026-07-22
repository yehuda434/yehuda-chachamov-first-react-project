import React from 'react';
import studentImg from '../assets/student_yehuda.JPG';

export const AboutTab: React.FC = () => {
  return (
    <div className="about-tab-container">
      <div className="about-grid">
        {/* System Explanation Card */}
        <div className="about-system-card card">
          <h2 className="card-title">אודות מערכת ניהול ההוצאות</h2>
          <p className="about-text">
            מערכת ניהול ההוצאות האישיות היא אפליקציה חדשנית שנבנתה במטרה לספק מענה מלא, מהיר ואינטואיטיבי למעקב וניהול פיננסי יומיומי. 
            המערכת מאפשרת למשתמשים לקבל תמונה מלאה ומדויקת על הרגלי הצריכה שלהם, לתכנן את התקציב האישי ולקבל החלטות מושכלות יותר.
          </p>

          <h3 className="section-subtitle">תכונות עיקריות במערכת:</h3>
          <ul className="features-list">
            <li>
              <strong>ניהול הוצאות בזמן אמת:</strong> טופס דינמי להוספה, עדכון ומחיקה של הוצאות עם מנגנון אימות נתונים קפדני (ולידציה).
            </li>
            <li>
              <strong>מנגנון סינון מתקדם:</strong> אפשרות לסינון הנתונים ברזולוציות שונות: לפי שנה, חודש, יום וגובה הוצאה מקסימלי.
            </li>
            <li>
              <strong>אנליטיקה וויזואליזציה:</strong> תרשימי SVG מובנים (דיאגרמת עוגה וגרף עמודות) לניתוח מהיר של פילוח הקטגוריות וההוצאות לאורך זמן.
            </li>
            <li>
              <strong>ייצוא דוחות מתקדם:</strong> ייצוא מהיר לקובצי CSV (המותאמים לעברית ב-Excel) וקבצי PDF מעוצבים הכוללים את כל רשימת ההוצאות והסיכומים.
            </li>
            <li>
              <strong>שמירת נתונים מקומית:</strong> סנכרון מלא ל-LocalStorage המבטיח שמירת מידע ואחזור אוטומטי בכניסות חוזרות לאתר.
            </li>
          </ul>

          <h3 className="section-subtitle"> טכנולוגיות בשימוש ביצירת הפרויקט:</h3>
          <div className="tech-badges">
            <span className="tech-badge">React</span>
            <span className="tech-badge">TypeScript</span>
            <span className="tech-badge">Vite</span>
            <span className="tech-badge"> CSS</span>
            <span className="tech-badge">HTML5</span>
          </div>
        </div>

        {/* Student Profile Card */}
        <div className="about-student-card card">
          <div className="student-header">
            <div className="avatar-wrapper">
              <img 
                src={studentImg} 
                alt="תמונת סטודנט" 
                className="student-avatar"
              />
            </div>
            <h2 className="student-name">יהודה חכמוב </h2>
            <p className="student-title"> Product Manager | Data Analytics & Intelligence | Full-Stack & Gen-AI | Bridging Operational Needs with Technical Execution   </p>
          </div>

          <hr className="divider-line" />

          <div className="student-info">
            <div className="info-item">
              <span className="info-label">קורס:</span>
              <span className="info-value">פיתוח אפליקציות Web ו-Mobile</span>
            </div>
            <div className="info-item">
              <span className="info-label">מוסד לימודים:</span>
              <span className="info-value">ג'ון ברייס </span>
            </div>
            <div className="info-item">
              <span className="info-label">מייל ליצירת קשר:</span>
              <span className="info-value">yehuda434@gmail.com</span>
            </div>
          </div>

          <h3 className="section-subtitle">תיאור אישי:</h3>
          <p className="student-bio">
<section className="student-bio">
  <h3 className="section-subtitle">Professional Summary</h3>
  <p>
    As a Product Manager with a background in the Israeli Air Force, I specialize in delivering mission-critical software products. I combine operational intelligence with technical execution to drive high-impact results in fast-paced, high-pressure environments.
  </p>

  <h3 className="section-subtitle">Core Expertise</h3>
  <ul>
    <li><strong>Product Strategy & Delivery:</strong> Proven track record in leading end-to-end product lifecycles, from strategy definition to deployment.</li>
    <li><strong>Bridging Operational & Technical Gaps:</strong> Expert at translating complex field requirements into actionable technical specifications for R&D teams.</li>
    <li><strong>Methodologies & Management:</strong> Experienced in Agile methodologies and matrix management of cross-functional teams (Inbound & Outbound).</li>
    <li><strong>Technical Proficiency:</strong> Strong background in Data Analytics, React, TypeScript, and Gen-AI, enabling seamless collaboration with development teams.</li>
  </ul>

  <h3 className="section-subtitle">Values & Mindset</h3>
  <p>
    My professional approach is rooted in a user-centric mindset, combined with analytical rigor. I am committed to transparency, proactivity, and end-to-end ownership. I believe in fostering open communication across all levels and maintaining a relentless drive to execute and deliver quality solutions.
  </p>
</section>          </p>
        </div>
      </div>
    </div>
  );
};
