// 도메인 객체(Project, FilterCriteria, ProjectCatalog) 테스트
// 실행: npm test  (또는 node --test test/)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Project, ValidationError } from '../js/domain/Project.js';
import { FilterCriteria } from '../js/domain/FilterCriteria.js';
import { ProjectCatalog } from '../js/domain/ProjectCatalog.js';
import { projects as realData } from '../js/data/projects.js';

const sample = () => [
  { id: 'a', title: 'Alpha', tags: ['OOP', 'Web'], start: '2025-03', end: '2025-06', language: 'Java' },
  { id: 'b', title: 'Beta', tags: ['C'], start: '2026-09', end: null, summary: '운영체제 실습' },
  { id: 'c', title: 'Gamma', tags: ['OOP'], start: '2026-01', end: '2026-02' },
];

// ── Project: 정보와 규칙 ───────────────────────────────

test('T1 [정상] 유효한 데이터로 Project를 만들면 정보가 정리되어 보관된다', () => {
  const p = new Project({ id: ' x ', title: '  제목  ', tags: ['OOP', ' OOP ', '', 'Web'], start: '2026-03', end: null });
  assert.equal(p.id, 'x');
  assert.equal(p.title, '제목');
  assert.deepEqual(p.tags, ['OOP', 'Web']); // 공백 제거 + 빈 값·중복 제거
  assert.equal(p.isOngoing, true);
  assert.equal(p.periodLabel, '2026.03 ~ 진행 중');
});

test('T2 [예외] 제목이 비어 있으면 생성을 거부한다', () => {
  assert.throws(() => new Project({ id: 'x', title: '   ', start: '2026-01' }), ValidationError);
});

test('T3 [예외] 종료일이 시작일보다 빠르면 거부하고, 같은 달은 허용한다', () => {
  assert.throws(() => new Project({ id: 'x', title: 't', start: '2026-05', end: '2026-04' }), /빠를 수 없습니다/);
  assert.doesNotThrow(() => new Project({ id: 'x', title: 't', start: '2026-05', end: '2026-05' })); // 경계값
});

test('T4 [예외] 날짜 형식이 틀리면 거부한다', () => {
  assert.throws(() => new Project({ id: 'x', title: 't', start: '2026-13' }), ValidationError);
  assert.throws(() => new Project({ id: 'x', title: 't', start: '2026/01' }), ValidationError);
});

test('T5 [상태 유지] 외부에서 tags 배열을 수정해도 Project 내부 상태는 바뀌지 않는다', () => {
  const p = new Project({ id: 'x', title: 't', tags: ['OOP'], start: '2026-01' });
  p.tags.push('해킹');
  assert.deepEqual(p.tags, ['OOP']);
  assert.throws(() => { p.title = '변경'; }, TypeError); // getter만 있으므로 직접 대입 불가
});

// ── FilterCriteria: 조건 판단, 불변성 ───────────────────

test('T6 [상태 유지] 조건을 바꾸면 새 객체가 만들어지고 기존 조건은 그대로다', () => {
  const base = new FilterCriteria();
  const next = base.withKeyword('oop').withTag('Web');
  assert.equal(base.keyword, '');
  assert.equal(base.tag, null);
  assert.equal(next.keyword, 'oop');
  assert.equal(next.tag, 'Web');
});

test('T7 [예외] 지원하지 않는 정렬 방식은 거부한다', () => {
  assert.throws(() => new FilterCriteria().withSort('random'), ValidationError);
});

test('T8 [정상] cleared()는 필터만 해제하고 정렬은 유지한다', () => {
  const c = new FilterCriteria({ keyword: 'a', tag: 'OOP', sort: 'title' }).cleared();
  assert.equal(c.isEmpty, true);
  assert.equal(c.sort, 'title');
});

// ── ProjectCatalog: 목록 관리, 검색 ────────────────────

test('T9 [정상] 태그 필터 + 키워드 검색이 함께 적용된다', () => {
  const { catalog } = ProjectCatalog.fromData(sample());
  const ids = (list) => list.map((p) => p.id);
  assert.deepEqual(ids(catalog.find(new FilterCriteria({ tag: 'OOP' }))), ['c', 'a']); // 최신순
  assert.deepEqual(ids(catalog.find(new FilterCriteria({ tag: 'OOP', keyword: 'alp' }))), ['a']);
  assert.deepEqual(ids(catalog.find(new FilterCriteria({ keyword: '운영체제' }))), ['b']); // 설명도 검색
});

test('T10 [정상] 정렬: 최신순 / 오래된순 / 이름순', () => {
  const { catalog } = ProjectCatalog.fromData(sample());
  const ids = (sort) => catalog.find(new FilterCriteria({ sort })).map((p) => p.id);
  assert.deepEqual(ids('newest'), ['b', 'c', 'a']);
  assert.deepEqual(ids('oldest'), ['a', 'c', 'b']);
  assert.deepEqual(ids('title'), ['a', 'b', 'c']);
});

test('T11 [경계] 검색 결과가 없으면 빈 배열을 돌려준다', () => {
  const { catalog } = ProjectCatalog.fromData(sample());
  assert.deepEqual(catalog.find(new FilterCriteria({ keyword: '존재하지않는검색어' })), []);
});

test('T12 [상태 유지] 검색·정렬을 해도 원본 목록의 순서와 개수는 바뀌지 않는다', () => {
  const { catalog } = ProjectCatalog.fromData(sample());
  const before = catalog.all().map((p) => p.id);
  catalog.find(new FilterCriteria({ sort: 'title', tag: 'OOP' }));
  const result = catalog.find(new FilterCriteria());
  result.pop(); // 결과 배열을 망가뜨려도
  assert.deepEqual(catalog.all().map((p) => p.id), before); // 원본은 그대로
  assert.equal(catalog.size, 3);
});

test('T13 [예외] 중복 id는 등록을 거부하고, 기존 목록은 유지된다', () => {
  const { catalog } = ProjectCatalog.fromData(sample());
  assert.throws(() => catalog.add({ id: 'a', title: '중복', start: '2026-01' }), /이미 등록된 id/);
  assert.equal(catalog.size, 3);
});

test('T14 [예외] 잘못된 항목이 섞여 있으면 그 항목만 거부하고 나머지는 등록한다', () => {
  const { catalog, rejected } = ProjectCatalog.fromData([
    ...sample(),
    { id: 'bad1', title: '', start: '2026-01' },
    { id: 'bad2', title: '날짜 오류', start: '2026-05', end: '2026-01' },
  ]);
  assert.equal(catalog.size, 3);
  assert.equal(rejected.length, 2);
});

test('T15 [확장] 새 프로젝트를 추가하면 기존 검색·태그 목록에 바로 반영된다', () => {
  const { catalog } = ProjectCatalog.fromData(sample());
  catalog.add({ id: 'd', title: 'Delta', tags: ['Game Dev'], start: '2026-12', end: null });
  assert.ok(catalog.allTags().includes('Game Dev'));
  assert.equal(catalog.find(new FilterCriteria())[0].id, 'd'); // 최신순 맨 앞
});

test('T16 [정상] 실제 포트폴리오 데이터는 모두 규칙을 통과한다', () => {
  const { catalog, rejected } = ProjectCatalog.fromData(realData);
  assert.deepEqual(rejected, []);
  assert.equal(catalog.size, realData.length);
});
