'use client'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useDispatch, useSelector } from 'react-redux'
import { Heart, LogOut, Package, User } from 'lucide-react'
import { logoutUser } from '../../redux/AuthSlice'
import AccountGate from './AccountGate'

export default function Account() {
  const dispatch = useDispatch()
  const router = useRouter()
  const user = useSelector((state) => state.auth.user)

  const logout = () => {
    dispatch(logoutUser())
    router.push('/')
  }

  return (
    <AccountGate>
      <div className='w-[90%] max-w-4xl mx-auto py-14'>
        <div className='flex items-center gap-4 pb-8 border-b'>
          <div className='w-14 h-14 rounded-full bg-[#f3efec] text-[#5c2707] flex items-center justify-center'>
            <User size={24} />
          </div>
          <div>
            <h1 className='text-2xl font-thin'>Hi, {user?.name}</h1>
            <p className='text-gray-500 text-sm'>{user?.email}</p>
          </div>
        </div>

        <div className='grid sm:grid-cols-3 gap-4 pt-8'>
          <Link href='/account/orders' className='border rounded-lg p-5 hover:border-[#5c2707] transition'>
            <Package className='text-[#5c2707]' />
            <p className='mt-3 font-medium'>My Orders</p>
            <p className='text-sm text-gray-500'>Track and view past orders</p>
          </Link>
          <Link href='/account/wishlist' className='border rounded-lg p-5 hover:border-[#5c2707] transition'>
            <Heart className='text-[#5c2707]' />
            <p className='mt-3 font-medium'>Wishlist</p>
            <p className='text-sm text-gray-500'>Products you saved</p>
          </Link>
          <button onClick={logout} className='border rounded-lg p-5 text-left hover:border-red-400 transition cursor-pointer'>
            <LogOut className='text-red-500' />
            <p className='mt-3 font-medium'>Logout</p>
            <p className='text-sm text-gray-500'>Sign out of this device</p>
          </button>
        </div>
      </div>
    </AccountGate>
  )
}
