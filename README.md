# Order System

A small order system with 3 products. Rapid clicks, a slow network or a page refresh never create the same order twice.

**Stack:** React (Vite), Tailwind CSS, FastAPI, Supabase (PostgreSQL)

## How it works

One key represents one order, and the database accepts each key only once.

```mermaid
flowchart TD
    A["User clicks Order"] --> B{"Saved key in localStorage?"}
    B -- No --> C["Create a UUID key and save it with the quantity"]
    B -- Yes --> D["Reuse the saved key and quantity"]
    C --> E["POST /orders"]
    D --> E

    E --> F["FastAPI reads the price from the database"]
    F --> G{"Is the key already in the orders table?"}
    G -- No --> H["Save the new order"]
    G -- Yes --> I["Save nothing and find the original order"]
    H --> J["Return the order"]
    I --> J
    J --> K["Page shows the order number"]
    K --> L["Order again clears the key"]
    L --> A

    E -. "Error or 15 s timeout" .-> M["Page shows Try again"]
    M -- "User clicks" --> D
    R["Page refresh"] --> S{"Saved key in localStorage?"}
    S -- Yes --> D
    S -- No --> T["Show the Order button"]
```

| Situation | What prevents a duplicate |
|---|---|
| Rapid clicks | The button is disabled after the first click, and every click reuses the saved key |
| Slow network | After 15 seconds the user can try again with the same key |
| Page refresh | The saved key is sent again, and the API returns the original order |
| Simultaneous requests | The `UNIQUE` constraint on `idempotency_key` lets only one request save |

The database constraint is the guarantee. The API saves with `ON CONFLICT DO NOTHING`, so it never has to check first and save second.

The key stays in localStorage until the user clicks **Order again**. Clearing it as soon as the order succeeds would let a late click create a second order.

## Project structure

```
backend/
  main.py               API routes
  order_service.py      Order logic
  schemas.py            Request validation
  database.py           Supabase connection
frontend/src/
  App.jsx               Products page
  ProductCard.jsx       One product
  QuantitySelector.jsx  Quantity buttons
  useOrder.js           Key, retry and refresh logic
  api.js                API calls
```

## API

| Method | Path | Purpose |
|---|---|---|
| GET | `/` | Health check |
| GET | `/products` | List products |
| POST | `/orders` | Place an order |

Request body for `POST /orders`:

```json
{
  "idempotency_key": "44444444-4444-4444-8444-444444444444",
  "product_id": 1,
  "quantity": 2
}
```

| Response | Meaning |
|---|---|
| `"duplicate": false` | New order saved |
| `"duplicate": true` | Key already used, original order returned |
| `404` | Product not found |
| `409` | Key already used for a different product or quantity |
| `422` | Invalid input, such as a quantity outside 1 to 10 |

The browser never sends a price. The API reads it from the database.

## Setup

Requires Python 3 and Node.js 22.12 or later.

### 1. Database

Create a Supabase project and run this in the SQL Editor:

```sql
create table products (
  id bigint generated always as identity primary key,
  name text not null unique,
  price numeric(10,2) not null check (price > 0)
);

create table orders (
  id bigint generated always as identity primary key,
  idempotency_key uuid not null unique,
  product_id bigint not null references products(id),
  quantity int not null check (quantity > 0),
  unit_price numeric(10,2) not null,
  created_at timestamptz not null default now()
);

alter table products enable row level security;
alter table orders enable row level security;

grant select on products to service_role;
grant select, insert on orders to service_role;

insert into products (name, price) values
  ('Wireless Mouse', 850),
  ('Mechanical Keyboard', 3200),
  ('USB-C Hub', 1500);
```

### 2. Backend

Create `backend/.env`:

```
SUPABASE_URL=your-project-url
SUPABASE_SECRET_KEY=your-secret-key
```

Run in PowerShell:

```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install fastapi uvicorn supabase python-dotenv
uvicorn main:app --reload
```

The API runs at http://localhost:8000, with interactive docs at http://localhost:8000/docs.

### 3. Frontend

In a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open http://localhost:5173.

## Testing for duplicates

| Test | Steps | Expected result |
|---|---|---|
| Rapid clicks | Click **Order** many times quickly | One new row in `orders` |
| Slow network | Set DevTools > Network to Slow 3G, then order | One new row |
| Refresh | Refresh while "Placing order..." is showing | Same order shown, one new row |
| Repeated request | Send the same body twice at `/docs` | Same order `id`, second has `"duplicate": true` |

Order numbers can skip values because PostgreSQL uses up an ID even when it ignores a duplicate.
