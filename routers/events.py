from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
import models, schemas, auth
from database import get_db

router = APIRouter(prefix="/api/events", tags=["Events"])

@router.post("/", response_model=schemas.EventResponse)
def create_event(
    event: schemas.EventCreate, 
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.require_role([models.RoleEnum.EVENT_MANAGER, models.RoleEnum.ADMIN]))
):
    new_event = models.Event(**event.model_dump(), user_id=current_user.id)
    db.add(new_event)
    db.commit()
    db.refresh(new_event)
    return new_event

@router.get("/", response_model=List[schemas.EventResponse])
def get_events(
    skip: int = 0, limit: int = 100,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    if current_user.role in [models.RoleEnum.FINANCE_TEAM, models.RoleEnum.ADMIN]:
        events = db.query(models.Event).offset(skip).limit(limit).all()
    else:
        events = db.query(models.Event).filter(models.Event.user_id == current_user.id).offset(skip).limit(limit).all()
    return events

@router.get("/{event_id}", response_model=schemas.EventResponse)
def get_event(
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
    return event

@router.post("/{event_id}/categories", response_model=schemas.BudgetCategoryResponse)
def add_budget_category(
    event_id: int,
    category: schemas.BudgetCategoryCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.require_role([models.RoleEnum.EVENT_MANAGER, models.RoleEnum.ADMIN]))
):
    event = db.query(models.Event).filter(models.Event.id == event_id, models.Event.user_id == current_user.id).first()
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    
    new_category = models.BudgetCategory(**category.model_dump(), event_id=event_id)
    db.add(new_category)
    db.commit()
    db.refresh(new_category)
    return new_category

@router.get("/{event_id}/categories", response_model=List[schemas.BudgetCategoryResponse])
def get_budget_categories(
    event_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    categories = db.query(models.BudgetCategory).filter(models.BudgetCategory.event_id == event_id).all()
    return categories

@router.delete("/{event_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_event(
    event_id: int, 
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.require_role([models.RoleEnum.EVENT_MANAGER, models.RoleEnum.ADMIN]))
):
    event = db.query(models.Event).filter(models.Event.id == event_id, models.Event.user_id == current_user.id).first()
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    db.delete(event)
    db.commit()
    return None
