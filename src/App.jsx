import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Home from './pages/Home';
import SignIn from './pages/SignIn';
import About from './pages/About'
import SignUp from './pages/SignOut'



export default function App() {
  return (
      <BrowserRouter className='text-red-500'>
        <Routes>
          <Route path='/' element={<Home />} />
          <Route path='/sign-in' element={<SignIn/>} />
          <Route path='/sign-up' element={<SignUp />} />
          <Route path='/about' element={<About />} />
          <Route path='/profile' element={<Home />} />
        </Routes>
      </BrowserRouter>
  )
}

