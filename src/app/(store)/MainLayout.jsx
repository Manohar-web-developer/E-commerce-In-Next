'use client'
import React, { useEffect } from 'react'
import Footer from "./components/layout/Footer";
import Header from "./components/layout/Header";
import { Provider } from 'react-redux';
import { store } from './redux/store';
import CartSlide from './components/CartSlide';
import WishListPopup from './components/WishListPopup';
import SearchPopup from './search/SearchPopup';
import AuthPopup from './components/AuthPopup';
import { restoreAuth } from './redux/AuthSlice';

// Restores the logged-in customer from cookies after the first render
function AuthRestorer() {
  useEffect(() => {
    store.dispatch(restoreAuth())
  }, [])
  return null
}

function MainLayout({ children }) {
  return (
    <>
      <Provider store={store}>
        <SearchPopup/>
        <WishListPopup />
        <CartSlide />
        <AuthRestorer />
        <AuthPopup />
        <Header />
        {children}
        <Footer />
      </Provider>

    </>
  )
}

export default MainLayout