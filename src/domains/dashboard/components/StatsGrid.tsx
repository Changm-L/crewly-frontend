import { Users, UserCheck, AlertCircle, TrendingUp } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useDashboardStats } from '../hooks/useDashboard';
import { formatCurrency } from '@/utils/format';

const STAT_CONFIGS = [
  {
    key: 'totalMembers' as const,
    label: '전체 회원',
    icon: Users,
    format: (v: number) => `${v}명`,
    description: '등록된 전체 회원',
    color: 'text-blue-600',
    bg: 'bg-blue-50',
  },
  {
    key: 'activeMembers' as const,
    label: '활성 회원',
    icon: UserCheck,
    format: (v: number) => `${v}명`,
    description: '현재 활동 중인 회원',
    color: 'text-green-600',
    bg: 'bg-green-50',
  },
  {
    key: 'unpaidCount' as const,
    label: '미납 회원',
    icon: AlertCircle,
    format: (v: number) => `${v}명`,
    description: '이번 달 회비 미납',
    color: 'text-red-600',
    bg: 'bg-red-50',
  },
  {
    key: 'monthlyRevenue' as const,
    label: '이번 달 수납',
    icon: TrendingUp,
    format: formatCurrency,
    description: '이번 달 회비 총합',
    color: 'text-purple-600',
    bg: 'bg-purple-50',
  },
] as const;

export function StatsGrid() {
  const { data: stats, isPending } = useDashboardStats();

  if (isPending) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i}>
            <CardHeader className="pb-2">
              <Skeleton className="h-4 w-20" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-8 w-16 mb-1" />
              <Skeleton className="h-3 w-24" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {STAT_CONFIGS.map(({ key, label, icon: Icon, format, description, color, bg }) => (
        <Card key={key}>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {label}
            </CardTitle>
            <div className={`rounded-lg p-2 ${bg}`}>
              <Icon className={`size-4 ${color}`} />
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{format(stats?.[key] ?? 0)}</p>
            <p className="text-xs text-muted-foreground mt-1">{description}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
