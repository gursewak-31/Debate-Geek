import Login from './pages/login';
import Signup from './pages/signup';
import Home from './pages/home';
import { Route, Routes } from 'react-router-dom';
import ProtectedRoute from './routes/protected-route';
import PublicRoute from './routes/public-route';
import AuthProvider from './context/auth-context';

function App() {

  return (
    <>
      <AuthProvider>
        <Routes>
          <Route element = {<PublicRoute/>}>
            <Route path='/login' element = {<Login/>}></Route>
            <Route path='/signup' element = {<Signup/>}></Route>
          </Route>
          <Route element = {<ProtectedRoute/>}>
            <Route path='/' element = {<Home/>}></Route>
          </Route>
        </Routes>
      </AuthProvider>
    </>
  )
}

export default App
