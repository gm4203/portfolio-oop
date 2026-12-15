import { ValidationError } from './Project.js';

// FilterCriteria: 사용자가 고른 검색 조건(키워드, 태그, 정렬)을 표현하고
// "어떤 프로젝트가 조건에 맞는가", "어떤 순서로 놓는가"를 판단한다.
// 불변(immutable) 객체: 조건을 바꾸면 기존 객체를 고치지 않고 새 객체를 만든다.
// 그래서 잘못된 변경 요청이 실패해도 기존의 유효한 조건은 그대로 남는다.

const SORTS = {
  newest: { label: '최신순', compare: (a, b) => b.start.localeCompare(a.start) || a.title.localeCompare(b.title) },
  oldest: { label: '오래된순', compare: (a, b) => a.start.localeCompare(b.start) || a.title.localeCompare(b.title) },
  title: { label: '이름순', compare: (a, b) => a.title.localeCompare(b.title, 'ko') },
};

export class FilterCriteria {
  #keyword;
  #tag;
  #sort;

  static get SORT_OPTIONS() {
    return Object.entries(SORTS).map(([value, { label }]) => ({ value, label }));
  }

  constructor({ keyword = '', tag = null, sort = 'newest' } = {}) {
    if (!(sort in SORTS)) throw new ValidationError(`지원하지 않는 정렬 방식입니다: ${sort}`);
    if (tag !== null && (typeof tag !== 'string' || !tag.trim())) {
      throw new ValidationError('태그는 비어 있지 않은 문자열이거나 null이어야 합니다.');
    }
    this.#keyword = String(keyword).trim();
    this.#tag = tag === null ? null : tag.trim();
    this.#sort = sort;
    Object.freeze(this);
  }

  get keyword() { return this.#keyword; }
  get tag() { return this.#tag; }
  get sort() { return this.#sort; }

  // 아무 조건도 걸려 있지 않은지 (정렬은 필터가 아니므로 제외)
  get isEmpty() { return this.#keyword === '' && this.#tag === null; }

  withKeyword(keyword) { return new FilterCriteria({ keyword, tag: this.#tag, sort: this.#sort }); }
  withTag(tag) { return new FilterCriteria({ keyword: this.#keyword, tag, sort: this.#sort }); }
  withSort(sort) { return new FilterCriteria({ keyword: this.#keyword, tag: this.#tag, sort }); }
  // 필터 조건만 해제하고 사용자가 고른 정렬은 유지한다.
  cleared() { return new FilterCriteria({ sort: this.#sort }); }

  matches(project) {
    if (this.#tag !== null && !project.hasTag(this.#tag)) return false;
    return project.matchesKeyword(this.#keyword);
  }

  compare(a, b) {
    return SORTS[this.#sort].compare(a, b);
  }
}
