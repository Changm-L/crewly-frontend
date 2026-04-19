# Git 규칙

> 로드 조건: 커밋 생성, 브랜치 작업, PR 관련 작업 시

---

## 브랜치 전략

```
main        → 배포 가능한 상태 유지 (직접 push 금지)
develop     → 통합 브랜치 (feature 브랜치 머지 대상)
feature/*   → 기능 개발
fix/*       → 버그 수정
hotfix/*    → 운영 긴급 수정 (main에서 분기)
chore/*     → 설정, 의존성, 문서 등 기능 외 작업
```

### 브랜치 명명 규칙

```bash
feature/auth-login
feature/member-csv-upload
feature/dues-monthly-dashboard
fix/member-phone-encryption
hotfix/token-expiry-bug
chore/add-testcontainers
```

---

## 커밋 메시지 규칙 (Conventional Commits)

```
{type}({scope}): {subject}

{body}        ← 선택사항 (변경 이유, 영향 범위)
{footer}      ← 선택사항 (이슈 번호 등)
```

### type 목록

| type | 용도 |
|------|------|
| `feat` | 새 기능 추가 |
| `fix` | 버그 수정 |
| `refactor` | 기능 변경 없는 코드 개선 |
| `test` | 테스트 코드 추가·수정 |
| `docs` | 문서 수정 (CLAUDE.md, README 등) |
| `chore` | 빌드 설정, 의존성, 기타 |
| `style` | 포맷, 세미콜론 등 코드 의미 없는 변경 |
| `perf` | 성능 개선 |

### scope — 도메인 단위로 작성

```
auth, club, member, dues, order, common, infra
```

### subject 작성 규칙

```
한국어로 작성
50자 이내
마침표 없음
명령형 동사로 시작 (추가, 수정, 삭제, 개선)
```

### 커밋 메시지 예시

```bash
feat(member): ClubMember 등록 API 추가
feat(auth): JWT 리프레시 토큰 발급 구현
feat(dues): 월별 납부 현황 QueryDSL 조회 추가
fix(member): 연락처 암호화 null 처리 누락 수정
refactor(order): OrderGroup 발주 확정 로직 분리
test(member): MemberService 단위 테스트 추가
chore: TestContainers MySQL 의존성 추가
docs: DTO 규칙 dto.md 업데이트
```

---

## 커밋 단위 원칙

```
하나의 커밋 = 하나의 논리적 변경
빌드가 깨진 상태로 커밋 금지 (./gradlew build -x test 통과 후 커밋)
테스트 코드는 대상 코드와 같은 커밋 또는 바로 다음 커밋에 포함
WIP(작업 중) 커밋은 PR 전에 squash
```

---

## 커밋 세분화 규칙 (필수)

여러 작업을 하나의 커밋에 몰아 넣지 않는다.
아래 기준으로 작업 단위마다 커밋을 분리한다.

### 세분화 기준

```
Entity 생성          → 커밋 1개
Repository 생성      → 커밋 1개
Service 구현         → 커밋 1개
Controller 구현      → 커밋 1개
테스트 코드 작성     → 커밋 1개
Mapper 작성          → 커밋 1개
DTO 작성             → 커밋 1개 (request/response 묶음)
Flyway 마이그레이션  → 커밋 1개
```

### 올바른 커밋 흐름 예시 (Member 도메인)

```bash
feat(member): ClubMember Entity 및 constants 추가
feat(member): ClubMemberRepository 추가
feat(member): MemberMapper 추가
feat(member): MemberCreateRequest, MemberUpdateRequest DTO 추가
feat(member): MemberDetailResponse, MemberListResponse DTO 추가
feat(member): MemberService 회원 등록·수정·탈퇴 구현
feat(member): MemberControllerDocs Swagger 인터페이스 추가
feat(member): MemberController 엔드포인트 구현
test(member): MemberServiceTest 단위 테스트 추가
test(member): MemberIntegrationTest 통합 테스트 추가
```

### 금지 패턴

```bash
# ❌ 고봉밥 커밋 — 모든 작업을 하나에 몰아넣기
feat(member): Member 도메인 전체 구현
  # 내부에 Entity, Repository, Service, Controller,
  # DTO, Mapper, Test 전부 포함 → 리뷰 불가, 롤백 불가

# ❌ 관련 없는 도메인 변경 혼재
feat(member): 회원 등록 구현 및 dues 회비 조회 수정
```

### Claude Code에 커밋 세분화 지시 방법

작업 시작 전 명시적으로 지시한다:

```
"Member 도메인 구현해줘.
 Entity → Repository → DTO → Mapper → Service → Controller → Test
 순서대로 각 단계마다 커밋 하나씩 만들어줘."
```

---

## 멀티에이전트 작업 시 추가 규칙

```
각 에이전트는 자신의 feature 브랜치에서만 커밋
common/ 패키지 수정은 main 브랜치에서만 (에이전트 금지)
하루 1~2회 develop에 머지하며 충돌 조기 해소
머지 전 ./gradlew test 통과 필수
```

---

## PR 규칙

```
제목: 커밋 메시지와 동일한 형식
      feat(member): ClubMember 등록 API 추가

본문 포함 항목:
  - 변경 사항 요약
  - 테스트 방법
  - 관련 이슈 번호 (있을 경우)

머지 전 체크리스트:
  [ ] ./gradlew build 통과
  [ ] ./gradlew test 통과
  [ ] CLAUDE.md 절대 규칙 위반 없음
  [ ] publicId만 노출, id(Long) 미노출 확인
```

---

## 금지 사항

```bash
# ❌ main에 직접 push
git push origin main

# ❌ 의미 없는 커밋 메시지
git commit -m "수정"
git commit -m "fix"
git commit -m "asdf"

# ❌ 빌드 실패 상태 커밋
# ❌ 테스트 실패 상태 커밋
# ❌ 하나의 커밋에 여러 도메인 변경 혼재
```
