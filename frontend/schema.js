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
const add = document.querySelector("#add");
const status = document.querySelector("#status");
const fields = document.querySelector("#fields");
const addField = document.querySelector("#add-field");
const sidebar = document.querySelector("#task-sidebar");

function showPage() {
  const route = location.hash.slice(1);
  const taskOpen = route === "task-university";
  const page = taskOpen || route === "workspace" ? "workspace" : route === "tasks" ? "tasks" : "home";
  for (const view of document.querySelectorAll(".view")) view.hidden = view.id !== page;
  for (const link of document.querySelectorAll("[data-page]")) {
    if (link.dataset.page === page) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
  sidebar.hidden = !taskOpen;
  document.querySelector("#editor-layout").classList.toggle("with-task", taskOpen);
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
  const cards = document.querySelector("#tables");
  const relations = document.querySelector("#relations");
  cards.replaceChildren();
  relations.replaceChildren();
  for (const table of tables) {
    const card = element("article", "", "table-card");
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

add.addEventListener("click", () => {
  form.reset();
  fields.replaceChildren();
  error.textContent = "";
  target.replaceChildren(new Option("Без связи", ""));
  for (const table of tables) target.add(new Option(table.name, table.id));
  dialog.showModal();
});

addField.addEventListener("click", () => {
  const row = document.querySelector("#field-template").content.firstElementChild.cloneNode(true);
  row.querySelector(".remove-field").addEventListener("click", () => {
    row.remove();
    addField.focus();
  });
  fields.append(row);
  row.querySelector("input").focus();
});

document.querySelector("#cancel").addEventListener("click", () => dialog.close());
dialog.addEventListener("close", () => add.focus());

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = new FormData(form).get("name");
  if (tables.some((table) => table.name.toLowerCase() === name.toLowerCase())) {
    error.textContent = "Таблица с таким именем уже есть.";
    form.elements.namedItem("name").focus();
    return;
  }

  const columns = [primaryKey()];
  if (target.value) {
    const related = tables.find((table) => table.id === target.value);
    columns.push(column(`${related.name}_id`, "INTEGER", { tableId: related.id, columnId: "id" }));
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
  tables.push({ id: name, name, columns });
  render();
  dialog.close();
  status.textContent = `Таблица ${name} добавлена в текущую схему.`;
});

render();
