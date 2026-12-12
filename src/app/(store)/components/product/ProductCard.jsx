"use client"

import Image from 'next/image';
import Link from 'next/link';
import { useDispatch } from 'react-redux';
import { addToCart } from '../../redux/Cartslice';

function ProductCard({ product }) {
  const dispatch = useDispatch()
  const price = Number(product?.variants?.[0]?.price) || 0
  const compare = Number(product?.variants?.[0]?.compare_at_price) || 0
  const off = compare > price ? Math.round(((compare - price) / compare) * 100) : 0
  const img1 = product?.images?.[0]?.src
  const img2 = product?.images?.[1]?.src

  return (
    <div className="w-full cursor-pointer">

      <div className="overflow-hidden relative group">
        <Link href={`/products/${product.handle}`}>
          {img1 ? (
            <Image
              className="w-full aspect-square object-cover transition-opacity duration-300 group-hover:opacity-0"
              src={img1}
              alt={product.title}
              width={500}
              height={500}
            />
          ) : (
            <div className="w-full aspect-square bg-[#f3efec] flex items-center justify-center text-xs text-gray-400">
              No image
            </div>
          )}
          {img2 && (
            <Image
              className="w-full aspect-square object-cover absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
              src={img2}
              alt={product.title}
              width={500}
              height={500}
            />
          )}

        </Link>

        <button className=" absolute bottom-0 left-0  w-full bg-white  text-black py-3 translate-y-full group-hover:translate-y-0 transition-all cursor-pointer duration-300 " onClick={()=>dispatch(addToCart(product))}>
          Add To Cart
        </button>
      </div>


      <Link href={`/products/${product.handle}`}>
        <div className="py-4 flex flex-col gap-1">
          <h3 className="text-[15px] font-thin">
            {product.title}
          </h3>

          <div className="flex items-center gap-2">
            <span className="text-[#9e5635] font-medium text-[13px]">
              Rs. {price.toLocaleString("en-IN")}
            </span>

            {off > 0 && (
              <span className="line-through text-gray-500 text-[13px]">
                Rs. {compare.toLocaleString("en-IN")}
              </span>
            )}
          </div>

          {off > 0 && <p className="text-black text-[13px]">{off}% OFF</p>}

          <p className="text-[#9e5635] text-[13px] font-thin">
            Prepaid Orders — Get <strong>5%</strong> off with <strong>LIVING5</strong>
          </p>
        </div>
      </Link>
    </div>
  );
}

export default ProductCard;
