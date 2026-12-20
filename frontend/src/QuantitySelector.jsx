const MIN = 1
const MAX = 10

const BUTTON_STYLE =
    'h-8 w-8 cursor-pointer rounded-lg border border-gray-300 text-gray-900 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40'

export default function QuantitySelector({ quantity, onChange, disabled }) {
    return (
        <div className="mt-4 flex items-center gap-3">
            <button
                aria-label="Decrease quantity"
                onClick={() => onChange(quantity - 1)}
                disabled={disabled || quantity <= MIN}
                className={BUTTON_STYLE}
            >
                −
            </button>

            <span className="w-6 text-center text-gray-900">{quantity}</span>

            <button
                aria-label="Increase quantity"
                onClick={() => onChange(quantity + 1)}
                disabled={disabled || quantity >= MAX}
                className={BUTTON_STYLE}
            >
                +
            </button>
        </div>
    )
}
