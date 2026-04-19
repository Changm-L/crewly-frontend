---
name: ui-guide
description: >
  UI 디자인 시스템, 색상·간격·타이포그래피 토큰, 화면 레이아웃 패턴,
  인터랙션 규칙을 제공. 컴포넌트·페이지의 시각적 일관성이 필요할 때 활성화.
  "이 화면 디자인", "컬러 적용", "레이아웃", "toast", "다이얼로그" 등의 요청 시 참고.
---

# Crewly UI Guide

## 디자인 원칙

```
톤앤매너    미니멀 · 프로페셔널 (Linear, Notion 지향)
테마        라이트 기본 + 다크 모드 지원 (CSS 변수 기반 전환)
브랜드      초록 계열 (스포츠 · 신선함)
정보 밀도   중간 (대시보드는 압축, 상세/폼은 여유)
언어        한국어 UI (Pretendard 폰트)
```

---

## 1. 색상 토큰

Tailwind + shadcn/ui의 CSS 변수를 기반으로 한다.
라이트/다크 전환은 `<html class="dark">` 토글로 처리.

### src/index.css 색상 정의

```css
:root {
  /* 브랜드 초록 — Crewly primary */
  --primary: 160 84% 39%;            /* #10B981 (emerald-500) */
  --primary-foreground: 0 0% 100%;

  /* 배경 */
  --background: 0 0% 100%;           /* #FFFFFF */
  --foreground: 222 47% 11%;         /* #0F172A */

  /* 카드·서피스 */
  --card: 0 0% 100%;
  --card-foreground: 222 47% 11%;

  /* 보조 텍스트·비활성 */
  --muted: 210 40% 96%;              /* #F1F5F9 */
  --muted-foreground: 215 16% 47%;   /* #64748B */

  /* 테두리 */
  --border: 214 32% 91%;             /* #E2E8F0 */
  --input: 214 32% 91%;

  /* 상태 색상 */
  --destructive: 0 84% 60%;          /* #EF4444 — 미납·탈퇴·삭제 */
  --destructive-foreground: 0 0% 100%;

  --warning: 38 92% 50%;             /* #F59E0B — 부분납부·주의 */
  --warning-foreground: 0 0% 100%;

  --success: 160 84% 39%;            /* primary와 동일 — 완납·활성 */
  --success-foreground: 0 0% 100%;

  /* 포커스 링 */
  --ring: 160 84% 39%;

  --radius: 0.5rem;
}

.dark {
  --background: 222 47% 11%;         /* #0F172A */
  --foreground: 210 40% 98%;

  --card: 222 47% 14%;               /* #1E293B */
  --card-foreground: 210 40% 98%;

  --muted: 217 33% 18%;              /* #1E293B */
  --muted-foreground: 215 20% 65%;

  --border: 217 33% 20%;
  --input: 217 33% 20%;

  --primary: 160 84% 45%;            /* 다크에서는 약간 밝게 */
  --primary-foreground: 222 47% 11%;

  --destructive: 0 72% 55%;
  --warning: 38 92% 55%;
}
```

### 색상 사용 기준

```
primary        Crewly 브랜드 — 주요 CTA 버튼, 활성 상태, 선택 표시
foreground     본문 텍스트
muted-foreground 보조 텍스트, 플레이스홀더, 비활성 라벨
border         테이블·카드 구분선
destructive    미납 · 탈퇴 · 삭제 액션
warning        부분납부 · 주의 필요 알림
success        완납 · 성공 알림 (primary로 대체 가능)
```

### 상태별 색상 매핑 (프로젝트 고정)

```typescript
// 회원 상태
const memberStatusVariant = {
  ACTIVE:         'default',       // primary 계열
  PENDING_INVITE: 'secondary',     // 회색
  DORMANT:        'outline',       // 테두리만
  WITHDRAWN:      'destructive',   // 빨강
};

// 회비 상태
const duesStatusVariant = {
  PAID:    'default',        // primary (초록)
  PARTIAL: 'warning',        // 노랑
  UNPAID:  'destructive',    // 빨강
};

// 발주 상태
const orderStatusVariant = {
  DRAFT:     'secondary',    // 회색
  CONFIRMED: 'default',      // primary
};
```

---

## 2. 타이포그래피

### 폰트

```css
/* src/index.css */
@import url('https://cdn.jsdelivr.net/gh/orioncactus/pretendard/dist/web/static/pretendard.css');

body {
  font-family: 'Pretendard', -apple-system, BlinkMacSystemFont, sans-serif;
  font-feature-settings: 'tnum';   /* 숫자 고정폭 — 표·금액 정렬 */
}

/* 숫자가 많은 테이블 셀 */
.tabular {
  font-variant-numeric: tabular-nums;
}
```

### 크기 체계

| 용도 | Tailwind | 픽셀 | 예시 |
|------|---------|------|------|
| 페이지 제목 | `text-2xl font-bold` | 24px | "회원 관리" |
| 섹션 제목 | `text-lg font-semibold` | 18px | "기본 정보" |
| 본문 | `text-sm` | 14px | 테이블 내용, 폼 값 |
| 레이블 | `text-sm font-medium` | 14px | 폼 Label |
| 보조 텍스트 | `text-xs text-muted-foreground` | 12px | 헬퍼 텍스트, 캡션 |
| 에러 메시지 | `text-xs text-destructive` | 12px | 폼 검증 오류 |

```tsx
// 페이지 제목
<h1 className="text-2xl font-bold tracking-tight">회원 관리</h1>

// 섹션 제목
<h2 className="text-lg font-semibold">기본 정보</h2>

// 보조 설명
<p className="text-xs text-muted-foreground">
  연락처는 암호화되어 저장됩니다.
</p>
```

---

## 3. 간격 시스템

Tailwind spacing 기반. 자주 쓰는 패턴 고정.

```
페이지 패딩        p-6                    (24px)
섹션 간 수직 간격  space-y-6              (24px)
카드 내부 패딩     p-6 (CardContent 기본)
폼 필드 간 간격   space-y-4              (16px)
폼 레이블-입력    space-y-1.5            (6px)
버튼 그룹         gap-2                  (8px)
인라인 요소       gap-1.5                (6px)
테이블 셀 패딩    기본 (shadcn/ui Table)
```

### 반응형 컨테이너

```tsx
// 페이지 최상단 컨테이너
<div className="p-6 space-y-6">
  <PageHeader ... />
  <Card>...</Card>
</div>

// 폼 페이지 (좁은 너비)
<div className="p-6 mx-auto max-w-2xl space-y-6">
  <PageHeader ... />
  <Card><CardContent>...</CardContent></Card>
</div>

// 대시보드 (넓은 너비)
<div className="p-6 mx-auto max-w-7xl space-y-6">
  <PageHeader ... />
  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">...</div>
</div>
```

---

## 4. 화면 레이아웃 패턴

### 목록 페이지

```tsx
// pages/MemberListPage.tsx
export function MemberListPage() {
  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="회원 관리"
        description="동호회 회원을 등록·관리합니다."
        action={
          <Button asChild>
            <Link to="/members/new">회원 등록</Link>
          </Button>
        }
      />
      <MemberListFilter />      {/* 검색·필터 영역 */}
      <MemberTable />            {/* DataTable */}
      <Pagination />             {/* 페이지네이션 */}
    </div>
  );
}
```

구성 요소: `PageHeader` → `Filter` → `DataTable` → `Pagination` 수직 배치.

### 상세 페이지

```tsx
// pages/MemberDetailPage.tsx
export function MemberDetailPage() {
  const { publicId } = useParams();
  const { data } = useMemberDetail(publicId);

  return (
    <div className="p-6 mx-auto max-w-4xl space-y-6">
      <PageHeader
        title={data?.name ?? '회원 상세'}
        action={
          <div className="flex gap-2">
            <Button variant="outline">수정</Button>
            <Button variant="destructive">탈퇴 처리</Button>
          </div>
        }
      />

      <Card>
        <CardHeader>
          <CardTitle>기본 정보</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <DetailField label="이름" value={data?.name} />
          <DetailField label="연락처" value={formatPhone(data?.phone)} />
          <DetailField label="성별" value={GenderLabel[data?.gender]} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>유니폼 사이즈</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <DetailField label="상의" value={data?.uniformTopSize} />
          <DetailField label="하의" value={data?.uniformBottomSize} />
        </CardContent>
      </Card>
    </div>
  );
}
```

### 폼 페이지

```tsx
// pages/MemberCreatePage.tsx
export function MemberCreatePage() {
  return (
    <div className="p-6 mx-auto max-w-2xl space-y-6">
      <PageHeader
        title="회원 등록"
        description="새로운 회원 정보를 입력합니다."
      />
      <Card>
        <CardContent className="pt-6">
          <MemberCreateForm onSuccess={...} />
        </CardContent>
      </Card>
    </div>
  );
}
```

### 대시보드 (카드 그리드)

```tsx
// pages/DashboardPage.tsx
export function DashboardPage() {
  return (
    <div className="p-6 mx-auto max-w-7xl space-y-6">
      <PageHeader title="대시보드" />

      {/* 요약 카드 — 3~4열 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="전체 회원" value="127명" />
        <StatCard title="이번 달 완납" value="84명" />
        <StatCard title="미납" value="12명" tone="destructive" />
        <StatCard title="진행 중 발주" value="1건" />
      </div>

      {/* 2열 레이아웃 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RecentMembers />
        <RecentDues />
      </div>
    </div>
  );
}
```

---

## 5. 폼 디자인 규칙

### 필드 구조

```tsx
<FormField label="이름" required error={errors.name?.message}>
  <Input {...register('name')} />
</FormField>
```

```tsx
// src/components/shared/FormField.tsx
interface FormFieldProps {
  label: string;
  required?: boolean;
  error?: string;
  helperText?: string;
  children: React.ReactNode;
}

export function FormField({ label, required, error, helperText, children }: FormFieldProps) {
  return (
    <div className="space-y-1.5">
      <Label>
        {label}
        {required && <span className="text-destructive ml-0.5">*</span>}
      </Label>
      {children}
      {error && <p className="text-xs text-destructive">{error}</p>}
      {!error && helperText && (
        <p className="text-xs text-muted-foreground">{helperText}</p>
      )}
    </div>
  );
}
```

### 버튼 배치

```tsx
// 단일 제출 버튼 — 전체 너비
<Button type="submit" className="w-full">회원 등록</Button>

// 취소 + 제출 — 우측 정렬
<div className="flex justify-end gap-2">
  <Button type="button" variant="outline" onClick={onCancel}>취소</Button>
  <Button type="submit">저장</Button>
</div>
```

---

## 6. 인터랙션 규칙

### toast 메시지 (sonner)

```tsx
import { toast } from 'sonner';

// 성공
toast.success('회원이 등록되었습니다.');

// 실패
toast.error(error.message);

// 정보
toast('유니폼 발주가 확정되었습니다.');

// 금지: 애매한 메시지
toast('완료');              // ❌
toast('저장되었습니다');     // ❌ (무엇이 저장?)
toast.success('회원 정보가 저장되었습니다.');  // ✅
```

### 확인 다이얼로그 사용 기준

```
반드시 ConfirmDialog 사용하는 액션:
  - 회원 탈퇴 처리 (개인정보 즉시 삭제)
  - 발주 확정 (이후 수정 불가)
  - 데이터 영구 삭제

사용하지 않는 액션:
  - 일반 저장·수정
  - 조회·필터링
  - 페이지 이동
```

```tsx
<ConfirmDialog
  open={open}
  title="회원 탈퇴 처리"
  description="탈퇴 처리 시 개인정보가 즉시 삭제되며 복구할 수 없습니다. 계속하시겠습니까?"
  confirmLabel="탈퇴 처리"
  variant="destructive"
  onConfirm={handleWithdraw}
  onCancel={() => setOpen(false)}
/>
```

### 로딩 상태 표시 기준

```
Skeleton 사용
  - 페이지 진입 시 테이블·카드 로딩
  - 상세 페이지 데이터 로딩
  → 레이아웃 유지하며 내용만 뿌옇게

Spinner (Loader2) 사용
  - 버튼 내부 제출 중 표시
  - 작은 영역 인라인 로딩

disabled 처리
  - 폼 제출 중 버튼 disabled + 라벨 변경
    "저장" → "저장 중..."
```

### 버튼 라벨 규칙

```
등록·생성    "회원 등록", "발주 생성"
수정         "저장", "수정 완료"
삭제·탈퇴    "탈퇴 처리", "삭제"
확인         "확인", "완료"
취소         "취소"
다운로드     "엑셀 다운로드"
업로드       "CSV 업로드"

금지: "제출", "OK", "등록하기" (동사 원형 사용)
```

---

## 7. 다크 모드 전환

```tsx
// src/hooks/useTheme.ts
export function useTheme() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('theme');
    if (saved === 'light' || saved === 'dark') return saved;
    return window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark' : 'light';
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('theme', theme);
  }, [theme]);

  return {
    theme,
    toggleTheme: () => setTheme(t => t === 'light' ? 'dark' : 'light'),
  };
}
```

```tsx
// 헤더에 토글 버튼
<Button variant="ghost" size="icon" onClick={toggleTheme}>
  {theme === 'light' ? <Moon /> : <Sun />}
</Button>
```

---

## 8. 반응형 규칙

```
모바일 우선. 주요 break point:
  sm: 640px    (모바일 가로)
  md: 768px    (태블릿)
  lg: 1024px   (데스크탑)

테이블 → 모바일에서 overflow-x-auto
필터 → 모바일에서 flex-col, 데스크탑에서 flex-row
대시보드 카드 → grid-cols-1 md:grid-cols-2 lg:grid-cols-4
```

---

## 체크리스트 (UI 작업 시)

```
[ ] primary 색상 = Crewly 초록 (emerald-500) 사용
[ ] 상태 색상은 variantMap 상수 참조 (임의 지정 금지)
[ ] 한국어 UI + Pretendard 폰트 적용
[ ] 숫자 정렬이 필요한 셀은 tabular 클래스 적용
[ ] 페이지 구조는 레이아웃 패턴 중 하나를 따른다
[ ] toast 메시지는 구체적으로 (무엇이 어떻게 됐는지)
[ ] 파괴적 액션(탈퇴·삭제·확정)은 ConfirmDialog 필수
[ ] 다크 모드에서도 대비 확인 (border·muted 색상 주의)
[ ] 버튼 라벨은 명사형 (동사 원형 금지)
```