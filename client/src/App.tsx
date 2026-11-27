import { useState } from 'react';
import Login from './pages/login';
import Signup from './pages/signup';
import Home from './pages/home';
import { Route, Routes } from 'react-router-dom';

function App() {

  return (
    <>
    <Routes>
      <Route path='/login' element = {<Login/>}></Route>
      <Route path='/signup' element = {<Signup/>}></Route>
      <Route path='/' element = {<Home/>}></Route>
    </Routes>
    </>
  )
}

export default App
