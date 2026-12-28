// The website starts here.
import { createRouter, RouterProvider } from '@tanstack/react-router'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { ToastProvider } from './components/shared/Toast'
import { routeTree } from './routeTree.gen' // made by the router plugin, never edit it
import { UserProvider } from './services/user'
import './styles.css'

const router = createRouter({ routeTree, scrollRestoration: true })

// Tells TypeScript which pages exist, so a wrong link is shown as an error
declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ToastProvider>
      <UserProvider>
        <RouterProvider router={router} />
      </UserProvider>
    </ToastProvider>
  </StrictMode>,
)
