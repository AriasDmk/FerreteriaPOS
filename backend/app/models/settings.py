from sqlalchemy import Column, Integer, String, Float
from app.db.base_class import Base

class StoreSettings(Base):
    __tablename__ = "store_settings"

    id = Column(Integer, primary_key=True, index=True)
    store_name = Column(String, default="Mi Ferretería")
    address = Column(String, nullable=True)
    phone = Column(String, nullable=True)
    tax_id = Column(String, nullable=True) # NIT/RUT
    tax_rate = Column(Float, default=0.19) # 19% IVA default
    currency_symbol = Column(String, default="$")
    receipt_footer = Column(String, default="¡Gracias por su compra!")
