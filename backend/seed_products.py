from app.db.session import SessionLocal
from app.models.product import Product

def seed_products():
    db = SessionLocal()
    try:
        # Check if products exist
        if db.query(Product).count() > 0:
            print("Products already exist. Skipping seed.")
            return

        products = [
            Product(code="HAM001", name="Martillo de Carpintero", price=15.50, stock=50),
            Product(code="DRI001", name="Taladro Inalámbrico 12V", price=85.00, stock=20),
            Product(code="SCR001", name="Juego de Destornilladores", price=12.00, stock=30),
            Product(code="SAW001", name="Sierra de Mano", price=18.75, stock=15),
            Product(code="NPO001", name="Clavos Pulgada y Media (Kg)", price=5.00, stock=100),
            Product(code="PLI001", name="Alicate Universal", price=9.50, stock=40),
            Product(code="TAP001", name="Cinta Métrica 5m", price=7.00, stock=25),
            Product(code="WRE001", name="Llave Inglesa Ajustable", price=14.00, stock=35),
            Product(code="DRI002", name="Brocas para Madera (Set)", price=10.50, stock=50),
            Product(code="GLO001", name="Guantes de Seguridad", price=3.50, stock=200),
        ]

        print(f"Creating {len(products)} products...")
        db.add_all(products)
        db.commit()
        print("Products created successfully.")

    except Exception as e:
        print(f"Error seeding products: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    seed_products()
