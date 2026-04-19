import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useRecentMembers } from '../hooks/useDashboard';
import { formatDate } from '@/utils/format';
import type { RecentMember } from '../types/DashboardTypes';

type BadgeVariant = 'default' | 'secondary' | 'outline' | 'destructive';

const STATUS_VARIANT: Record<RecentMember['status'], BadgeVariant> = {
  ACTIVE: 'default',
  PENDING_INVITE: 'secondary',
  DORMANT: 'outline',
  WITHDRAWN: 'destructive',
};

const STATUS_LABEL: Record<RecentMember['status'], string> = {
  ACTIVE: '활성',
  PENDING_INVITE: '초대 대기',
  DORMANT: '휴면',
  WITHDRAWN: '탈퇴',
};

const GENDER_LABEL: Record<'MALE' | 'FEMALE', string> = {
  MALE: '남성',
  FEMALE: '여성',
};

export function RecentMemberTable() {
  const { data: members, isPending, isError } = useRecentMembers();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">최근 회원 현황</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        {isPending ? (
          <div className="p-6 space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </div>
        ) : isError ? (
          <p className="text-center text-destructive py-8 text-sm">
            데이터를 불러오지 못했습니다.
          </p>
        ) : !members?.length ? (
          <p className="text-center text-muted-foreground py-12 text-sm">
            등록된 회원이 없습니다.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>이름</TableHead>
                  <TableHead>성별</TableHead>
                  <TableHead>상태</TableHead>
                  <TableHead>가입일</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {members.map((member) => (
                  <TableRow key={member.publicId}>
                    <TableCell>
                      <Link
                        to={`/members/${member.publicId}`}
                        className="font-medium hover:underline"
                      >
                        {member.name}
                      </Link>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {member.gender ? GENDER_LABEL[member.gender] : '-'}
                    </TableCell>
                    <TableCell>
                      <Badge variant={STATUS_VARIANT[member.status]}>
                        {STATUS_LABEL[member.status]}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {formatDate(member.joinedAt)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
