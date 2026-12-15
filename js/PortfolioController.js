import { FilterCriteria } from './domain/FilterCriteria.js';
import { ValidationError } from './domain/Project.js';

// PortfolioController: 사용자 요청을 받아 객체들의 협력을 조율한다.
//   1) 요청을 새 FilterCriteria로 바꾸고 (규칙 검사는 FilterCriteria가 함)
//   2) ProjectCatalog에 결과를 묻고
//   3) 뷰에게 결과를 표시하라고 시킨다.
// 잘못된 요청은 거부하고, 현재의 유효한 조건을 그대로 유지한다.

export class PortfolioController {
  #catalog;
  #listView;
  #filterView;
  #criteria = new FilterCriteria();

  constructor({ catalog, listView, filterView }) {
    this.#catalog = catalog;
    this.#listView = listView;
    this.#filterView = filterView;
  }

  get criteria() { return this.#criteria; }

  start() {
    this.#filterView.renderOptions(this.#catalog.allTags(), FilterCriteria.SORT_OPTIONS);
    this.#filterView.bind({
      onSearch: (keyword) => this.search(keyword),
      onTagClick: (tag) => this.toggleTag(tag),
      onSortChange: (sort) => this.changeSort(sort),
      onReset: () => this.reset(),
    });
    this.#refresh('');
  }

  search(keyword) {
    return this.#tryChange(() => this.#criteria.withKeyword(keyword));
  }

  // 같은 태그를 다시 누르면 태그 필터를 해제한다.
  toggleTag(tag) {
    if (!this.#catalog.hasTag(tag)) {
      return this.#reject(`존재하지 않는 태그입니다: ${tag}`);
    }
    const next = this.#criteria.tag === tag ? null : tag;
    return this.#tryChange(() => this.#criteria.withTag(next));
  }

  changeSort(sort) {
    return this.#tryChange(() => this.#criteria.withSort(sort));
  }

  reset() {
    return this.#tryChange(() => this.#criteria.cleared());
  }

  #tryChange(makeNextCriteria) {
    try {
      this.#criteria = makeNextCriteria(); // 새 조건이 만들어진 경우에만 교체
    } catch (error) {
      if (!(error instanceof ValidationError)) throw error;
      return this.#reject(error.message);
    }
    this.#refresh('');
    return { ok: true };
  }

  #reject(message) {
    this.#refresh(`요청을 처리하지 못했습니다: ${message}`); // 기존 조건으로 다시 표시
    return { ok: false, message };
  }

  #refresh(message) {
    const results = this.#catalog.find(this.#criteria);
    this.#listView.render(results, { total: this.#catalog.size });
    this.#filterView.update(this.#criteria);
    this.#filterView.showMessage(message);
  }
}
