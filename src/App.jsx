import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Home from './pages/Home';
import SignIn from './pages/signin';
import About from './pages/about'
import SignUp from './pages/SignUp'
import Profile from './pages/profile';
import Header from './components/Header';


export default function App() {
  return (
      <BrowserRouter className='text-red-500'>
        <Header />
        <Routes>
          <Route path='/' element={<Home />} />
          <Route path='/sign-in' element={<SignIn/>} />
          <Route path='/sign-up' element={<SignUp />} />
          <Route path='/about' element={<About />} />
          <Route path='/profile' element={<Profile />} />
        </Routes>
      </BrowserRouter>
  )
}

