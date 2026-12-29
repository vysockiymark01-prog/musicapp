"use strict";
const app = document.querySelector("#app"),
  key = "musicapp_studio_v1";
const titles = {
  start: "Диагностика знаний",
  review: "Работа над ошибками",
  exam: "Музыкальный экзамен",
  score: "Интерактивная партитура",
  teacher: "Режим преподавателя",
  lessons: "Методический кабинет",
  events: "Концертная афиша",
  awards: "Достижения",
};
const topics = [
  "Нотная грамота",
  "Ритм",
  "Интервалы",
  "Тональности",
  "Термины",
  "Музыкальная литература",
];
const modules = [
  "Нотная грамота",
  "ритмический тренажер",
  "Нотная грамота",
  "тональности",
  "словарик терминов",
  "муз-литература",
];
const bank = [
  [
    "Какая нота на второй линейке в скрипичном ключе?|Соль первой октавы|Ми первой октавы|Ля первой октавы",
    "Какая нота следует вверх за си в гамме До мажор?|До|Ре|Ля",
    "Какой знак повышает звук на полтона?|Диез|Бемоль|Бекар",
    "Какая нота на четвёртой линейке в басовом ключе?|Фа малой октавы|До первой октавы|Соль малой октавы",
    "Где пишется до первой октавы в скрипичном ключе?|На первой добавочной снизу|На первой линейке|Под первой линейкой вплотную",
    "Какой знак отменяет действие диеза?|Бекар|Бемоль|Дубль-диез",
  ],
  [
    "Сколько восьмых в половинной ноте?|4|2|8",
    "Чего не хватает после половинной до полного такта 3/4?|Четверти|Восьмой|Половинной",
    "Сколько восьмых длится четверть с точкой?|3|2|4",
    "Сколько шестнадцатых в одной четверти?|4|8|2",
    "Какая длительность заполняет целый такт 6/8?|Половинная с точкой|Целая|Четверть с точкой",
    "Сколько четвертей помещается в такт 4/4?|4|3|2",
  ],
  [
    "Какой интервал от до вверх до ближайшего ми?|Большая терция|Малая терция|Чистая кварта",
    "Сколько полутонов в чистой квинте?|7|5|8",
    "Какой интервал от ми вверх до ближайшего фа?|Малая секунда|Большая секунда|Малая терция",
    "Какой интервал от ре вверх до ближайшего соль?|Чистая кварта|Чистая квинта|Большая терция",
    "Как обращается большая терция?|В малую сексту|В большую сексту|В чистую квинту",
    "Сколько полутонов в малой терции?|3|4|2",
  ],
  [
    "Параллельный минор До мажора?|Ля минор|До минор|Ми минор",
    "Какой знак при ключе в Фа мажоре?|Си-бемоль|Фа-диез|Ми-бемоль",
    "Сколько диезов при ключе в Ре мажоре?|2|1|3",
    "Какой мажор имеет один диез при ключе?|Соль мажор|Ре мажор|Фа мажор",
    "Что повышается в гармоническом миноре относительно натурального?|VII ступень|VI ступень|III ступень",
    "Параллельный мажор до минора?|Ми-бемоль мажор|До мажор|Фа мажор",
  ],
  [
    "Что означает fortissimo?|Очень громко|Умеренно|Очень тихо",
    "Как исполнить legato?|Связно|Отрывисто|С ускорением",
    "Что означает crescendo?|Постепенно усиливать звук|Играть тише сразу|Замедлять темп",
    "Что означает ritardando?|Постепенно замедлять|Постепенно ускорять|Громче",
    "Что означает piano в динамике?|Тихо|Громко|Быстро",
    "Как исполнить staccato?|Отрывисто|Связно|Певуче и слитно",
  ],
  [
    "Кто написал балет «Щелкунчик»?|П. Чайковский|С. Прокофьев|М. Глинка",
    "Автор цикла концертов «Времена года» для скрипки с оркестром?|А. Вивальди|И. С. Бах|В. А. Моцарт",
    "Кто написал оперу «Руслан и Людмила»?|М. Глинка|Н. Римский-Корсаков|А. Бородин",
    "Автор «Хорошо темперированного клавира»?|И. С. Бах|Ф. Шопен|Л. ван Бетховен",
    "Кто написал симфоническую сказку «Петя и волк»?|С. Прокофьев|П. Чайковский|М. Мусоргский",
    "Автор оперы «Волшебная флейта»?|В. А. Моцарт|Дж. Верди|Ж. Бизе",
  ],
].flatMap((group, t) =>
  group.map((row, i) => {
    const [q, ...options] = row.split("|");
    return { id: t * 10 + i, t, q, options };
  }),
);
const byId = (id) => bank.find((x) => x.id === id);
const esc = (v) =>
  String(v)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const uid = () => crypto.randomUUID();
const date = (t) =>
  new Date(t).toLocaleString("ru-RU", {
    dateStyle: "short",
    timeStyle: "short",
  });
const link = (href, label) =>
  `<a class="btn" href="${esc(href)}">${esc(label)}</a>`;
const button = (action, label, value = "", cls = "") =>
  `<button class="${cls}" data-action="${action}" data-value="${esc(value)}">${esc(label)}</button>`;
function shuffle(items) {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
let timer;
function notify(text) {
  const el = document.querySelector("#notice");
  el.textContent = text;
  el.hidden = false;
  clearTimeout(timer);
  timer = setTimeout(() => (el.hidden = true), 4000);
}
function theme(t) {
  document.documentElement.dataset.theme = t;
  document.querySelector("#theme").textContent =
    t === "dark" ? "Светлая" : "Тёмная";
}
theme(localStorage.musicapp_theme || "light");
document.querySelector("#theme").onclick = () =>
  theme(
    (localStorage.musicapp_theme =
      document.documentElement.dataset.theme === "dark" ? "light" : "dark"),
  );
function read() {
  const raw = localStorage.getItem(key);
  if (!raw)
    return {
      history: [],
      wrong: [],
      badges: {},
      classes: [],
      events: [],
      points: 0,
    };
  try {
    const d = JSON.parse(raw);
    const check = (r) => validated({ ...r, format: "music-result-1" });
    if (
      !Number.isSafeInteger(d.points) ||
      d.points < 0 ||
      !d.badges ||
      !d.wrong.every(byId) ||
      !d.history.every(
        (r) =>
          check(r) &&
          r.answers.length === r.total &&
          r.answers.every((a) => byId(a.id) && [0, 1, 2].includes(a.choice)),
      ) ||
      !d.classes.every(
        (c) =>
          typeof c.name === "string" &&
          c.students.every(
            (s) => typeof s.name === "string" && s.results.every(check),
          ),
      ) ||
      !d.events.every(validEvent)
    )
      throw Error();
    return d;
  } catch {
    app.innerHTML =
      '<h1>Не удалось прочитать кабинет</h1><p>Сохранённые данные оставлены без изменений. Проверьте резервную копию.</p><a href="../index.html">На главную</a>';
    throw Error("Invalid study data");
  }
}
let data = read(),
  snapshot = localStorage.getItem(key);
function save() {
  try {
    if (localStorage.getItem(key) !== snapshot) throw Error();
    const s = JSON.stringify(data);
    localStorage.setItem(key, s);
    snapshot = s;
  } catch {
    app.innerHTML =
      '<h1>Не удалось сохранить</h1><p>Проверьте свободное место и активный профиль. Возможно, данные изменились в другой вкладке.</p><a href="../index.html">На главную</a>';
    throw Error("Save failed");
  }
}
function badge(id) {
  data.badges[id] ||= Date.now();
}
const grade = (p) => (p >= 90 ? 5 : p >= 75 ? 4 : p >= 50 ? 3 : 2);
const percent = (r) => Math.round((100 * r.right) / r.total);
const totalLine = (r) =>
  `${titles[r.mode]} · ${r.right}/${r.total} · ${percent(r)}%${r.mode === "exam" ? " · оценка " + grade(percent(r)) : ""}`;
function menu() {
  return (
    '<div class="grid">' +
    Object.entries(titles)
      .map(
        ([id, name], i) =>
          `<a class="tile" href="#${id}"><small>0${i + 1}</small>${name} ›</a>`,
      )
      .join("") +
    "</div>"
  );
}
let mode,
  quiz = null;
function launch(type) {
  const questions =
    type === "review"
      ? data.wrong.map(byId).filter(Boolean)
      : topics.flatMap((_, t) =>
          shuffle(bank.filter((q) => q.t === t)).slice(
            0,
            type === "exam" ? 3 : 2,
          ),
        );
  if (!questions.length) return;
  quiz = { type, questions: shuffle(questions), answers: [] };
  ask();
}
function ask() {
  const { answers, questions, type } = quiz,
    q = questions[answers.length];
  app.innerHTML = `<h1>${titles[type]}</h1><section><small>${topics[q.t]} · ${answers.length + 1} из ${questions.length}</small><progress value="${answers.length}" max="${questions.length}"></progress><h2>${q.q}</h2><div class="grid">${shuffle(
    [0, 1, 2],
  )
    .map((i) => button("answer", q.options[i], i))
    .join(
      "",
    )}</div><div id="feedback" aria-live="polite"></div></section>${button("exit", "Прервать")}`;
}
function answer(choice) {
  if (!quiz || quiz.locked) return;
  quiz.locked = true;
  const { questions, answers, type } = quiz,
    q = questions[answers.length];
  answers.push({ id: q.id, choice });
  app.querySelectorAll("[data-action=answer]").forEach((b) => {
    b.disabled = true;
    if (+b.dataset.value === choice) b.classList.add("primary");
  });
  const last = answers.length === questions.length;
  document.querySelector("#feedback").innerHTML =
    `<p>${type === "exam" ? "Ответ принят" : choice === 0 ? '<b class="ok">Верно</b>' : '<b class="bad">Ошибка</b> · Верный ответ – ' + q.options[0]}</p>${button("next", last ? "Итоги" : "Далее", "", "primary")}`;
  if (last) finish();
}
function finish() {
  const { answers, type } = quiz;
  const rows = topics.map(() => [0, 0]);
  let right = 0;
  for (const { id, choice } of answers) {
    const row = rows[byId(id).t];
    row[1]++;
    if (choice === 0) {
      right++;
      row[0]++;
      if (data.wrong.includes(id)) {
        badge("fixed");
        data.wrong = data.wrong.filter((n) => n !== id);
      }
    } else if (!data.wrong.includes(id)) data.wrong.push(id);
  }
  const r = {
    id: uid(),
    ts: Date.now(),
    mode: type,
    total: answers.length,
    right,
    rows,
    answers,
  };
  data.history.unshift(r);
  data.points += right;
  if (type === "start") badge("diagnosed");
  if (type === "exam" && right === r.total) badge("perfect");
  quiz.result = r;
  save();
  document.querySelector("[data-action=exit]").remove();
}
function report(r) {
  return `<section class="hero"><small>${date(r.ts)}</small><div class="big">${percent(r)}%</div><h2>${totalLine(r)}</h2>
 ${r.rows.map(([ok, n], t) => (!n ? "" : `<div>${topics[t]} · ${ok}/${n} ${ok < n ? `<a href="../${modules[t]}/index.html">Повторить</a>` : ""}<progress value="${ok}" max="${n}"></progress></div>`)).join("")}
 ${r.answers
   .filter((a) => a.choice !== 0)
   .map((a) => {
     const q = byId(a.id);
     return `<hr><b>${q.q}</b><br><span class="bad">${q.options[a.choice]}</span> → <span class="ok">${q.options[0]}</span>`;
   })
   .join("")}
 <hr><div class="row">${button("download", "Результат для учителя", r.id)}${data.wrong.length && mode !== "review" ? link("#review", "Работа над ошибками") : ""}</div></section>`;
}
function landing() {
  const count =
    mode === "exam" ? 18 : mode === "start" ? 12 : data.wrong.length;
  const history = data.history.filter((r) => r.mode === mode);
  const drills = MHW.weak(40).filter((x) => x.k && MHW.MODULES[x.m]);
  return `<section><h2>${mode === "review" ? "Повторение · " + count : count + " вопросов · 6 тем"}</h2><p>${mode === "exam" ? "Разбор после завершения. Оценка 5 от 90%, 4 от 75%, 3 от 50%, ниже – 2." : mode === "start" ? "По два вопроса из каждой темы. После прохождения вы увидите, что повторить." : "Неверные ответы из завершённых проверок попадают сюда. Правильный ответ при повторении убирает вопрос."}</p>
 ${count ? button("launch", history.length ? "Пройти ещё раз" : "Начать", mode, "primary") : link("#start", "Пройти диагностику")}</section>
 ${
   mode === "review" && drills.length
     ? "<section><h2>Из упражнений приложения</h2>" +
       drills
         .slice(0, 10)
         .map((x) =>
           link(
             MHW.practiceHref({ ...x, n: x.l, g: 5 }, "../"),
             MHW.MODULES[x.m].ru + " · " + x.l,
           ),
         )
         .join(" ") +
       "</section>"
     : ""
 }
 ${
   history.length
     ? "<h2>Последняя попытка</h2>" +
       report(history[0]) +
       history
         .slice(1)
         .map(
           (r) =>
             `<details><summary>${date(r.ts)} · ${totalLine(r)}</summary>${report(r)}</details>`,
         )
         .join("")
     : ""
 }`;
}

function download(id) {
  const r = data.history.find((x) => x.id === id);
  const { ts, mode, rows, right, total } = r;
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob(
      [
        JSON.stringify({
          format: "music-result-1",
          id,
          mode,
          ts,
          rows,
          right,
          total,
        }),
      ],
      { type: "application/json" },
    ),
  );
  a.download = "Музграмота-" + id.slice(0, 8) + ".json";
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
function validated(r) {
  const natural = (n) => Number.isInteger(n) && n >= 0;
  if (
    !r ||
    r.format !== "music-result-1" ||
    typeof r.id !== "string" ||
    !/^[a-f0-9-]{36}$/.test(r.id) ||
    !["start", "exam", "review"].includes(r.mode) ||
    !natural(r.ts) ||
    r.ts > 8640000000000000 ||
    !Array.isArray(r.rows) ||
    r.rows.length !== 6
  )
    return;
  let n = 0,
    k = 0;
  for (const pair of r.rows) {
    if (!Array.isArray(pair) || pair.length !== 2) return;
    const [ok, len] = pair;
    if (
      !natural(ok) ||
      !natural(len) ||
      ok > len ||
      len > 6 ||
      (r.mode === "exam" && len !== 3) ||
      (r.mode === "start" && len !== 2)
    )
      return;
    k += ok;
    n += len;
  }
  if (n && r.total === n && r.right === k)
    return {
      id: r.id,
      mode: r.mode,
      ts: r.ts,
      rows: r.rows,
      right: k,
      total: n,
    };
}
const field = (name, label, max = 48, type = "text") =>
  `<label>${label}<input name="${name}" type="${type}" maxlength="${max}" required></label>`;
let selected;
function teacher() {
  const group = data.classes.find((c) => c.id === selected) || data.classes[0];
  selected = group?.id;
  return `<p>Классы и журнал хранятся в текущем профиле. Используйте инициалы. Ученик передаёт файл из итогов проверки, вы загружаете его в карточку ученика. Результаты не заверены и подходят для учебного контроля.</p>
 <details ${group ? "" : "open"}><summary>Создать класс</summary><form id="group">${field("name", "Название класса")}<button class="primary">Создать</button></form></details>
 ${link("../index.html?hwbuild=1", "Составить домашнее задание")}
 ${
   group
     ? `<section><label>Класс<select id="classes">${data.classes.map((c) => `<option value="${esc(c.id)}" ${c === group ? "selected" : ""}>${esc(c.name)} · ${c.students.length}</option>`).join("")}</select></label>
 <form id="pupil">${field("name", "Имя или код ученика")}<button>Добавить ученика</button></form>
 <hr>${button("removeGroup", "Удалить класс", group.id)}</section>
 ${group.students
   .map(
     (s) => `<section><h2>${esc(s.name)}</h2>
 ${s.results.length ? s.results.map((r) => `<details><summary>${date(r.ts)} · ${totalLine(r)}</summary>${r.rows.map(([ok, n], t) => (n ? `<p>${topics[t]} · ${ok}/${n}</p>` : "")).join("")}${button("removeResult", "Убрать результат", r.id)}</details>`).join("") : "<p>Пока нет результатов</p>"}
 <label>Загрузить результат JSON<input type="file" data-pupil="${esc(s.id)}" accept=".json,application/json"></label>
 ${button("removeStudent", "Убрать ученика", s.id)}</section>`,
   )
   .join("")}`
     : ""
 }`;
}
function addNamed(list, name, fields) {
  if (list.some((c) => c.name.toLowerCase() === name.toLowerCase()))
    return notify("Такое имя уже есть");
  const item = { id: uid(), name, ...fields };
  list.push(item);
  return item;
}
function removeFrom(list, id) {
  const i = list.findIndex((x) => x.id === id);
  if (i >= 0 && confirm("Удалить запись вместе с её данными?")) {
    list.splice(i, 1);
    save();
    render();
  }
}
function validEvent(e) {
  return (
    e &&
    ["name", "place", "when", "info"].every(
      (k) =>
        typeof e[k] === "string" && e[k].length <= (k === "info" ? 400 : 90),
    ) &&
    e.name.trim() &&
    e.place.trim() &&
    /^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(e.when) &&
    Number.isFinite(Date.parse(e.when))
  );
}
function poster(e, shared = false) {
  return `<section class="hero"><small>${date(e.when)} · местное время ${Date.parse(e.when) < Date.now() ? " · прошло" : ""}</small><h2>${esc(e.name)}</h2><b>${esc(e.place)}</b><p style="white-space:pre-wrap">${esc(e.info)}</p><div class="row">${shared ? button("addPoster", "Сохранить в афишу") : button("share", "Ссылка на афишу", e.id) + button("removeEvent", "Удалить", e.id)}</div></section>`;
}
let incoming;
function events() {
  incoming = null;
  if (location.hash.startsWith("#events?")) {
    try {
      const x = JSON.parse(decodeURIComponent(location.hash.slice(8)));
      if (validEvent(x)) incoming = x;
    } catch {}
  }
  return `<p>Афиша хранится у вас. Поделитесь ссылкой на конкретный концерт. После изменений отправьте новую ссылку.</p>
 ${incoming ? "<b>По полученной ссылке</b>" + poster(incoming, true) : location.hash.includes("?") ? "<p>Некорректная ссылка</p>" : ""}
 <details ${!incoming && !data.events.length ? "open" : ""}><summary>Добавить концерт</summary>
 <form id="concert">${field("name", "Название", 90)}${field("when", "Дата и время", 20, "datetime-local")}${field("place", "Место", 90)}<label>Программа и условия входа<textarea name="info" maxlength="400"></textarea></label><button class="primary">Добавить</button></form></details>
 ${[...data.events]
   .sort(
     (a, b) =>
       Number(a.when < localNow()) - Number(b.when < localNow()) ||
       a.when.localeCompare(b.when),
   )
   .map((e) => poster(e))
   .join("")}`;
}
function localNow() {
  const d = new Date();
  return new Date(+d - d.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
}
function addConcert({ name, when, place, info }) {
  if (
    data.events.some(
      (x) => x.when === when && x.name === name && x.place === place,
    )
  )
    return notify("Этот концерт уже есть в афише");
  data.events.push({ name, when, place, info, id: uid() });
  save();
  if (incoming) location.hash = "events";
  else render();
}
function awards() {
  const medals = [
    ["diagnosed", "Первая диагностика", "Завершить входной тест"],
    ["perfect", "Экзамен без ошибок", "Набрать 18 из 18"],
    [
      "fixed",
      "Исправлена ошибка",
      "Верно ответить на ранее пропущенный вопрос",
    ],
    ["played", "Партитура прослушана", "Прослушать мелодию целиком"],
  ];
  return `<section class="hero"><div class="big">Уровень ${1 + Math.floor(data.points / 20)}</div><p>${data.points} баллов · до нового уровня ${20 - (data.points % 20)}</p><progress value="${data.points % 20}" max="20"></progress><small>Один балл за верный ответ в завершённой проверке кабинета.</small></section><div class="grid">${medals.map(([id, name, desc]) => `<div class="tile"><small>${data.badges[id] ? "🏅 " + date(data.badges[id]) : "Пока не получено"}</small><h2>${name}</h2>${desc}</div>`).join("")}</div><hr>${link("../index.html#achTitle", "Все достижения")}`;
}
const lessons = [
  [
    "1–2 класс",
    "Пульс и ритм",
    "8 минут",
    "Удержать четыре ровные доли.",
    "Прослушайте первый такт «Ступеней» при 60 уд/мин. Отметьте ногой каждую долю. Прохлопайте второй такт и назовите длительности. Повторите при 80 уд/мин.",
    "Второй такт – две четверти и половинная. Ученик сохраняет пульс на длинной ноте.",
    "studio/index.html#score",
  ],
  [
    "1–2 класс",
    "Чтение нот",
    "5 минут",
    "Назвать ноты на линейках.",
    "Откройте скрипичный ключ. Назовите ноты на первой, второй и третьей линейке. Затем назовите их в обратном порядке.",
    "Ми, соль, си первой октавы. Обратно – си, соль, ми.",
    "Нотная грамота/index.html",
  ],
  [
    "3–4 класс",
    "Параллельные тональности",
    "10 минут",
    "Находить минор по мажору.",
    "От тоники спуститесь на малую терцию. Найдите пары для До, Соль и Фа мажора на круге. Назовите ключевые знаки.",
    "Ля минор без знаков, ми минор с фа-диезом, ре минор с си-бемолем.",
    "тональности/index.html",
  ],
  [
    "3–4 класс",
    "Терции",
    "7 минут",
    "Отличить большую терцию от малой.",
    "Спойте до–ми и ре–фа. Посчитайте полутоны. Откройте интервалы и определите пять терций на слух.",
    "До–ми – четыре полутона, ре–фа – три. Цель – четыре верных ответа из пяти.",
    "слуховой анализ/index.html",
  ],
  [
    "5–6 класс",
    "Главные трезвучия",
    "12 минут",
    "Построить оборот T–S–D–T.",
    "В До мажоре назовите I, IV и V ступени. Постройте на них трезвучия. Сыграйте оборот в основной позиции.",
    "До–ми–соль, фа–ля–до, соль–си–ре, до–ми–соль.",
    "цифровка/index.html",
  ],
  [
    "7–8 класс",
    "Транспозиция",
    "10 минут",
    "Сохранить интервалы при переносе.",
    "Перенесите мотив до–ми–ре–соль на большую секунду вверх. Назовите новую тональность, если исходная – До мажор.",
    "Ре–фа-диез–ми–ля. Ре мажор, два диеза.",
    "транспозиция/index.html",
  ],
];
function plans() {
  return (
    "<p>Готовые фрагменты уроков с критериями проверки.</p>" +
    lessons
      .map(
        ([level, title, time, goal, task, key, href]) =>
          `<section><small>${level} · ${time}</small><h2>${title}</h2><b>${goal}</b><p>${task}</p><details><summary>Для преподавателя</summary>${key}</details>${link("../" + href, "Открыть упражнение")}</section>`,
      )
      .join("") +
    button("print", "Распечатать планы")
  );
}

const pieces = [
  [
    "Ступени",
    [
      [0, 1],
      [1, 1],
      [2, 1],
      [3, 1],
      [4, 1],
      [2, 1],
      [0, 2],
      [1, 1],
      [3, 1],
      [5, 1],
      [4, 1],
      [2, 1],
      [1, 1],
      [0, 2],
    ],
  ],
  [
    "Перекличка",
    [
      [2, 1],
      [4, 1],
      [2, 1],
      [4, 1],
      [5, 2],
      [4, 2],
      [3, 1],
      [5, 1],
      [3, 1],
      [1, 1],
      [2, 2],
      [0, 2],
    ],
  ],
  [
    "Восьмые",
    [
      [0, 0.5],
      [1, 0.5],
      [2, 1],
      [4, 1],
      [2, 1],
      [1, 0.5],
      [2, 0.5],
      [3, 1],
      [5, 2],
      [4, 1],
      [3, 1],
      [2, 0.5],
      [3, 0.5],
      [1, 1],
      [0, 4],
    ],
  ],
];
let audio,
  voices = [],
  frame,
  beat = 0,
  bpm = 80,
  piece = 0,
  started,
  originBeat,
  playing = false,
  full = false;
function position() {
  return playing
    ? originBeat + ((audio.currentTime - started) * bpm) / 60
    : beat;
}
function cursor() {
  const line = document.querySelector("#cursor");
  if (!line) return;
  const y = beat >= 8 ? 135 : 0;
  line.setAttribute("transform", `translate(${72 + (beat % 8) * 56} ${y})`);
  document.querySelector("#position").textContent =
    "Такт " + (1 + Math.floor(beat / 4)) + " из 4";
  document.querySelector("#play").textContent = playing ? "Пауза" : "Играть";
}
function stop() {
  if (playing) beat = Math.max(0, Math.min(15.999, position()));
  playing = false;
  cancelAnimationFrame(frame);
  voices.forEach((o) => o.stop());
  voices = [];
  cursor();
}
function tick() {
  beat = Math.max(0, position());
  if (beat >= 16) {
    stop();
    beat = 0;
    cursor();
    if (full && !data.badges.played) {
      badge("played");
      save();
      notify("Получена медаль за прослушивание");
    }
    return;
  }
  cursor();
  frame = requestAnimationFrame(tick);
}
function play() {
  if (playing) return stop();
  try {
    audio ||= new (window.AudioContext || window.webkitAudioContext)();
    audio.resume().catch(() => {
      stop();
      notify("Звук недоступен");
    });
    if (!beat) full = true;
    originBeat = beat;
    started = audio.currentTime + 0.045;
    playing = true;
    let at = 0;
    for (const [n, d] of pieces[piece][1]) {
      const from = Math.max(beat, at),
        until = at + d;
      at = until;
      if (until <= beat) continue;
      const t = started + ((from - beat) * 60) / bpm,
        end = started + ((until - beat) * 60) / bpm;
      const o = audio.createOscillator(),
        g = audio.createGain();
      o.frequency.value =
        440 * 2 ** (([60, 62, 64, 65, 67, 69, 71][n] - 69) / 12);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.2, t + Math.min(0.012, (end - t) / 3));
      g.gain.exponentialRampToValueAtTime(0.0001, end);
      o.connect(g).connect(audio.destination);
      o.start(t);
      o.stop(end);
      voices.push(o);
    }
    tick();
  } catch {
    stop();
    notify("Не удалось включить звук");
  }
}
function score() {
  let lines = "",
    notes = "",
    at = 0;
  for (const y of [0, 135]) {
    lines += `<g transform="translate(0 ${y})" stroke="currentColor" fill="none">${[0, 1, 2, 3, 4].map((i) => `<path d="M6 ${42 + i * 12}h515"/>`).join("")}<path d="M283 42v48 M521 42v48"/>
 <path stroke-width="3" d="M19 79 C7 68 34 60 36 78 C39 98 6 99 9 77 C10 62 39 45 25 22 C11 34 35 97 29 108 Q25 118 17 107"/>
 <text x="41" y="63" fill="currentColor" font-size="22">4<tspan x="41" dy="24">4</tspan></text></g>`;
  }
  for (const [n, d] of pieces[piece][1]) {
    const x = 72 + (at % 8) * 56,
      y = (at >= 8 ? 135 : 0) + 102 - n * 6;
    notes += `<g data-beat="${at}" transform="translate(${x} ${y})" fill="currentColor" stroke="currentColor" stroke-width="2">
 <rect x="-13" y="-45" width="27" height="60" fill="transparent" stroke="none"/>
 ${n === 0 ? '<path d="M-12 0h24"/>' : ""}
 <ellipse rx="7" ry="4.5" transform="rotate(-20)" fill="${d >= 2 ? "var(--card)" : "currentColor"}"/>
 ${d < 4 ? '<path d="M6 0V-34"/>' : ""}${d === 0.5 ? '<path d="M6 -34q15 10 8 21q1 -11 -8 -13"/>' : ""}</g>`;
    at += d;
  }
  return `<section><label>Мелодия · До мажор, 4/4<select id="piece">${pieces.map(([n], i) => `<option value="${i}" ${i === piece ? "selected" : ""}>${n}</option>`).join("")}</select></label>
 <svg viewBox="0 0 532 255" aria-label="Ноты для скрипичного ключа">${lines + notes}<path id="cursor" transform="translate(72 0)" d="M0 16V116" stroke="#e99d09" stroke-width="5" opacity=".85" pointer-events="none"/></svg>
 <div class="row"><button id="play" class="primary" data-action="play">Играть</button>${button("rewind", "С начала")}<small id="position">Такт 1 из 4</small></div>
 <label>Темп · <output id="tempo">${bpm}</output> уд/мин<input id="bpm" type="range" min="40" max="160" step="5" value="${bpm}"></label>
 <small>Нажмите на ноту, чтобы перейти к ней. Жёлтая линия движется по долям.</small></section>`;
}
function render() {
  const tab = location.hash.slice(1).split("?")[0];
  mode = Object.hasOwn(titles, tab) ? tab : "menu";
  const views = {
    menu,
    teacher,
    events,
    score,
    awards,
    lessons: plans,
    start: landing,
    exam: landing,
    review: landing,
  };
  app.innerHTML =
    `<h1>${titles[mode] || "Учебный кабинет"}</h1>` + views[mode]();
}
function navigate() {
  if (
    quiz &&
    !quiz.result &&
    quiz.answers.length &&
    !confirm("Выйти без сохранения попытки?")
  ) {
    history.replaceState(null, "", "#" + mode);
    return;
  }
  stop();
  beat = 0;
  quiz = null;
  render();
  scrollTo(0, 0);
}
window.addEventListener("hashchange", navigate);
window.addEventListener("pagehide", stop);
window.addEventListener("beforeunload", (e) => {
  if (quiz && !quiz.result && quiz.answers.length) {
    e.preventDefault();
    e.returnValue = true;
  }
});
window.addEventListener("pageshow", () => {
  if (snapshot !== localStorage.getItem(key)) location.reload();
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) stop();
});
const groupNow = () => data.classes.find((c) => c.id === selected);
app.onsubmit = (e) => {
  e.preventDefault();
  const p = Object.fromEntries(
    [...new FormData(e.target)].map(([k, v]) => [k, v.trim()]),
  );
  if (!p.name) return notify("Укажите название или имя");
  if (e.target.id === "concert")
    return validEvent(p) ? addConcert(p) : notify("Проверьте место и дату");
  if (e.target.id === "group") {
    const c = addNamed(data.classes, p.name, { students: [] });
    if (!c) return;
    selected = c.id;
  } else if (!addNamed(groupNow().students, p.name, { results: [] })) return;
  save();
  render();
};
app.oninput = (e) => {
  if (e.target.id === "bpm")
    document.querySelector("#tempo").textContent = e.target.value;
};
app.onchange = async (e) => {
  const el = e.target;
  if (el.id === "classes") {
    selected = el.value;
    render();
  }
  if (el.id === "piece") {
    stop();
    piece = +el.value;
    beat = 0;
    render();
  }
  if (el.id === "bpm") {
    const was = playing;
    stop();
    bpm = +el.value;
    if (was) play();
  }
  if (el.dataset.pupil && el.files[0]) {
    const student = groupNow().students.find((s) => s.id === el.dataset.pupil),
      file = el.files[0];
    el.value = "";
    let r;
    try {
      if (file.size < 10000) r = validated(JSON.parse(await file.text()));
    } catch {}
    if (!r) return notify("Ожидается файл результата Музграмоты");
    if (
      data.classes.some((c) =>
        c.students.some((s) => s.results.some((x) => x.id === r.id)),
      )
    )
      return notify("Результат уже добавлен");
    if (!confirm(student.name + " · " + totalLine(r) + " – добавить?")) return;
    student.results.push(r);
    student.results.sort((a, b) => b.ts - a.ts);
    save();
    render();
  }
};
app.onclick = async (e) => {
  const note = e.target.closest("[data-beat]");
  if (note) {
    const was = playing;
    stop();
    beat = +note.dataset.beat;
    full = beat === 0;
    cursor();
    if (was) play();
    return;
  }
  const b = e.target.closest("[data-action]");
  if (!b) return;
  const v = b.dataset.value;
  switch (b.dataset.action) {
    case "launch":
      launch(v);
      break;
    case "answer":
      answer(+v);
      break;
    case "next":
      if (quiz.result) {
        app.innerHTML =
          "<h1>Результат</h1>" +
          report(quiz.result) +
          button("exit", "К списку попыток");
        quiz = null;
        scrollTo(0, 0);
      } else {
        quiz.locked = false;
        ask();
      }
      break;
    case "exit":
      navigate();
      break;
    case "download":
      download(v);
      break;
    case "print":
      window.print();
      break;
    case "removeGroup":
      removeFrom(data.classes, v);
      break;
    case "removeStudent":
      removeFrom(groupNow().students, v);
      break;
    case "removeResult":
      removeFrom(
        groupNow().students.find((s) => s.results.some((x) => x.id === v))
          .results,
        v,
      );
      break;
    case "removeEvent":
      removeFrom(data.events, v);
      break;
    case "addPoster":
      addConcert(incoming);
      break;
    case "share": {
      const { name, when, place, info } = data.events.find((x) => x.id === v);
      const url =
        location.href.split("#")[0] +
        "#events?" +
        encodeURIComponent(JSON.stringify({ name, when, place, info }));
      try {
        await navigator.clipboard.writeText(url);
        notify("Ссылка скопирована");
      } catch {
        prompt("Скопируйте ссылку", url);
      }
      break;
    }
    case "play":
      play();
      break;
    case "rewind":
      stop();
      beat = 0;
      cursor();
      break;
  }
};
render();
