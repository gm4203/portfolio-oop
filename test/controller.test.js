// 객체 간 협력 테스트: Controller ↔ Catalog ↔ View
// 실제 DOM 대신 호출 내용을 기록하는 가짜(fake) 뷰를 사용한다.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ProjectCatalog } from '../js/domain/ProjectCatalog.js';
import { PortfolioController } from '../js/PortfolioController.js';
import { ProjectListView } from '../js/view/ProjectListView.js';

function setup() {
  const { catalog } = ProjectCatalog.fromData([
    { id: 'a', title: 'Alpha', tags: ['OOP'], start: '2025-03', end: '2025-06' },
    { id: 'b', title: 'Beta', tags: ['C'], start: '2026-09', end: null },
    { id: 'c', title: '<script>Gamma', tags: ['OOP'], start: '2026-01', end: '2026-02' },
  ]);
  const listEl = { innerHTML: '' };
  const countEl = { textContent: '' };
  const filterView = {
    message: '', criteria: null,
    renderOptions() {}, bind() {},
    update(criteria) { this.criteria = criteria; },
    showMessage(text) { this.message = text; },
  };
  const controller = new PortfolioController({
    catalog, filterView, listView: new ProjectListView({ listEl, countEl }),
  });
  controller.start();
  const shownIds = () => [...listEl.innerHTML.matchAll(/data-id="([^"]+)"/g)].map((m) => m[1]);
  return { controller, filterView, listEl, countEl, shownIds };
}

test('T17 [정상] 태그를 누르면 해당 프로젝트만 표시되고, 다시 누르면 원래 목록으로 돌아온다', () => {
  const { controller, countEl, shownIds } = setup();
  assert.deepEqual(shownIds(), ['b', 'c', 'a']);
  controller.toggleTag('OOP');
  assert.deepEqual(shownIds(), ['c', 'a']);
  assert.equal(countEl.textContent, '전체 3개 중 2개 표시');
  controller.toggleTag('OOP'); // 해제
  assert.deepEqual(shownIds(), ['b', 'c', 'a']);
});

test('T18 [경계] 검색 결과가 없으면 안내 문구를 표시하고, 초기화하면 원래 목록이 돌아온다', () => {
  const { controller, listEl, shownIds } = setup();
  controller.search('없는검색어');
  assert.match(listEl.innerHTML, /조건에 맞는 프로젝트가 없습니다/);
  controller.reset();
  assert.deepEqual(shownIds(), ['b', 'c', 'a']);
});

test('T19 [예외·상태 유지] 잘못된 정렬 요청은 거부하고 기존 조건과 화면을 유지한다', () => {
  const { controller, filterView, shownIds } = setup();
  controller.toggleTag('OOP');
  controller.changeSort('title');
  const before = controller.criteria;
  const shownBefore = shownIds();

  const result = controller.changeSort('random');

  assert.equal(result.ok, false);
  assert.equal(controller.criteria, before); // 같은 객체 그대로
  assert.deepEqual(shownIds(), shownBefore);
  assert.match(filterView.message, /지원하지 않는 정렬/);
});

test('T20 [예외·상태 유지] 존재하지 않는 태그 요청은 거부하고 현재 필터를 유지한다', () => {
  const { controller, shownIds } = setup();
  controller.toggleTag('C');
  const result = controller.toggleTag('없는태그');
  assert.equal(result.ok, false);
  assert.equal(controller.criteria.tag, 'C');
  assert.deepEqual(shownIds(), ['b']);
});

test('T21 [정상] 성공한 요청 후에는 이전 오류 메시지가 지워진다', () => {
  const { controller, filterView } = setup();
  controller.changeSort('random');
  assert.notEqual(filterView.message, '');
  controller.changeSort('oldest');
  assert.equal(filterView.message, '');
});

test('T22 [보안] 데이터에 HTML 태그가 있어도 글자로만 표시된다', () => {
  const { listEl } = setup();
  assert.ok(!listEl.innerHTML.includes('<script>'));
  assert.ok(listEl.innerHTML.includes('&lt;script&gt;Gamma'));
});
