import { Project, ValidationError } from './Project.js';

// ProjectCatalog: 원본 프로젝트 목록을 보관하고, 등록 규칙(유효성·id 중복)을 지키며,
// 검색 조건을 받아 결과 목록을 만들어 준다.
// 원본 배열은 외부에 직접 노출하지 않으므로 검색·정렬을 해도 원본 순서와 내용은 바뀌지 않는다.

export class ProjectCatalog {
  #projects = [];

  // 데이터 목록을 한 번에 등록한다. 잘못된 항목 하나 때문에 페이지 전체가
  // 멈추지 않도록, 유효한 항목만 등록하고 거부된 항목과 이유를 돌려준다.
  static fromData(dataList) {
    const catalog = new ProjectCatalog();
    const rejected = [];
    for (const data of dataList) {
      try {
        catalog.add(data);
      } catch (error) {
        if (!(error instanceof ValidationError)) throw error;
        rejected.push({ data, reason: error.message });
      }
    }
    return { catalog, rejected };
  }

  // Project 객체 또는 데이터 객체를 받아 등록한다. 규칙에 어긋나면 ValidationError.
  add(projectOrData) {
    const project = projectOrData instanceof Project ? projectOrData : new Project(projectOrData);
    if (this.#projects.some((p) => p.id === project.id)) {
      throw new ValidationError(`이미 등록된 id입니다: ${project.id}`);
    }
    this.#projects.push(project);
    return project;
  }

  get size() { return this.#projects.length; }

  all() { return [...this.#projects]; }

  hasTag(tag) { return this.#projects.some((p) => p.hasTag(tag)); }

  // 등록된 모든 프로젝트의 태그를 중복 없이 가나다/알파벳 순으로
  allTags() {
    const tags = new Set(this.#projects.flatMap((p) => p.tags));
    return [...tags].sort((a, b) => a.localeCompare(b, 'ko'));
  }

  // 조건에 맞는 프로젝트를 골라 정렬한 "새 배열"을 돌려준다.
  find(criteria) {
    return this.#projects
      .filter((p) => criteria.matches(p))
      .sort((a, b) => criteria.compare(a, b));
  }
}
