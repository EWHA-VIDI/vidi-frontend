import type { RouteObject } from 'react-router-dom'
import { createBrowserRouter, Navigate } from 'react-router-dom'

import { ROUTES } from '@/constants/routes'
import { AdminLayout } from '@/features/app-shell/components/AdminLayout'
import { InvestigatorLayout } from '@/features/app-shell/components/InvestigatorLayout'
import { ProtectedRoute } from '@/features/auth/components/ProtectedRoute'
import { AccountStatusPage } from '@/pages/AccountStatusPage'
import { AdminCandidateDetailPage } from '@/pages/AdminCandidateDetailPage'
import { AdminCandidateListPage } from '@/pages/AdminCandidateListPage'
import { AdminFeedbackPage } from '@/pages/AdminFeedbackPage'
import { AdminReviewHistoryPage } from '@/pages/AdminReviewHistoryPage'
import { ApplicationDetailPage } from '@/pages/ApplicationDetailPage'
import { ApplicationsPage } from '@/pages/ApplicationsPage'
import { ComingSoonPage } from '@/pages/ComingSoonPage'
import { DevLayoutPage } from '@/pages/DevLayoutPage'
import { DevUiPage } from '@/pages/DevUiPage'
import { HomePage } from '@/pages/HomePage'
import { InvestigatorCandidateDetailPage } from '@/pages/InvestigatorCandidateDetailPage'
import { InvestigatorCandidateListPage } from '@/pages/InvestigatorCandidateListPage'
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
            element: <AdminLayout />,
            children: [
              { path: ROUTES.admin, element: <Navigate to={ROUTES.adminCandidates} replace /> },
              { path: ROUTES.adminCandidates, element: <AdminCandidateListPage /> },
              { path: ROUTES.adminCandidateDetail, element: <AdminCandidateDetailPage /> },
              { path: ROUTES.adminReviews, element: <AdminReviewHistoryPage /> },
              { path: ROUTES.adminFeedback, element: <AdminFeedbackPage /> },
              { path: ROUTES.adminApplications, element: <ApplicationsPage /> },
              { path: ROUTES.adminApplications + '/:id', element: <ApplicationDetailPage /> },
              { path: ROUTES.adminUsers, element: <ComingSoonPage title="사용자 관리" /> },
              { path: ROUTES.adminAccessLogs, element: <ComingSoonPage title="열람 기록" /> },
            ],
          },
        ],
      },
      {
        element: <ProtectedRoute allowedRoles={['INVESTIGATOR']} />,
        children: [
          {
            element: <InvestigatorLayout />,
            children: [
              {
                path: ROUTES.investigator,
                element: <Navigate to={ROUTES.investigatorCandidates} replace />,
              },
              {
                path: ROUTES.investigatorCandidates,
                element: <InvestigatorCandidateListPage />,
              },
              { path: ROUTES.investigatorAccount, element: <ComingSoonPage title="내 계정" /> },
            ],
          },
          {
            element: <InvestigatorLayout spacing="detail" />,
            children: [
              {
                path: ROUTES.investigatorCandidateDetail,
                element: <InvestigatorCandidateDetailPage />,
              },
              {
                path: ROUTES.investigatorCandidateEvidence,
                element: <ComingSoonPage title="증거 상세" />,
              },
              {
                path: ROUTES.investigatorCandidateEvidenceTable,
                element: <ComingSoonPage title="표 보기" />,
              },
            ],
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
