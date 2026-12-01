"use strict";

const apiBase = document.querySelector('meta[name="api-base"]').content.replace(/\/+$/, "");

async function requestApi(path, method = "GET", body, signal) {
  let response;
  try {
    response = await fetch(apiBase + path, {
      method,
      signal,
      ...(body === undefined ? {} : { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }),
    });
  } catch {
    if (signal?.aborted) throw signal.reason;
    throw new Error("Сервер недоступен. Проверьте запуск API и повторите.");
  }
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const error = new Error(data?.error?.message ?? `Ошибка API (${response.status}).`);
    error.code = data?.error?.code;
    throw error;
  }
  if (data === null) throw new Error("Сервер вернул ответ в неизвестном формате.");
  return data;
}

const projectPath = (id) => "/api/projects/" + encodeURIComponent(id);
const api = {
  projects: () => requestApi("/api/projects"),
  project: (id) => requestApi(projectPath(id)),
  create: (name) => requestApi("/api/projects", "POST", { name, template: "university" }),
  rename: (id, name, revision) => requestApi(projectPath(id), "PATCH", { name, revision }),
  save: (id, revision, tables) => requestApi(projectPath(id) + "/schema", "PUT", { revision, schema: { tables } }),
  previewSchema: (tables, signal) => requestApi("/api/schema/sql", "POST", { schema: { tables } }, signal),
  query: (id, query) => requestApi(projectPath(id) + "/query/execute", "POST", query),
  lessons: () => requestApi("/api/lessons"),
  attempt: (id, query) => requestApi("/api/exercises/" + encodeURIComponent(id) + "/attempt", "POST", query),
  progress: () => requestApi("/api/progress"),
};
