import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createHashRouter, RouterProvider } from 'react-router-dom';
import { Landing } from './pages/Landing';
import { Plan } from './pages/Plan';
import { QuickAdd } from './pages/QuickAdd';
import { ShoppingList } from './pages/ShoppingList';
import { AppStateProvider } from './state/AppState';
import './styles/global.css';

// Hash routing so deep links work on static hosting (GitHub Pages) without server rewrites.
const router = createHashRouter([
  { path: '/', element: <Landing /> },
  { path: '/app', element: <QuickAdd /> },
  { path: '/app/plan', element: <Plan /> },
  { path: '/app/list', element: <ShoppingList /> },
]);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppStateProvider>
      <RouterProvider router={router} />
    </AppStateProvider>
  </StrictMode>,
);
