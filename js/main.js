// 진입점: 객체들을 만들고 서로 연결(조립)한 뒤 시작한다.
import { projects } from './data/projects.js';
import { ProjectCatalog } from './domain/ProjectCatalog.js';
import { ProjectListView } from './view/ProjectListView.js';
import { FilterBarView } from './view/FilterBarView.js';
import { PortfolioController } from './PortfolioController.js';

const { catalog, rejected } = ProjectCatalog.fromData(projects);
for (const { reason } of rejected) {
  console.warn('[portfolio] 등록 거부된 프로젝트:', reason);
}

const $ = (id) => document.getElementById(id);

const controller = new PortfolioController({
  catalog,
  listView: new ProjectListView({ listEl: $('project-list'), countEl: $('project-count') }),
  filterView: new FilterBarView({
    searchInput: $('project-search'),
    tagContainer: $('tag-filters'),
    sortSelect: $('project-sort'),
    resetButton: $('filter-reset'),
    messageEl: $('filter-message'),
  }),
});

controller.start();

// 브라우저 콘솔에서 동작을 직접 확인할 수 있도록 노출 (예: portfolio.changeSort('wrong'))
window.portfolio = controller;
