'use client'
import { store } from '@/app/(store)/redux/store'
import React, { useEffect } from 'react'
import AuthPopup from '@/app/(store)/components/AuthPopup'
import { restoreAuth } from '@/app/(store)/redux/AuthSlice'
import { Provider } from 'react-redux'
import MainLayout from './MainLayout'
import Header from './components/Header'

function AuthRestorer() {
    useEffect(() => {
        store.dispatch(restoreAuth())
    }, [])
    return null
}

export default function ParentRoot({ children }) {
    return (
        <>
        <Provider store={store}>
        <AuthRestorer />
        <AuthPopup />
        <Header />
        

            {children}
        
        </Provider>
        </>
    )
}
