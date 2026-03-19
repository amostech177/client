import { useSelector, useDispatch } from 'react-redux';
import { useRef, useState } from 'react';
import axios from 'axios';
import { UpdateUser } from '../redux/user/userSlice.js'; // adjust path

export default function Profile() {
  const fileRef = useRef(null);
  const dispatch = useDispatch();
  const { currentUser } = useSelector((state) => state.user);

  const [filePerc, setFilePerc] = useState(0);
  const [fileUploadError, setFileUploadError] = useState('');
  const [formData, setFormData] = useState({
    username: currentUser.username || '',
    email: currentUser.email || '',
    password: '',
    avatar: currentUser.avatar || ''
  });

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const updatedUser = { ...formData };
      if (!updatedUser.password) delete updatedUser.password; // optional

      const res = await axios.put(`/api/user/update/${currentUser._id}`, updatedUser);
      dispatch(UpdateUser(res.data)); // update Redux store
      alert('Profile updated successfully!');
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Profile update failed');
    }
  };

  return (
    <div className="p-3 max-w-lg mx-auto">
      <h1 className="text-3xl font-semibold text-center my-7">Profile</h1>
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
          src={formData.avatar}
          alt="profile"
          className="rounded-full h-24 w-24 object-cover cursor-pointer self-center mt-2"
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
          className="border p-3 rounded-lg"
          value={formData.username}
          onChange={(e) => setFormData({ ...formData, username: e.target.value })}
        />
        <input
          type="text"
          placeholder="email"
          className="border p-3 rounded-lg"
          value={formData.email}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
        />
        <input
          type="password"
          placeholder="password"
          className="border p-3 rounded-lg"
          value={formData.password}
          onChange={(e) => setFormData({ ...formData, password: e.target.value })}
        />

        <button
          type="submit"
          disabled={filePerc > 0 && filePerc < 100}
          className="bg-slate-700 text-white rounded-lg p-3 uppercase hover:opacity-95 disabled:opacity-80"
        >
          Update
        </button>
      </form>

      <div className="flex justify-between mt-5">
        <span className="text-red-700 cursor-pointer">Delete account</span>
        <span className="text-red-700 cursor-pointer">Sign Out</span>
      </div>
    </div>
  );
}