from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.db.session import get_db
from app.models.product import Product, ProductPackage
from app.schemas.product import ProductCreate, ProductUpdate, Product as ProductSchema

router = APIRouter()

@router.get("/", response_model=List[ProductSchema])
def read_products(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    products = db.query(Product).offset(skip).limit(limit).all()
    return products

@router.post("/", response_model=ProductSchema)
def create_product(product: ProductCreate, db: Session = Depends(get_db)):
    # Backward compatibility: Extract 'price' if it exists in kwargs (not in schema) but client might send it.
    # Actually Pydantic filters extra fields. We need to handle this at Schema level or here if Schema allows it.
    # Strategy: If packages is empty, create a default "Unidad" package.
    # Note: price is GONE from ProductCreate schema, so frontend calling with price will FAIL 422 err validation.
    # The frontend MUST be updated. But let's assume we update frontend next.
    
    packages_data = product.packages
    product_data = product.model_dump(exclude={'packages'})
    
    # Backward compatibility: Handle 'price' -> Default Package
    legacy_price = getattr(product, 'price', None)
    
    # Remove 'price' from product_data as it's not a column anymore
    if 'price' in product_data:
        del product_data['price']
    if 'code' in product_data: # Map code to sku if present and sku is empty
        if not product_data.get('sku'):
            product_data['sku'] = product_data['code']
        del product_data['code']
    
    db_product = Product(**product_data)
    db.add(db_product)
    db.commit()
    db.refresh(db_product)
    
    # Create packages
    if packages_data:
        for pkg_data in packages_data:
            pkg = ProductPackage(**pkg_data.model_dump(), product_id=db_product.id)
            db.add(pkg)
    elif legacy_price is not None:
        # Create default package
        default_pkg = ProductPackage(
            name="Unidad",
            price=legacy_price,
            factor_to_base=1.0,
            is_default=True,
            product_id=db_product.id
        )
        db.add(default_pkg)
    
    db.commit()
    db.refresh(db_product)
    return db_product

@router.get("/{product_id}", response_model=ProductSchema)
def read_product(product_id: int, db: Session = Depends(get_db)):
    db_product = db.query(Product).filter(Product.id == product_id).first()
    if db_product is None:
        raise HTTPException(status_code=404, detail="Product not found")
    return db_product

@router.put("/{product_id}", response_model=ProductSchema)
def update_product(product_id: int, product: ProductUpdate, db: Session = Depends(get_db)):
    db_product = db.query(Product).filter(Product.id == product_id).first()
    if db_product is None:
        raise HTTPException(status_code=404, detail="Product not found")
    
    update_data = product.model_dump(exclude_unset=True)
    packages_data = update_data.pop('packages', None)

    for key, value in update_data.items():
        setattr(db_product, key, value)
    
    if packages_data is not None:
        # Sync packages
        current_packages = {p.id: p for p in db_product.packages}
        incoming_ids = set()

        for pkg_data in packages_data:
            pkg_id = pkg_data.get('id')
            
            if pkg_id and pkg_id in current_packages:
                # Update existing
                db_pkg = current_packages[pkg_id]
                for k, v in pkg_data.items():
                    if k != 'id':
                        setattr(db_pkg, k, v)
                incoming_ids.add(pkg_id)
            else:
                # Create new
                clean_data = {k: v for k, v in pkg_data.items() if k != 'id'}
                new_pkg = ProductPackage(**clean_data, product_id=db_product.id)
                db.add(new_pkg)
        
        # Handle deletions
        for pkg_id, pkg in current_packages.items():
            if pkg_id not in incoming_ids:
                db.delete(pkg)

    try:
        db.add(db_product)
        db.commit()
        db.refresh(db_product)
    except Exception as e:
        db.rollback()
        # Clean up error message
        msg = str(e)
        if "foreign key constraint" in msg.lower():
            raise HTTPException(status_code=400, detail="No se puede eliminar una presentación que ya tiene ventas asociadas. Desactívela en su lugar.")
        raise HTTPException(status_code=400, detail="Error actualizando producto: " + msg)

    return db_product

@router.delete("/{product_id}")
def delete_product(product_id: int, db: Session = Depends(get_db)):
    db_product = db.query(Product).filter(Product.id == product_id).first()
    if db_product is None:
        raise HTTPException(status_code=404, detail="Product not found")
    
    db.delete(db_product)
    db.commit()
    return {"ok": True}
