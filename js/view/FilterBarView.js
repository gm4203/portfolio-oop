import { escapeHtml } from './ProjectListView.js';

// FilterBarView: 검색창·태그 버튼·정렬 선택·초기화 버튼을 화면에 그리고,
// 사용자의 조작을 "무엇을 원하는지"로 바꿔 컨트롤러에 전달한다.
// 조건이 유효한지 판단하거나 목록을 거르는 일은 하지 않는다.

export class FilterBarView {
  #els;

  constructor({ searchInput, tagContainer, sortSelect, resetButton, messageEl }) {
    this.#els = { searchInput, tagContainer, sortSelect, resetButton, messageEl };
  }

  // handlers: { onSearch(keyword), onTagClick(tag), onSortChange(sort), onReset() }
  bind(handlers) {
    const { searchInput, tagContainer, sortSelect, resetButton } = this.#els;
    searchInput.addEventListener('input', () => handlers.onSearch(searchInput.value));
    sortSelect.addEventListener('change', () => handlers.onSortChange(sortSelect.value));
    resetButton.addEventListener('click', () => handlers.onReset());
    // 태그 버튼은 다시 그려지므로 부모 요소 하나에서 이벤트를 받는다 (이벤트 위임)
    tagContainer.addEventListener('click', (event) => {
      const button = event.target.closest('button[data-tag]');
      if (button) handlers.onTagClick(button.dataset.tag);
    });
  }

  renderOptions(tags, sortOptions) {
    this.#els.tagContainer.innerHTML = tags
      .map((t) => `<button type="button" class="chip" data-tag="${escapeHtml(t)}">${escapeHtml(t)}</button>`)
      .join('');
    this.#els.sortSelect.innerHTML = sortOptions
      .map(({ value, label }) => `<option value="${value}">${label}</option>`)
      .join('');
  }

  // 현재 조건(criteria)에 맞게 입력창 값, 선택된 태그, 정렬 선택을 맞춘다.
  update(criteria) {
    const { searchInput, tagContainer, sortSelect } = this.#els;
    if (searchInput.value.trim() !== criteria.keyword) searchInput.value = criteria.keyword;
    sortSelect.value = criteria.sort;
    for (const button of tagContainer.querySelectorAll('button[data-tag]')) {
      const active = button.dataset.tag === criteria.tag;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    }
  }

  showMessage(text) {
    this.#els.messageEl.textContent = text;
  }
}
