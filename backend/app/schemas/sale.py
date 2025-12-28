from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime
from .product import Product

class SaleItemBase(BaseModel):
    product_id: int
    quantity: int

class SaleItemCreate(BaseModel):
    product_id: int
    package_id: int
    quantity: int
    price: Optional[float] = None # Override price

class SaleItem(BaseModel):
    id: int
    product_id: int
    package_id: Optional[int] = None
    quantity: int
    price: float

    class Config:
        from_attributes = True

class SaleBase(BaseModel):
    customer_id: Optional[int] = None

class SaleCreate(SaleBase):
    items: List[SaleItemCreate]

class Sale(SaleBase):
    id: int
    date: datetime
    total: float
    items: List[SaleItem]

    class Config:
        from_attributes = True
