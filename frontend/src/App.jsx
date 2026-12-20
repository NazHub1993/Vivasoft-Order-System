import { useEffect, useState } from 'react'
import { getProducts } from './api'
import ProductCard from './ProductCard'

export default function App() {
    const [products, setProducts] = useState([])
    const [message, setMessage] = useState('Loading...')

    useEffect(() => {
        async function loadProducts() {
            try {
                setProducts(await getProducts())
                setMessage('')
            } catch {
                setMessage('Could not load products. Refresh to try again.')
            }
        }

        loadProducts()
    }, [])

    return (
        <main className="min-h-screen bg-gray-50 px-6 py-12">
            <div className="mx-auto max-w-4xl">
                <h1 className="text-3xl font-bold text-gray-900">Products</h1>
                {message && <p className="mt-4 text-gray-600">{message}</p>}

                <div className="mt-8 grid gap-6 sm:grid-cols-3">
                    {products.map((product) => (
                        <ProductCard key={product.id} product={product} />
                    ))}
                </div>
            </div>
        </main>
    )
}
