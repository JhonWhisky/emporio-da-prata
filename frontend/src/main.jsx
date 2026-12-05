import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import { StoreProvider } from './context/StoreContext.jsx'
import './styles.css'

// Safari mobile pode aplicar "shrink-to-fit" (zoom-out) por um overflow transitório
// durante a montagem do SPA e ficar preso nesse estado até uma interação.
// Reescrever o meta viewport força o Safari a reassentar o zoom em initial-scale=1
// (largura do dispositivo). Fazemos isso algumas vezes após a montagem.
const _vp = document.querySelector('meta[name="viewport"]')
function resetZoom() {
  if (!_vp) return
  _vp.setAttribute('content', 'width=device-width, initial-scale=1, maximum-scale=1')
  setTimeout(() => _vp.setAttribute('content', 'width=device-width, initial-scale=1'), 60)
}
;[300, 800, 1500, 2500, 4000, 6000].forEach((t) => setTimeout(resetZoom, t))

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <StoreProvider>
        <App />
      </StoreProvider>
    </BrowserRouter>
  </React.StrictMode>
)
