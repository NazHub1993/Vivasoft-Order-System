from fastapi import HTTPException
from schemas import OrderCreate
from database import get_db

def place_order(data:OrderCreate):
    db=get_db()
    key=str(data.idempotency_key)

    product=db.table("products").select("price").eq("id",data.product_id).execute().data

    if not product:
        raise HTTPException(404,"product not found")

    row={
        "idempotency_key":key,
        "product_id":data.product_id,
        "quantity":data.quantity,
        "unit_price": product[0]["price"]
    }

    saved=(db.table("orders")
            .upsert(row,on_conflict="idempotency_key",ignore_duplicates=True).execute().data)

    if saved:
        return {"order":saved[0],"duplicate":False}

    order=db.table("orders").select("*").eq("idempotency_key",key).execute().data[0]

    if (order["product_id"], order["quantity"]) != (data.product_id, data.quantity):
        raise HTTPException(409, "This key belongs to a different order")

    return {"order":order,"duplicate":True}
