from pydantic import BaseModel, EmailStr
from typing import List, Optional
from datetime import date, datetime
from models import RoleEnum

# User Schemas
class UserBase(BaseModel):
    name: str
    email: EmailStr
    role: RoleEnum = RoleEnum.EVENT_MANAGER

class UserCreate(UserBase):
    password: str

class UserResponse(UserBase):
    id: int

    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None

# BudgetCategory Schemas
class BudgetCategoryBase(BaseModel):
    category_name: str
    allocated_amount: float

class BudgetCategoryCreate(BudgetCategoryBase):
    pass

class BudgetCategoryResponse(BudgetCategoryBase):
    id: int
    event_id: int

    class Config:
        from_attributes = True

# Income Schemas
class IncomeBase(BaseModel):
    source: str
    amount: float
    date: date

class IncomeCreate(IncomeBase):
    pass

class IncomeResponse(IncomeBase):
    id: int
    event_id: int

    class Config:
        from_attributes = True

# Expense Schemas
class ExpenseBase(BaseModel):
    category: str
    amount: float
    vendor: Optional[str] = None
    receipt_path: Optional[str] = None
    payment_method: Optional[str] = None
    date: date

class ExpenseCreate(ExpenseBase):
    pass

class ExpenseResponse(ExpenseBase):
    id: int
    event_id: int

    class Config:
        from_attributes = True

# AIInsight Schemas
class AIInsightResponse(BaseModel):
    id: int
    event_id: int
    message: str
    severity: str
    created_at: datetime

    class Config:
        from_attributes = True

# Event Schemas
class EventBase(BaseModel):
    name: str
    date: date
    location: str
    category: str
    planned_budget: float
    expected_attendees: int

class EventCreate(EventBase):
    pass

class EventResponse(EventBase):
    id: int
    user_id: int
    budget_categories: List[BudgetCategoryResponse] = []
    incomes: List[IncomeResponse] = []
    expenses: List[ExpenseResponse] = []
    ai_insights: List[AIInsightResponse] = []

    class Config:
        from_attributes = True
