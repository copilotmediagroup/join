import React from 'react'
import ReactDOM from 'react-dom/client'

import {
  QueryClientProvider,
} from '@tanstack/react-query'

import {
  BrowserRouter,
} from 'react-router-dom'

import { AppRouter } from './app/router'
import { AuthProvider } from './features/auth/AuthProvider'
import { queryClient } from './lib/queryClient'

import './styles/tokens.css'
import './styles/globals.css'
import './features/auth/auth.css'
import './admin/admin.css'

ReactDOM.createRoot(
  document.getElementById('root')!,
).render(
  <React.StrictMode>
    <BrowserRouter>
      <QueryClientProvider
        client={queryClient}
      >
        <AuthProvider>
          <AppRouter />
        </AuthProvider>
      </QueryClientProvider>
    </BrowserRouter>
  </React.StrictMode>,
)
