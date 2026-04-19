import type { DashboardStats, RecentMember } from '../types/DashboardTypes';

// 데모용 mock 데이터
const MOCK_STATS: DashboardStats = {
  totalMembers: 48,
  activeMembers: 41,
  unpaidCount: 7,
  monthlyRevenue: 480000,
};

const MOCK_MEMBERS: RecentMember[] = [
  { publicId: '1', name: '김민준', gender: 'MALE', status: 'ACTIVE', joinedAt: '2024-03-01' },
  { publicId: '2', name: '이서연', gender: 'FEMALE', status: 'ACTIVE', joinedAt: '2024-03-05' },
  { publicId: '3', name: '박지훈', gender: 'MALE', status: 'PENDING_INVITE', joinedAt: null },
  { publicId: '4', name: '최수아', gender: 'FEMALE', status: 'ACTIVE', joinedAt: '2024-02-20' },
  { publicId: '5', name: '정현우', gender: 'MALE', status: 'DORMANT', joinedAt: '2023-11-15' },
  { publicId: '6', name: '한지은', gender: 'FEMALE', status: 'ACTIVE', joinedAt: '2024-01-10' },
];

export const dashboardApi = {
  getStats: (): Promise<DashboardStats> =>
    Promise.resolve(MOCK_STATS),

  getRecentMembers: (): Promise<RecentMember[]> =>
    Promise.resolve(MOCK_MEMBERS),
};
