import { StrictMode, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import Form from './Form.jsx'

function RootView() {
  const [page, setPage] = useState('activities')

  if (page === 'form') {
    return (
      <div>
        <button type='button' onClick={() => setPage('activities')}>
          Back to Activity List
        </button>
        <Form />
      </div>
    )
  }

  return <App onOpenForm={() => setPage('form')} />
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <RootView />
  </StrictMode>,
)
