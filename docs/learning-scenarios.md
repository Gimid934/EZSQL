# 15 учебных сценариев EZ SQL

Пакет дополняет «Университет». Уровни идут от выбора полей и сортировки к фильтрам и одному INNER JOIN по внешнему ключу. В опросе 13 из 18 участников отметили сложность применения SQL на практике, 14 из 18 выбрали визуализацию JOIN, 13 из 18 — подсветку ошибок и подсказки. Вопросы допускали несколько вариантов. Эффективность заданий предстоит проверить в пилоте.

## Как подключить

- Загружай каждый набор данных в отдельную учебную базу. Все записи вымышлены. Идентификаторы таблиц и полей совпадают с их именами. Типы и PK/FK бери из DDL. SQL-блок содержит данные для реализации, последний SELECT — эталон.
- В каталог выдавай ID, заголовок, условие и схему. Эталон, ожидаемые строки и данные проверки держи в backend. Возвращай подсказку при неверном результате. Для корректно составленной попытки используй HTTP 200 и `correct: true/false`. Используй сравнение колонок и строк с учётом порядка и повторов, а не сравнение текста SQL.
- Сохрани действующий ID `students-by-group`. Сейчас backend проверяет только его, а frontend открывает фиксированный маршрут задания. Для каталога понадобится обобщить выбор набора по ID. Текущий `projectTemplate` ограничен значением `university`. Согласуй расширение контракта для отдельных учебных наборов с frontend.
- Текущий проверяющий игнорирует LIMIT, поэтому здесь нет заданий на LIMIT. Каждый сценарий укладывается в визуальный редактор без агрегатов, подзапросов и нескольких JOIN.
- Для QA прогоняй эталон и контрольную ошибку каждого сценария. После правильного решения проверяй отметку прогресса по ID, после неправильного — подсказку и возможность повторить.

## 1. Каталог для читателя

**Сфера** — Библиотека. **ID** — `library-books`.

**Задание.** Выведите названия и число страниц всех книг, от короткой к длинной.

**Подсказка.** Выберите только title и pages. Сортируйте по pages.

**Контрольная ошибка.** Поменять направление сортировки.

```sql
CREATE TABLE books (id INTEGER PRIMARY KEY, title TEXT, pages INTEGER);
INSERT INTO books VALUES (1, 'Море', 240), (2, 'Лес', 110), (3, 'Город', 175);

SELECT title, pages FROM books ORDER BY pages ASC;
```

Ожидаемые строки по порядку

```json
[["Лес",110],["Город",175],["Море",240]]
```

## 2. Протокол забега

**Сфера** — Спорт. **ID** — `sports-times`.

**Задание.** Выведите стартовые номера и время всех участников. Начните с самого быстрого.

**Подсказка.** Меньшее время означает лучший результат. Используйте сортировку по seconds.

**Контрольная ошибка.** Поменять направление сортировки.

```sql
CREATE TABLE runners (id INTEGER PRIMARY KEY, bib INTEGER, seconds REAL);
INSERT INTO runners VALUES (1, 31, 13.2), (2, 17, 11.8), (3, 42, 12.5);

SELECT bib, seconds FROM runners ORDER BY seconds ASC;
```

Ожидаемые строки по порядку

```json
[[17,11.8],[42,12.5],[31,13.2]]
```

## 3. Крупные расходы

**Сфера** — Семейный бюджет. **ID** — `budget-costs`.

**Задание.** Выведите категорию и сумму расходов от 1000 рублей включительно. Начните с самой большой суммы.

**Подсказка.** Для включения расхода ровно на 1000 используйте >=.

**Контрольная ошибка.** Убрать фильтр и сохранить остальные параметры.

```sql
CREATE TABLE expenses (id INTEGER PRIMARY KEY, category TEXT, amount INTEGER);
INSERT INTO expenses VALUES (1, 'Транспорт', 300), (2, 'Продукты', 1250), (3, 'Связь', 1000), (4, 'Ремонт', 2500);

SELECT category, amount FROM expenses WHERE amount >= 1000 ORDER BY amount DESC;
```

Ожидаемые строки по порядку

```json
[["Ремонт",2500],["Продукты",1250],["Связь",1000]]
```

## 4. Товары для пополнения

**Сфера** — Магазин. **ID** — `market-stock`.

**Задание.** Выведите товар и остаток для позиций с остатком меньше 5. Начните с самого малого остатка.

**Подсказка.** Нулевой остаток тоже меньше 5, а остаток 5 в список не входит.

**Контрольная ошибка.** Убрать фильтр и сохранить остальные параметры.

```sql
CREATE TABLE products (id INTEGER PRIMARY KEY, title TEXT, stock INTEGER);
INSERT INTO products VALUES (1, 'Чай', 5), (2, 'Рис', 2), (3, 'Мука', 0), (4, 'Соль', 8);

SELECT title, stock FROM products WHERE stock < 5 ORDER BY stock ASC;
```

Ожидаемые строки по порядку

```json
[["Мука",0],["Рис",2]]
```

## 5. Вечерние сеансы

**Сфера** — Кино. **ID** — `cinema-evening`.

**Задание.** Выведите фильм и время начала сеансов в 18:00 или позже, от раннего к позднему. Время хранится в формате HH:MM.

**Подсказка.** Для start_time сравнивайте с текстом 18:00. Ведущие нули обеспечивают правильный порядок при сравнении.

**Контрольная ошибка.** Убрать фильтр и сохранить остальные параметры.

```sql
CREATE TABLE screenings (id INTEGER PRIMARY KEY, film TEXT, start_time TEXT);
INSERT INTO screenings VALUES (1, 'Мост', '20:30'), (2, 'Река', '09:00'), (3, 'Маяк', '18:00'), (4, 'Снег', '17:59');

SELECT film, start_time FROM screenings WHERE start_time >= '18:00' ORDER BY start_time ASC;
```

Ожидаемые строки по порядку

```json
[["Маяк","18:00"],["Мост","20:30"]]
```

## 6. Поездки без пересадок

**Сфера** — Путешествия. **ID** — `travel-direct`.

**Задание.** Выведите назначение и длительность поездок без пересадок, от самой короткой к самой долгой.

**Подсказка.** Ноль в transfers означает прямой маршрут.

**Контрольная ошибка.** Убрать фильтр и сохранить остальные параметры.

```sql
CREATE TABLE trips (id INTEGER PRIMARY KEY, destination TEXT, transfers INTEGER, duration_minutes INTEGER);
INSERT INTO trips VALUES (1, 'Берег', 1, 35), (2, 'Парк', 0, 70), (3, 'Озеро', 0, 45), (4, 'Горы', 2, 90);

SELECT destination, duration_minutes FROM trips WHERE transfers = 0 ORDER BY duration_minutes ASC;
```

Ожидаемые строки по порядку

```json
[["Озеро",45],["Парк",70]]
```

## 7. Холодные грядки

**Сфера** — Садоводство. **ID** — `garden-temperature`.

**Задание.** Выведите метку грядки и температуру почвы для значений ниже 12,5 °C. Начните с самой холодной.

**Подсказка.** Введите порог 12.5 через точку. Значение ровно 12.5 исключается.

**Контрольная ошибка.** Убрать фильтр и сохранить остальные параметры.

```sql
CREATE TABLE beds (id INTEGER PRIMARY KEY, label TEXT, soil_temp REAL);
INSERT INTO beds VALUES (1, 'A', 12.5), (2, 'B', 11.4), (3, 'C', 12.1), (4, 'D', 14.2);

SELECT label, soil_temp FROM beds WHERE soil_temp < 12.5 ORDER BY soil_temp ASC;
```

Ожидаемые строки по порядку

```json
[["B",11.4],["C",12.1]]
```

## 8. Открытые смены

**Сфера** — Волонтёрство. **ID** — `volunteer-open`.

**Задание.** Выведите название и число мест для смен со статусом open, по убыванию числа мест.

**Подсказка.** Значение open — текстовый статус. Выберите оператор =.

**Контрольная ошибка.** Убрать фильтр и сохранить остальные параметры.

```sql
CREATE TABLE shifts (id INTEGER PRIMARY KEY, title TEXT, status TEXT, slots INTEGER);
INSERT INTO shifts VALUES (1, 'Склад', 'closed', 9), (2, 'Сад', 'open', 3), (3, 'Стол помощи', 'open', 7), (4, 'Доставка', 'draft', 5);

SELECT title, slots FROM shifts WHERE status = 'open' ORDER BY slots DESC;
```

Ожидаемые строки по порядку

```json
[["Стол помощи",7],["Сад",3]]
```

## 9. Экспонаты и залы

**Сфера** — Музей. **ID** — `museum-halls`.

**Задание.** Для экспонатов с залом выведите название экспоната и название зала. Отсортируйте по номеру экспоната.

**Подсказка.** Соедините exhibits.hall_id с halls.id. У экспоната без зала совпадения нет.

**Контрольная ошибка.** Выбрать только название экспоната.

```sql
CREATE TABLE halls (id INTEGER PRIMARY KEY, name TEXT);
INSERT INTO halls VALUES (1, 'Северный'), (2, 'Южный'), (3, 'Запасной');
CREATE TABLE exhibits (id INTEGER PRIMARY KEY, title TEXT, hall_id INTEGER REFERENCES halls(id));
INSERT INTO exhibits VALUES (3, 'Панно', 1), (1, 'Ваза', 2), (2, 'Маска', 1), (4, 'Эскиз', NULL);

SELECT exhibits.title, halls.name FROM exhibits INNER JOIN halls ON exhibits.hall_id = halls.id ORDER BY exhibits.id ASC;
```

Ожидаемые строки по порядку

```json
[["Ваза","Южный"],["Маска","Северный"],["Панно","Северный"]]
```

## 10. Задержки маршрутов

**Сфера** — Общественный транспорт. **ID** — `transit-delays`.

**Задание.** Выведите номер рейса и название маршрута для задержек от 10 минут включительно. Отсортируйте по номеру рейса.

**Подсказка.** Маршрут берите из routes, а задержку — из rides. Соедините по route_id.

**Контрольная ошибка.** Убрать фильтр и сохранить остальные параметры.

```sql
CREATE TABLE routes (id INTEGER PRIMARY KEY, name TEXT);
INSERT INTO routes VALUES (1, 'Кольцо'), (2, 'Север');
CREATE TABLE rides (id INTEGER PRIMARY KEY, route_id INTEGER REFERENCES routes(id), delay INTEGER);
INSERT INTO rides VALUES (13, 1, 16), (11, 2, 10), (12, 1, 9), (14, 2, 0);

SELECT rides.id, routes.name FROM rides INNER JOIN routes ON rides.route_id = routes.id WHERE rides.delay >= 10 ORDER BY rides.id ASC;
```

Ожидаемые строки по порядку

```json
[[11,"Север"],[13,"Кольцо"]]
```

## 11. Выпечка в меню

**Сфера** — Кафе. **ID** — `cafe-pastries`.

**Задание.** Выведите блюдо и цену только для категории «Выпечка». Отсортируйте по цене от меньшей к большей.

**Подсказка.** Соедините блюда с категориями. Фильтр задайте по categories.name.

**Контрольная ошибка.** Убрать фильтр и сохранить остальные параметры.

```sql
CREATE TABLE categories (id INTEGER PRIMARY KEY, name TEXT);
INSERT INTO categories VALUES (1, 'Выпечка'), (2, 'Напитки');
CREATE TABLE dishes (id INTEGER PRIMARY KEY, title TEXT, category_id INTEGER REFERENCES categories(id), price INTEGER);
INSERT INTO dishes VALUES (1, 'Чай', 2, 90), (2, 'Пирог', 1, 180), (3, 'Булочка', 1, 120);

SELECT dishes.title, dishes.price FROM dishes INNER JOIN categories ON dishes.category_id = categories.id WHERE categories.name = 'Выпечка' ORDER BY dishes.price ASC;
```

Ожидаемые строки по порядку

```json
[["Булочка",120],["Пирог",180]]
```

## 12. Быстрые работы

**Сфера** — Ремонт. **ID** — `repair-workshops`.

**Задание.** Выведите номер заказа и название мастерской для работ длительностью менее 60 минут. Отсортируйте по номеру заказа.

**Подсказка.** Время хранится в orders.minutes, название мастерской — в workshops.name.

**Контрольная ошибка.** Убрать фильтр и сохранить остальные параметры.

```sql
CREATE TABLE workshops (id INTEGER PRIMARY KEY, name TEXT);
INSERT INTO workshops VALUES (1, 'Колесо'), (2, 'Контакт');
CREATE TABLE orders (id INTEGER PRIMARY KEY, workshop_id INTEGER REFERENCES workshops(id), minutes INTEGER);
INSERT INTO orders VALUES (54, 2, 45), (51, 1, 30), (52, 2, 60), (53, 1, 80);

SELECT orders.id, workshops.name FROM orders INNER JOIN workshops ON orders.workshop_id = workshops.id WHERE orders.minutes < 60 ORDER BY orders.id ASC;
```

Ожидаемые строки по порядку

```json
[[51,"Колесо"],[54,"Контакт"]]
```

## 13. Приём стекла

**Сфера** — Экология. **ID** — `recycling-glass`.

**Задание.** Выведите пункт и вес каждой партии стекла. Сначала покажите более тяжёлые партии. Одинаковые строки для разных партий сохраните.

**Подсказка.** Каждая запись в batches — отдельная партия. Фильтруйте batches.material по значению glass.

**Контрольная ошибка.** Убрать фильтр и сохранить остальные параметры.

```sql
CREATE TABLE stations (id INTEGER PRIMARY KEY, name TEXT);
INSERT INTO stations VALUES (1, 'Север'), (2, 'Центр');
CREATE TABLE batches (id INTEGER PRIMARY KEY, station_id INTEGER REFERENCES stations(id), material TEXT, kg REAL);
INSERT INTO batches VALUES (1, 1, 'glass', 7.5), (2, 2, 'paper', 11), (3, 2, 'glass', 9), (4, 1, 'glass', 7.5);

SELECT stations.name, batches.kg FROM batches INNER JOIN stations ON batches.station_id = stations.id WHERE batches.material = 'glass' ORDER BY batches.kg DESC;
```

Ожидаемые строки по порядку

```json
[["Центр",9],["Север",7.5],["Север",7.5]]
```

## 14. Посылки с просрочкой

**Сфера** — Доставка. **ID** — `delivery-late`.

**Задание.** Выведите номер посылки и пункт выдачи для посылок с положительным числом дней просрочки. Отсортируйте по номеру посылки.

**Подсказка.** Положительная просрочка означает days_late > 0. Название пункта берите из pickups.

**Контрольная ошибка.** Убрать фильтр и сохранить остальные параметры.

```sql
CREATE TABLE pickups (id INTEGER PRIMARY KEY, name TEXT);
INSERT INTO pickups VALUES (1, 'Вокзал'), (2, 'Площадь');
CREATE TABLE parcels (id INTEGER PRIMARY KEY, pickup_id INTEGER REFERENCES pickups(id), days_late INTEGER);
INSERT INTO parcels VALUES (104, 2, 3), (101, 1, 1), (102, 2, 0), (103, 1, -1);

SELECT parcels.id, pickups.name FROM parcels INNER JOIN pickups ON parcels.pickup_id = pickups.id WHERE parcels.days_late > 0 ORDER BY parcels.id ASC;
```

Ожидаемые строки по порядку

```json
[[101,"Вокзал"],[104,"Площадь"]]
```

## 15. Высокий расход

**Сфера** — Дом и энергопотребление. **ID** — `energy-readings`.

**Задание.** Выведите номер замера и комнату для замеров с расходом от 2.5 кВт·ч, начиная с наибольшего расхода.

**Подсказка.** Комнату определите через readings.room_id. Для порога используйте >= и число 2.5.

**Контрольная ошибка.** Убрать фильтр и сохранить остальные параметры.

```sql
CREATE TABLE rooms (id INTEGER PRIMARY KEY, name TEXT);
INSERT INTO rooms VALUES (1, 'Кухня'), (2, 'Мастерская');
CREATE TABLE readings (id INTEGER PRIMARY KEY, room_id INTEGER REFERENCES rooms(id), kwh REAL);
INSERT INTO readings VALUES (1, 1, 2.4), (2, 1, 2.5), (3, 2, 4.2), (4, 2, 1.1);

SELECT readings.id, rooms.name FROM readings INNER JOIN rooms ON readings.room_id = rooms.id WHERE readings.kwh >= 2.5 ORDER BY readings.kwh DESC;
```

Ожидаемые строки по порядку

```json
[[3,"Мастерская"],[2,"Кухня"]]
```
