/*
 * Fortnite Квиз — вся логика проекта.
 * Подключается к quiz.html, win.html и lose.html.
 * Нужные данные берёт из разметки: <body data-page="quiz | win | lose">.
 */
(() => {
  'use strict';
  // ────────────────────────────────────────────────────────────
  // 1. ВОПРОСЫ
  // correct — индекс правильного варианта в массиве options.
  // Чтобы поменять вопрос, отредактируй только этот массив.
  // ────────────────────────────────────────────────────────────
  const QUESTIONS = Object.freeze([
    Object.freeze({
      category: 'Транспорт',
      question: 'Как называется транспорт, на котором начинается матч в королевской битве?',
      options: Object.freeze(['Автобус сражений', 'Бронемобиль', 'Самолёт снабжения', 'Школьный автобус']),
      correct: 0,
      explanation: 'Автобус сражений летит над островом, а игроки спрыгивают с него в выбранный момент.'
    }),
    Object.freeze({
      category: 'Основы',
      question: 'Сколько игроков обычно участвуют в одном матче королевской битвы?',
      options: Object.freeze(['50', '75', '100', '150']),
      correct: 2,
      explanation: 'Классический матч собирает 100 игроков. Задача — продержаться дольше остальных и остаться последним.'
    }),
    Object.freeze({
      category: 'Выживание',
      question: 'Что происходит с игроком, который остался за пределами безопасной зоны?',
      options: Object.freeze(['Получает урон от бури', 'Мгновенно возвращается в автобус', 'Восстанавливает здоровье', 'Становится невидимым']),
      correct: 0,
      explanation: 'Буря наносит урон, который растёт по ходу матча. Поэтому нужно вовремя двигаться в безопасную зону.'
    }),
    Object.freeze({
      category: 'Экономика',
      question: 'Как называется внутриигровая валюта, за которую можно купить образы и другие предметы?',
      options: Object.freeze(['Золотые слитки', 'V-Bucks', 'Жетоны опыта', 'Кристаллы бури']),
      correct: 1,
      explanation: 'V-Bucks — премиальная валюта Fortnite. Золотые слитки тоже существуют, но они нужны для покупок у NPC, а не в магазине образов.'
    }),
    Object.freeze({
      category: 'Отряды',
      question: 'Каков максимальный размер отряда в режиме Squads?',
      options: Object.freeze(['2 игрока', '3 игрока', '5 игроков', '4 игрока']),
      correct: 3,
      explanation: 'В Duos играют вдвоём, в Trios — втроём, а в Squads — отрядом до четырёх человек.'
    }),
    Object.freeze({
      category: 'Механики',
      question: 'Что нужно сделать, чтобы возродить выбывшего союзника, если у тебя осталась его Reboot Card?',
      options: Object.freeze(['Использовать на нём аптечку', 'Отнести карту на станцию возрождения', 'Построить рядом высокую стену', 'Дождаться конца бури']),
      correct: 1,
      explanation: 'Станция возрождения (Reboot Van) возвращает в матч союзника, чья карта ещё не успела исчезнуть. Чем дольше ждёшь, тем выше риск опоздать.'
    }),
    Object.freeze({
      category: 'Строительство',
      question: 'Какой из этих материалов нельзя использовать для строительства?',
      options: Object.freeze(['Золото', 'Дерево', 'Камень', 'Металл']),
      correct: 0,
      explanation: 'Для построек нужны дерево, камень и металл. Золотые слитки — валюта: их тратят при общении с NPC, а не на стены.'
    }),
    Object.freeze({
      category: 'Строительство',
      question: 'Какой постройки нет в базовом наборе для строительства?',
      options: Object.freeze(['Пол', 'Дверь', 'Стена', 'Лестница']),
      correct: 1,
      explanation: 'Базовые элементы — стена, пол, лестница и крыша (конус). Дверь не входит в этот набор.'
    }),
    Object.freeze({
      category: 'История',
      question: 'В каком году Fortnite вышла в раннем доступе?',
      options: Object.freeze(['2016', '2018', '2015', '2017']),
      correct: 3,
      explanation: 'Ранний доступ к Fortnite открылся в 2017 году. В том же году бесплатная королевская битва быстро стала главным лицом игры.'
    }),
    Object.freeze({
      category: 'Режимы',
      question: 'Как называется режим, где можно строить собственные острова и придумывать мини-игры?',
      options: Object.freeze(['Спасти мир', 'Рывок', 'Творческий режим', 'Королевская битва']),
      correct: 2,
      explanation: 'Творческий режим (Creative) даёт собственный остров и инструменты для своих построек, испытаний и мини-игр.'
    })
  ]);
  // Для победы нужно не меньше 7 правильных ответов из 10.
  const PASS_SCORE = 7;
  // Имена страниц и ключ для хранения результата в пределах вкладки.
  const PAGES = Object.freeze({ quiz: 'quiz.html', win: 'win.html', lose: 'lose.html' });
  const STORAGE_KEY = 'fortniteQuizResult';
  const LETTERS = Object.freeze(['А', 'Б', 'В', 'Г']);
  const TOTAL = QUESTIONS.length;
  const page = document.body.dataset.page;
  const hasDOM = typeof document !== 'undefined' && document.body;
  // ────────────────────────────────────────────────────────────
  // 2. ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ
  // ────────────────────────────────────────────────────────────
  /** Перемешивает массив по алгоритму Фишера — Йетса. Возвращает новый массив. */
  function shuffle(items) {
    const mixed = [...items];
    for (let i = mixed.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [mixed[i], mixed[j]] = [mixed[j], mixed[i]];
    }
    return mixed;
  }
  /** Проверяет, что результат — это целое число ответов от 0 до 10. */
  function validateResult(result) {
    if (!result || typeof result !== 'object') return null;
    const toInteger = (value) => {
      if (typeof value === 'number' && Number.isInteger(value)) return value;
      if (typeof value === 'string' && /^\d+$/.test(value)) return Number(value);
      return NaN;
    };
    const score = toInteger(result.score);
    const total = toInteger(result.total);
    if (!Number.isInteger(score) || total !== TOTAL || score < 0 || score > total) return null;
    return { score, total };
  }
  /** Сохраняет результат во вкладке. Если хранилище недоступно, останутся URL-параметры. */
  function saveResult(result) {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(result));
    } catch (error) {
      // Приватный режим или ограничения file:// — не мешаем завершить квиз.
    }
  }
  /** Берёт результат из адресной строки, а если там пусто — из sessionStorage. */
  function readResult() {
    const params = new URLSearchParams(window.location.search);
    if (params.has('score') || params.has('total')) {
      return validateResult({ score: params.get('score'), total: params.get('total') });
    }
    try {
      return validateResult(JSON.parse(sessionStorage.getItem(STORAGE_KEY)));
    } catch (error) {
      return null;
    }
  }
  /** Склонение существительного после числа: 1 ответ, 2 ответа, 5 ответов. */
  function plural(count, forms) {
    const mod100 = Math.abs(count) % 100;
    const mod10 = mod100 % 10;
    if (mod100 >= 11 && mod100 <= 14) return forms[2];
    if (mod10 === 1) return forms[0];
    if (mod10 >= 2 && mod10 <= 4) return forms[1];
    return forms[2];
  }
  function answersWord(count) {
    return plural(count, ['верный ответ', 'верных ответа', 'верных ответов']);
  }
  function prefersReducedMotion() {
    return typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }
  function scrollToTop() {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  }
  // ────────────────────────────────────────────────────────────
  // 3. ЭКРАН ВОПРОСА
  // ────────────────────────────────────────────────────────────
  function initQuiz() {
    const stage = document.getElementById('quiz-stage');
    if (!stage) return;
    const progressLabel = document.getElementById('question-progress');
    const progressTrack = document.getElementById('quiz-progress');
    const progressBar = document.getElementById('quiz-bar');
    const announcements = document.getElementById('sr-announcements');
    // Состояние одной попытки. При новом заходе на quiz.html всё сбрасывается.
    const state = {
      order: [],
      index: 0,
      score: 0,
      answered: false,
      selected: null,
      optionOrder: [],
      finished: false
    };
    function start() {
      state.order = shuffle(QUESTIONS.map((_, index) => index));
      state.index = 0;
      state.score = 0;
      state.answered = false;
      state.selected = null;
      state.optionOrder = shuffle(QUESTIONS[state.order[0]].options.map((_, index) => index));
      state.finished = false;
      renderQuestion();
    }
    function updateProgress() {
      const position = state.index + 1;
      const percent = Math.round((position / TOTAL) * 100);
      progressLabel.textContent = `Вопрос ${position} из ${TOTAL}`;
      progressBar.style.width = `${percent}%`;
      progressTrack.setAttribute('aria-valuenow', String(position));
      progressTrack.setAttribute('aria-valuemax', String(TOTAL));
      progressTrack.setAttribute('aria-valuetext', `Вопрос ${position} из ${TOTAL}`);
    }
    function renderOption(optionIndex, letter, question) {
      const isCorrect = optionIndex === question.correct;
      const isSelected = optionIndex === state.selected;
      let stateClasses = 'btn-outline-dark';
      let badgeClasses = 'bg-dark text-white';
      let icon = '';
      let note = '';
      let customStyle = '';
      if (state.answered) {
        if (isCorrect) {
          stateClasses = 'btn-success text-white border-success';
          badgeClasses = 'bg-white text-success';
          icon = '<i class="bi bi-check-circle-fill ms-auto fs-4 flex-shrink-0" aria-hidden="true"></i>';
          note = '<span class="visually-hidden"> — правильный ответ</span>';
          customStyle = ' style="opacity: 1;"';
        } else if (isSelected) {
          stateClasses = 'btn-danger text-white border-danger';
          badgeClasses = 'bg-white text-danger';
          icon = '<i class="bi bi-x-circle-fill ms-auto fs-4 flex-shrink-0" aria-hidden="true"></i>';
          note = '<span class="visually-hidden"> — твой ответ, он неверный</span>';
          customStyle = ' style="opacity: 1;"';
        } else {
          stateClasses = 'btn-outline-secondary';
          badgeClasses = 'bg-secondary text-white';
        }
      }
      return `
        <button type="button"
          class="btn btn-lg ${stateClasses} text-start rounded-4 py-3 px-3 px-md-4 fw-semibold d-flex align-items-center gap-3 w-100 border-2 shadow-none"
          data-answer="${optionIndex}"${state.answered ? ' disabled' : ''}${customStyle}>
          <span class="badge rounded-circle ${badgeClasses} d-inline-flex align-items-center justify-content-center flex-shrink-0 p-0" style="width: 2.25rem; height: 2.25rem;" aria-hidden="true">${letter}</span>
          <span class="flex-grow-1">${question.options[optionIndex]}${note}</span>
          ${icon}
        </button>`;
    }
    function renderFeedback(question) {
      if (!state.answered) return '';
      const isCorrect = state.selected === question.correct;
      const correctText = question.options[question.correct];
      const lastQuestion = state.index === TOTAL - 1;
      const title = isCorrect ? 'В точку! Верный ответ.' : `Не совсем. Правильный ответ: «${correctText}».`;
      return `
        <div class="alert ${isCorrect ? 'alert-success' : 'alert-danger'} rounded-4 mt-4 mb-0 px-3 px-md-4 py-3" id="answer-feedback">
          <div class="d-flex gap-3">
            <i class="bi ${isCorrect ? 'bi-emoji-sunglasses-fill' : 'bi-lightbulb-fill'} fs-4 lh-1 flex-shrink-0" aria-hidden="true"></i>
            <div>
              <p class="fw-bold mb-1">${title}</p>
              <p class="mb-0 small">${question.explanation}</p>
            </div>
          </div>
        </div>
        <div class="d-grid d-sm-flex justify-content-sm-end mt-4">
          <button type="button" class="btn btn-dark btn-lg rounded-pill fw-bold px-4" data-next>
            ${lastQuestion ? 'Узнать результат' : 'Следующий вопрос'}
            <i class="bi ${lastQuestion ? 'bi-trophy-fill text-warning' : 'bi-arrow-right'} ms-2" aria-hidden="true"></i>
          </button>
        </div>`;
    }
    function renderQuestion(focusAfterRender = false) {
      const question = QUESTIONS[state.order[state.index]];
      updateProgress();
      const options = state.optionOrder.map((optionIndex, position) =>
        renderOption(optionIndex, LETTERS[position], question)
      ).join('');
      stage.innerHTML = `
        <article class="card bg-light text-dark border-0 rounded-5 shadow-lg overflow-hidden">
          <div class="card-body p-4 p-md-5">
            <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
              <span class="badge rounded-pill text-bg-warning px-3 py-2 fw-bold">
                <i class="bi bi-controller me-2" aria-hidden="true"></i>${question.category}
              </span>
              <span class="small fw-bold text-secondary">
                <i class="bi bi-lightning-charge-fill text-warning me-1" aria-hidden="true"></i>${state.score} ${answersWord(state.score)} из ${TOTAL}
              </span>
            </div>
            <h2 id="question-heading" tabindex="-1" class="fw-bold mb-4 lh-base" style="font-family: 'Unbounded', sans-serif; font-size: clamp(1.25rem, 2.5vw, 1.75rem); letter-spacing: -.025em;">
              ${question.question}
            </h2>
            <div class="d-grid gap-3" role="group" aria-labelledby="question-heading">
              ${options}
            </div>
            ${renderFeedback(question)}
          </div>
        </article>`;
      if (focusAfterRender) {
        const target = state.answered
          ? stage.querySelector('[data-next]')
          : stage.querySelector('#question-heading');
        if (target) target.focus({ preventScroll: Boolean(state.answered) });
      }
    }
    function selectAnswer(optionIndex) {
      if (state.answered || state.finished) return;
      if (!state.optionOrder.includes(optionIndex)) return;
      const question = QUESTIONS[state.order[state.index]];
      state.selected = optionIndex;
      state.answered = true;
      const isCorrect = optionIndex === question.correct;
      if (isCorrect) state.score += 1;
      renderQuestion(true);
      // Озвучиваем исход ответа, даже если фокус перешёл на кнопку «Далее».
      if (announcements) {
        announcements.textContent = isCorrect
          ? `Верно! ${question.explanation}`
          : `Неверно. Правильный ответ: ${question.options[question.correct]}. ${question.explanation}`;
      }
      // После ответа показываем разбор и кнопку перехода целиком, даже на низком экране.
      const nextButton = stage.querySelector('[data-next]');
      if (nextButton) {
        nextButton.scrollIntoView({ block: 'nearest', behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
      }
    }
    function goNext() {
      if (!state.answered || state.finished) return;
      // Последний вопрос — сохраняем счёт и открываем экран победы или поражения.
      if (state.index === TOTAL - 1) {
        state.finished = true;
        const result = { score: state.score, total: TOTAL };
        saveResult(result);
        const targetPage = result.score >= PASS_SCORE ? PAGES.win : PAGES.lose;
        const params = new URLSearchParams({ score: String(result.score), total: String(result.total) });
        window.location.assign(`${targetPage}?${params.toString()}`);
        return;
      }
      state.index += 1;
      state.answered = false;
      state.selected = null;
      state.optionOrder = shuffle(QUESTIONS[state.order[state.index]].options.map((_, index) => index));
      renderQuestion(true);
      scrollToTop();
      if (announcements) {
        announcements.textContent = `Вопрос ${state.index + 1} из ${TOTAL}. ${QUESTIONS[state.order[state.index]].question}`;
      }
    }
    // Один обработчик на контейнер: кнопки перерисовываются, а делегирование остаётся.
    stage.addEventListener('click', (event) => {
      const option = event.target.closest('[data-answer]');
      if (option && !option.disabled) {
        selectAnswer(Number(option.dataset.answer));
        return;
      }
      const nextButton = event.target.closest('[data-next]');
      if (nextButton) goNext();
    });
    start();
  }
  // ────────────────────────────────────────────────────────────
  // 4. ЭКРАНЫ ПОБЕДЫ И ПОРАЖЕНИЯ
  // ────────────────────────────────────────────────────────────
  function winMessage(score) {
    if (score === TOTAL) return 'Идеальная катка! Ни одного промаха — ты настоящий знаток Fortnite.';
    if (score === 9) return 'Почти идеально! До максимального результата не хватило одного точного ответа.';
    if (score === 8) return 'Отличная игра! Ты уверенно прошёл порог победы и показал сильные знания.';
    return 'Победа на тоненького! Ты набрал минимум, нужный для победы, — есть куда расти.';
  }
  function loseMessage(score) {
    const gap = PASS_SCORE - score;
    const tail = `До победы не хватило ${gap} ${answersWord(gap)}. Попробуй ещё раз — вопросы и варианты ответов перемешаются.`;
    if (score === PASS_SCORE - 1) return `Совсем рядом! ${tail}`;
    if (score >= 3) return `Неплохая катка! ${tail}`;
    return `Это была разведка боем. ${tail}`;
  }
  function initResult() {
    const result = readResult();
    // Защита от ручного ввода несовместимого счёта в адресной строке:
    // с 7 правильными ответами открывается только победа, с 6 и меньше — поражение.
    if (result) {
      const shouldBeWin = result.score >= PASS_SCORE;
      const wrongPage = (page === 'win' && !shouldBeWin) || (page === 'lose' && shouldBeWin);
      if (wrongPage) {
        const targetPage = shouldBeWin ? PAGES.win : PAGES.lose;
        const params = new URLSearchParams({ score: String(result.score), total: String(result.total) });
        window.location.replace(`${targetPage}?${params.toString()}`);
        return;
      }
    }
    const message = document.getElementById('result-message');
    const scoreOutput = document.getElementById('result-score');
    const totalOutput = document.getElementById('result-total');
    const percentOutput = document.getElementById('result-percent');
    const gapOutput = document.getElementById('result-gap');
    const progressBar = document.getElementById('result-bar');
    const progressTrack = document.getElementById('result-progress');
    if (totalOutput) totalOutput.textContent = String(TOTAL);
    // Страницу победы или поражения открыли напрямую без результата.
    if (!result) {
      if (message) message.textContent = 'Пройди квиз из 10 вопросов — и здесь появится твой результат.';
      if (scoreOutput) scoreOutput.textContent = '—';
      if (percentOutput) percentOutput.textContent = '—';
      if (gapOutput) gapOutput.textContent = '—';
      return;
    }
    const percent = Math.round((result.score / result.total) * 100);
    const gap = Math.max(0, PASS_SCORE - result.score);
    if (scoreOutput) scoreOutput.textContent = String(result.score);
    if (totalOutput) totalOutput.textContent = String(result.total);
    if (percentOutput) percentOutput.textContent = `${percent}%`;
    if (gapOutput) gapOutput.textContent = String(gap);
    if (message) {
      message.textContent = page === 'win' ? winMessage(result.score) : loseMessage(result.score);
    }
    if (progressBar) progressBar.style.width = `${percent}%`;
    if (progressTrack) {
      progressTrack.setAttribute('aria-valuenow', String(result.score));
      progressTrack.setAttribute('aria-valuemax', String(result.total));
      progressTrack.setAttribute('aria-valuetext', `${result.score} из ${result.total} правильных ответов`);
    }
  }
  function init() {
    if (!hasDOM) return;
    if (page === 'quiz') initQuiz();
    if (page === 'win' || page === 'lose') initResult();
  }
  // Скрипт подключён с defer, но на всякий случай поддерживаем и ранний вызов.
  if (hasDOM) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', init, { once: true });
    } else {
      init();
    }
  }
})();