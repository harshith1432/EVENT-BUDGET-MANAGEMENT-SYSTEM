from sqlalchemy.orm import Session
import models

def analyze_event_finances(db: Session, event_id: int):
    event = db.query(models.Event).filter(models.Event.id == event_id).first()
    if not event:
        return
    
    # 1. Check overall budget
    incomes = db.query(models.Income).filter(models.Income.event_id == event_id).all()
    expenses = db.query(models.Expense).filter(models.Expense.event_id == event_id).all()
    categories = db.query(models.BudgetCategory).filter(models.BudgetCategory.event_id == event_id).all()

    total_income = sum(i.amount for i in incomes)
    total_expense = sum(e.amount for e in expenses)
    planned_budget = event.planned_budget

    # Clear previous insights to generate fresh ones
    db.query(models.AIInsight).filter(models.AIInsight.event_id == event_id).delete()

    insights = []

    # Overall budget check
    if total_expense > planned_budget:
        insights.append(models.AIInsight(event_id=event_id, message=f"Total expenses (₹{total_expense}) exceed the planned budget (₹{planned_budget}).", severity="error"))
    elif planned_budget > 0 and total_expense > planned_budget * 0.8:
        insights.append(models.AIInsight(event_id=event_id, message=f"Approaching planned budget limit. You have spent {total_expense/planned_budget*100:.1f}%.", severity="warning"))

    # Category level check
    category_expense_map = {}
    for exp in expenses:
        category_expense_map[exp.category] = category_expense_map.get(exp.category, 0) + exp.amount

    for cat in categories:
        spent = category_expense_map.get(cat.category_name, 0)
        if spent > cat.allocated_amount:
             insights.append(models.AIInsight(event_id=event_id, message=f"Overspending in category '{cat.category_name}'. Spent ₹{spent}, Allocated ₹{cat.allocated_amount}.", severity="error"))
        elif cat.allocated_amount > 0 and spent > cat.allocated_amount * 0.9:
             insights.append(models.AIInsight(event_id=event_id, message=f"Nearing limit in category '{cat.category_name}'. Spent ₹{spent} of ₹{cat.allocated_amount}.", severity="warning"))

    # High cost vendor checking (simple logic)
    vendor_expense = {}
    for exp in expenses:
        if exp.vendor:
            vendor_expense[exp.vendor] = vendor_expense.get(exp.vendor, 0) + exp.amount
    
    for vendor, amount in vendor_expense.items():
        if planned_budget > 0 and amount > planned_budget * 0.4:
             insights.append(models.AIInsight(event_id=event_id, message=f"Vendor '{vendor}' accounts for {amount/planned_budget*100:.1f}% of total planned budget. Consider negotiating or finding alternatives.", severity="warning"))

    # Income vs Expense check
    if total_income > 0 and total_expense > total_income:
        insights.append(models.AIInsight(event_id=event_id, message=f"Current expenses (₹{total_expense}) are higher than recorded income (₹{total_income}). You are operating at a deficit.", severity="error"))

    if not insights:
        insights.append(models.AIInsight(event_id=event_id, message="Finances look healthy! You are staying within budget.", severity="info"))

    for insight in insights:
        db.add(insight)
    
    db.commit()
