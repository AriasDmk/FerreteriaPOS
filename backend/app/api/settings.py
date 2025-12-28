from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.models.settings import StoreSettings
from app.schemas.settings import StoreSettingsCreate, StoreSettingsUpdate, StoreSettings as SettingsSchema

router = APIRouter()

@router.get("/", response_model=SettingsSchema)
def  get_settings(db: Session = Depends(get_db)):
    settings = db.query(StoreSettings).first()
    if not settings:
        # Initialize default settings if none exist
        settings = StoreSettings()
        db.add(settings)
        db.commit()
        db.refresh(settings)
    return settings

@router.put("/", response_model=SettingsSchema)
def update_settings(settings: StoreSettingsUpdate, db: Session = Depends(get_db)):
    db_settings = db.query(StoreSettings).first()
    if not db_settings:
        db_settings = StoreSettings()
        db.add(db_settings)
    
    update_data = settings.dict(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_settings, key, value)
    
    db.commit()
    db.refresh(db_settings)
    return db_settings
