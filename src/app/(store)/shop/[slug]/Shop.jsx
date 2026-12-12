'use client'
import { useEffect, useState } from 'react';
import ProductCard from '../../components/product/ProductCard';
import { ListFilter, ChevronDown, X } from 'lucide-react';
import { getProducts } from '@/lib/storeApi'
import FilterSidebar from '../../components/layout/FilterSidebar';
import { useParams } from 'next/navigation';

function Shop() {
  const {slug} = useParams();
  const [apiData, setapiData] = useState([])
  const [loading, setLoading] = useState(true)
  const [collectionTitle, setCollectionTitle] = useState('')
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [selected, setSelected] = useState('Most relevant')
  const [sortedProducts, setSortedProducts] = useState([]);
  const [FilterShow, setFilterShow] = useState(false) // mobile: default closed
  const [FilteredData, setFilteredData] = useState([])
  const [FinalProducts, setFinalProducts] = useState([]);
  const [priceRange, setPriceRange] = useState({
    min: 0,
    max: 500000
  });
  const maxPrice =
  apiData.length > 0
    ? Math.max(
        ...apiData.map((item) =>
          Number(item.variants[0]?.price || 0)
        )
      )
    : 500000;
  useEffect(() => {
    const Filter = sortedProducts.filter((item) => {
  
      const categoryMatch =
        FilteredData.length === 0 ||
        FilteredData.includes(item.product_type);
  
      const price = Number(item.variants[0]?.price);
  
      const priceMatch =
        price >= priceRange.min &&
        price <= priceRange.max;
  
      return categoryMatch && priceMatch;
    });
  
    setFinalProducts(Filter);
  
  }, [FilteredData, sortedProducts, priceRange]);

  const sortOptions = [,
    'Most relevant',
    'Alphabetically, A-Z',
    'Alphabetically, Z-A',
    'Price, low to high',
    'Price, high to low',
    'Date, old to new',
    'Date, new to old',
  ]
  useEffect(() => {
    const products = [...apiData]

    switch (selected) {
      case "Alphabetically, A-Z":
        products.sort((a, b) => a.title.localeCompare(b.title));
        break;
      case "Alphabetically, Z-A":
        products.sort((a, b) => b.title.localeCompare(a.title));
        break;
      case "Price, low to high":
        products.sort((a, b) =>
          Number(a.variants[0].price) -
          Number(b.variants[0].price)
        )
        break;
      case "Price, high to low":
        products.sort((a, b) =>
          Number(b.variants[0].price) -
          Number(a.variants[0].price)
        )
        break;
      case "Date, old to new":
        products.sort((a, b) =>
          new Date(a.created_at) -
          new Date(b.created_at)
        )
        break;
      case "Date, new to old":
        products.sort((a, b) =>
          new Date(b.created_at) -
          new Date(a.created_at)
        )
        break;
      default:
        break;
    }
    setSortedProducts(products);
  }, [selected, apiData])

  useEffect(() => {
  if(!slug) return;
    setLoading(true)
    getProducts({ collection: slug })
      .then((data) => {
        setapiData(data.products || []);
        setCollectionTitle(data.collection?.title || '');
      })
      .catch((err) => {
        console.log(err)
        setapiData([])
      })
      .finally(() => setLoading(false))
  }, [slug])

 
  useEffect(() => {
    if (FilterShow) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => { document.body.style.overflow = '' }
  }, [FilterShow])

  return (
    <>
      <div className='w-full'>
        <div className='w-[90%] mx-auto mt-[60px]'>

          {collectionTitle && (
            <h1 className='text-2xl md:text-3xl font-thin mb-6'>{collectionTitle}</h1>
          )}
          <div className='w-full flex justify-between items-center'>
            <div className='cursor-pointer flex items-center gap-1.5' onClick={() => setFilterShow(!FilterShow)}>
              <div className='text-md'>Filter</div>
              <div><ListFilter size={13} /></div>
            </div>

            {/* Sort Dropdown */}
            <div className='relative'>
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className='flex items-center gap-2 border border-gray-300 px-4 py-2 rounded text-sm hover:bg-gray-50'
              >
                <span>{selected}</span>
                <ChevronDown size={16} className={`transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} />
              </button>

              {dropdownOpen && (
                <div className='absolute right-0 mt-2 w-56 bg-white border border-gray-300 rounded shadow-lg z-10'>
                  {sortOptions.map((option) => (
                    <div
                      key={option}
                      onClick={() => {
                        setSelected(option)
                        setDropdownOpen(false)
                      }}
                      className={`px-4 py-2.5 text-sm hover:bg-gray-100 cursor-pointer ${selected === option ? 'bg-gray-50 font-semibold' : ''
                        }`}
                    >
                      {option}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className='flex flex-nowrap gap-8'>

            {/* ---------- DESKTOP FILTER (inline, pushes layout) ---------- */}
            <div
              className={`hidden md:block transition-all duration-300 ease-in-out overflow-hidden ${
                FilterShow ? 'w-[20%] opacity-100' : 'w-0 opacity-0'
              }`}
            >
              <FilterSidebar
                Data={apiData}
                setFilteredData={setFilteredData}
                setPriceRange={setPriceRange}
                maxPrice={maxPrice}
              />
            </div>

            {/* ---------- MOBILE FILTER (slide-in drawer) ---------- */}
            {/* Backdrop */}
            <div
              className={`md:hidden fixed inset-0 bg-black/40 z-40 transition-opacity duration-300 ${
                FilterShow ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
              }`}
              onClick={() => setFilterShow(false)}
            />

            {/* Sliding panel */}
            <div
              className={`md:hidden fixed top-0 left-0 h-full w-[80%] max-w-[320px] bg-white z-50 shadow-xl transition-transform duration-300 ease-in-out ${
                FilterShow ? 'translate-x-0' : '-translate-x-full'
              }`}
            >
              <div className='flex justify-between items-center px-4 py-4 border-b border-gray-200'>
                <span className='font-semibold'>Filter</span>
                <button onClick={() => setFilterShow(false)}>
                  <X size={20} />
                </button>
              </div>
              <div className='p-4 overflow-y-auto h-[calc(100%-64px)]'>
                <FilterSidebar
                  Data={apiData}
                  setFilteredData={setFilteredData}
                  setPriceRange={setPriceRange}
                  maxPrice={maxPrice}
                />
              </div>
            </div>

            <div className='grid md:grid-cols-4 grid-cols-2 gap-x-5 mt-8 w-full'>
              {loading && (
                <p className='col-span-full text-center text-gray-500 py-20'>Loading products…</p>
              )}
              {!loading && FinalProducts.length === 0 && (
                <p className='col-span-full text-center text-gray-500 py-20'>No products found.</p>
              )}
              {FinalProducts.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

export default Shop