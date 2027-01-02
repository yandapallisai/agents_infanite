import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import Articles from './pages/Articles.jsx'
import './style.css'
import './about.css'
import './articles.css'

createRoot(document.getElementById('root')).render(<StrictMode><Articles /></StrictMode>)
