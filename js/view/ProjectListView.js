// 화면 표시 담당 객체들. 데이터를 판단하거나 바꾸지 않고, 받은 결과를 보여 주기만 한다.

// HTML에 들어갈 문자를 이스케이프해서, 데이터에 <, > 등이 있어도 태그로 해석되지 않게 한다.
export function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

// ProjectCardRenderer: Project 한 건을 카드 HTML 한 장으로 바꾼다.
// 카드 모양을 바꾸고 싶으면 이 클래스만 고치면 된다.
export class ProjectCardRenderer {
  render(project) {
    const tags = project.tags.map((t) => `<span class="tag">${escapeHtml(t)}</span>`).join('');
    const badge = project.isOngoing ? '<span class="badge">진행 중</span>' : '';
    const body = `
        <div class="top">
          <h3>${escapeHtml(project.title)} ${badge}</h3>
          <span class="lang">${escapeHtml(project.language)}</span>
        </div>
        <div class="period">${escapeHtml(project.periodLabel)}</div>
        <p>${escapeHtml(project.summary)}</p>
        <div class="tags">${tags}</div>`;
    // 링크가 있으면 카드 전체를 링크로, 없으면 일반 카드로 표시한다.
    return project.url
      ? `<a class="card project" data-id="${escapeHtml(project.id)}" href="${escapeHtml(project.url)}" target="_blank" rel="noopener">${body}</a>`
      : `<div class="card project" data-id="${escapeHtml(project.id)}">${body}</div>`;
  }
}

// ProjectListView: 결과 목록 전체와 "n개 중 m개" 안내, 결과 없음 메시지를 표시한다.
// listEl, countEl은 innerHTML / textContent 속성만 있으면 되므로 테스트에서는 가짜 객체로 대체할 수 있다.
export class ProjectListView {
  #listEl;
  #countEl;
  #renderer;

  constructor({ listEl, countEl, renderer = new ProjectCardRenderer() }) {
    this.#listEl = listEl;
    this.#countEl = countEl;
    this.#renderer = renderer;
  }

  render(projects, { total }) {
    this.#countEl.textContent = `전체 ${total}개 중 ${projects.length}개 표시`;
    this.#listEl.innerHTML = projects.length === 0
      ? '<p class="empty">조건에 맞는 프로젝트가 없습니다. 검색어나 태그를 바꾸거나 "필터 초기화"를 눌러 보세요.</p>'
      : projects.map((p) => this.#renderer.render(p)).join('');
  }
}
