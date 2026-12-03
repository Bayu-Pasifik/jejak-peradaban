import { createRoot } from 'react-dom/client'
import App from './App'
import '@fontsource/cormorant-garamond/latin-400.css'
import '@fontsource/cormorant-garamond/latin-600.css'
import '@fontsource/inter/latin-400.css'
import '@fontsource/inter/latin-600.css'
import './index.css'

// StrictMode dimatikan: efek ganda mengganggu inisialisasi layer scroll dan kanvas.
createRoot(document.getElementById('root')!).render(<App />)
