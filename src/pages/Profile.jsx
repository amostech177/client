import { useSelector, useDispatch } from 'react-redux';
import { useRef, useState } from 'react';
import axios from 'axios';
import {
  UpdateUserFailure,
  UpdateUserStart,
  UpdateUserSuccess,
  deleteUserFailure,
  deleteUserStart,
  deleteUserSuccess,
  signOutUserFailure,
  signOutUserStart,
  signOutUserSuccess
} from '../redux/user/userSlice.js'; // adjust path

import { Link } from 'react-router-dom';
import { DEFAULT_AVATAR_URL } from '../utils/defaultAvatar.js';

export default function Profile() {
  const fileRef = useRef(null);
  const dispatch = useDispatch();
  const { currentUser, loading, error } = useSelector((state) => state.user);

  const [filePerc, setFilePerc] = useState(0);
  const [fileUploadError, setFileUploadError] = useState(false);
  const [formData, setFormData] = useState({
    username: currentUser?.username || '',
    email: currentUser?.email || '',
    avatar: currentUser?.avatar || ''
  });
  const [updateSuccess, setUpdateSuccess] = useState(false);
  const [showListingsError, setShowListingsError] = useState(false);
  const [UserListings, setUserListings] = useState([]);

  const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

  const handleFileUpload = async (file) => {
    setFileUploadError('');
    setFilePerc(0);

    const uploadData = new FormData();
    uploadData.append('file', file);

    try {
      const response = await axios.post('/api/upload/single', uploadData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );
          setFilePerc(percentCompleted);
        },
      });

      // Check if upload was successful
      if (response.data?.success && response.data?.data?.url) {
        const cloudinaryUrl = response.data.data.url;
        setFormData((prev) => ({ ...prev, avatar: cloudinaryUrl }));
      } else {
        throw new Error(response.data?.message || 'Upload failed: Invalid response from server');
      }
    } catch (error) {
      console.error('Upload error:', error);
      setFileUploadError(
        error.response?.data?.message ||
        error.message ||
        `Error: Image must be smaller than ${MAX_FILE_SIZE / 1024 / 1024} MB`
      );
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      dispatch(UpdateUserStart());
      const res = await fetch(`/api/user/update/${currentUser?._id}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (data.success === false) {
        dispatch(UpdateUserFailure(data.message));
        return;
      }

      dispatch(UpdateUserSuccess(data));
      setUpdateSuccess(true);
    } catch (error) {
      dispatch(UpdateUserFailure(error.message));
    }
  };

  const handleDeleteUser = async () => {
    try {
      dispatch(deleteUserStart());
      const res = await fetch(`/api/user/delete/${currentUser?._id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (data.success === false) {
        dispatch(deleteUserFailure(data.message));
        return;
      }
      dispatch(deleteUserSuccess(data));
    } catch (error) {
      dispatch(deleteUserFailure(error.message));
    }
  };

  const handleSignOut = async () => {
    try {
      dispatch(signOutUserStart());
      const res = await fetch('/api/auth/signout');
      const data = await res.json();
      if (data.success === false) {
        dispatch(signOutUserFailure(data.message));
        return;
      }
      dispatch(signOutUserSuccess(data));
    } catch (error) {
      dispatch(signOutUserFailure(error.message));
    }
  };

  const handleShowListings = async () => {
    try {
      setShowListingsError(false);
      const res = await fetch(`/api/user/listings/${currentUser?._id}`);
      const data = await res.json();
      if (data.success === false) {
        setShowListingsError(true);
        return;
      }
      setUserListings(data);
    } catch {
      setShowListingsError(true);
    }
  };

const handleListingDelete = async (listingId) => {
  try {
    const res = await fetch(`/api/listing/delete/${listingId}`, {
      method: 'DELETE',
    });
    const data = await res.json();
    if (data.success === false) {
      console.log(data.message);
      return;
    }

    setUserListings((prev) =>
      prev.filter((listing) => listing._id !== listingId)
    );
  } catch (error) {
    console.log(error.message);
  }
};







  return (
    <div className="mx-auto max-w-lg px-4 py-6 sm:px-6">
      <h1 className="my-6 text-center text-2xl font-semibold sm:my-7 sm:text-3xl">Profile</h1>
      <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
        <input
          type="file"
          ref={fileRef}
          hidden
          accept="image/*"
          onChange={(e) => {
            const selectedFile = e.target.files[0];
            if (!selectedFile) return;

            setFileUploadError('');
            if (selectedFile.size > MAX_FILE_SIZE) {
              setFileUploadError(`Error: Image must be smaller than ${MAX_FILE_SIZE / 1024 / 1024} MB`);
              setFilePerc(0);
              return;
            }

            handleFileUpload(selectedFile);
          }}
        />

        <img
          onClick={() => fileRef.current.click()}
          src={formData?.avatar || currentUser?.avatar || DEFAULT_AVATAR_URL}
          alt="profile"
          className="mt-2 h-24 w-24 cursor-pointer self-center rounded-full object-cover ring-2 ring-slate-200 ring-offset-2"
          onError={(e) => {
            e.currentTarget.src = DEFAULT_AVATAR_URL;
          }}
        />

        <p className="text-sm self-center">
          {fileUploadError ? (
            <span className="text-red-700">{fileUploadError}</span>
            
          ) : filePerc > 0 && filePerc < 100 ? (
            <span className="text-slate-700">{`Uploading ${filePerc}%`}</span>
          ) : filePerc === 100 ? (
            <span className="text-green-700">Image successfully uploaded!</span>
          ) : (
            ''
          )}
        </p>

        <input
          type="text"
          placeholder="username"
          id="username"
          defaultValue={currentUser?.username}
          className="min-h-11 rounded-lg border p-3 text-base"
          onChange={handleChange}
        />

        <input
          type="text"
          placeholder="email"
          id="email"
          className="min-h-11 rounded-lg border p-3 text-base"
          defaultValue={currentUser?.email}
          onChange={handleChange}
        />
        <input
          type="password"
          placeholder="password"
          id="password"
          className="min-h-11 rounded-lg border p-3 text-base"
          onChange={handleChange}
        />

        <button
          type="submit"
          className="min-h-11 rounded-lg bg-slate-700 p-3 text-base font-medium uppercase text-white hover:opacity-95 disabled:opacity-80"
        >
          {loading ? 'Loading...' : 'Update'}
        </button>

        <Link
          className="flex min-h-11 items-center justify-center rounded-lg bg-green-700 p-3 text-center text-base font-medium uppercase text-white hover:opacity-95"
          to={"/create-listing"}
        >
          Create Listing
        </Link>
      </form>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <button type="button" onClick={handleDeleteUser} className="min-h-11 w-full cursor-pointer text-left text-sm text-red-700 underline-offset-2 hover:underline sm:w-auto">
          Delete account
        </button>
        <button type="button" onClick={handleSignOut} className="min-h-11 w-full cursor-pointer text-left text-sm text-red-700 underline-offset-2 hover:underline sm:w-auto sm:text-right">
          Sign Out
        </button>
      </div>
      <p className='text-red-700 mt-5'>{error ? error : ''}</p>
      <p className='text-green-700 mt-5'>
        {updateSuccess ? 'User is updated successfully!' : ''}
      </p>
      <button type="button" onClick={handleShowListings} className='mt-4 min-h-11 w-full text-base font-medium text-green-700 hover:underline'>
        Show Listings
      </button>
      <p className='text-red-700 mt-5'>
        {showListingsError ? 'Error showing listings' : ''}
      </p>

      {UserListings && 
      UserListings.length > 0 && (
        <div className='flex flex-col gap-4'>
          <h1 className='text-center mt-7 text-2xl font-semibold'>Your Listings</h1>
          {UserListings.map((listing) => (
            <div key={listing._id} className='flex flex-col gap-3 rounded-lg border p-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4'>
              <div className='flex min-w-0 flex-1 items-center gap-3'>
                <Link to={`/listing/${listing._id}`} className='shrink-0'>
                  <img src={listing.imageUrls[0]} alt='listing cover' className='h-16 w-16 rounded-md object-cover' />
                </Link>
                <Link to={`/listing/${listing._id}`} className='min-w-0 flex-1'>
                  <p className='truncate font-semibold text-slate-700 hover:underline'>{listing.name}</p>
                </Link>
              </div>
              <div className='flex shrink-0 flex-row items-center justify-end gap-3 sm:flex-col sm:items-stretch sm:justify-center'>
                <button type="button" onClick={() => handleListingDelete(listing._id)} className='min-h-10 text-sm uppercase text-red-700 hover:underline'>
                  Delete
                </button>
                <Link to={`/update-listing/${listing._id}`}>
                  <button type="button" className='min-h-10 w-full text-sm uppercase text-green-700 hover:underline sm:w-auto'>Edit</button>
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

