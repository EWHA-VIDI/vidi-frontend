import type { RouteObject } from 'react-router-dom'
import { createBrowserRouter } from 'react-router-dom'

import { ROUTES } from '@/constants/routes'
import { ProtectedRoute } from '@/features/auth/components/ProtectedRoute'
import { AccountStatusPage } from '@/pages/AccountStatusPage'
import { AdminPage } from '@/pages/AdminPage'
import { DevLayoutPage } from '@/pages/DevLayoutPage'
import { DevUiPage } from '@/pages/DevUiPage'
import { HomePage } from '@/pages/HomePage'
import { InvestigatorPage } from '@/pages/InvestigatorPage'
import { LoginPage } from '@/pages/LoginPage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { RouteErrorPage } from '@/pages/RouteErrorPage'
import { SignUpPage } from '@/pages/SignUpPage'

export const routes: RouteObject[] = [
  {
    errorElement: <RouteErrorPage />,
    children: [
      { path: ROUTES.accountStatus, element: <AccountStatusPage /> },
      {
        path: ROUTES.home,
        element: <HomePage />,
      },
      {
        path: ROUTES.login,
        element: <LoginPage />,
      },
      {
        path: ROUTES.signup,
        element: <SignUpPage />,
      },
      {
        element: <ProtectedRoute allowedRoles={['ADMIN']} />,
        children: [
          {
            path: ROUTES.admin,
            element: <AdminPage />,
          },
        ],
      },
      {
        element: <ProtectedRoute allowedRoles={['INVESTIGATOR']} />,
        children: [
          {
            path: ROUTES.investigator,
            element: <InvestigatorPage />,
          },
        ],
      },
      ...(import.meta.env.DEV
        ? [
            { path: ROUTES.devUi, element: <DevUiPage /> },
            { path: `${ROUTES.devLayout}/*`, element: <DevLayoutPage /> },
          ]
        : []),
      {
        path: '*',
        element: <NotFoundPage />,
      },
    ],
  },
]

export const router = createBrowserRouter(routes)
