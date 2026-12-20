from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from schemas import OrderCreate
from database import get_db
from order_service import place_order

app=FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def get_health():
    return {"status":"ok"}



@app.get("/products")
def get_products():
    return get_db().table("products").select("*").order("id").execute().data


@app.post("/orders")
def create_order(data: OrderCreate):
    return place_order(data)
