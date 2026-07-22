# Personal Expense Tracker
**Student Project** | John Bryce Training  
**Author:** Yehuda Chachamov

---

##  Overview
This is my first major web development project. It is a client-side web application built to help users record, track, filter, visualize, and export their daily personal expenses. 

The application is structured into four main views:
1. **Home Page:** Expense entry form with full validation, plus a central table displaying recorded expenses with options to edit or delete entries.
2. **Filters Page:** Filtering expenses by specific date criteria (Year, Month, Day) and maximum amount.
3. **Graphs & Reports Page:** Visual representation of expense distribution and trends, alongside report generation tools.
4. **About Page:** Overview of the project, development details, and student information.

---

##  Tech Stack & Architecture
*(Note: Approved for modern React ecosystem stack)*

- **Framework & Tooling:** React, Vite
- **Language:** TypeScript
- **Styling:** CSS3
- **Data Visualization & Export:** SVG, JSON, `jspdf`
- **Data Persistence:** Browser `localStorage`

---

##  Key Features & Logic

### Expense Entry & Validation
- **Dynamic Input Form:** Captures Category, Description, Amount, and Date.
- **Validation Rules:**
  - Mandatory fields: Category, Amount, and Date.
  - **Dynamic Requirement:** Selecting the category *"Other"* (`אחר`) automatically requires a filled Description field.
  - **Value Constraints:** Accepts only positive numbers up to 100,000.
  - **Date Constraints:** Disallows future dates (only current date or past dates allowed).
- **Data Management:** Adding a new expense or updating an existing one reflects immediately in the primary table and persists in `localStorage`.

### Filtering Engine
- Independent search and filter view.
- Filter by Year, Year + Month, or Year + Month + Day.
- Filter by maximum expense amount.
- Displays matching records in a dedicated filtered results table.

### Data Visualization & Exports
- **Pie Chart (SVG):** Visual breakdown of expenses grouped by category.
- **Histogram / Bar Chart (SVG):** Displays spending trends over time.
- **CSV Export:** Downloads data formatted with BOM support to ensure proper Hebrew encoding in Excel.
- **PDF Export:** Generates printable summary reports.

---

##  Local Storage
All expense data is stored in the browser's `localStorage` as serialized JSON. The application automatically loads and re-hydrates state on fresh page loads or browser restarts.

---

##  How to Run Locally

Follow these steps to set up and run the project locally on your machine:

### Prerequisites
Make sure you have **Node.js** installed (version 18 or higher recommended).

### Steps

1. **Clone the repository:**
   ```bash
   git clone <your-repository-url>