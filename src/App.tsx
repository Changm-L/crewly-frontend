import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import { queryClient } from '@/lib/queryClient';
import { AppLayout } from '@/components/shared/AppLayout';
import { AdminRoute } from '@/components/shared/AdminRoute';
import { LoginPage } from '@/pages/LoginPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { ProfilePage } from '@/pages/ProfilePage';
import { ROUTES } from '@/constants/routes';

function PlaceholderPage({ title }: { title: string }) {
  return (
    <div className="flex items-center justify-center h-64 text-muted-foreground">
      {title} 페이지 (준비 중)
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route path={ROUTES.LOGIN} element={<LoginPage />} />
          <Route path={ROUTES.REGISTER} element={<PlaceholderPage title="회원가입" />} />

          <Route element={<AppLayout />}>
            <Route element={<AdminRoute />}>
              <Route path={ROUTES.DASHBOARD} element={<DashboardPage />} />
              <Route path={ROUTES.MEMBERS} element={<PlaceholderPage title="회원 관리" />} />
              <Route path={ROUTES.DUES} element={<PlaceholderPage title="회비 현황" />} />
              <Route path={ROUTES.ORDERS} element={<PlaceholderPage title="발주 관리" />} />
              <Route path={ROUTES.SETTINGS} element={<PlaceholderPage title="설정" />} />
            </Route>
            <Route path={ROUTES.PROFILE} element={<ProfilePage />} />
            <Route path={ROUTES.MY_DUES} element={<PlaceholderPage title="내 회비" />} />
          </Route>

          <Route path="/" element={<Navigate to={ROUTES.DASHBOARD} replace />} />
        </Routes>
      </BrowserRouter>
      <Toaster richColors position="top-right" />
    </QueryClientProvider>
  );
}
