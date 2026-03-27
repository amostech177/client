import { useState } from 'react'
import axios from 'axios'
import {useNavigate} from 'react-router-dom'

import {useSelector} from 'react-redux'

function CreateListing() {
  const {currentUser} = useSelector(state => state.user)
  const navigate = useNavigate();
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    imageUrls: [],
    name: '',
    description: '',
    address: '',
    type: 'rent',
    parking: false,
    furnished: false,
    offer: false,
    bedrooms: 1,
    bathrooms: 1,
    regularPrice: 50,
    discountPrice: 50,
  })
  console.log(formData);
  const [imageUploadError, setImageUploadError] = useState(false)
  const [error, setError] = useState(null);

  const handleImageSubmit = async () => {
    if (files.length > 0 && files.length + formData.imageUrls.length < 7) {
      setUploading(true);
      setImageUploadError(false);

      const uploadData = new FormData();
      for (let i = 0; i < files.length; i++) {
        uploadData.append('files', files[i]);
      }

      try {
        const response = await axios.post('/api/upload/multiple', uploadData, {
          headers: { 'Content-Type': 'multipart/form-data' },
          onUploadProgress: (progressEvent) => {
            const progress = (progressEvent.loaded / progressEvent.total) * 100;
            if (progress === 100) {
              console.log('Upload is 100% done');
            }
          },
        });

        if (response.data.success) {
          const newUrls = response.data.data.successful.map(file => file.url);
          setFormData({
            ...formData,
            imageUrls: formData.imageUrls.concat(newUrls),
          });
          setImageUploadError(false);
        } else {
          setImageUploadError(response.data.message || 'Image upload failed');
        }
      } catch (error) {
        console.error('Upload error:', error);
        setImageUploadError(error.response?.data?.message || 'Image upload failed (2mb max per image)');
      } finally {
        setUploading(false);
      }
    } else {
      setImageUploadError('You can only upload 6 images per listing');
    }
  }

  const handleRemoveImage = (index) => {
    setFormData({
      ...formData,
      imageUrls: formData.imageUrls.filter((_, i) => i !== index),
    });
  }

  const handleChange = (e) => {
    if (e.target.id === 'sale' || e.target.id === 'rent') {
      setFormData({ ...formData, type: e.target.id });
    }
    if (e.target.id === 'parking' || e.target.id === 'furnished' || e.target.id === 'offer') {
      setFormData({ ...formData, [e.target.id]: e.target.checked });
    }
    if (e.target.type === 'number' || e.target.type === 'text' || e.target.type === 'textarea') {
      setFormData({ ...formData, [e.target.id]: e.target.value });
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.imageUrls.length < 1) {
      setError('You must upload at least one image');
      return;
    }
    if (+formData.regularPrice < +formData.discountPrice) {
      setError('Discount price must be lower than regular price');
      return;
    }
    
    try {
      setLoading(true);
      const res = await fetch('/api/listing/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          userRef: currentUser._id,
        }),
      });
      const data = await res.json();
      setLoading(false);
      if (!res.ok || data.success === false) {
        setError(data.message || 'Failed to create listing');
        return;
      }
      setError(null);
      navigate(`/listing/${data._id}`);
    } catch (error) {
      setLoading(false);
      console.error('Error creating listing:', error);
      setError(error.message);
    }
  }

  return (
    <main className='p-3 max-w-4xl mx-auto'>
      <h1 className='text-3xl font-semibold text-center my-7'>
        Create a Listing
      </h1>
      <form onSubmit={handleSubmit} className='flex flex-col sm:flex gap-4'>

        <div className='flex flex-col gap-4 flex-1'>

          <input type='text'
            placeholder='Name'
            className='border p-3 rounded-lg'
            id='name'
            maxLength='62'
            minLength='10'
            required
            onChange={handleChange}
            value={formData.name}
          />

          <textarea type='text'
            placeholder='Description'
            className='border p-3 rounded-lg'
            id='description'
            required
            onChange={handleChange}
            value={formData.description}
          />

          <input type='text'
            placeholder='Address'
            className='border p-3 rounded-lg'
            id='address'
            required
            onChange={handleChange}
            value={formData.address}
          />

          <div className='flex gap-6 flex-wrap'>
            <div className='flex gap-2 items-center'>
              <input type='checkbox'
                id='sale'
                className='w-5'
                onChange={handleChange}
                checked={formData.type === 'sell'} />
              <span>Sell</span>
            </div>
            <div className='flex gap-2 items-center'>
              <input type='checkbox'
                id='rent'
                className='w-5'
                onChange={handleChange}
                checked={formData.type === 'rent'}
              />
              <span>Rent</span>
            </div>

            <div className='flex gap-2 items-center'>
              <input type='checkbox'
                id='parking' className='w-5'
                onChange={handleChange}
                checked={formData.parking}
              />
              <span>Parking Spot</span>
            </div>
            <div className='flex gap-2 items-center'>
              <input type='checkbox' id='furnished' className='w-5'
                onChange={handleChange} checked={formData.furnished} />
              <span>Furnished</span>
            </div>
            <div className='flex gap-2 items-center'>
              <input type='checkbox' id='offer' className='w-5'
                onChange={handleChange} checked={formData.offer} />
              <span>Offer</span>
            </div>
          </div>

          <div className='flex flex-wrap gap-6'>
            <div className='flex items-center gap-2'>
              <input
                type='number'
                id='bedrooms'
                min='1' max='10'
                required
                className='p-3 border-gray-300 rounded-lg'
                onChange={handleChange}
                value={formData.bedrooms}
              />
              <p>Beds</p>
            </div>

            <div className='flex items-center gap-2'>
              <input type='number'
                id='bathrooms'
                min='1'
                max='10' required
                className='p-3 border-gray-300 rounded-lg'
                onChange={handleChange}
                value={formData.bathrooms}
              />
              <p>Baths</p>
            </div>

            <div className='flex items-center gap-2'>
              <input type='number'
                id='regularPrice'
                min='50'
                max='1000000'
                required
                className='p-3 border-gray-300 rounded-lg'
                onChange={handleChange}
                value={formData.regularPrice}
              />

              <div className='flex flex-col items-center'>
                <p>Regular price</p>
                <span className='text-xs'>($ / month)</span>
              </div>
            </div>

            {formData.offer && (
              <div className='flex items-center gap-2'>
                <input type='number'
                  id='discountPrice'
                  min='50'
                  max='1000000'
                  required
                  className='p-3 border-gray-300 rounded-lg'
                  onChange={handleChange}
                  value={formData.discountPrice}
                />
                <div className='flex flex-col items-center'>
                  <p>Discounted price</p>
                </div>
                <span className='text-xs'>($ / month)</span>
              </div>
            )}
          </div>
        </div>
        <div className='flex flex-col flex-1 gap-4'>
          <p className='font-semibold'>Images:
            <span className='font-normal text-gray-600 ml-2'>The first image will be the cover (max 6)</span>
          </p>
          <div className='flex gap-4'>
            <input onChange={(e) => setFiles(e.target.files)} className='p-3 border border-gray-300 rounded w-full'
              type='file'
              id='images'
              accept='image/*'
              multiple />

            <button type='button' onClick={handleImageSubmit} disabled={uploading || files.length === 0} className='p-3 text-green-700 border 
            border-green-700
            rounded uppercase hover:shadow-lg disabled:opacity-80'>
              {uploading ? 'Uploading...' : 'Upload'}
            </button>
          </div>
          <p className='text-red-700 text-sm'>{imageUploadError && imageUploadError}</p>

          {formData.imageUrls.length > 0 && formData.imageUrls.map((url, index) => (
            <div key={index} className='flex justify-between p-3 border items-center'>
              <img src={url} alt='listing image' className='w-20 h-20 object-cover rounded-lg' />
              <button
                type='button'
                onClick={() => handleRemoveImage(index)}
                className='text-red-700 p-3 rounded-lg uppercase hover:opacity-75'>
                Delete
              </button>
            </div>
          ))}
          <button 
            type='submit'
            disabled={loading || uploading} 
            className='p-3 bg-slate-700 rounded-lg text-white uppercase font-semibold disabled:opacity-80'>
            {loading ? (
              <span className='flex items-center justify-center gap-2'>
                <svg className='animate-spin h-5 w-5 text-white' xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24'>
                  <circle className='opacity-25' cx='12' cy='12' r='10' stroke='currentColor' strokeWidth='4'></circle>
                  <path className='opacity-75' fill='currentColor' d='M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z'></path>
                </svg>
                Create listing...
              </span>
            ) : (
              'Create Listing'
            )}
          </button>
          {error && (
            <p className='text-red-700 text-sm text-center mt-2'>{error}</p>
          )}
        </div>

      </form>
    </main>
  )
}

export default CreateListing
