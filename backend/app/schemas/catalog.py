from pydantic import BaseModel
from typing import Optional

# Generic Catalog Schema
class CatalogBase(BaseModel):
    name: str
    is_active: bool = True

class CategoryCreate(CatalogBase):
    description: Optional[str] = None

class Category(CategoryCreate):
    id: int
    class Config:
        from_attributes = True

class BrandCreate(CatalogBase):
    pass

class Brand(BrandCreate):
    id: int
    class Config:
        from_attributes = True

class UnitBase(BaseModel):
    name: str
    abbreviation: str

class UnitCreate(UnitBase):
    pass

class Unit(UnitBase):
    id: int
    class Config:
        from_attributes = True
