import { Link } from "react-router-dom"
import { MdLocationOn } from "react-icons/md"

export default function ListingItem({ listing }) {
  return (
    <div className="w-full overflow-hidden rounded-lg bg-white shadow-md transition-shadow hover:shadow-lg sm:w-[330px]">
      <Link to={`listing/${listing._id}`}>
        <img src={listing.imageUrls[0] || "https://th.bing.com/th?q=Real+Estate+Houses+for+Sale&w=120&h=120&c=1&rs=1&qlt=70&o=7&cb=1&dpr=1.3&pid=InlineBlock&rm=3&mkt=en-WW&cc=KE&setlang=en&adlt=moderate&t=1&mw=247"}
         alt='listing cover'
          className='h-52 w-full object-cover transition-transform duration-300 hover:scale-105 sm:h-[220px]'
        />
        <div className="p-3 flex flex-col gap-2 w-full">
          <p className="truncate text-lg font-semibold text-slate-700">
            {listing.name}
          </p>
          <div className="flex items-center gap-1">
            <MdLocationOn className="h-6 w-4 text-green-700" />
            <p className="text-sm text-gray-600 truncate w-full">
              {listing.address}
            </p>
          </div>
          <p className="text-sm text-gray-600 line clamp-2">{listing.description}</p>
          <p className="text-slate-500 mt-2 font-semibold ">
            $
            {listing.offer ? listing.
              discountPrice.toLocaleString('en-US') :
              listing.regularPrice.toLocaleString('en-US')}
            {listing.type === 'rent' && '/month'}
          </p>
          <div className="text-slate-700 flex gap-4">
              <div className="font-bold text-xs ">
                {listing.bedrooms > 1 ? `${listing.bedrooms} beds` : `${listing.bedrooms} bed`}
              </div>
              <div className="font-bold text-xs ">
                {listing.bathrooms > 1 ? `${listing.bathrooms} baths` : `${listing.bathrooms} bath`}
              </div>
          </div>
        </div>
      </Link>
    </div>
  )
}
