from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List, Dict, Any
import models, schemas, auth
from database import get_db

router = APIRouter(prefix="/api/analytics", tags=["Analytics"])

@router.get("/events/{event_id}/dashboard")
def get_dashboard_data(
    event_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    if current_user.role in [models.RoleEnum.FINANCE_TEAM, models.RoleEnum.ADMIN]:
        event = db.query(models.Event).filter(models.Event.id == event_id).first()
    else:
        event = db.query(models.Event).filter(models.Event.id == event_id, models.Event.user_id == current_user.id).first()
        
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
        
    incomes = db.query(models.Income).filter(models.Income.event_id == event_id).all()
    expenses = db.query(models.Expense).filter(models.Expense.event_id == event_id).all()
    insights = db.query(models.AIInsight).filter(models.AIInsight.event_id == event_id).order_by(models.AIInsight.created_at.desc()).all()
    categories = db.query(models.BudgetCategory).filter(models.BudgetCategory.event_id == event_id).all()

    total_income = sum(i.amount for i in incomes)
    total_expense = sum(e.amount for e in expenses)
    balance = total_income - total_expense
    planned_budget = event.planned_budget

    # Expense by category for charts
    expense_by_category = {}
    for exp in expenses:
        expense_by_category[exp.category] = expense_by_category.get(exp.category, 0) + exp.amount
        
    category_labels = list(expense_by_category.keys())
    category_data = list(expense_by_category.values())

    # Planned vs Actual by category
    planned_vs_actual = []
    for cat in categories:
        spent = expense_by_category.get(cat.category_name, 0)
        planned_vs_actual.append({
            "category": cat.category_name,
            "allocated": cat.allocated_amount,
            "spent": spent,
            "remaining": cat.allocated_amount - spent
        })

    return {
        "summary": {
            "total_income": total_income,
            "total_expense": total_expense,
            "planned_budget": planned_budget,
            "balance": balance,
            "budget_utilization": round((total_expense / planned_budget * 100) if planned_budget > 0 else 0, 2)
        },
        "charts": {
            "expense_by_category_labels": category_labels,
            "expense_by_category_data": category_data
        },
        "planned_vs_actual": planned_vs_actual,
        "insights": [
             {"id": ins.id, "message": ins.message, "severity": ins.severity, "created_at": ins.created_at} for ins in insights
        ]
    }
