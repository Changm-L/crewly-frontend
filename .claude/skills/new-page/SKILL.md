---
name: new-page
description: >
  새 페이지 컴포넌트를 생성할 때 사용. 라우트 추가, 페이지 파일 생성,
  권한 설정까지 한 번에 처리. "새 페이지 만들어줘", "페이지 추가",
  "라우트 추가" 등의 요청 시 자동 활성화.
---

# 새 페이지 생성 플레이북

## 실행 순서

### 1. 요구사항 파악

생성 전 반드시 확인:
- 페이지명 (예: 유니폼 발주 목록)
- 대상 페르소나: CLUB_ADMIN 전용 / MEMBER 접근 가능 / 공개
- 연관 도메인: member / dues / order / club / auth
- 라우트 경로 (예: /orders)

### 2. 파일 생성 위치

```
src/pages/{PageName}Page.tsx          페이지 컴포넌트
src/domains/{domain}/hooks/           필요한 훅 (없으면 생성)
src/domains/{domain}/api/             필요한 API 함수 (없으면 생성)
```

### 3. 페이지 컴포넌트 템플릿

```tsx
// [CLUB_ADMIN 전용] or [MEMBER 접근 가능] — 대상 페르소나 명시
// src/pages/OrderListPage.tsx

import { OrderListFilter } from '@/domains/order/components/OrderListFilter';
import { OrderTable } from '@/domains/order/components/OrderTable';
import { PageHeader } from '@/components/shared/PageHeader';

export function OrderListPage() {
  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="유니폼 발주"
        description="발주 회차를 관리합니다."
      />
      <OrderListFilter />
      <OrderTable />
    </div>
  );
}
```

페이지 컴포넌트 규칙:
- 비즈니스 로직 금지 → 도메인 컴포넌트 조립만
- useQuery, useMutation 직접 사용 금지 → 도메인 훅으로 분리
- named export 사용 (default export 금지)

### 4. 라우트 등록 (src/App.tsx 또는 src/router.tsx)

```tsx
// CLUB_ADMIN 전용 페이지
<Route element={<AdminRoute />}>
  <Route path="/orders" element={<OrderListPage />} />
  <Route path="/orders/new" element={<OrderCreatePage />} />
  <Route path="/orders/:publicId" element={<OrderDetailPage />} />
</Route>

// MEMBER 접근 가능 페이지
<Route element={<PrivateRoute />}>
  <Route path="/profile" element={<ProfilePage />} />
  <Route path="/my-dues" element={<MyDuesPage />} />
</Route>

// 공개 페이지
<Route path="/login" element={<LoginPage />} />
<Route path="/invite/:token" element={<InvitePage />} />
```

### 5. 도메인 컴포넌트 생성 (페이지가 조립할 컴포넌트)

페이지에서 참조하는 도메인 컴포넌트가 없으면 함께 생성:

```
src/domains/{domain}/components/
  {Domain}Table.tsx       목록 테이블
  {Domain}Filter.tsx      검색·필터 영역
  {Domain}Form.tsx        등록·수정 폼
  {Domain}Detail.tsx      상세 카드
```

### 6. 생성 체크리스트

```
[ ] 페이지 컴포넌트 상단에 페르소나 주석 추가
[ ] pages/ 에 페이지 파일 생성
[ ] 라우트 등록 (AdminRoute or PrivateRoute or 공개)
[ ] 도메인 컴포넌트 최소 1개 이상 생성 (빈 페이지 금지)
[ ] 도메인 훅 생성 (useQuery/useMutation 포함)
[ ] 도메인 API 함수 생성 (memberApi, orderApi 등)
[ ] 로딩 상태 처리 (isPending → 스피너 or 스켈레톤)
[ ] 빈 상태 처리 (데이터 없을 때 안내 문구)
[ ] 에러 상태 처리 (isError → 에러 메시지)
```

### 7. 로딩·빈 상태·에러 상태 필수 처리

```tsx
export function OrderTable() {
  const { data, isPending, isError } = useOrderList();

  if (isPending) {
    return <div className="flex justify-center p-8"><Spinner /></div>;
  }

  if (isError) {
    return (
      <div className="text-center text-destructive py-8">
        데이터를 불러오지 못했습니다.
      </div>
    );
  }

  if (!data?.content.length) {
    return (
      <div className="text-center text-muted-foreground py-12">
        등록된 발주 내역이 없습니다.
      </div>
    );
  }

  return <Table>...</Table>;
}
```
