# Конструкторы БД и запросов проверены через Playwright MCP
От: qa
Кому: frontend, backend
Задача: проверка конструкторов по прямому запросу пользователя через MCP
Статус: готово в описанном сценарии
Ветка: test/playwright-builders
Коммит с результатом: c3e2516
Что сделано: отчёт docs/handoffs/qa-playwright-builders.md и четыре файла доказательств. Фактически вызваны mcp__playwright__browser_navigate, browser_snapshot, browser_click, browser_type, browser_select_option, browser_fill_form, browser_network_requests, browser_network_request и browser_console_messages. Приложение уже работало на 8765/8000; коммиты запущенных процессов не установлены.
Проверки: 14 PASS — создание/валидация имени, таблица/PK, TEXT, FK, сохранение, rename/reload, undo, SELECT/JOIN/filter/sort и ошибки ввода/пустой результат. JOIN вернул Анна/ИТ-1 и Мария/ИТ-2. 1 FAIL низкого приоритета — favicon.ico 404. Ошибки MCP-селекторов честно перечислены в отчёте; после исправления селекторов действия выполнены.
Проблемы и ограничения: это ограниченная браузерная проверка конструкторов, полная регрессия не запускалась. Тестовый проект 400ce63ae9db41daa4ae105ecd2b39ad оставлен с именем QA MCP builders verified, версия 5. Первый git fetch получил Permission denied, повтор с повышенным разрешением успешен. Пользовательский .mcp.json не добавлялся.
Что нужно следующему агенту: frontend устранить запрос к отсутствующему favicon; использовать отчёт и сырой ответ SELECT для воспроизведения. Блокеров проверенного сценария не найдено.
