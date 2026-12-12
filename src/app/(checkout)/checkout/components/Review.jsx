import { ArrowRight, ChevronLeft, Pencil, ShoppingBag } from 'lucide-react';
import { useRouter } from 'next/navigation';
import React, { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux';
import { clearCart } from '@/app/(store)/redux/Cartslice';
import { placeOrder as saveOrderLocally } from '@/app/(store)/redux/Ordersslice';
import { apiMessage, cancelRazorpayOrder, createRazorpayOrder, loadRazorpay, placeOrder, verifyRazorpayPayment } from '@/lib/storeApi';

// Checkout payment options → backend payment methods
const PAYMENT_METHOD_MAP = { plus: "COD", pro: "NetBanking", enterprise: "UPI", razorpay: "Razorpay" }

function Review({data, setStep, onPlaced}) {
  const { info, shipping, paymentMode } = data;
  const dispatch = useDispatch()
  const cartItems = useSelector((state) => state.cart.cartItems)
  const coupon = useSelector((state) => state.cart.coupon)
  const [placing, setPlacing] = useState(false)
  const [error, setError] = useState("")

  const buildPayload = () => ({
    customer: {
      name: shipping?.fullName || `${info?.firstName || ""} ${info?.lastName || ""}`.trim(),
      email: info?.email,
      phone: shipping?.phone || info?.phone || "",
    },
    shippingAddress: {
      line1: shipping?.address || "",
      line2: shipping?.apartment || "",
      city: shipping?.city || "",
      state: shipping?.state || "",
      pincode: shipping?.pin || "",
      country: shipping?.country || "India",
    },
    items: cartItems.map((item) => ({ product: item.id, quantity: item.Quantity })),
    couponCode: coupon?.code || "",
    paymentMethod: PAYMENT_METHOD_MAP[paymentMode] || "COD",
  })

  const finish = (order) => {
    dispatch(saveOrderLocally({ orderNumber: order.orderNumber, orderId: order._id, total: order.totalAmount }))
    dispatch(clearCart())
    onPlaced?.(order)
    setStep(5)
  }

  // Online payment: our order is created first, then Razorpay's popup takes the payment
  const payWithRazorpay = async (payload) => {
    const ready = await loadRazorpay()
    if (!ready) throw new Error("Could not load Razorpay. Check your internet connection.")

    const rzp = await createRazorpayOrder(payload)

    await new Promise((resolve, reject) => {
      let settled = false
      const checkout = new window.Razorpay({
        key: rzp.keyId,
        amount: rzp.amount,
        currency: rzp.currency,
        order_id: rzp.razorpayOrderId,
        name: "Living Shapes",
        description: `Order ${rzp.order.orderNumber}`,
        prefill: { name: payload.customer.name, email: payload.customer.email, contact: payload.customer.phone },
        notes: { orderNumber: rzp.order.orderNumber },
        theme: { color: "#5c2707" },
        handler: async (response) => {
          settled = true
          try {
            const order = await verifyRazorpayPayment(response)
            finish(order)
            resolve()
          } catch (err) {
            reject(new Error(apiMessage(err, "Payment received but verification failed. Please contact support with your order number " + rzp.order.orderNumber)))
          }
        },
        modal: {
          ondismiss: () => {
            if (settled) return
            settled = true
            cancelRazorpayOrder(rzp.razorpayOrderId, "closed by customer").catch(() => {})
            reject(new Error("Payment was cancelled. You can try again or choose Cash on Delivery."))
          },
        },
      })
      checkout.on("payment.failed", (resp) => {
        // Razorpay lets the customer retry inside the popup; we only record the reason here
        console.warn("Razorpay payment failed:", resp?.error?.description)
      })
      checkout.open()
    })
  }

  const submitOrder = async () => {
    if (!cartItems.length) {
      setError("Your cart is empty")
      return
    }
    setPlacing(true)
    setError("")
    try {
      const payload = buildPayload()
      if (paymentMode === "razorpay") {
        await payWithRazorpay(payload)
      } else {
        finish(await placeOrder(payload))
      }
    } catch (err) {
      setError(apiMessage(err, err?.message || "Could not place your order. Please try again."))
    } finally {
      setPlacing(false)
    }
  }


  
  
  const paymentLabels = {
    razorpay: "Pay Online (Razorpay)",
    plus: "Cash on Delivery",
    pro: "Bank Transfer",
    enterprise: "UPI"
  }

  const router = useRouter()

  return (
    <>
      <div className='w-full max-w-3xl mx-auto pb-3 flex justify-between px-3 items-center font-semibold gap-3' >
        <h4>Review Your Order</h4>
        <div className='flex items-center gap-2 px-3 sm:px-5 py-1 rounded-lg cursor-pointer border shrink-0' onClick={()=> setStep(1)}>
          <Pencil size={12} className='text-[#582501]'/>
          <p className='font-montserrat text-[#582501]'>Edit</p>
        </div>
      </div>
      <div className='w-full max-w-3xl mx-auto space-y-4 rounded-lg border p-4 sm:p-6'>
        <div className='pb-4 border-b flex flex-col gap-1 break-words'>
          <p className='text-lg font-medium pb-2'>Contact Inforamtion</p>
          <p>{info?.email}</p>
          <p>{info?.phone}</p>
        </div>
        <div className='pb-4 border-b flex flex-col gap-1 break-words'>
          <p className='text-lg font-medium pb-2'>Shipping Adress</p>
          <p>{shipping?.fullName}</p>
          <p>{shipping?.address}</p>
          <p>{shipping?.apartment}</p>
          <p>{shipping?.city}, {shipping?.state},{shipping?.pin} </p>
          <p>{shipping?.country}</p>
        </div>
        <div className='pb-4 border-b flex flex-col gap-1'>
          <p className='text-lg font-medium pb-2'>Payment Method</p>
          <p>{paymentLabels[paymentMode] || paymentMode}</p>
          

        </div>

      </div>
      <div className="w-full flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-4 pt-5 px-3 sm:px-8 ">
          <div className="flex items-center justify-center sm:justify-start gap-2 text-[#5c2707] cursor-pointer text-sm pb-5" onClick={() => router.push('/cart')}>
            <ChevronLeft size={16} />
            Return to Cart
          </div>
          <div className="w-full sm:w-auto">
            {error && <p className="text-red-500 text-sm pb-2 text-right">{error}</p>}
            <button
              className="w-full sm:w-auto flex items-center justify-center gap-2 bg-[#5c2707] text-white font-thin font-montserrat px-9 py-3 rounded-lg cursor-pointer disabled:opacity-60"
              type="submit"
              disabled={placing}
              onClick={submitOrder}
            >
              <ShoppingBag size={16}/> {placing ? (paymentMode === "razorpay" ? "Waiting for payment..." : "Placing order...") : (paymentMode === "razorpay" ? "Pay & Place Order" : "Place Order")} <ArrowRight size={16}/> 
            </button>
          </div>
        </div>
    </>
  )
}

export default Review