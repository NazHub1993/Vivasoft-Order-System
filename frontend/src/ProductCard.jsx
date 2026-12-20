import QuantitySelector from './QuantitySelector'
import { useOrder } from './useOrder'

const BUTTON_TEXT = {
    idle: 'Order',
    sending: 'Placing order...',
    done: 'Ordered',
    error: 'Try again',
}

export default function ProductCard({ product }) {
    const { status, orderId, quantity, setQuantity, placeOrder, startNewOrder } =
        useOrder(product.id)

    return (
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-gray-900">{product.name}</h2>
            <p className="mt-1 text-2xl font-bold text-gray-900">৳{product.price}</p>

            <QuantitySelector
                quantity={quantity}
                onChange={setQuantity}
                disabled={status !== 'idle'}
            />

            <button
                onClick={placeOrder}
                disabled={status === 'sending' || status === 'done'}
                className="mt-4 w-full cursor-pointer rounded-lg bg-indigo-600 py-2 font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-gray-400"
            >
                {BUTTON_TEXT[status]}
            </button>

            {status === 'error' && (
                <p className="mt-3 text-sm text-red-600">
                    Could not confirm the order. Trying again is safe.
                </p>
            )}

            {status === 'done' && (
                <div className="mt-3 flex justify-between text-sm">
                    <span className="text-green-700">Order #{orderId} placed</span>
                    <button
                        onClick={startNewOrder}
                        className="cursor-pointer text-indigo-600 hover:underline"
                    >
                        Order again
                    </button>
                </div>
            )}
        </div>
    )
}
