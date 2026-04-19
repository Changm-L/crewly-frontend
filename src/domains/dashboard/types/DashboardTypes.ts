export interface DashboardStats {
  totalMembers: number;
  activeMembers: number;
  unpaidCount: number;
  monthlyRevenue: number;
}

export interface RecentMember {
  publicId: string;
  name: string;
  gender: 'MALE' | 'FEMALE' | null;
  status: 'PENDING_INVITE' | 'ACTIVE' | 'DORMANT' | 'WITHDRAWN';
  joinedAt: string | null;
}
