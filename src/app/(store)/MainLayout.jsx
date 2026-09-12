'use client'
import React from 'react'
import Footer from "./components/layout/Footer";
import Header from "./components/layout/Header";
import { Provider } from 'react-redux';
import { store } from './redux/store';
import CartSlide from './components/CartSlide';
import WishListPopup from './components/WishListPopup';
import SearchPopup from './search/SearchPopup';
import AuthPopup from './components/AuthPopup';

function MainLayout({ children }) {
  return (
    <>
      <Provider store={store}>
        <SearchPopup/>
        <WishListPopup />
        <CartSlide />
        <AuthPopup />
        <Header />
        {children}
        <Footer />
      </Provider>

    </>
  )
}

export default MainLayout