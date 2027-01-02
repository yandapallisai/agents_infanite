import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import About from './pages/About.jsx'
import './style.css'
import './about.css'

createRoot(document.getElementById('root')).render(<StrictMode><About /></StrictMode>)
