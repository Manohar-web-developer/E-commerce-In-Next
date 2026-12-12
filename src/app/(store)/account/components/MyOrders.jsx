'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useSelector } from 'react-redux'
import { ChevronDown, Package } from 'lucide-react'
import { apiMessage, getMyOrders } from '@/lib/storeApi'
import AccountGate from './AccountGate'

const STATUS = {
  pending: { label: 'Order placed', cls: 'bg-amber-50 text-amber-700' },
  confirmed: { label: 'Confirmed', cls: 'bg-sky-50 text-sky-700' },
  processing: { label: 'Packing', cls: 'bg-violet-50 text-violet-700' },
  shipped: { label: 'Shipped', cls: 'bg-indigo-50 text-indigo-700' },
  delivered: { label: 'Delivered', cls: 'bg-emerald-50 text-emerald-700' },
  cancelled: { label: 'Cancelled', cls: 'bg-rose-50 text-rose-700' },
  returned: { label: 'Returned', cls: 'bg-gray-100 text-gray-600' },
}
const PAYMENT = { pending: 'Payment pending', paid: 'Paid', failed: 'Payment failed', refunded: 'Refunded' }

const inr = (n) => '₹' + Number(n || 0).toLocaleString('en-IN')
const date = (d) => new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })

function OrdersList() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [open, setOpen] = useState(null)

  useEffect(() => {
    getMyOrders()
      .then(setOrders)
      .catch((err) => setError(apiMessage(err, 'Could not load your orders')))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <p className='text-center text-gray-400 py-20'>Loading your orders…</p>
  if (error) return <p className='text-center text-red-500 py-20'>{error}</p>

  if (!orders.length) {
    return (
      <div className='text-center py-20'>
        <Package className='mx-auto text-gray-300' size={40} />
        <p className='mt-3 text-gray-600'>You haven&apos;t placed any orders yet.</p>
        <Link href='/shop/all' className='inline-block mt-5 bg-[#5c2707] text-white px-6 py-3 rounded-lg'>
          Start Shopping
        </Link>
      </div>
    )
  }

  return (
    <div className='space-y-4'>
      {orders.map((o) => {
        const st = STATUS[o.orderStatus] || STATUS.pending
        const isOpen = open === o._id
        return (
          <div key={o._id} className='border rounded-lg overflow-hidden'>
            <button
              onClick={() => setOpen(isOpen ? null : o._id)}
              className='w-full p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3 text-left cursor-pointer hover:bg-[#fbfafa]'
            >
              <div>
                <p className='font-medium'>{o.orderNumber}</p>
                <p className='text-sm text-gray-500'>
                  {date(o.createdAt)} · {o.items.reduce((s, i) => s + i.quantity, 0)} item(s)
                </p>
              </div>
              <div className='flex items-center gap-3'>
                <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${st.cls}`}>{st.label}</span>
                <span className='font-semibold'>{inr(o.totalAmount)}</span>
                <ChevronDown size={16} className={`transition-transform ${isOpen ? 'rotate-180' : ''}`} />
              </div>
            </button>

            {isOpen && (
              <div className='border-t p-4 sm:p-5 bg-[#fbfafa] space-y-4 text-sm'>
                <div className='divide-y'>
                  {o.items.map((i, idx) => (
                    <div key={idx} className='py-2 flex items-center gap-3'>
                      {i.image ? (
                        <img src={i.image} alt='' className='w-12 h-12 object-cover rounded' />
                      ) : (
                        <div className='w-12 h-12 bg-gray-100 rounded' />
                      )}
                      <div className='flex-1'>
                        <p>{i.name}</p>
                        <p className='text-gray-500'>
                          {inr(i.price)} × {i.quantity}
                        </p>
                      </div>
                      <p className='font-medium'>{inr(i.total)}</p>
                    </div>
                  ))}
                </div>
                <div className='grid sm:grid-cols-2 gap-4'>
                  <div>
                    <p className='font-medium mb-1'>Delivery address</p>
                    <p className='text-gray-600'>
                      {[o.shippingAddress?.line1, o.shippingAddress?.line2, o.shippingAddress?.city, o.shippingAddress?.state, o.shippingAddress?.pincode]
                        .filter(Boolean)
                        .join(', ')}
                    </p>
                    {o.trackingNumber && (
                      <p className='mt-2 text-gray-600'>
                        Tracking: {o.courier ? `${o.courier} · ` : ''}
                        {o.trackingNumber}
                      </p>
                    )}
                  </div>
                  <div className='space-y-1'>
                    <div className='flex justify-between'><span>Subtotal</span><span>{inr(o.subtotal)}</span></div>
                    {o.discount > 0 && (
                      <div className='flex justify-between text-green-700'>
                        <span>Discount {o.couponCode && `(${o.couponCode})`}</span><span>− {inr(o.discount)}</span>
                      </div>
                    )}
                    <div className='flex justify-between'><span>Shipping</span><span>{o.shippingCharge ? inr(o.shippingCharge) : 'Free'}</span></div>
                    <div className='flex justify-between font-semibold pt-1 border-t'><span>Total</span><span>{inr(o.totalAmount)}</span></div>
                    <p className='text-gray-500 pt-1'>
                      {o.paymentMethod} · {PAYMENT[o.paymentStatus] || o.paymentStatus}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

export default function MyOrders() {
  const user = useSelector((state) => state.auth.user)
  return (
    <AccountGate>
      <div className='w-[90%] max-w-4xl mx-auto py-14'>
        <div className='flex items-end justify-between pb-6'>
          <div>
            <h1 className='text-2xl font-thin'>My Orders</h1>
            <p className='text-sm text-gray-500'>{user?.email}</p>
          </div>
          <Link href='/account' className='text-sm text-[#5c2707]'>← My Account</Link>
        </div>
        <OrdersList />
      </div>
    </AccountGate>
  )
}
