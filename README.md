# EVENT-BUDGET-MANAGEMENT-SYSTEM 🎯

[![CI](https://github.com/harshith1432/EVENT-BUDGET-MANAGEMENT-SYSTEM/actions/workflows/ci.yml/badge.svg)](https://github.com/harshith1432/EVENT-BUDGET-MANAGEMENT-SYSTEM/actions/workflows/ci.yml) [![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE) ![Python](https://img.shields.io/badge/python-3.12-blue.svg)

A production-ready, scalable, secure, and AI-assisted web platform that helps users plan, manage, analyze, and optimize event budgets.




## ✨ Core Features
- **Event Creation**: Plan events with overall budget, date, and expected attendees.
- **Budget Allocation**: Allocate budgets by category (e.g., Venue, Food, Marketing).
- **Income & Expense Tracking**: Track all incoming money and outgoing receipts.
- **Role-Based Access Control (RBAC)**: Distinct profiles for **Event Managers** (Planning & Creation) and the **Finance Team** (Execution & Logging). 
- **AI Financial Advisor**: Automatically detects overspending patterns, unbalanced allocations, and high-cost vendors. Generates real-time, actionable insights.
- **Vibrant Dashboard**: Interactive Chart.js graphs illustrating budget utilization, category breakdowns, and a "Planned vs Actual" overview.
- **Dark/Light Mode**: Smooth transitions with a modern glassmorphism aesthetic.

## 🛠️ Tech Stack
- **Backend**: Python 3.10+, FastAPI, SQLAlchemy
- **Database**: PostgreSQL (Neon Database)
- **Frontend**: HTML5, Vanilla JS, CSS3, Bootstrap 5, Chart.js

## 📁 Project Structure
```bash
.
├── .env                # Environment variables (DB URL, JWT Secret) [NOT IN REPO]
├── requirements.txt    # Python dependencies
├── main.py             # FastAPI entry point & Static files mounting
├── database.py         # DB connection setup
├── models.py           # SQLAlchemy database schemas
├── schemas.py          # Pydantic validation models
├── auth.py             # JWT authentication & RBAC logic
├── routers/            # API Endpoints
│   ├── users.py
│   ├── events.py
│   ├── transactions.py
│   └── analytics.py
├── services/
│   └── ai_advisor.py   # AI business logic for financial analysis
└── static/             # Frontend Client
    ├── index.html      # Dashboard view
    ├── login.html      # Authentication view
    ├── events.html     # Event & Transaction management view
    ├── css/style.css   # Custom styling (glassmorphism themes)
    └── js/             # API client & UI logic
```

## 🚀 How to Run Locally

1. **Clone the repository**:
   ```bash
   git clone https://github.com/harshith1432/EVENT-BUDGET-MANAGEMENT-SYSTEM.git
   cd EVENT-BUDGET-MANAGEMENT-SYSTEM
   ```

2. **Create a `.env` file** in the root directory and add your credentials:
   ```env
   DATABASE_URL="postgresql://user:password@host/dbname"
   SECRET_KEY="your-super-secret-key"
   ALGORITHM="HS256"
   ACCESS_TOKEN_EXPIRE_MINUTES=30
   ```

3. **Install Dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

4. **Run the server**:
   ```bash
   python main.py
   ```

5. **Access the application**:
   Open a web browser and navigate to `http://localhost:8000`.
