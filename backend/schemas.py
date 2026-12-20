from uuid import UUID
from pydantic import BaseModel,Field

class OrderCreate(BaseModel):
    idempotency_key:UUID
    product_id:int
    quantity: int = Field(default=1, ge=1, le=10)


