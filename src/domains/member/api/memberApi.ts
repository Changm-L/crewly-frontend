import type {
  MyProfileResponse,
  ProfileUpdateRequest,
  UniformSizeUpdateRequest,
} from '../types/MemberTypes';

// 데모용 mock 데이터
const MOCK_PROFILE: MyProfileResponse = {
  publicId: 'demo-user-001',
  name: '홍길동',
  phone: '01012345678',
  gender: 'MALE',
  badmintonLevel: 'C',
  status: 'ACTIVE',
  uniformTopSize: 'L',
  uniformBottomSize: 'M',
  shoeSize: '270',
  joinedAt: '2024-01-15',
};

let mockProfile = { ...MOCK_PROFILE };

export const memberApi = {
  getMyProfile: (): Promise<MyProfileResponse> =>
    Promise.resolve({ ...mockProfile }),

  updateProfile: (req: ProfileUpdateRequest): Promise<MyProfileResponse> => {
    mockProfile = { ...mockProfile, ...req };
    return Promise.resolve({ ...mockProfile });
  },

  updateUniformSize: (req: UniformSizeUpdateRequest): Promise<MyProfileResponse> => {
    mockProfile = { ...mockProfile, ...req };
    return Promise.resolve({ ...mockProfile });
  },
};
