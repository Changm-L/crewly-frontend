// [MEMBER 접근 가능] 마이페이지 — 본인 프로필 조회·수정
import { PageHeader } from '@/components/shared/PageHeader';
import { ProfileCard } from '@/domains/member/components/ProfileCard';
import { UniformSizeCard } from '@/domains/member/components/UniformSizeCard';

export function ProfilePage() {
  return (
    <div className="space-y-6 max-w-2xl">
      <PageHeader
        title="마이페이지"
        description="본인의 프로필과 유니폼 사이즈를 관리합니다."
      />
      <div className="grid grid-cols-1 gap-6">
        <ProfileCard />
        <UniformSizeCard />
      </div>
    </div>
  );
}
