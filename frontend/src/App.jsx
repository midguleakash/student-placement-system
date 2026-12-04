import { useState , useEffect  } from 'react'
import Navbar from "./components/common/Navbar";
import Footer from "./components/common/Footer";
import Home from "./pages/home/Home";
import AppRoutes from "./routes/AppRoutes";
import { warmupServices } from "./services/warmupApi";

import './App.css'

function App() {
  // useEffect(() => {
  //   warmupServices();
  // }, []);

  return (
    <>
      

      <main>
        <AppRoutes />
        
      </main>

      
    </>
  )
}

export default App
