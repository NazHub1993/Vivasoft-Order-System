const API_URL = import.meta.env.DEV ? 'http://localhost:8000' : ''
const TIMEOUT_MS = 15000

export async function getProducts() {
    const response = await fetch(`${API_URL}/products`)
    if (!response.ok) throw new Error('Could not load products')
    return response.json()
}

export async function createOrder({ key, productId, quantity }) {
    const response = await fetch(`${API_URL}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            idempotency_key: key,
            product_id: productId,
            quantity,
        }),
        signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    if (!response.ok) throw new Error('Could not place order')
    return response.json()
}