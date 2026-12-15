// 포트폴리오에 표시할 프로젝트 데이터.
// 새 프로젝트를 추가할 때는 이 배열에 객체 하나만 추가하면 된다. (HTML·JS 수정 불필요)
//   id       : 다른 프로젝트와 겹치지 않는 영문 식별자 (필수)
//   title    : 제목 (필수, 빈 문자열 불가)
//   start    : 시작 연월 "YYYY-MM" (필수)
//   end      : 종료 연월 "YYYY-MM", 진행 중이면 null (시작보다 빠를 수 없음)
//   summary, language, tags, url : 선택

export const projects = [
  {
    id: 'graduation-game',
    title: '졸업작품 게임',
    summary: '2026년 12월 완성을 목표로 개발 중인 졸업작품 게임입니다. 게임 오브젝트를 클래스로 설계하며 객체지향 설계를 실전에 적용하고 있습니다.',
    language: 'Game Engine',
    tags: ['Game Dev', '졸업작품', 'OOP'],
    start: '2026-09',
    end: '2026-12',
  },
  {
    id: 'os-lecture',
    title: 'OS-lecture',
    summary: '운영체제 강의 실습 저장소. 프로세스 생성, CPU 스케줄링, 동기화 등 핵심 개념을 C로 직접 구현했습니다.',
    language: 'C',
    tags: ['운영체제', 'Scheduling', 'Synchronization'],
    start: '2026-09',
    end: '2026-12',
    url: 'https://github.com/gm4203/OS-lecture',
  },
  {
    id: 'cpp-practice',
    title: 'C-_plusplus',
    summary: 'C++ 문법과 객체지향 프로그래밍(클래스, 상속, 다형성), STL 활용을 연습한 기록입니다.',
    language: 'C++',
    tags: ['OOP', 'STL'],
    start: '2025-03',
    end: '2025-06',
    url: 'https://github.com/gm4203/C-_plusplus',
  },
  {
    id: 'codetree-tils',
    title: 'codetree-TILs',
    summary: '코드트리에서 푼 알고리즘 문제와 풀이 과정을 기록하는 TIL 저장소입니다.',
    language: 'Java',
    tags: ['Algorithm', 'TIL'],
    start: '2024-01',
    end: null,
    url: 'https://github.com/gm4203/codetree-TILs',
  },
  {
    id: 'portfolio-oop',
    title: '포트폴리오 객체지향 개선',
    summary: '포트폴리오의 프로젝트 목록을 객체로 관리하고 검색·태그 필터·정렬 기능을 추가했습니다.',
    language: 'JavaScript',
    tags: ['OOP', 'Web'],
    start: '2026-09',
    end: '2026-12',
    url: 'https://github.com/gm4203/portfolio-oop',
  },
];
