from sqlalchemy import Column, Integer, Float, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from datetime import datetime
from app.db.base_class import Base

class Sale(Base):
    __tablename__ = "sales"

    id = Column(Integer, primary_key=True, index=True)
    date = Column(DateTime, default=datetime.utcnow)
    total = Column(Float, default=0.0)
    customer_id = Column(Integer, ForeignKey("customers.id"), nullable=True)
    
    items = relationship("SaleItem", back_populates="sale")
    customer = relationship("Customer")

class SaleItem(Base):
    __tablename__ = "sale_items"

    id = Column(Integer, primary_key=True, index=True)
    sale_id = Column(Integer, ForeignKey("sales.id"))
    product_id = Column(Integer, ForeignKey("products.id"))
    package_id = Column(Integer, ForeignKey("product_packages.id"), nullable=True) # New: Which package was sold
    
    quantity = Column(Integer, default=1) # Quantity of PACKAGES
    price = Column(Float, nullable=False) # Price per PACKAGE snapshot
    
    sale = relationship("Sale", back_populates="items")
    product = relationship("Product")
    package = relationship("ProductPackage")
