from sqlalchemy import Column, Integer, String, Float, Boolean, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from datetime import datetime
from app.db.base_class import Base

class Product(Base):
    __tablename__ = "products"

    id = Column(Integer, primary_key=True, index=True)
    
    # Core Identification
    sku = Column(String, unique=True, index=True, nullable=True)
    barcode = Column(String, index=True, nullable=True) # EAN/UPC Global
    name = Column(String, index=True, nullable=False)
    spec = Column(String, nullable=True) # 2", calibre 14...
    material = Column(String, nullable=True)
    
    # Foreign Keys to Catalogs
    category_id = Column(Integer, ForeignKey("categories.id"), nullable=True)
    brand_id = Column(Integer, ForeignKey("brands.id"), nullable=True)
    base_unit_id = Column(Integer, ForeignKey("units.id"), nullable=True)

    # Inventory (Base Units)
    stock = Column(Float, default=0.0)
    min_stock = Column(Float, default=10.0)
    cost = Column(Float, default=0.0) # Cost per base unit
    
    # Analytics
    total_sold = Column(Float, default=0.0) # In base units
    
    # Status
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    category_rel = relationship("Category")
    brand_rel = relationship("Brand")
    base_unit = relationship("Unit")
    packages = relationship("ProductPackage", back_populates="product", cascade="all, delete-orphan")


class ProductPackage(Base):
    __tablename__ = "product_packages"

    id = Column(Integer, primary_key=True, index=True)
    product_id = Column(Integer, ForeignKey("products.id"), nullable=False)
    
    name = Column(String, nullable=False) # "Caja x 100", "Unidad"
    sell_unit_id = Column(Integer, ForeignKey("units.id"), nullable=True)
    
    factor_to_base = Column(Float, default=1.0, nullable=False) # Multiplier
    price = Column(Float, default=0.0, nullable=False) # Sell Price
    barcode = Column(String, index=True, nullable=True) # Specific package barcode
    
    is_default = Column(Boolean, default=False)
    is_active = Column(Boolean, default=True)

    product = relationship("Product", back_populates="packages")
    sell_unit = relationship("Unit")
