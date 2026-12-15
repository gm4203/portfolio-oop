# 포트폴리오 객체지향 개선: 프로젝트 목록 관리 + 검색·태그 필터·정렬

1차 과제에서 만든 포트폴리오(https://gm4203.github.io)의 **Projects 섹션**을 JavaScript 객체로 다시 설계했다.
프로젝트 정보를 데이터 파일 한 곳에서 관리하고, 그 데이터로 카드를 자동 생성하며, 검색·태그 필터·정렬 기능을 추가했다.

- 실행 페이지: https://gm4203.github.io/portfolio-oop/
- 개선 전 원본: [`before/index.html`](before/index.html)
- 개선 후: [`index.html`](index.html) + [`js/`](js/)

## 1. 실행 방법

| 목적 | 방법 |
|---|---|
| 브라우저에서 보기 | 위 실행 페이지 접속. 로컬에서는 폴더에서 `python -m http.server` 실행 후 `http://localhost:8000` 접속 (ES 모듈을 쓰므로 `index.html` 파일을 더블클릭하면 동작하지 않음) |
| 테스트 실행 | Node.js 18 이상에서 `npm test` (외부 라이브러리 설치 불필요) |
| 새 프로젝트 추가 | `js/data/projects.js` 배열에 객체 하나 추가 (HTML·다른 JS 수정 불필요) |

## 2. 무엇을, 왜 개선했는가

| | 개선 전 | 개선 후 |
|---|---|---|
| 콘텐츠 위치 | 프로젝트마다 카드 HTML을 `index.html`에 직접 작성 | `projects.js`에 데이터로만 작성, 카드는 자동 생성 |
| 새 프로젝트 추가 | 기존 카드 HTML 약 6줄을 복사해 수정 (태그 누락·오타 위험) | 데이터 객체 하나 추가 |
| 규칙 검사 | 없음 (제목이 비거나 기간이 뒤바뀌어도 그대로 표시) | 제목 필수, 날짜 형식, 종료일 ≥ 시작일, id 중복 금지 |
| 탐색 | 없음 | 키워드 검색, 태그 필터, 최신순/오래된순/이름순 정렬 |

프로젝트가 늘어날수록 HTML을 복사해 고치는 방식은 실수가 생기기 쉽고, 원하는 프로젝트를 찾기도 어려워진다.
그래서 **"데이터 관리 · 조건 판단 · 화면 표시"를 서로 다른 객체가 맡도록** 나누었다.
화면의 다른 섹션(About, Skills 등)은 개선 전과 동일하다.

## 3. 주요 객체와 협력

| 객체 | 관리하는 정보 (상태) | 책임 (동작) |
|---|---|---|
| `Project` | id, 제목, 설명, 언어, 태그, 시작·종료 연월 | 생성 시 규칙 검사, 기간 표시 문자열, 태그 보유 여부, 키워드 일치 여부 |
| `ProjectCatalog` | 원본 프로젝트 목록 | 등록(중복 id 거부), 전체 태그 목록, 조건에 맞는 결과 목록 생성 |
| `FilterCriteria` | 키워드, 선택 태그, 정렬 방식 | 조건 변경 시 새 조건 생성(불변), 항목이 조건에 맞는지 판단, 정렬 비교 |
| `PortfolioController` | 현재 조건 | 사용자 요청을 받아 위 객체들에 일을 나눠 맡기고, 잘못된 요청은 거부 |
| `ProjectListView` / `ProjectCardRenderer` | 표시할 DOM 요소 | 결과 목록·개수·"결과 없음" 표시 / 프로젝트 1건 → 카드 HTML |
| `FilterBarView` | 검색창·태그 버튼·정렬 선택 요소 | 사용자 조작을 컨트롤러에 전달, 현재 조건을 화면에 반영 |

**예: 사용자가 `OOP` 태그 버튼을 눌렀을 때**

```mermaid
sequenceDiagram
    actor U as 사용자
    participant F as FilterBarView
    participant C as PortfolioController
    participant K as ProjectCatalog
    participant FC as FilterCriteria
    participant L as ProjectListView
    U->>F: OOP 버튼 클릭
    F->>C: toggleTag("OOP")
    C->>K: hasTag("OOP")? (없는 태그면 거부)
    C->>FC: withTag("OOP") → 새 FilterCriteria
    C->>K: find(새 조건)
    K->>FC: matches(p) / compare(a, b)
    K-->>C: 결과 배열 (원본은 그대로)
    C->>L: render(결과, 전체 개수)
    C->>F: update(새 조건) — 버튼 활성 표시
```

## 4. 적용한 객체지향 개념

- **캡슐화**: 모든 상태를 `#` private 필드에 두고 getter로만 공개했다. `Project.tags`는 복사본을 돌려주므로 밖에서 배열을 수정해도 내부 상태가 바뀌지 않는다 (T5).
- **불변 객체 (Value Object)**: `Project`와 `FilterCriteria`는 `Object.freeze`로 만든 뒤 바뀌지 않는다. 조건을 바꿀 때는 `withTag()`처럼 새 객체를 만든다.
- **책임 분리**: 규칙은 도메인 객체(`Project`, `FilterCriteria`), 목록 관리는 `ProjectCatalog`, 표시는 View가 맡는다. View는 DOM 요소를 생성자로 전달받으므로, 테스트에서는 가짜 객체로 바꿔 협력 과정을 확인할 수 있다.
- **상속은 사용하지 않았다.** 프로젝트 종류별로 동작이 달라지는 부분이 없어서, 상속 계층을 만들면 구조만 복잡해진다. 대신 작은 객체들을 조합했다.

## 5. 중요한 설계 결정

**결정 1. 검색 조건을 불변 객체로 만들었다.**
`criteria.sort = "random"`처럼 기존 조건을 직접 고치면, 값이 잘못됐을 때 이미 상태가 망가진 뒤라 되돌리기 어렵다.
그래서 `withSort()`가 새 객체를 만드는 과정에서 검사하고, 검사를 통과했을 때만 컨트롤러가 현재 조건을 교체하도록 했다.
그 결과 잘못된 요청은 거부되고 **기존의 유효한 조건과 화면이 그대로 유지된다** (T19, T20).
이 방식은 변경할 때마다 작은 객체를 새로 만든다는 비용이 있다. 하지만 조건은 값 3개뿐이라 성능 영향은 없다.

**결정 2. 규칙 검사를 `Project` 생성자에 두었다.**
검사를 View나 데이터 파일에 흩어 두면, 검사를 빠뜨린 경로로 잘못된 데이터가 들어올 수 있다.
`Project`를 만드는 유일한 방법이 생성자이고 생성자에서 검사하므로, **존재하는 모든 `Project`는 항상 유효하다**.
또 `ProjectCatalog.fromData()`는 잘못된 항목만 거부하고 나머지는 등록한다. 데이터 하나의 오타 때문에 포트폴리오 전체가 비어 보이는 일을 막기 위해서다. 거부된 항목과 이유는 콘솔에 경고로 출력한다 (T14).

## 6. 확인 사례

자동 테스트 22개(`test/`)를 작성했고, `npm test` 결과 22개 모두 통과했다. 그중 대표 사례는 다음과 같다.

| # | 구분 | 입력·요청 | 예상 결과 | 실제 결과 |
|---|---|---|---|---|
| T17 | 정상 | `OOP` 태그 클릭 → 다시 클릭 | 3개 중 OOP 2개만 표시 → 다시 3개 전부 표시 | 통과 |
| T10 | 정상 | 정렬을 최신순/오래된순/이름순으로 변경 | 각 기준대로 순서 변경 | 통과 |
| T2 | 예외 | 제목이 공백뿐인 프로젝트 생성 | `ValidationError`로 거부 | 통과 |
| T3 | 예외·경계 | 종료 2026-04 < 시작 2026-05 / 시작=종료 | 앞은 거부, 같은 달은 허용 | 통과 |
| T18 | 경계 | 없는 검색어 입력 → 필터 초기화 | "조건에 맞는 프로젝트가 없습니다" 표시 → 원래 목록 복귀 | 통과 |
| T19 | 예외·상태 유지 | OOP+이름순 상태에서 `changeSort("random")` | 거부 메시지 표시, 조건 객체와 화면 그대로 | 통과 |
| T12 | 상태 유지 | 검색·정렬 후 결과 배열 수정 | 원본 목록 순서·개수 변화 없음 | 통과 |
| T15 | 확장 | 새 프로젝트(`Game Dev` 태그) 추가 | 태그 목록과 최신순 맨 앞에 바로 반영 | 통과 |

**브라우저 수동 확인** (Chrome, 재현 절차): ① 페이지를 열면 "전체 5개 중 5개 표시"가 나온다. ② `OOP`를 클릭하고 이름순을 선택하면 3개만 표시된다. ③ 개발자 도구 콘솔에서 `portfolio.changeSort('random')`을 실행하면 주황색 거부 메시지가 나오고 목록은 그대로다. ④ 검색창에 `없는검색어`를 입력하면 안내 문구가 나온다. ⑤ "필터 초기화"를 누르면 5개가 다시 표시된다.

| 태그·정렬 적용 | 잘못된 요청 거부 | 결과 없음 |
|---|---|---|
| ![](docs/2_tag_sort.png) | ![](docs/3_invalid_request.png) | ![](docs/4_no_result.png) |

**유지된 기존 동작**: 개선 전에 표시되던 프로젝트 카드(제목, 언어, 설명, 태그, 저장소 링크)가 개선 후에도 같은 디자인으로 표시된다. 나머지 섹션은 코드 변경이 없다.

## 7. 다른 방법과 비교한 이점·비용·한계

- **이점**: 콘텐츠 추가가 데이터 한 줄로 끝난다. 규칙이 한 곳에 모여 있어 잘못된 데이터가 화면에 나오지 않는다. 표시 방식을 바꿀 때는 `ProjectCardRenderer`만 고치면 된다. 도메인 객체는 DOM 없이 테스트할 수 있다.
- **비용**: 파일과 클래스가 늘어서, 카드 몇 장을 HTML로 직접 쓰는 것보다 처음 이해하는 데 시간이 든다.
- **한계**: JavaScript가 꺼져 있으면 프로젝트 목록이 보이지 않는다 (안내 문구만 표시). 검색 조건이 URL에 저장되지 않아 새로고침하면 초기화된다. 데이터 오류는 콘솔에서만 알려 준다.
- **다른 방법과 비교**: Python으로 HTML을 미리 생성하는 방식은 JavaScript 없이도 보이는 장점이 있다. 하지만 검색·필터 같은 상호작용은 결국 브라우저 코드가 필요하다. 그래서 한 언어로 관리와 상호작용을 모두 처리할 수 있는 JavaScript 방식을 택했다.

## 8. 파일 구조

```
index.html                    개선 후 페이지 (Projects 섹션이 데이터로 생성됨)
before/index.html             개선 전 원본
js/data/projects.js           프로젝트 데이터 (콘텐츠 추가는 여기만)
js/domain/Project.js          프로젝트 1건 + 규칙
js/domain/FilterCriteria.js   검색 조건 (불변)
js/domain/ProjectCatalog.js   원본 목록 관리 + 검색
js/view/ProjectListView.js    목록·카드 표시
js/view/FilterBarView.js      검색창·태그·정렬 UI
js/PortfolioController.js     요청 처리와 객체 간 협력 조율
js/main.js                    객체 생성·연결
test/                         자동 테스트 (node:test)
docs/                         동작 확인 스크린샷
```

## 참고 자료

- 페이지 디자인: 1차 과제에서 만든 본인 포트폴리오
- 글꼴: [Pretendard](https://github.com/orioncactus/pretendard) (SIL Open Font License)
- 테스트: Node.js 내장 [`node:test`](https://nodejs.org/api/test.html)
- 설계와 코드 작성에 AI 도구(Claude)를 활용했으며, 모든 설계와 동작을 직접 검토하고 테스트로 확인했다.
