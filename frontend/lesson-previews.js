"use strict";

// Catalog metadata for preview until each exercise is available through GET /api/lessons.
const lessonPreviews = [
  {
    id: "library-books",
    title: "Каталог для читателя",
    area: "Библиотека",
    instructions: "Выведите названия и число страниц всех книг, от короткой к длинной.",
    schema: { tables: [
      { id: "books", name: "books", columns: [
        {"id":"id","name":"id","type":"INTEGER","primaryKey":true},
        {"id":"title","name":"title","type":"TEXT","primaryKey":false},
        {"id":"pages","name":"pages","type":"INTEGER","primaryKey":false},
      ] },
    ] },
  },
  {
    id: "sports-times",
    title: "Протокол забега",
    area: "Спорт",
    instructions: "Выведите стартовые номера и время всех участников. Начните с самого быстрого.",
    schema: { tables: [
      { id: "runners", name: "runners", columns: [
        {"id":"id","name":"id","type":"INTEGER","primaryKey":true},
        {"id":"bib","name":"bib","type":"INTEGER","primaryKey":false},
        {"id":"seconds","name":"seconds","type":"REAL","primaryKey":false},
      ] },
    ] },
  },
  {
    id: "budget-costs",
    title: "Крупные расходы",
    area: "Семейный бюджет",
    instructions: "Выведите категорию и сумму расходов от 1000 рублей включительно. Начните с самой большой суммы.",
    schema: { tables: [
      { id: "expenses", name: "expenses", columns: [
        {"id":"id","name":"id","type":"INTEGER","primaryKey":true},
        {"id":"category","name":"category","type":"TEXT","primaryKey":false},
        {"id":"amount","name":"amount","type":"INTEGER","primaryKey":false},
      ] },
    ] },
  },
  {
    id: "market-stock",
    title: "Товары для пополнения",
    area: "Магазин",
    instructions: "Выведите товар и остаток для позиций с остатком меньше 5. Начните с самого малого остатка.",
    schema: { tables: [
      { id: "products", name: "products", columns: [
        {"id":"id","name":"id","type":"INTEGER","primaryKey":true},
        {"id":"title","name":"title","type":"TEXT","primaryKey":false},
        {"id":"stock","name":"stock","type":"INTEGER","primaryKey":false},
      ] },
    ] },
  },
  {
    id: "cinema-evening",
    title: "Вечерние сеансы",
    area: "Кино",
    instructions: "Выведите фильм и время начала сеансов в 18:00 или позже, от раннего к позднему. Время хранится в формате HH:MM.",
    schema: { tables: [
      { id: "screenings", name: "screenings", columns: [
        {"id":"id","name":"id","type":"INTEGER","primaryKey":true},
        {"id":"film","name":"film","type":"TEXT","primaryKey":false},
        {"id":"start_time","name":"start_time","type":"TEXT","primaryKey":false},
      ] },
    ] },
  },
  {
    id: "travel-direct",
    title: "Поездки без пересадок",
    area: "Путешествия",
    instructions: "Выведите назначение и длительность поездок без пересадок, от самой короткой к самой долгой.",
    schema: { tables: [
      { id: "trips", name: "trips", columns: [
        {"id":"id","name":"id","type":"INTEGER","primaryKey":true},
        {"id":"destination","name":"destination","type":"TEXT","primaryKey":false},
        {"id":"transfers","name":"transfers","type":"INTEGER","primaryKey":false},
        {"id":"duration_minutes","name":"duration_minutes","type":"INTEGER","primaryKey":false},
      ] },
    ] },
  },
  {
    id: "garden-temperature",
    title: "Холодные грядки",
    area: "Садоводство",
    instructions: "Выведите метку грядки и температуру почвы для значений ниже 12,5 °C. Начните с самой холодной.",
    schema: { tables: [
      { id: "beds", name: "beds", columns: [
        {"id":"id","name":"id","type":"INTEGER","primaryKey":true},
        {"id":"label","name":"label","type":"TEXT","primaryKey":false},
        {"id":"soil_temp","name":"soil_temp","type":"REAL","primaryKey":false},
      ] },
    ] },
  },
  {
    id: "volunteer-open",
    title: "Открытые смены",
    area: "Волонтёрство",
    instructions: "Выведите название и число мест для смен со статусом open, по убыванию числа мест.",
    schema: { tables: [
      { id: "shifts", name: "shifts", columns: [
        {"id":"id","name":"id","type":"INTEGER","primaryKey":true},
        {"id":"title","name":"title","type":"TEXT","primaryKey":false},
        {"id":"status","name":"status","type":"TEXT","primaryKey":false},
        {"id":"slots","name":"slots","type":"INTEGER","primaryKey":false},
      ] },
    ] },
  },
  {
    id: "museum-halls",
    title: "Экспонаты и залы",
    area: "Музей",
    instructions: "Для экспонатов с залом выведите название экспоната и название зала. Отсортируйте по номеру экспоната.",
    schema: { tables: [
      { id: "halls", name: "halls", columns: [
        {"id":"id","name":"id","type":"INTEGER","primaryKey":true},
        {"id":"name","name":"name","type":"TEXT","primaryKey":false},
      ] },
      { id: "exhibits", name: "exhibits", columns: [
        {"id":"id","name":"id","type":"INTEGER","primaryKey":true},
        {"id":"title","name":"title","type":"TEXT","primaryKey":false},
        {"id":"hall_id","name":"hall_id","type":"INTEGER","primaryKey":false,"references":{"tableId":"halls","columnId":"id"}},
      ] },
    ] },
  },
  {
    id: "transit-delays",
    title: "Задержки маршрутов",
    area: "Общественный транспорт",
    instructions: "Выведите номер рейса и название маршрута для задержек от 10 минут включительно. Отсортируйте по номеру рейса.",
    schema: { tables: [
      { id: "routes", name: "routes", columns: [
        {"id":"id","name":"id","type":"INTEGER","primaryKey":true},
        {"id":"name","name":"name","type":"TEXT","primaryKey":false},
      ] },
      { id: "rides", name: "rides", columns: [
        {"id":"id","name":"id","type":"INTEGER","primaryKey":true},
        {"id":"route_id","name":"route_id","type":"INTEGER","primaryKey":false,"references":{"tableId":"routes","columnId":"id"}},
        {"id":"delay","name":"delay","type":"INTEGER","primaryKey":false},
      ] },
    ] },
  },
  {
    id: "cafe-pastries",
    title: "Выпечка в меню",
    area: "Кафе",
    instructions: "Выведите блюдо и цену только для категории «Выпечка». Отсортируйте по цене от меньшей к большей.",
    schema: { tables: [
      { id: "categories", name: "categories", columns: [
        {"id":"id","name":"id","type":"INTEGER","primaryKey":true},
        {"id":"name","name":"name","type":"TEXT","primaryKey":false},
      ] },
      { id: "dishes", name: "dishes", columns: [
        {"id":"id","name":"id","type":"INTEGER","primaryKey":true},
        {"id":"title","name":"title","type":"TEXT","primaryKey":false},
        {"id":"category_id","name":"category_id","type":"INTEGER","primaryKey":false,"references":{"tableId":"categories","columnId":"id"}},
        {"id":"price","name":"price","type":"INTEGER","primaryKey":false},
      ] },
    ] },
  },
  {
    id: "repair-workshops",
    title: "Быстрые работы",
    area: "Ремонт",
    instructions: "Выведите номер заказа и название мастерской для работ длительностью менее 60 минут. Отсортируйте по номеру заказа.",
    schema: { tables: [
      { id: "workshops", name: "workshops", columns: [
        {"id":"id","name":"id","type":"INTEGER","primaryKey":true},
        {"id":"name","name":"name","type":"TEXT","primaryKey":false},
      ] },
      { id: "orders", name: "orders", columns: [
        {"id":"id","name":"id","type":"INTEGER","primaryKey":true},
        {"id":"workshop_id","name":"workshop_id","type":"INTEGER","primaryKey":false,"references":{"tableId":"workshops","columnId":"id"}},
        {"id":"minutes","name":"minutes","type":"INTEGER","primaryKey":false},
      ] },
    ] },
  },
  {
    id: "recycling-glass",
    title: "Приём стекла",
    area: "Экология",
    instructions: "Выведите пункт и вес каждой партии стекла. Сначала покажите более тяжёлые партии. Одинаковые строки для разных партий сохраните.",
    schema: { tables: [
      { id: "stations", name: "stations", columns: [
        {"id":"id","name":"id","type":"INTEGER","primaryKey":true},
        {"id":"name","name":"name","type":"TEXT","primaryKey":false},
      ] },
      { id: "batches", name: "batches", columns: [
        {"id":"id","name":"id","type":"INTEGER","primaryKey":true},
        {"id":"station_id","name":"station_id","type":"INTEGER","primaryKey":false,"references":{"tableId":"stations","columnId":"id"}},
        {"id":"material","name":"material","type":"TEXT","primaryKey":false},
        {"id":"kg","name":"kg","type":"REAL","primaryKey":false},
      ] },
    ] },
  },
  {
    id: "delivery-late",
    title: "Посылки с просрочкой",
    area: "Доставка",
    instructions: "Выведите номер посылки и пункт выдачи для посылок с положительным числом дней просрочки. Отсортируйте по номеру посылки.",
    schema: { tables: [
      { id: "pickups", name: "pickups", columns: [
        {"id":"id","name":"id","type":"INTEGER","primaryKey":true},
        {"id":"name","name":"name","type":"TEXT","primaryKey":false},
      ] },
      { id: "parcels", name: "parcels", columns: [
        {"id":"id","name":"id","type":"INTEGER","primaryKey":true},
        {"id":"pickup_id","name":"pickup_id","type":"INTEGER","primaryKey":false,"references":{"tableId":"pickups","columnId":"id"}},
        {"id":"days_late","name":"days_late","type":"INTEGER","primaryKey":false},
      ] },
    ] },
  },
  {
    id: "energy-readings",
    title: "Высокий расход",
    area: "Дом и энергопотребление",
    instructions: "Выведите номер замера и комнату для замеров с расходом от 2.5 кВт·ч, начиная с наибольшего расхода.",
    schema: { tables: [
      { id: "rooms", name: "rooms", columns: [
        {"id":"id","name":"id","type":"INTEGER","primaryKey":true},
        {"id":"name","name":"name","type":"TEXT","primaryKey":false},
      ] },
      { id: "readings", name: "readings", columns: [
        {"id":"id","name":"id","type":"INTEGER","primaryKey":true},
        {"id":"room_id","name":"room_id","type":"INTEGER","primaryKey":false,"references":{"tableId":"rooms","columnId":"id"}},
        {"id":"kwh","name":"kwh","type":"REAL","primaryKey":false},
      ] },
    ] },
  },
];
