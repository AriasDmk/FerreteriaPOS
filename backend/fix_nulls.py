import sys
import os
from datetime import datetime
sys.path.append(os.getcwd())

from app.db.session import SessionLocal
from app.models.catalog import Category, Brand, Unit
from app.models.product import Product, ProductPackage
from app.models.customer import Customer
from app.models.sale import Sale, SaleItem

try:
    db = SessionLocal()
    products = db.query(Product).all()
    print(f"Checking {len(products)} products for NULLs...")
    
    count = 0
    for p in products:
        dirty = False
        if p.total_sold is None:
            p.total_sold = 0.0
            dirty = True
        if p.cost is None:
            p.cost = 0.0
            dirty = True
        if p.created_at is None:
            p.created_at = datetime.utcnow()
            dirty = True
        if p.updated_at is None:
            p.updated_at = datetime.utcnow()
            dirty = True
            
        if dirty:
            db.add(p)
            count += 1
            
    if count > 0:
        db.commit()
        print(f"Fixed {count} products with NULL values.")
    else:
        print("No NULL values found.")
        
except Exception as e:
    import traceback
    traceback.print_exc()
