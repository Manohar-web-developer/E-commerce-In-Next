'use client'
import React, { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Swiper, SwiperSlide } from 'swiper/react'
import { Autoplay, Pagination } from 'swiper/modules'
import 'swiper/css'
import 'swiper/css/pagination'
import deskTopBanner from '../../../assest/Images/WC-Homepage-D_1_2.webp'
import mobileTopBanner from '../../../assest/Images/WC-Homepage-M_1.jpeg'
import { getBanners } from '@/lib/storeApi'

// Default banner shown until admin banners load (or if there are none)
function DefaultBanner() {
  return (
    <div className='relative w-full h-screen'>
      <Image src={deskTopBanner} alt="Home_banner" fill priority className='h-full w-full hidden md:block object-cover' />
      <Image src={mobileTopBanner} alt="Home_banner" fill priority className='h-full w-full block md:hidden object-cover' />
    </div>
  )
}

function Slide({ banner }) {
  const content = (
    <div className='relative w-full h-screen'>
      {/* plain <img>: banners come from the admin uploads */}
      <img src={banner.desktop} alt={banner.title || 'Banner'} className='absolute inset-0 h-full w-full hidden md:block object-cover' />
      <img src={banner.mobile} alt={banner.title || 'Banner'} className='absolute inset-0 h-full w-full block md:hidden object-cover' />
    </div>
  )
  return banner.link ? <Link href={banner.link}>{content}</Link> : content
}

function Banner() {
  const [banners, setBanners] = useState([])

  useEffect(() => {
    getBanners()
      .then((list) => setBanners(list.filter((b) => b.desktop)))
      .catch(() => setBanners([]))
  }, [])

  if (!banners.length) return <DefaultBanner />
  if (banners.length === 1) return <Slide banner={banners[0]} />

  return (
    <Swiper
      modules={[Autoplay, Pagination]}
      autoplay={{ delay: 5000, disableOnInteraction: false }}
      pagination={{ clickable: true }}
      loop
      className='w-full'
    >
      {banners.map((b) => (
        <SwiperSlide key={b.id}>
          <Slide banner={b} />
        </SwiperSlide>
      ))}
    </Swiper>
  )
}

export default Banner
