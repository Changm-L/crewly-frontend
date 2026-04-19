# Crewly — Frontend Project Context

> React + TypeScript + Vite 기반 배드민턴 동호회 관리 SaaS 프론트엔드
> 상세 규칙은 @.claude/rules/ 참조 | 반복 작업은 @.claude/skills/ 참조

---

## 기술 스택

- **Framework**: React 18 + TypeScript + Vite
- **Styling**: Tailwind CSS + shadcn/ui
- **서버 상태**: TanStack Query (React Query v5)
- **폼**: React Hook Form + Zod
- **HTTP**: native fetch + fetchClient 래퍼 (`src/lib/fetchClient.ts`)
- **라우팅**: React Router v6
- **언어**: 한국어 UI, 영어 변수명

---

## 프로젝트 구조

```
src/
├── domains/                  # 도메인 중심 구조 (백엔드와 동일)
│   ├── auth/
│   │   ├── components/       # 로그인 폼, 초대 수락 화면
│   │   ├── hooks/            # useLogin, useRegister
│   │   ├── api/              # authApi.ts
│   │   └── types/            # AuthTypes.ts
│   ├── member/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── api/
│   │   └── types/
│   ├── dues/
│   ├── order/
│   └── club/
├── pages/                    # 라우트 단위 페이지 컴포넌트 (조립만)
│   ├── LoginPage.tsx
│   ├── DashboardPage.tsx
│   ├── MemberListPage.tsx
│   └── ...
├── components/               # 공통 컴포넌트
│   ├── ui/                   # shadcn/ui 기본 컴포넌트
│   └── shared/               # 프로젝트 공통 컴포넌트
│       ├── PageHeader.tsx
│       ├── DataTable.tsx
│       └── ConfirmDialog.tsx
├── lib/
│   ├── fetchClient.ts        # fetch 래퍼 (토큰 주입, 401 재발급, 에러 파싱)
│   └── queryClient.ts        # QueryClient 설정
├── hooks/                    # 전역 공통 훅
│   └── useAuth.ts
├── types/                    # 전역 공통 타입
│   └── api.ts                # ApiResponse<T>, PageResponse<T>
├── constants/                # 상수 (라우트 경로 등)
│   └── routes.ts
└── utils/                    # 유틸 함수
```

---

## 절대 규칙 (위반 금지)

### API 통신
- 모든 API 호출은 `src/lib/fetchClient.ts`의 http 편의 함수 사용
- 도메인별 `api/` 파일에서만 API 함수 정의
- 컴포넌트에서 fetch 직접 호출 금지 → 반드시 http 편의 함수 사용
- 서버 상태는 반드시 React Query로 관리

### 컴포넌트
- 페이지 컴포넌트(`pages/`)는 도메인 컴포넌트 조립만 — 비즈니스 로직 금지
- 비즈니스 로직은 `hooks/`로 분리
- `any` 타입 사용 금지 — 반드시 타입 정의
- Props는 interface로 정의, 컴포넌트 파일 상단에 위치

### 스타일링
- Tailwind CSS 우선 사용
- 인라인 스타일 금지 (`style={{}}` 사용 금지)
- shadcn/ui 컴포넌트를 기반으로 확장

### 상태 관리
- 서버 상태 → React Query
- 전역 클라이언트 상태 → 최소화 (꼭 필요할 때만)
- 지역 상태 → useState

### 폼
- 모든 폼은 React Hook Form 사용
- 유효성 검사는 Zod 스키마로 정의
- 직접 useState로 폼 상태 관리 금지

### publicId 사용
- API 요청·응답에서 백엔드와 동일하게 `publicId`(UUID) 사용
- 내부 `id`(숫자) 절대 사용 금지

### 인증
- Access Token: `localStorage` 저장 (추후 httpOnly cookie 전환 예정)
- fetchClient에서 자동으로 Authorization 헤더 주입
- 401 응답 시 Refresh Token으로 재발급 후 재시도

---

## API 응답 타입 (백엔드와 동일)

```typescript
// src/types/api.ts
interface ApiResponse<T> {
  success: boolean;
  data: T | null;
  message: string | null;
}

interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
}
```

---

## 라우트 구조

```
/login              로그인
/register           동호회 가입
/invite/:token      초대 링크 수락 (최초 로그인)
/dashboard          메인 대시보드
/members            회원 목록
/members/:publicId  회원 상세
/orders             유니폼 발주 목록
/orders/:publicId   발주 상세
/dues               회비 현황
/settings           동호회 설정
```

---

## 상세 규칙 참조

- @.claude/rules/reusability.md — 재사용성 원칙 (컴포넌트·훅·유틸) ⭐ 최우선
- @.claude/rules/component.md — 컴포넌트 작성 규칙
- @.claude/rules/api.md — API 통신 및 React Query 규칙
- @.claude/rules/form.md — React Hook Form + Zod 규칙
- @.claude/rules/style.md — Tailwind + shadcn/ui 규칙
- @.claude/rules/git.md — 브랜치·커밋·PR 규칙 (백엔드와 동일)

## 반복 작업 Skills

- `/new-page` — 새 페이지 생성
- `/new-component` — 새 컴포넌트 생성

---

## 페르소나 정의

Crewly는 3가지 역할을 가진다. 컴포넌트·페이지 작성 시 반드시 대상 페르소나를 고려한다.

### CLUB_ADMIN (총무·회장) — 주요 고객
```
접근 범위: 동호회 전체 데이터
주요 업무:
  - 회원 등록·수정·탈퇴 처리
  - 유니폼 발주 생성·확정·엑셀 다운로드
  - 회비 납부 등록·현황 관리
  - 동호회 설정 변경
  - 모든 회원 정보 조회 (연락처 포함)
  - 밴드 회원 동기화 실행
```

### MEMBER (일반 회원)
```
접근 범위: 본인 데이터만
주요 업무:
  - 본인 프로필 조회·수정
  - 유니폼 사이즈 등록·수정
  - 본인 회비 납부 현황 조회
```

### SUPER_ADMIN (플랫폼 관리자)
```
접근 범위: 플랫폼 전체 (MVP에서는 최소화)
프론트엔드: 별도 어드민 페이지 (MVP 범위 외)
```

---

## 라우트 구조 및 접근 권한

```
공개 (인증 불필요)
  /login                  로그인
  /register               동호회 가입
  /invite/:token          초대 링크 수락 (최초 로그인)

CLUB_ADMIN 전용
  /dashboard              대시보드 (회원수·미납현황 요약)
  /members                회원 목록 (연락처 포함)
  /members/new            회원 등록
  /members/:publicId      회원 상세·수정
  /orders                 유니폼 발주 목록
  /orders/new             발주 회차 생성
  /orders/:publicId       발주 상세·확정·엑셀 다운로드
  /dues                   회비 현황 (전체 회원)
  /settings               동호회 설정

MEMBER 접근 가능
  /profile                본인 프로필·사이즈 수정
  /my-dues                본인 회비 납부 현황
```

---

## 권한 처리 규칙

### PrivateRoute 구분

```typescript
// src/components/shared/PrivateRoute.tsx  — 로그인 사용자 전체
// src/components/shared/AdminRoute.tsx   — CLUB_ADMIN 이상만
//   MEMBER가 AdminRoute 접근 시 → /profile로 리다이렉트
```

### UI 권한 분기

```typescript
const { role } = useAuth();

// CLUB_ADMIN 전용 버튼
{role === 'CLUB_ADMIN' && (
  <Button onClick={handleWithdraw}>탈퇴 처리</Button>
)}

// 연락처는 CLUB_ADMIN만 표시
{role === 'CLUB_ADMIN' && (
  <TableCell>{member.phone}</TableCell>
)}
```

페이지 컴포넌트 작성 시 주석으로 대상 페르소나 명시:
```typescript
// [CLUB_ADMIN 전용] 회원 목록 페이지
export function MemberListPage() { ... }

// [MEMBER] 본인 프로필 페이지
export function ProfilePage() { ... }
```
