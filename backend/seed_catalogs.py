"""
Script to seed initial catalog data (categories, brands, units)
Run this once to populate the database with default values
"""
from app.db.session import SessionLocal
from app.models.catalog import Category, Brand, Unit

def seed_categories():
    db = SessionLocal()
    
    categories = [
        {"name": "Herramientas", "description": "Herramientas manuales y eléctricas"},
        {"name": "Construcción", "description": "Materiales de construcción"},
        {"name": "Plomería", "description": "Tuberías, llaves y accesorios"},
        {"name": "Electricidad", "description": "Cables, enchufes e instalaciones eléctricas"},
        {"name": "Pinturas", "description": "Pinturas, brochas y rodillos"},
    ]
    
    for cat_data in categories:
        existing = db.query(Category).filter(Category.name == cat_data["name"]).first()
        if not existing:
            category = Category(**cat_data)
            db.add(category)
            print(f"✓ Created category: {cat_data['name']}")
        else:
            print(f"- Category already exists: {cat_data['name']}")
    
    db.commit()
    db.close()
    print("\n✅ Categories seeded successfully!")

def seed_units():
    db = SessionLocal()
    
    units = [
        {"name": "Unidad", "abbreviation": "un"},
        {"name": "Caja", "abbreviation": "cj"},
        {"name": "Metro", "abbreviation": "m"},
        {"name": "Litro", "abbreviation": "L"},
        {"name": "Kilogramo", "abbreviation": "kg"},
    ]
    
    for unit_data in units:
        existing = db.query(Unit).filter(Unit.name == unit_data["name"]).first()
        if not existing:
            unit = Unit(**unit_data)
            db.add(unit)
            print(f"✓ Created unit: {unit_data['name']}")
        else:
            print(f"- Unit already exists: {unit_data['name']}")
    
    db.commit()
    db.close()
    print("\n✅ Units seeded successfully!")

if __name__ == "__main__":
    print("🌱 Seeding database with catalog data...\n")
    seed_categories()
    seed_units()
    print("\n🎉 All done!")
