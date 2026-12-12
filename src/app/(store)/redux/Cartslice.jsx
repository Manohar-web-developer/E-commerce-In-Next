 import { createSlice } from '@reduxjs/toolkit'
import Cookies from 'js-cookie'

const getCartFromCookie = () => {
  const rawCart = Cookies.get("cart")
  try {
    const parsed = JSON.parse(rawCart)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

const getCouponFromCookie = () => {
  try {
    return JSON.parse(Cookies.get("coupon")) || null
  } catch {
    return null
  }
}

const initialState = {
  cartSideBar: false,
  cartItems: getCartFromCookie(),
  coupon: getCouponFromCookie(), // { code, discount } validated by the backend
}

export const CartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {

    addToCart: (state, action) => {
      const product = action.payload
      const addQty = Math.max(1, parseInt(product.qty) || 1)
      state.coupon = null // cart changed → coupon must be re-applied
      Cookies.remove("coupon")
      const checkCart = state.cartItems.filter((v) => v.id === product.id)

      if (checkCart.length == 0) {

        let CartShowData = {
          id: product.id,
          image: product.image ||
            product.images?.[0] ||
            { src: "" },
          title: product.title,
          handle: product.handle,
          compare_at_price: product.variants?.[0]?.compare_at_price || product.compare_at_price || null,
          price: product.variants?.[0]?.price || product?.price,
          sku: product.variants?.[0]?.sku || product.sku || "",
          Quantity: addQty
        }

        state.cartItems = [CartShowData, ...state.cartItems]
        state.cartSideBar = true

        Cookies.set("cart", JSON.stringify(state.cartItems))
      } else {
        let qtyUpdate = state.cartItems.map((v) => {
          if (v.id == product.id) {
            v.Quantity += addQty
            return v
          } else {
            return v
          }
        })

        state.cartItems = [...qtyUpdate]
        state.cartSideBar = true

        Cookies.set("cart", JSON.stringify(state.cartItems))
      }
    },
    increaseQuantity: (state, action) => {
      state.coupon = null
      Cookies.remove("coupon")

      const increaseId = action.payload;
      let qtyUpdate = state.cartItems.map((v) => {
        if(increaseId == v.id){
          v.Quantity++;
          return v
        }else{
          return v
        }
      })
      state.cartItems = [...qtyUpdate]
      state.cartSideBar = true

      Cookies.set("cart", JSON.stringify(state.cartItems))

    },
    decreaseQuantity: (state, action) => {
      state.coupon = null
      Cookies.remove("coupon")
      const decreaseId = action.payload;
      const qtyUpdate = state.cartItems.map((v) => {
        if(decreaseId == v.id){
          
          if(v.Quantity > 1 ){
            v.Quantity--
          }
          return v
        }else{
          return v
        }
      })
      state.cartItems = [...qtyUpdate]
      state.cartSideBar = true

      Cookies.set("cart", JSON.stringify(state.cartItems))

    },
    clearCart: (state) => {
      state.cartItems = []
      state.coupon = null
      Cookies.remove("cart")
      Cookies.remove("coupon")
    },
    setCoupon: (state, action) => {
      state.coupon = action.payload
      if (action.payload) Cookies.set("coupon", JSON.stringify(action.payload))
      else Cookies.remove("coupon")
    },
    toggleCartSideBar: (state) => {
      state.cartSideBar = !state.cartSideBar
    },
    removeCart: (state, action) => {
      state.coupon = null
      Cookies.remove("coupon")
       const removeCartId = action.payload;
        const removeItem = state.cartItems.filter((v) =>  v.id !== removeCartId )
        state.cartItems = [...removeItem]
        state.cartSideBar = true

        Cookies.set("cart", JSON.stringify(state.cartItems))
    }
  },
})

export const { addToCart, toggleCartSideBar, increaseQuantity, decreaseQuantity, removeCart, clearCart, setCoupon } = CartSlice.actions

export default CartSlice.reducer