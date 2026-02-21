  import logo from './logo.svg';
  import React, {useEffect, useState} from 'react';
  import {BrowserRouter, Routes, Route } from 'react-router-dom';
  import Home from './pages/Home/Home';
  import UploadPage from './pages/UploadPage/UploadPage';
  import Results from './pages/Results/Results';
  import Navigation from './components/Navigation /Navigaiton';
  import About from './pages/About/About';
  import History from './pages/History/History';

  function App() {
    const [image, setImage] = useState(null);
    
    const changeImage = (img) => {
      setImage(img);
      console.log(`setting the image to ${img}`);
    }

    return (
      <BrowserRouter>
        <Navigation />
        <Routes>
          <Route index element={<Home />} />
          <Route path='/upload' element={<UploadPage setImage={changeImage} image={image}/>} />
          <Route path='/results' element={<Results image={image}/>} />
          <Route path='/about' element= {<About /> } />
          <Route path='/history' element= {<History /> } />
        </Routes>
      </BrowserRouter>
    );
  }

  export default App;
