
(() => {
  const cfg = window.QUEST_CONFIG || {};
  const $ = (s) => document.querySelector(s);
  const screens = [...document.querySelectorAll('.screen')];

  const missions = [
    {
      tag: 'ФРАГМЕНТ 01 / КАРТА МЕСТНОСТИ',
      title: 'Три точки одной вылазки',
      text: `В архиве найдены три координаты последней совместной экспедиции. Сначала — место, где за стеклом плавали обитатели океана. Затем — высота, с которой город кажется игрушечным.
И напоследок — коллекция древних сокровищ, которые не принято носить в кармане.`,
      clue: 'ОКЕАНАРИУМ → КОЛЕСО ОБОЗРЕНИЯ → МУЗЕЙ КАМНЕЙ',
      question: 'Как называлось колесо обозрения?',
      answer: ['солнце москвы', 'солнцемосквы'],
      placeholder: 'Название аттракциона',
      success: 'Верно. Объект «Солнце Москвы» найден. В архиве всплыл следующий след.'
    },
    {
      tag: 'ФРАГМЕНТ 02 / ИГРОВОЙ СТОЛ',
      title: 'Правила меняются',
      text: 'Два игровых поля. На одном можно внезапно сменить цвет, заставить соперника тянуть карты и сделать вид, что всё идёт по плану. На другом — покупать улицы, строить дома и проверять, насколько крепка дружба.',
      clue: 'ОДНА ИГРА ПРО ЦВЕТА И КАРТЫ. ДРУГАЯ — ПРО УЛИЦЫ И КАПИТАЛ.',
      question: 'Назови игру, где можно положить карту «+4».',
      answer: ['уно', 'uno'],
      placeholder: 'Название игры',
      success: 'УНО подтверждено. Система просит не вспоминать, кто чаще выигрывал.'
    },
    {
      tag: 'ФРАГМЕНТ 03 / СТАРЫЙ СЕРВЕР',
      title: 'Мир из блоков',
      text: 'В удалённом каталоге найден проект, в котором вы строили не только дома, но и целые истории. Мир состоял из кубов, а съёмочная площадка могла появиться где угодно.',
      clue: 'ПОДСКАЗКА: ДЕРЕВЬЯ РУБЯТ РУКАМИ. ИНОГДА СНИМАЮТ СЕРИАЛЫ.',
      question: 'В какой игре вы вместе работали над сериалами и проектами?',
      answer: ['minecraft', 'майнкрафт'],
      placeholder: 'Название игры',
      success: 'Старый сервер найден. Данные о совместных проектах восстановлены.'
    },
    {
      tag: 'ФРАГМЕНТ 04 / НОЧНОЙ СНИМОК',
      title: 'Город в праздничном режиме',
      text: 'На повреждённой фотографии — знакомая площадь, ночное небо и праздничные декорации. В журнале указано: прогулка была зимой, а оформление посвящено празднику, который отмечают по лунному календарю.',
      clue: 'КРАСНАЯ ПЛОЩАДЬ. НОЧЬ. КРАСНЫЕ ФОНАРИ.\nПРАЗДНИК НЕ ИЗ РОССИЙСКОГО КАЛЕНДАРЯ.',
      question: 'Какой Новый год отмечали в оформлении площади?',
      answer: ['китайский новый год', 'китайский', 'китайскийновыйгод'],
      placeholder: 'Название праздника',
      success: 'Ночная Москва восстановлена. Визуальный архив сохранён.'
    },
    {
      tag: 'ФРАГМЕНТ 05 / УЛИКА С ПОВЫШЕННЫМ УРОВНЕМ СМЕШНОГО',
      title: 'Инцидент с косметическими последствиями',
      text: 'В квартире в Королёве произошёл инцидент. В материалах дела фигурируют мука, необычная причёска и предметы, которые обычно не являются частью мужского повседневного образа. Всё это — последствия одной партии в настольную игру.',
      clue: 'ОДИН УЧАСТНИК БЫЛ В МУКЕ. У ДРУГОГО ПОЯВИЛИСЬ ХВОСТИКИ И НАКЛАДНЫЕ НОГТИ.\nВИНОВАТА ИГРА НА ЖЕЛАНИЕ.',
      question: 'Какая карточная игра запустила этот хаос?',
      answer: ['уно', 'uno'],
      placeholder: 'Название игры',
      success: 'Инцидент подтверждён. Компромат бережно сохранён в особо защищённой папке.'
    },
    {
      tag: 'ФРАГМЕНТ 06 / СЕКТОР КОДОВЫХ ИМЁН',
      title: 'Два существа в одном архиве',
      text: 'В системе обнаружена закрытая папка с двумя позывными. Один связан с маленьким ночным вредителем, другой — с существом, которое обычно пытаются поймать, но оно всё равно ускользает. Архив утверждает, что распределение ролей давно известно участникам операции.',
      clue: 'ПОЗЫВНЫЕ: «МОЛЬ» И «БЛОХА».\nТЕБЕ НУЖНО ВЫБРАТЬ СВОЙ.',
      question: 'Какой позывной принадлежит тебе?',
      answer: ['блоха'],
      placeholder: 'Твой позывной',
      success: 'Позывной «Блоха» подтверждён. Второй участник операции идентифицирован как Моль. Архив собран полностью.'
    }
  ];

  let current = 0;
  let soundOn = false;
  let audioCtx = null;
  let hintOpened = false;

  const norm = s => (s || '')
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/[^a-zа-я0-9]/g, '');

  function beep(freq = 520, duration = .06, type = 'sine') {
    if (!soundOn) return;
    try {
      audioCtx ||= new (window.AudioContext || window.webkitAudioContext)();
      const o = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      o.type = type;
      o.frequency.value = freq;
      g.gain.value = .035;
      o.connect(g);
      g.connect(audioCtx.destination);
      o.start();
      g.gain.exponentialRampToValueAtTime(.001, audioCtx.currentTime + duration);
      o.stop(audioCtx.currentTime + duration);
    } catch (e) {}
  }

  function show(id) {
    screens.forEach(s => s.classList.toggle('active', s.id === `screen-${id}`));
    window.scrollTo({ top: 0, behavior: 'smooth' });
    beep(440, .05);
  }

  function renderMission() {
    const m = missions[current];

    $('#stepNumber').textContent = String(current + 1).padStart(2, '0');
    $('#progressText').textContent = `${current} / ${missions.length}`;
    $('#progressBar').style.width = `${current / missions.length * 100}%`;
    $('#missionHint').textContent = 'ФРАГМЕНТ ОЖИДАЕТ РАСШИФРОВКИ';
    $('#nextMission').disabled = true;

    $('#missionContent').innerHTML = `
      <article class="mission-card">
        <div class="mission-index">${m.tag}</div>
        <h3>${m.title}</h3>
        <p>${m.text.replace(/\n/g, '<br>')}</p>
        <div class="clue">${m.clue.replace(/\n/g, '<br>')}</div>
        <div class="answer-area">
          <label for="missionAnswer">${m.question.toUpperCase()}</label>
          <input id="missionAnswer" autocomplete="off" placeholder="${m.placeholder}">
          <button id="checkAnswer" class="btn btn-primary" type="button">ПРОВЕРИТЬ ОТВЕТ ↗</button>
          <div id="answerFeedback" class="feedback" aria-live="polite"></div>
        </div>
      </article>`;

    $('#checkAnswer').addEventListener('click', checkAnswer);
    $('#missionAnswer').addEventListener('keydown', e => {
      if (e.key === 'Enter') checkAnswer();
    });
  }

  function checkAnswer() {
    const m = missions[current];
    const v = norm($('#missionAnswer').value);

    if (m.answer.map(norm).includes(v)) {
      $('#answerFeedback').textContent = m.success;
      $('#missionHint').textContent = 'ФРАГМЕНТ ВОССТАНОВЛЕН';
      $('#nextMission').disabled = false;
      $('#progressText').textContent = `${current + 1} / ${missions.length}`;
      $('#progressBar').style.width = `${(current + 1) / missions.length * 100}%`;
      beep(780, .12);
    } else {
      $('#answerFeedback').style.color = 'var(--red)';
      $('#answerFeedback').textContent = 'Совпадение не найдено. Проверь формулировку.';
      beep(150, .12, 'square');
    }
  }

  $('#hintBtn').addEventListener('click', () => {
    if (!hintOpened) {
      $('#extraHint').classList.remove('hidden');
      $('#hintBtn').textContent = 'ПЕРЕЙТИ К ВВОДУ КЛЮЧА ↗';
      hintOpened = true;
    } else {
      show('code');
      $('#accessCode').focus();
    }
    beep(350, .08);
  });

  $('#soundToggle').addEventListener('click', () => {
    soundOn = !soundOn;
    $('#soundToggle').textContent = `ЗВУК: ${soundOn ? 'ВКЛ' : 'ВЫКЛ'}`;
    $('#soundToggle').setAttribute('aria-pressed', String(soundOn));
    beep(620, .08);
  });

  $('#codeForm').addEventListener('submit', e => {
    e.preventDefault();
    const expected = norm(cfg.accessCode || '2359');
    const entered = norm($('#accessCode').value);

    if (entered === expected) {
      $('#codeError').classList.add('hidden');
      show('briefing');
    } else {
      $('#codeError').classList.remove('hidden');
      beep(140, .14, 'square');
    }
  });

  $('#startMission').addEventListener('click', () => {
    current = 0;
    renderMission();
    show('mission');
  });

  $('#nextMission').addEventListener('click', () => {
    current++;
    if (current >= missions.length) {
      show('fakeout');
      return;
    }
    renderMission();
    beep(560, .07);
  });

  $('#lastThing').addEventListener('click', () => {
    const name = cfg.friendName ? `, ${cfg.friendName}` : '';

    $('#personalNote').textContent = (cfg.finalMessage ||
      'Я очень хотела сегодня оказаться рядом, но в этот раз расстояние решило иначе. Поэтому пришлось придумать кое-что другое.\nС днём рождения!')
      .replaceAll('{name}', name.trim());

    $('#signature').textContent = cfg.signature || 'Твоя Моль 🖤';

    const link = cfg.certificateUrl || '';

    if (link.trim()) {
      $('#certificateLink').href = link;
      $('#certificateLink').classList.remove('hidden');
      $('#certificateMissing').classList.add('hidden');
    } else {
      $('#certificateLink').classList.add('hidden');
      $('#certificateMissing').classList.remove('hidden');
    }

    show('final');
  });

  $('#restart').addEventListener('click', () => {
    current = 0;
    $('#accessCode').value = '';
    hintOpened = false;
    $('#extraHint').classList.add('hidden');
    $('#hintBtn').textContent = 'ПОКАЗАТЬ ЕЩЁ ПОДСКАЗКУ';
    show('intro');
  });

  function tick() {
    $('#clock').textContent = new Date().toLocaleTimeString('ru-RU', {
      hour12: false
    });
  }

  tick();
  setInterval(tick, 1000);
})();
