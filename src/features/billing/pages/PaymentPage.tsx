import { useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'

/**
 * PaymentPage — Legacy route handler for checkout action `/bill/:orderId/pay`.
 * Gracefully transparent redirects payments to the integrated receipt view.
 */
export default function PaymentPage() {
  const { orderId } = useParams<{ orderId: string }>()
  const navigate = useNavigate()

  useEffect(() => {
    if (orderId) {
      navigate(`/bill/${orderId}`, { replace: true })
    } else {
      navigate('/tables', { replace: true })
    }
  }, [orderId, navigate])

  return (
    <div className="w-screen h-screen bg-black flex items-center justify-center text-white font-bold uppercase tracking-widest select-none">
      REDIRECTING REGISTRATION TRANSACTION CHECKOUT...
    </div>
  )
}
