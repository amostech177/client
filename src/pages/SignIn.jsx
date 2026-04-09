import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux';
import { SignInStart, SignInSuccess, SignInFailure } from '../redux/user/userSlice';
import OAuth from '../components/OAuth';

export default function SignIn() {
  const [formData, setFormData] = useState({});
    
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { loading, error} = useSelector((state) => state.user);
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.id]: e.target.value,
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      dispatch(SignInStart());
      const res = await fetch('/api/auth/signin', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
      });

      const data = await res.json();
      console.log(data);
      if (data.success == false) {
        dispatch(SignInFailure(data.message))
        return;
      }
      dispatch(SignInSuccess(data));
      navigate('/')
    } catch (error) {
      dispatch(SignInFailure(error.message));
    }
  }

  return (
    <div className='mx-auto max-w-lg px-4 py-6 sm:px-6'>
      <h1 className='my-6 text-center text-2xl font-semibold sm:my-7 sm:text-3xl'>Sign In</h1>

      <form onSubmit={handleSubmit} className='flex flex-col gap-4'>

        <input
          type="email"
          placeholder='email'
          className='min-h-11 rounded-lg border p-3 text-base'
          id='email'
          onChange={handleChange}
        />

        <input
          type="password"
          placeholder='password'
          className='min-h-11 rounded-lg border p-3 text-base'
          id='password'
          onChange={handleChange}
        />

        <button disabled={loading}
          className='min-h-11 rounded-lg bg-slate-700 p-3 text-base font-medium uppercase text-white hover:opacity-95 disabled:opacity-80'
        >
          {loading ? 'Loading...' : 'Sign Up'}
        </button>
        <button>
        <OAuth/>
        </button>
        { error && <p className='text-red-500'>{error}</p> }
      </form>

      <div className='mt-6 flex flex-wrap items-baseline gap-2 text-sm sm:text-base'>
        <p>Don't have an account?</p>
        <Link to={'/sign-up'}>
          <span className='text-blue-700'>Sign Up</span>
        </Link>
      </div>
    </div>
    
  )
}
