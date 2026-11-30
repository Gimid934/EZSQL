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
  error.textContent = "";
  target.replaceChildren(new Option("Без связи", ""));
  for (const table of tables) target.add(new Option(table.name, table.id));
  dialog.showModal();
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
    columns.push(column(`${target.value}_id`, "INTEGER", { tableId: target.value, columnId: "id" }));
  }
  tables.push({ id: name, name, columns });
  render();
  dialog.close();
  status.textContent = `Таблица ${name} добавлена в текущую схему.`;
});

render();
