"use strict";

const primaryKey = () => ({ id: "id", name: "id", type: "INTEGER", primaryKey: true });
const column = (name, type, references) => ({
  id: name, name, type, primaryKey: false, ...(references && { references }),
});
const tables = [
  {
    id: "students", name: "students",
    columns: [
      primaryKey(), column("name", "TEXT"), column("age", "INTEGER"),
      column("group_id", "INTEGER", { tableId: "groups", columnId: "id" }),
    ],
  },
  { id: "groups", name: "groups", columns: [primaryKey(), column("title", "TEXT")] },
];

const dialog = document.querySelector("#editor");
const form = document.querySelector("#table-form");
const target = document.querySelector("#target");
const error = document.querySelector("#error");
const status = document.querySelector("#status");
const fields = document.querySelector("#fields");
const addField = document.querySelector("#add-field");
const palette = document.querySelector("#palette");
const canvas = document.querySelector("#canvas");
const extent = document.querySelector("#extent");
const cards = document.querySelector("#tables");
const zoomReset = document.querySelector("#zoom-reset");
const tablePicker = document.querySelector("#table-picker");
const nameInput = form.elements.namedItem("name");
const targetLabel = target.closest("label");
const positions = new Map([["students", { x: 28, y: 32 }], ["groups", { x: 310, y: 108 }]]);
const dataTypes = ["TEXT", "INTEGER", "REAL"];
let scale = 1;
let draggedTool;
let activeTool;
let dropPosition;
let returnFocus;

function showPage() {
  const route = location.hash.slice(1);
  const taskOpen = route === "task-university";
  const page = taskOpen || route === "workspace" ? "workspace" : route === "tasks" ? "tasks" : "home";
  for (const view of document.querySelectorAll(".view")) view.hidden = view.id !== page;
  for (const link of document.querySelectorAll("[data-page]")) {
    if (link.dataset.page === page) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
  document.querySelector("#workspace-title").textContent = taskOpen ? "Студенты и группы" : "Университет";
  document.querySelector("#workspace-description").textContent = taskOpen
    ? "Найдите внешний ключ в students и определите, с каким полем groups он связан."
    : "Добавьте таблицу или изучите связи готовой схемы.";
  document.querySelector("#back-to-tasks").hidden = !taskOpen;
}

window.addEventListener("hashchange", showPage);
showPage();

function element(tag, value, className = "") {
  const node = document.createElement(tag);
  node.textContent = value;
  node.className = className;
  return node;
}

function render() {
  const relations = document.querySelector("#relations");
  cards.replaceChildren();
  relations.replaceChildren();
  for (const table of tables) {
    const card = element("article", "", "table-card");
    const position = positions.get(table.id);
    card.dataset.tableId = table.id;
    card.style.left = `${position.x}px`;
    card.style.top = `${position.y}px`;
    const list = element("ul", "");
    card.append(element("h3", table.name), list);
    for (const field of table.columns) {
      const row = element("li", "");
      row.append(element("code", field.name));
      if (field.primaryKey) row.append(element("span", "PK", "key"));
      if (field.references) {
        row.append(element("span", "FK", "key"));
        relations.append(element("li", `${table.name}.${field.name} → ${field.references.tableId}.${field.references.columnId}`));
      }
      row.append(element("span", field.type, "type"));
      list.append(row);
    }
    cards.append(card);
  }
}

function openTool(tool, tableId, position, trigger) {
  activeTool = tool;
  dropPosition = position;
  returnFocus = trigger;
  const creating = tool === "table" || tool === "courses";
  const linking = tool === "relation";
  form.reset();
  fields.replaceChildren();
  error.textContent = "";
  document.querySelector("#editor-title").textContent = creating ? "Новая таблица" : linking ? "Внешний ключ" : "Новое поле";
  nameInput.closest("label").hidden = !creating;
  nameInput.disabled = !creating;
  form.querySelector("small").hidden = !creating;
  form.querySelector("p").hidden = !creating;
  document.querySelector("#existing-table").hidden = creating;
  fields.closest("fieldset").hidden = linking;
  targetLabel.hidden = !creating && !linking;
  tablePicker.replaceChildren(...tables.map((table) => new Option(table.name, table.id)));
  if (tableId) tablePicker.value = tableId;
  updateTargets();
  if (tool === "courses") {
    nameInput.value = "courses";
    appendField("title", "TEXT");
    appendField("credits", "INTEGER");
  }
  if (dataTypes.includes(tool)) appendField("", tool);
  dialog.showModal();
}

function updateTargets() {
  const creating = activeTool === "table" || activeTool === "courses";
  target.replaceChildren(new Option(creating ? "Без связи" : "Выберите таблицу", ""));
  for (const table of tables) {
    if (creating || table.id !== tablePicker.value) target.add(new Option(table.name, table.id));
  }
  target.required = activeTool === "relation";
}

function appendField(name = "", type = "TEXT") {
  const row = document.querySelector("#field-template").content.firstElementChild.cloneNode(true);
  row.querySelector(".remove-field").addEventListener("click", () => {
    row.remove();
    addField.focus();
  });
  row.querySelector("input").value = name;
  row.querySelector("select").value = type;
  fields.append(row);
  return row.querySelector("input");
}

addField.addEventListener("click", () => appendField().focus());
tablePicker.addEventListener("change", updateTargets);

for (const tool of palette.querySelectorAll("[data-tool]")) {
  tool.addEventListener("click", () => openTool(tool.dataset.tool, null, null, tool));
  tool.addEventListener("dragstart", (event) => {
    draggedTool = tool;
    event.dataTransfer.setData("text/plain", tool.dataset.tool);
    event.dataTransfer.effectAllowed = "copy";
  });
  tool.addEventListener("dragend", () => { draggedTool = null; });
}

canvas.addEventListener("dragover", (event) => {
  if (!draggedTool) return;
  event.preventDefault();
  event.dataTransfer.dropEffect = "copy";
});
canvas.addEventListener("drop", (event) => {
  if (!draggedTool) return;
  event.preventDefault();
  const bounds = canvas.getBoundingClientRect();
  const position = {
    x: Math.max(0, (event.clientX - bounds.left + canvas.scrollLeft) / scale),
    y: Math.max(0, (event.clientY - bounds.top + canvas.scrollTop) / scale),
  };
  openTool(draggedTool.dataset.tool, event.target.closest("[data-table-id]")?.dataset.tableId, position, draggedTool);
});

function zoom(next, x = canvas.clientWidth / 2, y = canvas.clientHeight / 2) {
  const worldX = (canvas.scrollLeft + x) / scale;
  const worldY = (canvas.scrollTop + y) / scale;
  scale = Math.max(0.5, Math.min(2, next));
  cards.style.transform = `scale(${scale})`;
  const width = Math.max(1400, ...Array.from(cards.children, (card) => card.offsetLeft + card.offsetWidth + 32));
  const height = Math.max(900, ...Array.from(cards.children, (card) => card.offsetTop + card.offsetHeight + 32));
  cards.style.width = `${width}px`;
  cards.style.height = `${height}px`;
  extent.style.width = `${width * scale}px`;
  extent.style.height = `${height * scale}px`;
  canvas.scrollLeft = worldX * scale - x;
  canvas.scrollTop = worldY * scale - y;
  zoomReset.textContent = `${Math.round(scale * 100)}%`;
}

canvas.addEventListener("wheel", (event) => {
  if (event.ctrlKey || !event.deltaY) return;
  event.preventDefault();
  const bounds = canvas.getBoundingClientRect();
  zoom(scale * (event.deltaY < 0 ? 1.12 : 1 / 1.12), event.clientX - bounds.left, event.clientY - bounds.top);
});
document.querySelector("#zoom-out").addEventListener("click", () => zoom(scale / 1.2));
document.querySelector("#zoom-in").addEventListener("click", () => zoom(scale * 1.2));
zoomReset.addEventListener("click", () => zoom(1));

document.querySelector("#cancel").addEventListener("click", () => dialog.close());
dialog.addEventListener("close", () => returnFocus?.focus());

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const existing = nameInput.disabled ? tables.find((table) => table.id === tablePicker.value) : null;
  const name = existing?.name ?? nameInput.value;
  if (!existing && tables.some((table) => table.name.toLowerCase() === name.toLowerCase())) {
    error.textContent = "Таблица с таким именем уже есть.";
    form.elements.namedItem("name").focus();
    return;
  }

  const columns = existing ? [...existing.columns] : [primaryKey()];
  if (!targetLabel.hidden && target.value) {
    const related = tables.find((table) => table.id === target.value);
    const fieldName = `${related.name}_id`;
    if (columns.some((field) => field.name.toLowerCase() === fieldName.toLowerCase())) {
      error.textContent = `Поле ${fieldName} уже есть в таблице.`;
      target.focus();
      return;
    }
    columns.push(column(fieldName, "INTEGER", { tableId: related.id, columnId: "id" }));
  }
  for (const row of fields.children) {
    const input = row.querySelector("input");
    const fieldName = input.value;
    if (columns.some((field) => field.name.toLowerCase() === fieldName.toLowerCase())) {
      error.textContent = `Поле ${fieldName} уже есть в таблице.`;
      input.focus();
      return;
    }
    columns.push(column(fieldName, row.querySelector("select").value));
  }
  if (existing) existing.columns = columns;
  else {
    const rect = canvas.getBoundingClientRect();
    positions.set(name, dropPosition ?? {
      x: (canvas.scrollLeft + Math.max(12, (rect.width - 236 * scale) / 2)) / scale,
      y: (canvas.scrollTop + 40 + ((tables.length - 2) % 4) * 28) / scale,
    });
    tables.push({ id: name, name, columns });
  }
  render();
  zoom(scale);
  dialog.close();
  status.textContent = existing ? `Таблица ${name} обновлена.` : `Таблица ${name} добавлена.`;
});

render();
