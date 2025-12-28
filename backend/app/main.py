from fastapi import FastAPI

from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="Ferreteria POS")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # For development, allow all. In production, specify domain.
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"message": "Sistema POS Ferretería - Backend Operativo"}

from app.api import products, sales, auth, users, stats, customers, settings, catalogs

app.include_router(auth.router)
app.include_router(users.router, prefix="/users", tags=["users"])
app.include_router(products.router, prefix="/products", tags=["products"])
app.include_router(sales.router, prefix="/sales", tags=["sales"])
app.include_router(stats.router, prefix="/stats", tags=["stats"])
app.include_router(customers.router, prefix="/customers", tags=["customers"])
app.include_router(settings.router, prefix="/settings", tags=["settings"])
app.include_router(catalogs.router, prefix="/catalogs", tags=["catalogs"])
