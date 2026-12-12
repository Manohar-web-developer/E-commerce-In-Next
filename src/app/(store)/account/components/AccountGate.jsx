'use client'
import { useDispatch, useSelector } from 'react-redux'
import { openAuthModal } from '../../redux/AuthSlice'

// Shows children only for logged-in customers, otherwise a sign-in prompt
export default function AccountGate({ children }) {
  const dispatch = useDispatch()
  const { isAuthenticated, authChecked } = useSelector((state) => state.auth)

  if (!authChecked) {
    return <div className='w-[90%] mx-auto py-32 text-center text-gray-400'>Loading…</div>
  }

  if (!isAuthenticated) {
    return (
      <div className='w-[90%] max-w-md mx-auto py-28 text-center'>
        <h1 className='text-2xl font-thin'>Please sign in</h1>
        <p className='text-gray-500 mt-2 text-sm'>Sign in to see your account and orders.</p>
        <div className='mt-6 flex gap-3 justify-center'>
          <button
            className='bg-[#5c2707] text-white px-6 py-3 rounded-lg cursor-pointer'
            onClick={() => dispatch(openAuthModal('login'))}
          >
            Sign In
          </button>
          <button
            className='border border-[#5c2707] text-[#5c2707] px-6 py-3 rounded-lg cursor-pointer'
            onClick={() => dispatch(openAuthModal('register'))}
          >
            Create Account
          </button>
        </div>
      </div>
    )
  }

  return children
}
