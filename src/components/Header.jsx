import { FaSearch } from 'react-icons/fa';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux'
import { useEffect, useState } from 'react';
import { DEFAULT_AVATAR_URL } from '../utils/defaultAvatar.js';

export default function Header() {
  const { currentUser } = useSelector(state => state.user)
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const handleSubmit = (e) => {
    e.preventDefault();
    const urlParams = new URLSearchParams(window.location.search);
    urlParams.set('searchTerm', searchTerm)
    const searchQuery = urlParams.toString();
    navigate(`/search?${searchQuery}`);
  }

  useEffect(() => {
    const urlParams = new URLSearchParams(location.search);
    const searchTermFromUrl = urlParams.get('searchTerm')
    if (searchTermFromUrl) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSearchTerm(searchTermFromUrl);
    }
  }, [location.search])

  return (
    <header className='bg-slate-200 shadow-md sticky top-0 z-40'>
      <div className='flex flex-wrap items-center justify-between gap-y-2 gap-x-3 max-w-6xl mx-auto px-3 py-2 sm:flex-nowrap sm:gap-4 sm:px-4 sm:py-3'>
        <Link to='/' className='shrink-0'>
          <h1 className='font-bold text-base sm:text-xl flex flex-wrap'>
            <span className='text-slate-500'>Sahand</span>
            <span className='text-slate-700'>Estate</span>
          </h1>
        </Link>

        <form
          onSubmit={handleSubmit}
          className='order-3 w-full flex min-h-11 items-center gap-2 rounded-lg bg-slate-100 px-3 py-2 sm:order-none sm:min-w-0 sm:flex-1 sm:max-w-md sm:w-auto'
        >
          <input
            type="text"
            placeholder="Search..."
            className='min-w-0 flex-1 bg-transparent text-base focus:outline-none sm:text-sm'
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            aria-label="Search listings"
          />
          <button type="submit" className='inline-flex min-h-9 min-w-9 shrink-0 items-center justify-center rounded-md text-slate-600 hover:bg-slate-200/80' aria-label="Submit search">
            <FaSearch className='text-slate-600' />
          </button>

        </form>
        <ul className='flex shrink-0 items-center gap-3 sm:gap-4'>
          <Link to='/'>
            <li className='hidden sm:inline text-slate-700 hover:underline'>
              Home
            </li>
          </Link>

          <Link to='/about'>
            <li className='hidden sm:inline text-slate-700 hover:underline'>
              About
            </li>
          </Link>

          <Link to='/profile'>
            {currentUser ? (
              <img className='rounded-full h-7 w-7 object-cover
              '
                src={currentUser?.avatar || DEFAULT_AVATAR_URL}
                alt='profile'
                onError={(e) => {
                  e.currentTarget.src = DEFAULT_AVATAR_URL;
                }}
              />
            ) : (
              <li className='text-slate-700 hover:underline'>Sign in</li>
            )}
          </Link>
        </ul>
      </div>

    </header>
  )
}
