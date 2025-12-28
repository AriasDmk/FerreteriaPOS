import sys
import os
sys.path.append(os.getcwd())

from app.db.session import SessionLocal
from app.models.catalog import Category, Brand, Unit
from app.models.product import Product, ProductPackage
from app.models.customer import Customer
from app.models.sale import Sale, SaleItem
from app.schemas.product import Product as ProductSchema

try:
    db = SessionLocal()
    products = db.query(Product).limit(5).all()
    print(f"Found {len(products)} products")
    for p in products:
        print(f"Product: {p.name}")
        # Try to validate with Pydantic Schema to trigger serialization errors
        s = ProductSchema.model_validate(p)
        print(f"Serialized: {s.name}")
except Exception as e:
    import traceback
    traceback.print_exc()
