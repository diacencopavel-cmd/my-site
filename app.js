// Список портов. Чтобы добавить вопрос, допиши ещё одну строку.
const PORTS = [
  { port: 21,   name: "FTP",    q: "Нужно передать файлы по старому протоколу FTP",   info: "FTP не шифрует данные, поэтому сейчас чаще берут SFTP." },
  { port: 22,   name: "SSH",    q: "Подключаешься к терминалу сервера с шифрованием", info: "По SSH работают команды ssh, scp и rsync." },
  { port: 23,   name: "Telnet", q: "Подключаешься к терминалу без шифрования",        info: "Telnet передаёт пароль открытым текстом, вместо него используют SSH." },
  { port: 25,   name: "SMTP",   q: "Один почтовый сервер передаёт письмо другому",    info: "SMTP отвечает за отправку почты, а не за чтение." },
  { port: 53,   name: "DNS",    q: "Нужно узнать IP-адрес по имени сайта",             info: "DNS работает и по UDP, и по TCP." },
  { port: 67,   name: "DHCP",   q: "Компьютер просит у сервера IP-адрес",              info: "Сервер DHCP слушает порт 67, а клиент получает ответ на 68." },
  { port: 80,   name: "HTTP",   q: "Браузер открывает сайт без шифрования",            info: "На этом порту сейчас отвечает твой nginx." },
  { port: 110,  name: "POP3",   q: "Почтовая программа забирает письма на компьютер",  info: "POP3 обычно скачивает письма и удаляет их с сервера." },
  { port: 143,  name: "IMAP",   q: "Читаешь почту, а письма остаются на сервере",      info: "С IMAP почта одинаковая на телефоне и на ноутбуке." },
  { port: 443,  name: "HTTPS",  q: "Браузер открывает сайт с шифрованием",             info: "HTTPS - это HTTP внутри защищённого соединения TLS." },
  { port: 3306, name: "MySQL",  q: "Программа подключается к базе данных MySQL",       info: "Этот порт обычно не открывают в интернет." },
  { port: 3389, name: "RDP",    q: "Подключаешься к рабочему столу Windows",           info: "RDP - это «Удалённый рабочий стол» в Windows." }
];

const el = id => document.getElementById(id);
let order, step, score, mistakes, solved;

function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Рисуем порты на коммутаторе
for (const p of PORTS) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "port";
  b.innerHTML = `<span class="led"></span><span class="socket"></span><span>${p.port}</span>`;
  b.setAttribute("aria-label", `Порт ${p.port}`);
  b.addEventListener("click", () => choose(p, b));
  el("switch").append(b);
}

function start() {
  order = shuffle(PORTS);
  step = 0;
  score = 0;
  for (const b of document.querySelectorAll(".port")) b.className = "port";
  showQuestion();
}

function showQuestion() {
  mistakes = 0;
  solved = false;
  el("progress").textContent = `Вопрос ${step + 1} из ${order.length}`;
  el("question").textContent = order[step].q;
  el("answer").textContent = "";
  el("next").hidden = true;
}

function choose(p, button) {
  if (solved) return;
  for (const b of document.querySelectorAll(".port.bad")) b.classList.remove("bad");

  if (p !== order[step]) {
    mistakes++;
    button.classList.add("bad");
    el("answer").textContent = `Нет, ${p.port} - это ${p.name}. Попробуй ещё.`;
    return;
  }

  solved = true;
  if (mistakes === 0) score++;
  button.classList.add(mistakes === 0 ? "ok" : "late");
  el("answer").textContent = `Верно, ${p.port} - это ${p.name}. ${p.info}`;
  el("next").textContent = step + 1 < order.length ? "Дальше" : "Показать результат";
  el("next").hidden = false;
}

el("next").addEventListener("click", () => {
  if (step >= order.length) return start();
  step++;
  if (step < order.length) return showQuestion();

  el("progress").textContent = "Готово";
  el("question").textContent = `С первой попытки: ${score} из ${order.length}`;
  el("answer").textContent = score === order.length
    ? "Все порты ты знаешь."
    : "Жёлтым горят порты, которые стоит повторить.";
  el("next").textContent = "Пройти ещё раз";
});

start();
