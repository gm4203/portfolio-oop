// Project: 프로젝트 한 건의 정보와 그 정보가 지켜야 할 규칙을 책임진다.
// 생성 시점에 규칙을 검사하므로, 만들어진 Project 객체는 항상 유효한 상태다.

export class ValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = 'ValidationError';
  }
}

const YEAR_MONTH = /^\d{4}-(0[1-9]|1[0-2])$/; // 예: 2026-09

export class Project {
  #id;
  #title;
  #summary;
  #language;
  #tags;
  #start;
  #end;
  #url;

  constructor({ id, title, summary = '', language = '', tags = [], start, end = null, url = null }) {
    const cleanTitle = typeof title === 'string' ? title.trim() : '';
    if (!cleanTitle) throw new ValidationError('프로젝트 제목은 비어 있을 수 없습니다.');

    const cleanId = typeof id === 'string' ? id.trim() : '';
    if (!cleanId) throw new ValidationError(`"${cleanTitle}": id가 필요합니다.`);

    if (!YEAR_MONTH.test(start ?? '')) {
      throw new ValidationError(`"${cleanTitle}": 시작일은 YYYY-MM 형식이어야 합니다. (입력값: ${start})`);
    }
    if (end !== null && !YEAR_MONTH.test(end)) {
      throw new ValidationError(`"${cleanTitle}": 종료일은 YYYY-MM 형식이거나 null(진행 중)이어야 합니다.`);
    }
    // YYYY-MM 형식은 문자열 비교 순서가 날짜 순서와 같다.
    if (end !== null && end < start) {
      throw new ValidationError(`"${cleanTitle}": 종료일(${end})이 시작일(${start})보다 빠를 수 없습니다.`);
    }
    if (!Array.isArray(tags)) throw new ValidationError(`"${cleanTitle}": tags는 배열이어야 합니다.`);

    this.#id = cleanId;
    this.#title = cleanTitle;
    this.#summary = String(summary).trim();
    this.#language = String(language).trim();
    // 태그는 공백 제거, 빈 값 제외, 중복 제거 후 보관한다.
    this.#tags = [...new Set(tags.map((t) => String(t).trim()).filter(Boolean))];
    this.#start = start;
    this.#end = end;
    this.#url = url;
    Object.freeze(this);
  }

  get id() { return this.#id; }
  get title() { return this.#title; }
  get summary() { return this.#summary; }
  get language() { return this.#language; }
  get start() { return this.#start; }
  get end() { return this.#end; }
  get url() { return this.#url; }
  // 내부 배열을 그대로 내주면 밖에서 수정할 수 있으므로 복사본을 돌려준다.
  get tags() { return [...this.#tags]; }

  get isOngoing() { return this.#end === null; }

  get periodLabel() {
    const fmt = (ym) => ym.replace('-', '.');
    return `${fmt(this.#start)} ~ ${this.isOngoing ? '진행 중' : fmt(this.#end)}`;
  }

  hasTag(tag) {
    return this.#tags.includes(tag);
  }

  // 제목·설명·언어·태그 중 하나라도 키워드를 포함하면 true (대소문자 무시)
  matchesKeyword(keyword) {
    const k = keyword.trim().toLowerCase();
    if (!k) return true;
    return [this.#title, this.#summary, this.#language, ...this.#tags]
      .some((text) => text.toLowerCase().includes(k));
  }
}
