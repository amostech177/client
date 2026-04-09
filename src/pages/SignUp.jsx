import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import OAuth from '../components/OAuth';

export default function SignUp() {

  const [formData, setFormData] = useState({});
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.id]: e.target.value,
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true)
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
      });

      const data = await res.json();
      console.log(data);
      if (data.success == false) {
        setLoading(false)
        setError(data.message)
        return;
      }
      setLoading(false)
      setError(null)
      navigate('/sign-in')
    } catch (error) {
      setLoading(false)
      setError(error.message)
    }
  }

  return (
    <div className='mx-auto max-w-lg px-4 py-6 sm:px-6'>
      <h1 className='my-6 text-center text-2xl font-semibold sm:my-7 sm:text-3xl'>Sign Up</h1>

      <form onSubmit={handleSubmit} className='flex flex-col gap-4'>
        <input
          type="text"
          placeholder='username'
          className='min-h-11 rounded-lg border p-3 text-base'
          id='username'
          onChange={handleChange}
        />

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
          <OAuth/>
        { error && <p className='text-red-500'>{error}</p> }
      </form>

      <div className='mt-6 flex flex-wrap items-baseline gap-2 text-sm sm:text-base'>
        <p>Have an account?</p>
        <Link to={'/sign-in'}>
          <span className='text-blue-700'>Sign in</span>
        </Link>
      </div>
    </div>
    
  )
}