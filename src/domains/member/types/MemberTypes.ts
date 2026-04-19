export type MemberStatus = 'PENDING_INVITE' | 'ACTIVE' | 'DORMANT' | 'WITHDRAWN';
export type Gender = 'MALE' | 'FEMALE';
export type BadmintonLevel = 'E' | 'D' | 'C' | 'B' | 'A' | 'S';

export interface MyProfileResponse {
  publicId: string;
  name: string;
  phone: string | null;
  gender: Gender | null;
  badmintonLevel: BadmintonLevel | null;
  status: MemberStatus;
  uniformTopSize: string | null;
  uniformBottomSize: string | null;
  shoeSize: string | null;
  joinedAt: string | null;
}

export interface ProfileUpdateRequest {
  name: string;
  phone?: string;
  gender?: Gender;
  badmintonLevel?: BadmintonLevel;
}

export interface UniformSizeUpdateRequest {
  uniformTopSize?: string;
  uniformBottomSize?: string;
  shoeSize?: string;
}
