from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
import models, schemas, auth
from database import get_db
from services.ai_advisor import analyze_event_finances

router = APIRouter(prefix="/api/transactions", tags=["Transactions"])

# Income routes
@router.post("/events/{event_id}/income", response_model=schemas.IncomeResponse)
def add_income(
    event_id: int,
    income: schemas.IncomeCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.require_role([models.RoleEnum.FINANCE_TEAM, models.RoleEnum.ADMIN]))
):
    event = db.query(models.Event).filter(models.Event.id == event_id).first()
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
        
    new_income = models.Income(**income.model_dump(), event_id=event_id)
    db.add(new_income)
    db.commit()
    db.refresh(new_income)
    
    # Analyze finances after income change
    analyze_event_finances(db, event_id)
    
    return new_income

@router.get("/events/{event_id}/income", response_model=List[schemas.IncomeResponse])
def get_incomes(
    event_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    incomes = db.query(models.Income).filter(models.Income.event_id == event_id).all()
    return incomes

@router.delete("/events/{event_id}/income/{income_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_income(
    event_id: int,
    income_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.require_role([models.RoleEnum.FINANCE_TEAM, models.RoleEnum.ADMIN]))
):
    event = db.query(models.Event).filter(models.Event.id == event_id).first()
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    
    income = db.query(models.Income).filter(models.Income.id == income_id, models.Income.event_id == event_id).first()
    if not income:
         raise HTTPException(status_code=404, detail="Income not found")
         
    db.delete(income)
    db.commit()
    analyze_event_finances(db, event_id)
    return None

# Expense routes
@router.post("/events/{event_id}/expenses", response_model=schemas.ExpenseResponse)
def add_expense(
    event_id: int,
    expense: schemas.ExpenseCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.require_role([models.RoleEnum.FINANCE_TEAM, models.RoleEnum.ADMIN]))
):
    event = db.query(models.Event).filter(models.Event.id == event_id).first()
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
        
    new_expense = models.Expense(**expense.model_dump(), event_id=event_id)
    db.add(new_expense)
    db.commit()
    db.refresh(new_expense)

    # Analyze finances after expense change
    analyze_event_finances(db, event_id)
    
    return new_expense

@router.get("/events/{event_id}/expenses", response_model=List[schemas.ExpenseResponse])
def get_expenses(
    event_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    expenses = db.query(models.Expense).filter(models.Expense.event_id == event_id).all()
    return expenses

@router.delete("/events/{event_id}/expenses/{expense_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_expense(
    event_id: int,
    expense_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.require_role([models.RoleEnum.FINANCE_TEAM, models.RoleEnum.ADMIN]))
):
    event = db.query(models.Event).filter(models.Event.id == event_id).first()
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    
    expense = db.query(models.Expense).filter(models.Expense.id == expense_id, models.Expense.event_id == event_id).first()
    if not expense:
         raise HTTPException(status_code=404, detail="Expense not found")
         
    db.delete(expense)
    db.commit()
    analyze_event_finances(db, event_id)
    return None
