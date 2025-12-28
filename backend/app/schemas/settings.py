from pydantic import BaseModel
from typing import Optional

class StoreSettingsBase(BaseModel):
    store_name: str
    address: Optional[str] = None
    phone: Optional[str] = None
    tax_id: Optional[str] = None
    tax_rate: float = 0.19
    currency_symbol: str = "$"
    receipt_footer: Optional[str] = None

class StoreSettingsCreate(StoreSettingsBase):
    pass

class StoreSettingsUpdate(StoreSettingsBase):
    pass

class StoreSettings(StoreSettingsBase):
    id: int

    class Config:
        from_attributes = True
