import React, { useState, useEffect } from 'react'
import HospitalBoard from './components/HospitalBoard'
import './App.css'

function App() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-800">
      <HospitalBoard />
    </div>
  )
}

export default App
