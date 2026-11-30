"use strict";

const byId = (id) => document.getElementById(id);
const projectList = byId("projects");
const projectStatus = byId("project-status");
const queryForm = byId("query-form");
const queryStatus = byId("query-status");
const queryTable = byId("query-table");
const queryJoin = byId("query-join");
const filterField = byId("filter-field");
const sortField = byId("sort-field");
const queryFields = byId("query-fields");
const previewTables = tables;
let project;
let lesson;
let dirty = false;
let previewDirty = false;
let projectBusy = false;
let projectsLoaded = false;
let lessonsBusy = false;
let queryBusy = false;
let visibleSchema;
let joins = [];
let availableFields = [];

const isTask = () => location.hash === "#task-university";
const projectView = () => location.hash === "#workspace";
const rememberProject = (id) => {
  try { localStorage.setItem("ezsql.projectId", id); } catch { /* Storage can be unavailable. */ }
};

function rememberedProject() {
  try { return localStorage.getItem("ezsql.projectId"); } catch { return null; }
}

function updateControls() {
  byId("open-project").disabled = projectBusy || !projectList.value;
  for (const id of ["projects", "create-project", "reload-projects"]) byId(id).disabled = projectBusy;
  byId("save-project").disabled = projectBusy || !project || !dirty;
  byId("submit-query").disabled = queryBusy || (isTask() ? !lesson : projectBusy || !project || dirty);
  for (const tool of palette.querySelectorAll("button")) {
    tool.disabled = projectBusy || isTask();
    tool.draggable = !tool.disabled;
  }
}

function setProject(next) {
  project = next;
  dirty = false;
  rememberProject(next.id);
  syncWorkspace();
  projectStatus.textContent = `Проект «${next.name}» открыт. Версия схемы: ${next.revision}.`;
}

async function loadProjectList(selected) {
  const projects = await api.projects();
  projectList.replaceChildren(new Option("Выберите проект", ""), ...projects.map((item) => new Option(item.name, item.id)));
  if (projects.some((item) => item.id === selected)) projectList.value = selected;
  return projects;
}

async function projectAction(action) {
  if (projectBusy) return;
  projectBusy = true;
  projectStatus.textContent = "Обращение к серверу…";
  updateControls();
  try {
    await action();
  } catch (error) {
    projectStatus.textContent = error.code === "REVISION_CONFLICT"
      ? `${error.message} Черновик сохранён на экране. Откройте проект заново, чтобы загрузить серверную версию.`
      : error.message;
  } finally {
    projectBusy = false;
    updateControls();
  }
}

function loadProjects() {
  return projectAction(async () => {
    const saved = project?.id ?? rememberedProject();
    const projects = await loadProjectList(saved);
    if (!project && !previewDirty && projects.some((item) => item.id === saved)) setProject(await api.project(saved));
    else projectStatus.textContent = projects.length ? "Выберите проект или создайте новый." : "Создайте первый проект «Университет».";
    projectsLoaded = true;
  });
}

function mayReplaceDraft() {
  return !(project ? dirty : previewDirty) || window.confirm("В схеме есть несохранённые изменения. Заменить их серверной схемой?");
}

byId("reload-projects").addEventListener("click", loadProjects);
projectList.addEventListener("change", updateControls);
byId("open-project").addEventListener("click", () => {
  if (!mayReplaceDraft()) return;
  projectAction(async () => setProject(await api.project(projectList.value)));
});
byId("create-project").addEventListener("click", () => {
  if (!mayReplaceDraft()) return;
  projectAction(async () => {
    const created = await api.create();
    setProject(created);
    if (![...projectList.options].some((option) => option.value === created.id)) projectList.add(new Option(created.name, created.id));
    projectList.value = created.id;
  });
});
byId("save-project").addEventListener("click", () => projectAction(async () => {
  const saved = await api.save(project.id, project.revision, project.schema.tables);
  setProject(saved);
  projectStatus.textContent = `Схема сохранена. Версия: ${saved.revision}.`;
}));

document.addEventListener("schema-change", () => {
  byId("query-result").hidden = true;
  queryStatus.textContent = "";
  if (project) {
    dirty = true;
    projectStatus.textContent = "Есть несохранённые изменения. Сохраните схему перед выполнением SELECT.";
  } else {
    previewDirty = true;
    projectStatus.textContent = "Вы редактируете пример. Откройте или создайте серверный проект для сохранения.";
  }
  setupQuery();
  updateControls();
});

function syncWorkspace() {
  const task = isTask();
  byId("project-controls").hidden = task;
  projectStatus.hidden = task;
  palette.hidden = task;
  status.hidden = task;
  const next = task ? lesson?.schema.tables ?? [] : project?.schema.tables ?? previewTables;
  if (visibleSchema !== next) {
    byId("query-result").hidden = true;
    queryStatus.textContent = "";
    visibleSchema = next;
    tables = next;
    tables.forEach((table, index) => {
      if (!positions.has(table.id)) positions.set(table.id, { x: 28 + (index % 2) * 282, y: 32 + Math.floor(index / 2) * 240 });
    });
    render();
    setupQuery();
  }
  if (task) {
    byId("workspace-title").textContent = lesson?.title ?? "Задание";
    byId("workspace-description").textContent = lesson?.instructions ?? byId("lessons-status").textContent;
  } else if (project) {
    byId("workspace-title").textContent = project.name;
  }
  byId("submit-query").textContent = task ? "Проверить решение" : "Выполнить SELECT";
  byId("query-limit").closest("label").hidden = task;
  updateControls();
}

function showProgress(progress) {
  byId("lesson-progress").textContent = progress.completedExerciseIds.includes(lesson?.id) ? "Выполнено" : "Не выполнено";
}

async function loadLessons() {
  if (lessonsBusy) return;
  lessonsBusy = true;
  const message = byId("lessons-status");
  message.textContent = "Загружаем задание…";
  if (isTask()) syncWorkspace();
  try {
    const lessons = await api.lessons();
    lesson = lessons.find((item) => item.id === "students-by-group");
    byId("lesson-card").hidden = !lesson;
    if (lesson) {
      byId("lesson-title").textContent = lesson.title;
      byId("lesson-instructions").textContent = lesson.instructions;
      byId("lesson-progress").textContent = "Загружаем прогресс…";
      showProgress(await api.progress());
    }
    message.textContent = lesson ? "" : "Задание пока недоступно.";
  } catch (error) {
    message.textContent = error.message;
    if (lesson) byId("lesson-progress").textContent = "Прогресс недоступен.";
  } finally {
    lessonsBusy = false;
    if (isTask()) syncWorkspace();
  }
}

byId("reload-lessons").addEventListener("click", loadLessons);

function setupQuery() {
  queryTable.replaceChildren(...tables.map((table) => new Option(table.name, table.id)));
  updateJoins();
}

function updateJoins() {
  const id = queryTable.value;
  joins = [];
  for (const table of tables) {
    for (const field of table.columns) {
      const right = field.references;
      if (!right || table.id === right.tableId || (table.id !== id && right.tableId !== id)) continue;
      const left = { tableId: table.id, columnId: field.id };
      const related = tables.find((item) => item.id === right.tableId);
      const key = related?.columns.find((item) => item.id === right.columnId);
      if (!key) continue;
      joins.push({ label: `${table.name}.${field.name} → ${related.name}.${key.name}`, tableId: table.id === id ? right.tableId : table.id, left, right });
    }
  }
  queryJoin.replaceChildren(new Option("Без JOIN", ""), ...joins.map((join, index) => new Option(join.label, index)));
  updateQueryFields();
}

function updateQueryFields() {
  const joined = joins[queryJoin.value]?.tableId;
  availableFields = [queryTable.value, joined].map((id) => tables.find((table) => table.id === id)).filter(Boolean)
    .flatMap((table) => table.columns.map((column) => ({
      field: { tableId: table.id, columnId: column.id },
      label: `${table.name}.${column.name}`,
      type: column.type,
    })));
  queryFields.replaceChildren(...availableFields.map((item, index) => {
    const label = element("label", "", "query-field");
    const input = document.createElement("input");
    input.type = "checkbox";
    input.value = index;
    label.append(input, item.label);
    return label;
  }));
  for (const select of [filterField, sortField]) {
    select.replaceChildren(new Option("Без поля", ""), ...availableFields.map((item, index) => new Option(item.label, index)));
  }
}

queryTable.addEventListener("change", updateJoins);
queryJoin.addEventListener("change", updateQueryFields);

function readQuery() {
  const fields = [...queryFields.querySelectorAll(":checked")].map((input) => availableFields[input.value].field);
  if (!fields.length) throw new Error("Выберите хотя бы одно поле результата.");
  const query = { tableId: queryTable.value, fields };
  const join = joins[queryJoin.value];
  if (join) query.join = { tableId: join.tableId, left: join.left, right: join.right };
  const filter = availableFields[filterField.value];
  if (filter) {
    const raw = byId("filter-value").value;
    const value = filter.type === "TEXT" ? raw : Number(raw);
    if (filter.type !== "TEXT" && (!raw.trim() || !Number.isFinite(value))) throw new Error("Введите число для фильтра.");
    query.filter = { field: filter.field, op: byId("filter-op").value, value };
  }
  const sort = availableFields[sortField.value];
  if (sort) query.sort = { field: sort.field, direction: byId("sort-direction").value };
  if (!isTask()) query.limit = Number(byId("query-limit").value);
  return query;
}

function showResult(result) {
  byId("result-sql").textContent = result.sql;
  byId("result-explanation").textContent = result.explanation;
  const head = document.createElement("thead");
  head.insertRow().append(...result.columns.map((name) => {
    const cell = element("th", name);
    cell.scope = "col";
    return cell;
  }));
  const body = document.createElement("tbody");
  for (const row of result.rows) body.insertRow().append(...row.map((value) => element("td", value === null ? "NULL" : String(value))));
  byId("result-table").replaceChildren(head, body);
  byId("query-result").hidden = false;
  queryStatus.textContent = result.rows.length
    ? `Строк: ${result.rows.length}${result.truncated ? ". Результат ограничен." : "."}`
    : "Запрос выполнен. Подходящих строк нет.";
}

queryForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (byId("submit-query").disabled) return;
  const task = isTask();
  const source = visibleSchema;
  const stillVisible = () => task === isTask() && source === visibleSchema && (task || !dirty);
  queryBusy = true;
  updateControls();
  byId("query-result").hidden = true;
  queryStatus.textContent = "Выполняем запрос…";
  try {
    const query = readQuery();
    if (task) {
      const attempt = await api.attempt(lesson.id, query);
      if (stillVisible()) queryStatus.textContent = attempt.feedback;
      if (attempt.correct) {
        byId("lesson-progress").textContent = "Выполнено";
        try { showProgress(await api.progress()); } catch { /* The successful attempt already confirms completion. */ }
      }
    } else {
      const result = await api.query(project.id, query);
      if (stillVisible()) showResult(result);
    }
  } catch (error) {
    if (stillVisible()) queryStatus.textContent = error.message;
  } finally {
    queryBusy = false;
    updateControls();
  }
});

function onRouteChange() {
  queryStatus.textContent = "";
  byId("query-result").hidden = true;
  syncWorkspace();
  if (projectView() && !projectsLoaded) loadProjects();
  if (location.hash === "#tasks" || (isTask() && !lesson)) loadLessons();
}

window.addEventListener("hashchange", onRouteChange);
onRouteChange();
