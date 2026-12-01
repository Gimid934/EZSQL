"use strict";

// Render the current draft using the same DDL generator as the server's SQLite tables.
let sqlPreviewVersion = 0;
let sqlPreviewTimer;

function refreshSchemaSql() {
  const sqlPreview = document.querySelector("#schema-sql");
  const copyStatus = document.querySelector("#schema-sql-status");
  const version = ++sqlPreviewVersion;
  clearTimeout(sqlPreviewTimer);
  sqlPreview.value = "";
  copyStatus.textContent = "Загрузка SQL схемы…";
  sqlPreviewTimer = setTimeout(async () => {
    try {
      const result = await requestApi("/api/schema/sql", "POST", { schema: { tables } });
      if (version !== sqlPreviewVersion) return;
      sqlPreview.value = result.sql;
      copyStatus.textContent = result.sql ? "" : "Схема пока не содержит таблиц.";
    } catch (error) {
      if (version !== sqlPreviewVersion) return;
      copyStatus.textContent = error.message;
    }
  }, 150);
}

document.addEventListener("schema-render", refreshSchemaSql);
document.addEventListener("DOMContentLoaded", refreshSchemaSql);
