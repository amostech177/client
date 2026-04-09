import { useEffect, useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import ListingItem from '../components/ListingItem';

const sortCombos = ['regularPrice_desc', 'regularPrice_asc', 'createdAt_desc', 'createdAt_asc']

function parseSidebarFromSearch(search) {
  const urlParams = new URLSearchParams(search);

  const searchTermFromUrl = urlParams.get('searchTerm');
  const typeFromUrl = urlParams.get('type');
  const parkingFromUrl = urlParams.get('parking');
  const furnishedFromUrl = urlParams.get('furnished');
  const offerFromUrl = urlParams.get('offer');
  const sortFromUrl = urlParams.get('sort');
  const orderFromUrl = urlParams.get('order');

  let sortVal = sortFromUrl === 'created_at' ? 'createdAt' : sortFromUrl
  let orderVal = orderFromUrl || 'desc'

  if (
    searchTermFromUrl ||
    typeFromUrl ||
    parkingFromUrl ||
    furnishedFromUrl ||
    offerFromUrl ||
    sortFromUrl ||
    orderFromUrl
  ) {
    if (!sortCombos.includes(`${sortVal || 'createdAt'}_${orderVal}`)) {
      sortVal = 'createdAt'
      orderVal = 'desc'
    }
    return {
      searchTerm: searchTermFromUrl || '',
      type: typeFromUrl || 'all',
      parking: parkingFromUrl === 'true' ? true : false,
      furnished: furnishedFromUrl === 'true' ? true : false,
      offer: offerFromUrl === 'true' ? true : false,
      sort: sortVal || 'createdAt',
      order: orderVal,
    };
  }

  return {
    searchTerm: '',
    type: 'all',
    parking: false,
    furnished: false,
    offer: false,
    sort: 'createdAt',
    order: 'desc',
  };
}

export default function Search() {
  const { search } = useLocation();
  return <SearchForm key={search} />;
}

function SearchForm() {
  const navigate = useNavigate()
  const location = useLocation();
  const [sidebardata, setSidebardata] = useState(() =>
    parseSidebarFromSearch(location.search)
  )

  const [loading, setLoading] = useState(false);
  const [listings, setListings] = useState([]);
  const [showMore, setShowMore] = useState(false)


  useEffect(() => {
    const urlParams = new URLSearchParams(location.search);

    const fetchListings = async () => {
      setLoading(true);
      setShowMore(false);
      const fetchParams = new URLSearchParams(urlParams)
      if (fetchParams.get('sort') === 'created_at') {
        fetchParams.set('sort', 'createdAt')
      }
      const fs = fetchParams.get('sort') || 'createdAt'
      const fo = fetchParams.get('order') || 'desc'
      if (!sortCombos.includes(`${fs}_${fo}`)) {
        fetchParams.set('sort', 'createdAt')
        fetchParams.set('order', 'desc')
      }
      const searchQuery = fetchParams.toString()
      try {
        const res = await fetch(`/api/listing/get?${searchQuery}`);
        const data = await res.json();
        if(data.length >8) {
          setShowMore(true);
        } else {
           setShowMore(false);
        }
        setListings(Array.isArray(data) ? data : []);
      } catch {
        setListings([]);
      }
      setLoading(false);
    }

    fetchListings();

  }, [location.search]);

  const handleChange = (e) => {
    if (e.target.id === 'all' || e.target.id === 'rent' || e.target.id === 'sale') {
      setSidebardata({ ...sidebardata, type: e.target.id })
    }

    if (e.target.id === 'searchTerm') {
      setSidebardata({ ...sidebardata, searchTerm: e.target.value })
    }

    if (e.target.id === 'parking' || e.target.id === 'furnished' || e.target.id === 'offer') {
      setSidebardata({ ...sidebardata, [e.target.id]: e.target.checked })
    }

    if (e.target.id === 'sort_order') {
      const sort = e.target.value.split('_')[0] || 'createdAt'
      const order = e.target.value.split('_')[1] || 'desc'
      setSidebardata({ ...sidebardata, sort, order });
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const urlParams = new URLSearchParams()
    urlParams.set('searchTerm', sidebardata.searchTerm)
    urlParams.set('type', sidebardata.type)
    urlParams.set('parking', sidebardata.parking)
    urlParams.set('furnished', sidebardata.furnished)
    urlParams.set('offer', sidebardata.offer)
    urlParams.set('sort', sidebardata.sort)
    urlParams.set('order', sidebardata.order)
    const searchQuery = urlParams.toString()
    navigate(`/search?${searchQuery}`);
  }

  const onShowMoreClick = async () => {
    const numberofListings = listings.length;
    const startIndex = numberofListings;
    const urlParams = new URLSearchParams(location.search)
    urlParams.set('startIndex', startIndex);
    const searchQuery = urlParams.toString();
    const res = await fetch(`/api/listing/get?${searchQuery}`) 
    const data = await res.json();
    if (data.length < 9) {
       setShowMore(false)
    }
    setListings([...listings, ...data])
   
  }


  const sortSelectValue = sortCombos.includes(`${sidebardata.sort}_${sidebardata.order}`)
    ? `${sidebardata.sort}_${sidebardata.order}`
    : 'createdAt_desc'

  return (
    <div className='flex flex-col md:flex-row'>
      <div className='border-b-2 px-4 py-6 sm:px-6 sm:py-7 md:min-h-screen md:border-r-2 md:border-b-0'>

        <form onSubmit={handleSubmit} className='flex flex-col gap-6 sm:gap-8'>
          <div className='flex flex-col gap-2 sm:flex-row sm:items-center'>
            <label className='shrink-0 font-semibold sm:whitespace-nowrap'>Search Term:</label>

            <input type='text'
              id='searchTerm'
              placeholder='Search...'
              className='min-h-11 w-full rounded-lg border p-3 text-base sm:text-sm'
              value={sidebardata.searchTerm}
              onChange={handleChange}
            />
          </div>

          <div className='flex gap-2 flex-wrap items-center'>

            <label className='font-semibold'>Type:</label>
            <div className='flex gap-2'>
              <input type='checkbox' id='all' className='w-5'
                onChange={handleChange}
                checked={sidebardata.type === 'all'}
              />
              <span>Rent & Sale</span>
            </div>

            <div className='flex gap-6'>
              <div className='flex gap-2'>
                <input type='checkbox' id='rent' className='w-5'
                  onChange={handleChange}
                  checked={sidebardata.type === 'rent'}
                />
                <span>Rent</span>
              </div>

              <div className='flex gap-2'>
                <input type='checkbox' id='sale' className='w-5'
                  onChange={handleChange}
                  checked={sidebardata.type === 'sale'}
                />
                <span>Sale</span>
              </div>
            </div>
          </div>

          <div className='flex gap-2 flex-wrap items-center'>
            <div className='flex gap-2'>
              <input type='checkbox' id='offer' className='w-5'
                onChange={handleChange}
                checked={sidebardata.offer}
              />
              <span>Offer</span>
            </div>
          </div>

          <div className='flex gap-2 flex-wrap items-center'>
            <label className='font-semibold'>Amenities:</label>
            <div className='flex gap-2'>
              <input type='checkbox' id='parking' className='w-5'
                onChange={handleChange}
                checked={sidebardata.parking}
              />
              <span>Parking</span>
            </div>
          </div>

          <div className='flex gap-2 flex-wrap items-center'>
            <div className='flex gap-2'>
              <input type='checkbox' id='furnished' className='w-5'
                onChange={handleChange}
                checked={sidebardata.furnished}
              />
              <span>Furnished</span>
            </div>

          </div>

          <div className='flex items-center gap-2'>
            <label className='font-semibold'>Sort:</label>
            <select
              onChange={handleChange}
              value={sortSelectValue}
              id='sort_order'
              className='border rounded-lg p-3'>
              <option value='regularPrice_desc'>Price high to low</option>
              <option value='regularPrice_asc'>Price low to high</option>
              <option value='createdAt_desc'>Latest</option>
              <option value='createdAt_asc'>Oldest</option>
            </select>
          </div>
          <button type='submit' className='min-h-11 rounded-lg bg-slate-700 p-3 text-base font-semibold uppercase text-white hover:opacity-95 sm:text-sm'>SEARCH</button>
        </form>
      </div>

      <div className='min-w-0 flex-1'>
        <h1 className='mt-4 border-b px-4 py-3 text-2xl font-semibold text-slate-700 sm:mt-5 sm:px-6 sm:text-3xl'>Listing Results:</h1>

        <div className='flex flex-wrap gap-4 px-4 py-6 sm:px-7 sm:py-7'>
          {!loading && listings.length === 0 && (
            <p className='text-xl text-slate-700'>No listings found!</p>
          )}

          {loading &&
            (<p className='text-slate-600 text-center'>
              Loading...
            </p>
            )}

          {!loading && listings && 
          listings.map((listing) => <ListingItem key={listing.id} listing={listing} />)}
          {showMore && (
            <button
              onClick={onShowMoreClick}
                className='text-green-700 hover:underline p-7 text-center w-full'
              >
                Show more
            </button>
          )}

       </div>
      </div>
    </div>
  )
}
