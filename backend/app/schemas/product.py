from pydantic import BaseModel, model_validator
from typing import Optional, List
from datetime import datetime
from .catalog import Category, Brand, Unit

# --- Product Package Schemas ---
class ProductPackageBase(BaseModel):
    name: str # "Caja x 100"
    sell_unit_id: Optional[int] = None
    factor_to_base: float = 1.0
    price: float
    barcode: Optional[str] = None
    is_default: bool = False
    is_active: bool = True

class ProductPackageCreate(ProductPackageBase):
    pass

class ProductPackageUpdate(ProductPackageBase):
    id: Optional[int] = None

class ProductPackage(ProductPackageBase):
    id: int
    product_id: int
    
    class Config:
        from_attributes = True

# --- Product Schemas ---
class ProductBase(BaseModel):
    sku: Optional[str] = None
    code: Optional[str] = None # Alias for SKU for backward compat
    barcode: Optional[str] = None
    name: str
    spec: Optional[str] = None
    material: Optional[str] = None
    
    category_id: Optional[int] = None
    brand_id: Optional[int] = None
    base_unit_id: Optional[int] = None

    stock: float = 0.0
    min_stock: float = 10.0
    cost: float = 0.0
    
    is_active: bool = True

class ProductCreate(ProductBase):
    price: Optional[float] = None # Backward compatibility field
    packages: List[ProductPackageCreate] = []

class ProductUpdate(BaseModel):
    sku: Optional[str] = None
    barcode: Optional[str] = None
    name: Optional[str] = None
    spec: Optional[str] = None
    material: Optional[str] = None
    category_id: Optional[int] = None
    brand_id: Optional[int] = None
    base_unit_id: Optional[int] = None
    stock: Optional[float] = None
    min_stock: Optional[float] = None
    cost: Optional[float] = None
    is_active: Optional[bool] = None
    packages: Optional[List[ProductPackageUpdate]] = None

class Product(ProductBase):
    id: int
    total_sold: float = 0.0
    created_at: datetime
    updated_at: datetime
    
    # Nested relations
    packages: List[ProductPackage] = []
    category_rel: Optional[Category] = None
    brand_rel: Optional[Brand] = None
    base_unit: Optional[Unit] = None
    
    # Computed fields for frontend compatibility
    price: float = 0.0

    class Config:
        from_attributes = True

    @model_validator(mode='after')
    def compute_price(self):
        if self.price == 0 and self.packages:
            # Find default
            default = next((p for p in self.packages if p.is_default), None)
            if default:
                self.price = default.price
            elif len(self.packages) > 0:
                self.price = self.packages[0].price
        return self
