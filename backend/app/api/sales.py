from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.db.session import get_db
from app.models.sale import Sale, SaleItem
from app.models.product import Product, ProductPackage
from app.schemas.sale import SaleCreate, Sale as SaleSchema

router = APIRouter()

@router.post("/", response_model=SaleSchema)
def create_sale(sale: SaleCreate, db: Session = Depends(get_db)):
    # Calculate total and verify stock
    total = 0.0
    db_items = []
    
    customer_id = getattr(sale, 'customer_id', None) # Handle customer if schema has it (it should)
    
    # We need to manually handle Sale items creation
    
    for item in sale.items:
        product = db.query(Product).filter(Product.id == item.product_id).first()
        if not product:
            raise HTTPException(status_code=404, detail=f"Producto {item.product_id} no encontrado")
        
        # Determine Package
        package = None
        if item.package_id:
            package = db.query(ProductPackage).filter(ProductPackage.id == item.package_id).first()
        else:
            # Fallback for legacy calls: Try default package
            package = db.query(ProductPackage).filter(ProductPackage.product_id == item.product_id, ProductPackage.is_default == True).first()
            if not package:
                package = db.query(ProductPackage).filter(ProductPackage.product_id == item.product_id).first()
        
        if not package:
             raise HTTPException(status_code=400, detail=f"Producto {product.name} no tiene presentación válida definida")

        # Logic
        deduct_qty = item.quantity * package.factor_to_base
        
        if product.stock < deduct_qty:
            raise HTTPException(status_code=400, detail=f"No hay suficiente stock para {product.name}. Disponibles: {product.stock} (Req: {deduct_qty})")
            
        # Update stock and analytics
        product.stock -= deduct_qty
        product.total_sold += deduct_qty
        
        # Create sale item
        final_price = item.price if item.price is not None else package.price
        subtotal = final_price * item.quantity
        total += subtotal
        
        db_item = SaleItem(
            product_id=product.id,
            package_id=package.id,
            quantity=item.quantity,
            price=final_price
        )
        db_items.append(db_item)

    # Create Sale
    db_sale = Sale(total=total, items=db_items, customer_id=customer_id)
    db.add(db_sale)
    db.commit()
    db.refresh(db_sale)
    return db_sale

@router.get("/", response_model=List[SaleSchema])
def read_sales(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    sales = db.query(Sale).offset(skip).limit(limit).all()
    return sales
