import { useEffect, useState } from "react"
import { useParams } from "react-router-dom"
import { Swiper, SwiperSlide } from 'swiper/react';
import SwiperCore from 'swiper';
import { useSelector } from 'react-redux';
import { Navigation } from 'swiper/modules';
import 'swiper/css/bundle';
import {
  FaBed, FaBath, FaParking,
  FaCouch, FaLink, FaCheck,
  FaMapMarkerAlt, FaTag
} from 'react-icons/fa';

export default function Listing() {
  SwiperCore.use([Navigation]);
  const params = useParams();
  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [copied, setCopied] = useState(false);
  const [contact, setContact] = useState(false);
  const [landlord, setLandlord] = useState(null);
  const [message, setMessage] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [messageLoading, setMessageLoading] = useState(false);
  const [messageError, setMessageError] = useState(null);
  const { currentUser } = useSelector((state) => state.user);
  
  useEffect(() => {
    const fetchListing = async () => {
      try {
        setLoading(true);
        const res = await fetch(`/api/listing/get/${params.listingId}`);
        const data = await res.json();
        if (data.success === false) {
          setError(true);
          setLoading(false);
          return;
        }
        setListing(data);
        setLoading(false);
      } catch {
        setError(true);
        setLoading(false);
      }
    };

    fetchListing();
  }, [params.listingId])

  useEffect(() => {
    const fetchLandlord = async () => {
      if (!listing?.userRef) return;
      try {
        const res = await fetch(`/api/user/${listing.userRef}`);
        const data = await res.json();
        setLandlord(data);
      } catch (error) {
        console.log(error);
      }
    };
    if (listing?.userRef) {
      fetchLandlord();
    }
  }, [listing?.userRef]);

  const onChange = (e) => {
    setMessage(e.target.value);
  };

  const handleSend = () => {
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setMessage('');
    setMessageError(null);
  };

  const handleSubmitMessage = async () => {
    if (!message.trim()) return
    
    setMessageLoading(true)
    setMessageError(null)
    
    try {
      const res = await fetch('/api/message/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          recipientId: listing.userRef,
          listingId: listing._id,
          listingName: listing.name,
          message: message,
        }),
      })
      
      const data = await res.json()
      
      if (data.success === false) {
        setMessageError(data.message)
        setMessageLoading(false)
        return
      }
      
      setShowModal(false)
      setMessage('')
      alert('Message sent successfully!')
    } catch (error) {
      setMessageError('Failed to send message. Please try again.')
      console.log(error)
    }
    setMessageLoading(false)
  };

  return (
    <main>
      {loading && <p className='text-center my-7 text-2xl'>Loading...</p>}
      {error && <p className='text-center my-7 text-2xl'>Something went wrong!</p>}
      {listing && !loading && !error && (
        <>
          <Swiper navigation>
            {listing.imageUrls.map((url) => (
              <SwiperSlide key={url}>
                <div
                  className='h-52 sm:h-72 md:h-96 lg:h-[550px]'
                  style={{
                    backgroundImage: `url(${url})`,
                    backgroundPosition: 'center',
                    backgroundRepeat: 'no-repeat',
                    backgroundSize: 'cover',
                  }}
                ></div>
              </SwiperSlide>
            ))}
          </Swiper>

          <div className='fixed top-20 right-3 z-10 flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border bg-white shadow-lg transition-shadow duration-300 hover:shadow-2xl sm:top-[13%] sm:right-[2%]'
            onClick={() => {
              navigator.clipboard.writeText(window.location.href);
              setCopied(true);
              setTimeout(() => setCopied(false), 2000);
            }}
          >
            {copied ? (
              <FaCheck className='text-green-600 text-lg' />
            ) : (
              <FaLink className='text-gray-600 text-lg' />
            )}
          </div>

          <div className='mx-auto my-6 flex max-w-4xl flex-col gap-6 px-4 py-2 sm:my-7 sm:p-3'>
            <div className='flex flex-col gap-2'>
              <p className='text-xl font-semibold text-slate-800 sm:text-2xl'>
                {listing.name} - ${listing.offer
                  ? (listing.discountPrice || 0).toLocaleString('en-US')
                  : (listing.regularPrice || 0).toLocaleString('en-US')}
                {listing.type === 'rent' && ' / month'}
              </p>
              <p className='flex items-center gap-2 text-sm text-gray-600'>
                <FaMapMarkerAlt className='text-red-500' /> {listing.address}
              </p>
            </div>

            <div className='flex gap-4'>
              <button type='button' className={`px-6 py-2 rounded-lg font-semibold text-white uppercase transition-all duration-200 ${listing.type === 'sell' ? 'bg-red-600 hover:bg-red-700' : 'bg-slate-700 hover:bg-slate-800'
                }`}>
                {listing.type === 'sell' ? 'For Sale' : 'For Rent'}
              </button>
              {listing.offer && (
                <button type='button' className='px-6 py-2 rounded-lg font-semibold bg-green-600 text-white hover:bg-green-700 transition-all duration-200'>
                  <FaTag className='inline mr-2' />${((listing.regularPrice - listing.discountPrice) || 0).toLocaleString('en-US')} discount
                </button>
              )}
            </div>

            <div className='flex flex-wrap gap-4 text-sm md:text-base text-gray-700'>
              <div className='flex items-center gap-2 px-3 py-1 bg-slate-100 rounded-lg'>
                <FaBed className='text-blue-500' />
                <span className='font-semibold'>{listing.bedrooms}</span> beds
              </div>
              <div className='flex items-center gap-2 px-3 py-1 bg-slate-100 rounded-lg'>
                <FaBath className='text-blue-500' />
                <span className='font-semibold'>{listing.bathrooms}</span> baths
              </div>
              <div className={`flex items-center gap-2 px-3 py-1 rounded-lg ${listing.parking ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-500'}`}>
                <FaParking className={listing.parking ? 'text-green-600' : 'text-gray-400'} />
                {listing.parking ? 'Parking Spot' : 'No Parking'}
              </div>
              <div className={`flex items-center gap-2 px-3 py-1 rounded-lg ${listing.furnished ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-500'}`}>
                <FaCouch className={listing.furnished ? 'text-green-600' : 'text-gray-400'} />
                {listing.furnished ? 'Furnished' : 'Not Furnished'}
              </div>
            </div>

            <div className='flex flex-col gap-4'>
              <p className='text-lg font-semibold text-slate-800'>Description</p>
              <p className='text-gray-600 leading-relaxed'>{listing.description}</p>
            </div>

            {currentUser && listing.userRef !== currentUser._id && !contact && (
              <button onClick={() => setContact(true)} type='button'
                className='bg-blue-600 text-white
               py-3 px-6 rounded-lg
                font-semibold uppercase
                hover:bg-blue-700 
                transition-all duration-200 
                shadow-md hover:shadow-lg'>
                Contact Landlord
              </button>
            )}

            {currentUser && listing.userRef !== currentUser._id && contact && (
              <div className='mt-6 flex flex-col gap-3'>
                <p className='text-lg text-slate-700'>
                  Contact <span className='font-semibold text-black'>{landlord?.username}</span> for{' '}
                  <span className='font-semibold text-black'>{listing?.name?.toLowerCase()}</span>
                </p>
                
                <div className='w-full'>
                  <textarea
                    name='message'
                    id='message'
                    rows='4'
                    value={message}
                    onChange={onChange}
                    placeholder='Write your message here...'
                    className='w-full p-3 border border-gray-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500'
                  />
                </div>
                
                <button
                  type='button'
                  onClick={handleSend}
                  className='bg-blue-600 text-white py-2 px-6 rounded-lg font-semibold uppercase hover:bg-blue-700 transition-all duration-200'
                >
                  Send Message
                </button>

                {/* Modal Popup */}
                {showModal && (
                  <div className='fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50'>
                    <div className='bg-white p-6 rounded-lg shadow-xl max-w-md w-full mx-4'>
                      <h3 className='text-xl font-semibold text-slate-800 mb-4'>Send Message</h3>
                      <div className='bg-gray-50 p-3 rounded-lg mb-4'>
                        <p className='text-sm text-gray-500 mb-1'>To:</p>
                        <p className='text-gray-800'>{landlord?.username}</p>
                        <p className='text-sm text-gray-500 mb-1 mt-2'>Subject:</p>
                        <p className='text-gray-800'>Regarding {listing?.name}</p>
                        <p className='text-sm text-gray-500 mb-1 mt-2'>Message:</p>
                        <p className='text-gray-800 whitespace-pre-wrap'>{message}</p>
                      </div>
                      {messageError && (
                        <p className='text-red-500 text-sm mb-4'>{messageError}</p>
                      )}
                      <div className='flex gap-3 justify-end'>
                        <button
                          type='button'
                          onClick={handleCloseModal}
                          disabled={messageLoading}
                          className='px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100 transition-all duration-200 disabled:opacity-50'
                        >
                          Cancel
                        </button>
                        <button
                          type='button'
                          onClick={handleSubmitMessage}
                          disabled={messageLoading}
                          className='px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all duration-200 disabled:opacity-50'
                        >
                          {messageLoading ? 'Sending...' : 'Send Message'}
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className='max-w-4xl mx-auto px-3 pb-8 text-sm text-gray-500 text-center'>
            Listed on {new Date(listing.createdAt).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            })}
          </div>
        </>
      )}
    </main>
  )
}
