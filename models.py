from sqlalchemy import Column, Integer, String, Float, ForeignKey, DateTime, Date, Enum as SQLEnum
from sqlalchemy.orm import relationship
from database import Base
import enum
from datetime import datetime

class RoleEnum(str, enum.Enum):
    ADMIN = "admin"
    EVENT_MANAGER = "event_manager"
    FINANCE_TEAM = "finance_team"
    VIEWER = "viewer"

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    email = Column(String, unique=True, index=True)
    password = Column(String)
    role = Column(SQLEnum(RoleEnum), default=RoleEnum.EVENT_MANAGER)

    events = relationship("Event", back_populates="owner")

class Event(Base):
    __tablename__ = "events"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    name = Column(String, index=True)
    date = Column(Date)
    location = Column(String)
    category = Column(String)
    planned_budget = Column(Float)
    expected_attendees = Column(Integer)

    owner = relationship("User", back_populates="events")
    budget_categories = relationship("BudgetCategory", back_populates="event", cascade="all, delete-orphan")
    incomes = relationship("Income", back_populates="event", cascade="all, delete-orphan")
    expenses = relationship("Expense", back_populates="event", cascade="all, delete-orphan")
    ai_insights = relationship("AIInsight", back_populates="event", cascade="all, delete-orphan")

class BudgetCategory(Base):
    __tablename__ = "budget_categories"

    id = Column(Integer, primary_key=True, index=True)
    event_id = Column(Integer, ForeignKey("events.id"))
    category_name = Column(String)
    allocated_amount = Column(Float)

    event = relationship("Event", back_populates="budget_categories")

class Income(Base):
    __tablename__ = "incomes"

    id = Column(Integer, primary_key=True, index=True)
    event_id = Column(Integer, ForeignKey("events.id"))
    source = Column(String)
    amount = Column(Float)
    date = Column(Date)

    event = relationship("Event", back_populates="incomes")

class Expense(Base):
    __tablename__ = "expenses"

    id = Column(Integer, primary_key=True, index=True)
    event_id = Column(Integer, ForeignKey("events.id"))
    category = Column(String)
    amount = Column(Float)
    vendor = Column(String, nullable=True)
    receipt_path = Column(String, nullable=True)
    payment_method = Column(String, nullable=True)
    date = Column(Date)

    event = relationship("Event", back_populates="expenses")

class AIInsight(Base):
    __tablename__ = "ai_insights"

    id = Column(Integer, primary_key=True, index=True)
    event_id = Column(Integer, ForeignKey("events.id"))
    message = Column(String)
    severity = Column(String) # info, warning, error
    created_at = Column(DateTime, default=datetime.utcnow)

    event = relationship("Event", back_populates="ai_insights")
