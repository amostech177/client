import { useEffect, useState } from 'react'

export default function Contact({ listing }) {
  const [landlord, setLandlord] = useState(null)
  const [message, setMessage] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const onChange = (e) => {
    setMessage(e.target.value)
  }

  useEffect(() => {
    const fetchLandlord = async () => {
      try {
        const res = await fetch(`/api/user/${listing.userRef}`)
        const data = await res.json()
        setLandlord(data)
      } catch (error) {
        console.log(error)
      }
    }
    fetchLandlord()
  }, [listing.userRef])

  const handleSend = () => {
    setShowModal(true)
  }

  const handleCloseModal = () => {
    setShowModal(false)
    setMessage('')
    setError(null)
  }

  const handleSubmitMessage = async () => {
    if (!message.trim()) return
    
    setLoading(true)
    setError(null)
    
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
        setError(data.message)
        setLoading(false)
        return
      }
      
      // Success - close modal and show success
      setShowModal(false)
      setMessage('')
      alert('Message sent successfully!')
    } catch (error) {
      setError('Failed to send message. Please try again.')
      console.log(error)
    }
    setLoading(false)
  }

  return (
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
            {error && (
              <p className='text-red-500 text-sm mb-4'>{error}</p>
            )}
            <div className='flex gap-3 justify-end'>
              <button
                type='button'
                onClick={handleCloseModal}
                disabled={loading}
                className='px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100 transition-all duration-200 disabled:opacity-50'
              >
                Cancel
              </button>
              <button
                type='button'
                onClick={handleSubmitMessage}
                disabled={loading}
                className='px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all duration-200 disabled:opacity-50'
              >
                {loading ? 'Sending...' : 'Send Message'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
