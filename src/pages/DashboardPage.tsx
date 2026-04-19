// [CLUB_ADMIN 전용] 대시보드 페이지
import { PageHeader } from '@/components/shared/PageHeader';
import { StatsGrid } from '@/domains/dashboard/components/StatsGrid';
import { RecentMemberTable } from '@/domains/dashboard/components/RecentMemberTable';

export function DashboardPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="대시보드"
        description="동호회 현황을 한눈에 확인합니다."
      />
      <StatsGrid />
      <RecentMemberTable />
    </div>
  );
}
