from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.db.session import get_db
from app.models.sale import Sale
from app.models.product import Product
from datetime import datetime, date, time

router = APIRouter()

@router.get("/dashboard-stats")
def get_dashboard_stats(db: Session = Depends(get_db)):
    # Get start of today
    today_start = datetime.combine(date.today(), time.min)
    
    # Sales today
    sales_today_query = db.query(
        func.sum(Sale.total).label("total_amount"),
        func.count(Sale.id).label("total_count")
    ).filter(Sale.date >= today_start).first()
    
    total_sales_amount = sales_today_query.total_amount or 0.0
    total_sales_count = sales_today_query.total_count or 0
    
    # Products with low stock (stock <= min_stock)
    # Note: We need to handle the case where min_stock might be null in DB if migration didn't fill it effectively (though we set default)
    # But SqlAlchemy model has min_stock now.
    low_stock_count = db.query(Product).filter(Product.stock <= Product.min_stock).count()
    
    return {
        "sales_today": total_sales_amount,
        "orders_today": total_sales_count,
        "low_stock_products": low_stock_count
    }
