'use client'
import Link from 'next/link'
import { useDispatch, useSelector } from 'react-redux'
import { Heart, Trash2 } from 'lucide-react'
import { addToWishList } from '../../redux/WishList'
import { addToCart } from '../../redux/Cartslice'

export default function Wishlist() {
  const dispatch = useDispatch()
  const items = useSelector((state) => state.WishList.wishList)

  // WishList items keep price on the item; rebuild the shape addToCart expects
  const toProduct = (item) => ({
    ...item,
    variants: [{ price: item.price, compare_at_price: item.compare_at_price }],
  })

  return (
    <div className='w-[90%] max-w-5xl mx-auto py-14'>
      <div className='flex items-end justify-between pb-6'>
        <h1 className='text-2xl font-thin'>Wishlist</h1>
        <Link href='/account' className='text-sm text-[#5c2707]'>← My Account</Link>
      </div>
      {items.length === 0 ? (
        <div className='text-center py-20'>
          <Heart className='mx-auto text-gray-300' size={40} />
          <p className='mt-3 text-gray-600'>Your wishlist is empty.</p>
          <Link href='/shop/all' className='inline-block mt-5 bg-[#5c2707] text-white px-6 py-3 rounded-lg'>
            Browse Products
          </Link>
        </div>
      ) : (
        <div className='grid grid-cols-2 md:grid-cols-4 gap-5'>
          {items.map((item) => (
            <div key={item.id} className='border rounded-lg overflow-hidden'>
              <Link href={`/products/${item.handle}`}>
                {item.image?.src ? (
                  <img src={item.image.src} alt={item.title} className='w-full aspect-square object-cover' />
                ) : (
                  <div className='w-full aspect-square bg-gray-100' />
                )}
              </Link>
              <div className='p-3 space-y-2'>
                <p className='text-sm line-clamp-2'>{item.title}</p>
                <p className='text-[#9e5635] text-sm font-medium'>Rs. {Number(item.price).toLocaleString('en-IN')}</p>
                <div className='flex gap-2'>
                  <button
                    className='flex-1 bg-[#5c2707] text-white text-xs py-2 rounded cursor-pointer'
                    onClick={() => dispatch(addToCart(toProduct(item)))}
                  >
                    Add To Cart
                  </button>
                  <button
                    className='border px-2 rounded cursor-pointer'
                    title='Remove'
                    onClick={() => dispatch(addToWishList(toProduct(item)))}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
