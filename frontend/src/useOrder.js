import { useEffect, useState } from 'react'
import { createOrder } from './api'

// The saved order looks like: { key: 'uuid', quantity: 2 }
function readSavedOrder(storageKey) {
    return JSON.parse(localStorage.getItem(storageKey))
}

// status: 'idle' → 'sending' → 'done' or 'error'
export function useOrder(productId) {
    const storageKey = `order-${productId}`

    // A saved order means it was started before the page refreshed
    const [status, setStatus] = useState(() =>
        readSavedOrder(storageKey) ? 'sending' : 'idle',
    )
    const [quantity, setQuantity] = useState(
        () => readSavedOrder(storageKey)?.quantity ?? 1,
    )
    const [orderId, setOrderId] = useState(null)

    useEffect(() => {
        if (status !== 'sending') return

        async function sendOrder() {
            try {
                const saved = readSavedOrder(storageKey)
                const { order } = await createOrder({ ...saved, productId })
                setOrderId(order.id)
                setQuantity(order.quantity)
                setStatus('done')
            } catch {
                setStatus('error')
            }
        }

        sendOrder()
    }, [status, storageKey, productId])

    function placeOrder() {
        // Save the key and quantity only if this order is new
        if (!readSavedOrder(storageKey)) {
            const newOrder = { key: crypto.randomUUID(), quantity }
            localStorage.setItem(storageKey, JSON.stringify(newOrder))
        }
        setStatus('sending')
    }

    function startNewOrder() {
        localStorage.removeItem(storageKey)
        setQuantity(1)
        setStatus('idle')
    }

    return { status, orderId, quantity, setQuantity, placeOrder, startNewOrder }
}