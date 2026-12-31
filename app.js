(() => {
  'use strict';

  const STORAGE_KEY = 'mei_fitness_state_v1';

  const DAYS = [
    { key: 'mon', label: '週一', short: '一' },
    { key: 'tue', label: '週二', short: '二' },
    { key: 'wed', label: '週三', short: '三' },
    { key: 'thu', label: '週四', short: '四' },
    { key: 'fri', label: '週五', short: '五' },
    { key: 'sat', label: '週六', short: '六' },
    { key: 'sun', label: '週日', short: '日' },
  ];

  const QUOTES = [
    '每天不需要做到完美，只要比昨天多動 10 分鐘，就是最棒的進步。',
    '流下的每一滴汗，都在悄悄幫你打造更有精神的自己。',
    '運動不是對身體的懲罰，而是慶祝它能帶你去更遠的地方。',
    '專注呼吸、放慢節奏，感受肌肉穩定發力的每一秒。',
    '喝杯水、伸展一下肩膀，照顧好自己從現在開始。',
    '穩定比強度更重要，把今天的小目標完成就是勝利！',
  ];

  const PRESET_PLANS = {
    morning: [
      { name: '貓牛式脊椎伸展', category: '伸展', sets: '2 組 × 10 次', note: '搭配吸吐氣，溫和喚醒背部' },
      { name: '胸椎旋轉伸展', category: '伸展', sets: '左右各 8 次', note: '視線跟隨指尖打開胸口' },
      { name: '下犬式小腿拉伸', category: '伸展', sets: '2 組 × 30 秒', note: '雙腳交替踩地放鬆腿後側' },
      { name: '嬰兒式深呼吸放鬆', category: '伸展', sets: '60 秒', note: '肩頸完全放鬆' },
    ],
    core: [
      { name: '開合跳熱身', category: '有氧', sets: '2 組 × 45 秒', note: '輕盈落地、暖開全身' },
      { name: '死蟲式核心控制', category: '核心', sets: '3 組 × 12 次', note: '下背貼緊地面、核心穩定' },
      { name: '標準平板支撐', category: '核心', sets: '3 組 × 40 秒', note: '頭到腳呈一直線不塌腰' },
      { name: '登山者交替跑', category: '有氧', sets: '3 組 × 30 秒', note: '手腕在肩膀正下方' },
      { name: '臀橋核心收緊', category: '下肢', sets: '3 組 × 15 次', note: '頂點停頓 1 秒夾緊臀部' },
    ],
    fullbody: [
      { name: '徒手深蹲', category: '下肢', sets: '4 組 × 15 次', note: '膝蓋順著腳尖方向、重心穩' },
      { name: '跪姿／標準伏地挺身', category: '上肢', sets: '3 組 × 10 次', note: '手肘呈 45 度角下放' },
      { name: '交替後撤弓箭步', category: '下肢', sets: '3 組 × 12 次', note: '上半身保持直立' },
      { name: '俯身超人式背肌', category: '上肢', sets: '3 組 × 15 次', note: '收緊肩胛骨不聳肩' },
      { name: '側平板支撐', category: '核心', sets: '左右各 30 秒', note: '感受側腹發力上提' },
    ],
  };

  function getTodayDateString() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function getTodayDayKey() {
    const jsDay = new Date().getDay(); // 0=Sun, 1=Mon...
    return DAYS[(jsDay + 6) % 7].key;
  }

  function uid() {
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
  }

  function createSampleWorkouts(todayKey) {
    const map = {};
    DAYS.forEach((d) => {
      map[d.key] = [];
    });
    map[todayKey] = [
      { id: uid(), name: '動態關節熱身', category: '伸展', sets: '5 分鐘', note: '轉動肩頸、髖部與腳踝', done: true },
      { id: uid(), name: '徒手深蹲', category: '下肢', sets: '3 組 × 15 次', note: '保持核心穩定與呼吸節奏', done: false },
      { id: uid(), name: '平板支撐', category: '核心', sets: '3 組 × 40 秒', note: '臀部與腹部同步收緊', done: false },
      { id: uid(), name: '快走或輕鬆慢跑', category: '有氧', sets: '20 分鐘', note: '維持微喘但能說話的心率', done: false },
    ];
    return map;
  }

  function defaultState() {
    const todayKey = getTodayDayKey();
    return {
      workouts: createSampleWorkouts(todayKey),
      water: {
        date: getTodayDateString(),
        currentMl: 500,
        goalMl: 2000,
      },
      profile: {
        gender: 'female',
        age: 26,
        height: 162,
        weight: 55,
        activity: 1.375,
        goal: 'maintain',
      },
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      const base = defaultState();
      const merged = {
        workouts: { ...base.workouts, ...(parsed.workouts || {}) },
        water: { ...base.water, ...(parsed.water || {}) },
        profile: { ...base.profile, ...(parsed.profile || {}) },
      };
      // Reset water intake for a new day
      const todayStr = getTodayDateString();
      if (merged.water.date !== todayStr) {
        merged.water.date = todayStr;
        merged.water.currentMl = 0;
      }
      return merged;
    } catch {
      return defaultState();
    }
  }

  const state = loadState();
  const todayKey = getTodayDayKey();
  let selectedDayKey = todayKey;
  let selectedCategory = '全部';
  let quoteIndex = Math.floor(Math.random() * QUOTES.length);

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota issues
    }
  }

  // ==================== TOAST ====================
  const toastEl = document.getElementById('toast');
  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('is-visible');
    }, 2400);
  }

  // ==================== NAVIGATION ====================
  const tabPanels = document.querySelectorAll('.tab-panel');
  const navButtons = document.querySelectorAll('[data-tab]');

  function switchTab(tabName) {
    tabPanels.forEach((panel) => {
      panel.classList.toggle('is-active', panel.id === `panel-${tabName}`);
    });
    navButtons.forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.tab === tabName);
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  navButtons.forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  document.querySelectorAll('[data-jump]').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.jump));
  });

  document.querySelector('[data-nav="dashboard"]').addEventListener('click', (e) => {
    e.preventDefault();
    switchTab('dashboard');
  });

  // ==================== DASHBOARD & WATER ====================
  function renderGreeting() {
    const now = new Date();
    const hour = now.getHours();
    let greet = '你好！準備好動起來了嗎？';
    if (hour >= 5 && hour < 12) greet = '早安！用活力開啟美好的一天';
    else if (hour >= 12 && hour < 18) greet = '午安！起來活動筋骨充個電吧';
    else greet = '晚安！用一場舒壓訓練收尾今天';

    document.getElementById('dashboard-heading').textContent = greet;
    const dayObj = DAYS.find((d) => d.key === todayKey);
    document.getElementById('today-date-label').textContent =
      `${now.getFullYear()} 年 ${now.getMonth() + 1} 月 ${now.getDate()} 日`;
    document.getElementById('today-weekday-pill').textContent = `今天是${dayObj.label}`;
    document.getElementById('daily-quote').textContent = QUOTES[quoteIndex];
  }

  document.getElementById('btn-next-quote').addEventListener('click', () => {
    quoteIndex = (quoteIndex + 1) % QUOTES.length;
    document.getElementById('daily-quote').textContent = QUOTES[quoteIndex];
  });

  function renderDashboardSummary() {
    const todayList = state.workouts[todayKey] || [];
    const total = todayList.length;
    const done = todayList.filter((item) => item.done).length;
    const pct = total > 0 ? Math.round((done / total) * 100) : 0;

    document.getElementById('header-progress').textContent = `${pct}%`;
    document.getElementById('dash-ring-percent').textContent = `${pct}%`;

    const circumference = 2 * Math.PI * 56;
    const offset = circumference * (1 - pct / 100);
    document.getElementById('dash-ring-fill').style.strokeDashoffset = offset;

    document.getElementById('dash-workout-count').textContent = `${done} / ${total}`;
    document.getElementById('dash-workout-bar').style.width = `${pct}%`;
    document.getElementById('dash-workout-sub').textContent =
      total === 0
        ? '尚未安排動作，快挑組課表吧'
        : done === total
          ? '太棒了！今日課表已全數達標 🎉'
          : `還有 ${total - done} 個動作等著你完成`;

    // Water
    const { currentMl, goalMl } = state.water;
    const waterPct = Math.min(100, Math.round((currentMl / Math.max(goalMl, 1)) * 100));
    document.getElementById('water-goal-text').textContent = goalMl.toLocaleString();
    document.getElementById('water-current-text').textContent = currentMl.toLocaleString();
    document.getElementById('water-percent-text').textContent = `${waterPct}%`;
    document.getElementById('water-bar-fill').style.width = `${waterPct}%`;
  }

  document.querySelectorAll('[data-water]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const delta = Number(btn.dataset.water);
      state.water.currentMl = Math.max(0, Math.min(6000, state.water.currentMl + delta));
      saveState();
      renderDashboardSummary();
      if (delta > 0) {
        showToast(`已紀錄喝水 +${delta} ml 💧`);
      }
    });
  });

  document.querySelectorAll('[data-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const planKey = btn.dataset.preset;
      const items = PRESET_PLANS[planKey];
      if (!items) return;
      const newEntries = items.map((item) => ({
        id: uid(),
        name: item.name,
        category: item.category,
        sets: item.sets,
        note: item.note,
        done: false,
      }));
      state.workouts[todayKey] = [...(state.workouts[todayKey] || []), ...newEntries];
      selectedDayKey = todayKey;
      selectedCategory = '全部';
      saveState();
      renderAllWorkouts();
      renderDashboardSummary();
      showToast(`已加入 ${newEntries.length} 個動作到今日課表！`);
      switchTab('workouts');
    });
  });

  // ==================== WORKOUT PLANNER ====================
  const weekdayBar = document.getElementById('weekday-bar');
  const workoutListEl = document.getElementById('workout-list');

  function getCategoryPillClass(cat) {
    switch (cat) {
      case '核心': return 'pill-coral';
      case '下肢': return 'pill-green';
      case '上肢': return 'pill-amber';
      case '有氧': return 'pill-teal';
      default: return 'pill-green';
    }
  }

  function renderWeekdayBar() {
    weekdayBar.innerHTML = '';
    DAYS.forEach((day) => {
      const items = state.workouts[day.key] || [];
      const doneCount = items.filter((i) => i.done).length;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'day-btn';
      if (day.key === selectedDayKey) btn.classList.add('is-active');
      if (day.key === todayKey) btn.classList.add('is-today');
      btn.innerHTML = `<strong>${day.label}</strong><span>${items.length ? `${doneCount}/${items.length}` : '休息日'}</span>`;
      btn.addEventListener('click', () => {
        selectedDayKey = day.key;
        renderAllWorkouts();
      });
      weekdayBar.appendChild(btn);
    });
  }

  function renderWorkoutList() {
    const dayObj = DAYS.find((d) => d.key === selectedDayKey);
    const items = state.workouts[selectedDayKey] || [];
    const done = items.filter((i) => i.done).length;
    const pct = items.length ? Math.round((done / items.length) * 100) : 0;

    document.getElementById('selected-day-title').textContent =
      selectedDayKey === todayKey ? `${dayObj.label}（今天）課表` : `${dayObj.label}課表`;
    document.getElementById('selected-day-stats').textContent =
      items.length ? `${done} / ${items.length} 項完成（${pct}%）` : '尚未排定訓練動作';
    document.getElementById('day-progress-bar').style.width = `${pct}%`;

    // Sync filter active buttons
    document.querySelectorAll('#category-filters .filter-pill').forEach((pill) => {
      pill.classList.toggle('is-active', pill.dataset.cat === selectedCategory);
    });

    const filtered = selectedCategory === '全部'
      ? items
      : items.filter((item) => item.category === selectedCategory);

    workoutListEl.innerHTML = '';

    if (filtered.length === 0) {
      const empty = document.createElement('li');
      empty.className = 'empty-state';
      empty.innerHTML = selectedCategory === '全部'
        ? '<strong>這一天目前沒有排定訓練</strong><span>從左側新增動作，或到「今日總覽」一鍵套用精選課表。</span>'
        : `<strong>目前沒有「${selectedCategory}」分類的動作</strong><span>切換到「全部」查看此日所有項目。</span>`;
      workoutListEl.appendChild(empty);
      return;
    }

    filtered.forEach((item) => {
      const li = document.createElement('li');
      li.className = `workout-item${item.done ? ' is-done' : ''}`;

      const checkBtn = document.createElement('button');
      checkBtn.type = 'button';
      checkBtn.className = 'check-btn';
      checkBtn.setAttribute('aria-label', item.done ? '標記為未完成' : '標記為已完成');
      checkBtn.innerHTML = item.done
        ? '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>'
        : '';
      checkBtn.addEventListener('click', () => {
        item.done = !item.done;
        saveState();
        renderAllWorkouts();
        renderDashboardSummary();
      });

      const body = document.createElement('div');
      body.className = 'workout-body';

      const top = document.createElement('div');
      top.className = 'workout-top';

      const title = document.createElement('span');
      title.className = 'workout-title';
      title.textContent = item.name;

      const catPill = document.createElement('span');
      catPill.className = `pill ${getCategoryPillClass(item.category)}`;
      catPill.textContent = item.category;

      top.append(title, catPill);

      const meta = document.createElement('div');
      meta.className = 'workout-meta';
      meta.textContent = item.note ? `${item.sets} ・ ${item.note}` : item.sets;

      body.append(top, meta);

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'delete-btn';
      delBtn.setAttribute('aria-label', '刪除動作');
      delBtn.innerHTML = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>';
      delBtn.addEventListener('click', () => {
        state.workouts[selectedDayKey] = state.workouts[selectedDayKey].filter((x) => x.id !== item.id);
        saveState();
        renderAllWorkouts();
        renderDashboardSummary();
      });

      li.append(checkBtn, body, delBtn);
      workoutListEl.appendChild(li);
    });
  }

  function renderAllWorkouts() {
    renderWeekdayBar();
    renderWorkoutList();
  }

  document.getElementById('workout-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const nameInput = document.getElementById('ex-name');
    const catInput = document.getElementById('ex-category');
    const setsInput = document.getElementById('ex-sets');
    const noteInput = document.getElementById('ex-note');

    const name = nameInput.value.trim();
    const sets = setsInput.value.trim();
    if (!name || !sets) return;

    state.workouts[selectedDayKey] = state.workouts[selectedDayKey] || [];
    state.workouts[selectedDayKey].push({
      id: uid(),
      name,
      category: catInput.value,
      sets,
      note: noteInput.value.trim(),
      done: false,
    });

    nameInput.value = '';
    setsInput.value = '';
    noteInput.value = '';
    selectedCategory = '全部';
    saveState();
    renderAllWorkouts();
    renderDashboardSummary();
    showToast(`已新增「${name}」`);
  });

  document.querySelectorAll('#category-filters .filter-pill').forEach((pill) => {
    pill.addEventListener('click', () => {
      selectedCategory = pill.dataset.cat;
      renderWorkoutList();
    });
  });

  document.getElementById('btn-clear-done').addEventListener('click', () => {
    const before = (state.workouts[selectedDayKey] || []).length;
    state.workouts[selectedDayKey] = (state.workouts[selectedDayKey] || []).filter((i) => !i.done);
    const removed = before - state.workouts[selectedDayKey].length;
    saveState();
    renderAllWorkouts();
    renderDashboardSummary();
    showToast(removed > 0 ? `已清除 ${removed} 個已完成項目` : '目前沒有已完成的項目');
  });

  document.getElementById('btn-load-sample').addEventListener('click', () => {
    state.workouts[selectedDayKey] = PRESET_PLANS.fullbody.map((item) => ({
      id: uid(),
      ...item,
      done: false,
    }));
    selectedCategory = '全部';
    saveState();
    renderAllWorkouts();
    renderDashboardSummary();
    showToast('已載入全身平衡肌力範例課表！');
  });

  // ==================== TIMER (HIIT + REST) ====================
  const timerState = {
    mode: 'hiit', // 'hiit' | 'rest'
    workSec: 20,
    restSec: 10,
    rounds: 8,
    restOnlySec: 60,

    running: false,
    phase: 'idle', // 'idle' | 'work' | 'rest' | 'done'
    currentRound: 1,
    remaining: 20,
    phaseTotal: 20,
    intervalId: null,
    soundOn: true,
  };

  let audioCtx = null;
  function playTone(freq, duration = 0.14, type = 'sine', volume = 0.14) {
    if (!timerState.soundOn) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(volume, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch {
      // Audio playback blocked or unavailable
    }
  }

  function playChime(kind) {
    if (kind === 'tick') {
      playTone(660, 0.08, 'sine', 0.1);
    } else if (kind === 'work') {
      playTone(784, 0.12, 'triangle', 0.15);
      setTimeout(() => playTone(1046, 0.18, 'triangle', 0.16), 120);
    } else if (kind === 'rest') {
      playTone(587, 0.16, 'sine', 0.14);
      setTimeout(() => playTone(440, 0.22, 'sine', 0.13), 130);
    } else if (kind === 'done') {
      playTone(523, 0.14, 'triangle', 0.14);
      setTimeout(() => playTone(659, 0.14, 'triangle', 0.14), 130);
      setTimeout(() => playTone(784, 0.28, 'triangle', 0.16), 260);
    }
  }

  function formatMMSS(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  }

  const timerStageEl = document.getElementById('timer-stage');
  const timerPhaseEl = document.getElementById('timer-phase-label');
  const timerClockEl = document.getElementById('timer-clock');
  const timerRoundEl = document.getElementById('timer-round-text');
  const timerRingEl = document.getElementById('timer-ring-fill');
  const btnTimerStart = document.getElementById('btn-timer-start');
  const TIMER_CIRC = 2 * Math.PI * 112;

  function renderTimerSettings() {
    document.getElementById('val-work').textContent = `${timerState.workSec} 秒`;
    document.getElementById('val-rest').textContent = `${timerState.restSec} 秒`;
    document.getElementById('val-rounds').textContent = `${timerState.rounds} 組`;
    const totalSec =
      timerState.workSec * timerState.rounds +
      timerState.restSec * Math.max(0, timerState.rounds - 1);
    document.getElementById('hiit-total-time').textContent = formatMMSS(totalSec);
  }

  function renderTimerDisplay() {
    timerStageEl.dataset.phase = timerState.phase;
    timerClockEl.textContent = formatMMSS(timerState.remaining);

    if (timerState.mode === 'hiit') {
      const phaseNames = {
        idle: '準備開始 HIIT',
        work: '運動中・保持專注 🔥',
        rest: '組間休息・調整呼吸 🌿',
        done: '訓練完成・太棒了 🎉',
      };
      timerPhaseEl.textContent = phaseNames[timerState.phase];
      timerRoundEl.textContent = `第 ${timerState.currentRound} / ${timerState.rounds} 組`;
    } else {
      const phaseNames = {
        idle: '準備倒數休息',
        rest: '組間休息中 🌿',
        done: '休息結束・準備下一組 💪',
      };
      timerPhaseEl.textContent = phaseNames[timerState.phase] || '組間休息中';
      timerRoundEl.textContent = `設定休息 ${timerState.restOnlySec} 秒`;
    }

    const ratio = timerState.phaseTotal > 0 ? timerState.remaining / timerState.phaseTotal : 0;
    timerRingEl.style.strokeDashoffset = TIMER_CIRC * (1 - Math.max(0, Math.min(1, ratio)));

    btnTimerStart.textContent = timerState.running
      ? '暫停'
      : timerState.phase === 'done'
        ? '再來一次'
        : timerState.phase === 'idle'
          ? '開始計時'
          : '繼續計時';
  }

  function stopTimerInterval() {
    if (timerState.intervalId) {
      clearInterval(timerState.intervalId);
      timerState.intervalId = null;
    }
    timerState.running = false;
  }

  function resetTimer() {
    stopTimerInterval();
    timerState.phase = 'idle';
    timerState.currentRound = 1;
    if (timerState.mode === 'hiit') {
      timerState.remaining = timerState.workSec;
      timerState.phaseTotal = timerState.workSec;
    } else {
      timerState.remaining = timerState.restOnlySec;
      timerState.phaseTotal = timerState.restOnlySec;
    }
    renderTimerDisplay();
  }

  function advanceTimerPhase() {
    if (timerState.mode === 'rest') {
      stopTimerInterval();
      timerState.phase = 'done';
      timerState.remaining = 0;
      playChime('done');
      renderTimerDisplay();
      showToast('休息時間結束，準備進行下一組！');
      return;
    }

    if (timerState.phase === 'work') {
      if (timerState.currentRound >= timerState.rounds) {
        stopTimerInterval();
        timerState.phase = 'done';
        timerState.remaining = 0;
        playChime('done');
        renderTimerDisplay();
        showToast('恭喜完成全部 HIIT 循環！🎉');
        return;
      }
      timerState.phase = 'rest';
      timerState.remaining = timerState.restSec;
      timerState.phaseTotal = timerState.restSec;
      playChime('rest');
    } else if (timerState.phase === 'rest') {
      timerState.currentRound += 1;
      timerState.phase = 'work';
      timerState.remaining = timerState.workSec;
      timerState.phaseTotal = timerState.workSec;
      playChime('work');
    }
    renderTimerDisplay();
  }

  function tickTimer() {
    if (timerState.remaining > 1) {
      timerState.remaining -= 1;
      if (timerState.remaining <= 3) {
        playChime('tick');
      }
      renderTimerDisplay();
    } else {
      advanceTimerPhase();
    }
  }

  function toggleTimer() {
    if (timerState.running) {
      stopTimerInterval();
      renderTimerDisplay();
      return;
    }

    if (timerState.phase === 'done') {
      resetTimer();
    }

    if (timerState.phase === 'idle') {
      if (timerState.mode === 'hiit') {
        timerState.phase = 'work';
        timerState.remaining = timerState.workSec;
        timerState.phaseTotal = timerState.workSec;
        playChime('work');
      } else {
        timerState.phase = 'rest';
        timerState.remaining = timerState.restOnlySec;
        timerState.phaseTotal = timerState.restOnlySec;
        playChime('rest');
      }
    }

    timerState.running = true;
    renderTimerDisplay();
    timerState.intervalId = setInterval(tickTimer, 1000);
  }

  btnTimerStart.addEventListener('click', toggleTimer);
  document.getElementById('btn-timer-reset').addEventListener('click', resetTimer);
  document.getElementById('btn-timer-skip').addEventListener('click', () => {
    if (timerState.phase === 'idle' || timerState.phase === 'done') return;
    advanceTimerPhase();
  });

  document.querySelectorAll('[data-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      timerState.mode = btn.dataset.mode;
      document.querySelectorAll('[data-mode]').forEach((b) =>
        b.classList.toggle('is-active', b.dataset.mode === timerState.mode)
      );
      document.getElementById('hiit-settings-panel').hidden = timerState.mode !== 'hiit';
      document.getElementById('rest-settings-panel').hidden = timerState.mode !== 'rest';
      resetTimer();
    });
  });

  document.querySelectorAll('[data-hiit]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const [w, r, rounds] = btn.dataset.hiit.split(',').map(Number);
      timerState.workSec = w;
      timerState.restSec = r;
      timerState.rounds = rounds;
      renderTimerSettings();
      resetTimer();
      showToast(`已套用 ${w}秒運動 / ${r}秒休息 × ${rounds}組`);
    });
  });

  document.querySelectorAll('[data-step]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const [field, rawDelta] = btn.dataset.step.split(',');
      const delta = Number(rawDelta);
      if (field === 'work') {
        timerState.workSec = Math.max(5, Math.min(180, timerState.workSec + delta));
      } else if (field === 'rest') {
        timerState.restSec = Math.max(5, Math.min(120, timerState.restSec + delta));
      } else if (field === 'rounds') {
        timerState.rounds = Math.max(1, Math.min(20, timerState.rounds + delta));
      }
      renderTimerSettings();
      resetTimer();
    });
  });

  document.querySelectorAll('[data-rest-sec]').forEach((btn) => {
    btn.addEventListener('click', () => {
      timerState.restOnlySec = Number(btn.dataset.restSec);
      document.querySelectorAll('[data-rest-sec]').forEach((b) =>
        b.classList.toggle('is-selected', b === btn)
      );
      resetTimer();
    });
  });

  const btnSound = document.getElementById('btn-sound-toggle');
  btnSound.addEventListener('click', () => {
    timerState.soundOn = !timerState.soundOn;
    btnSound.setAttribute('aria-pressed', String(timerState.soundOn));
    btnSound.textContent = timerState.soundOn ? '🔔 提示音：開啟' : '🔕 提示音：靜音';
    if (timerState.soundOn) playChime('tick');
  });

  // ==================== CALCULATOR ====================
  const ageInput = document.getElementById('calc-age');
  const heightInput = document.getElementById('calc-height');
  const weightInput = document.getElementById('calc-weight');
  const activitySelect = document.getElementById('calc-activity');

  let latestRecommendedWater = 2000;

  function syncCalculatorInputs() {
    ageInput.value = state.profile.age;
    heightInput.value = state.profile.height;
    weightInput.value = state.profile.weight;
    activitySelect.value = String(state.profile.activity);

    document.querySelectorAll('[data-gender]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.gender === state.profile.gender);
    });
    document.querySelectorAll('[data-goal]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.goal === state.profile.goal);
    });
  }

  function calculateAndRenderHealth() {
    const gender = state.profile.gender;
    const age = Math.max(12, Math.min(100, Number(state.profile.age) || 26));
    const height = Math.max(100, Math.min(230, Number(state.profile.height) || 162));
    const weight = Math.max(30, Math.min(200, Number(state.profile.weight) || 55));
    const activity = Number(state.profile.activity) || 1.375;
    const goal = state.profile.goal || 'maintain';

    const heightM = height / 100;
    const bmi = weight / (heightM * heightM);

    // Taiwan MOHW BMI standards: <18.5 under, 18.5-24 normal, 24-27 over, >=27 obese
    let bmiText = '健康體位';
    let bmiPill = 'pill-green';
    let pointerPct = 42;
    if (bmi < 18.5) {
      bmiText = '體重過輕';
      bmiPill = 'pill-teal';
      pointerPct = Math.max(4, Math.min(19, (bmi / 18.5) * 20));
    } else if (bmi < 24) {
      bmiText = '健康體位';
      bmiPill = 'pill-green';
      pointerPct = 20 + ((bmi - 18.5) / 5.5) * 35;
    } else if (bmi < 27) {
      bmiText = '體重過重';
      bmiPill = 'pill-amber';
      pointerPct = 55 + ((bmi - 24) / 3) * 22;
    } else {
      bmiText = '肥胖範圍';
      bmiPill = 'pill-coral';
      pointerPct = Math.min(96, 77 + ((bmi - 27) / 8) * 20);
    }

    const idealMin = (18.5 * heightM * heightM).toFixed(1);
    const idealMax = (24 * heightM * heightM).toFixed(1);

    // Mifflin-St Jeor Equation
    const bmrRaw = 10 * weight + 6.25 * height - 5 * age + (gender === 'male' ? 5 : -161);
    const bmr = Math.round(bmrRaw);
    const tdee = Math.round(bmrRaw * activity);

    let targetKcal = tdee;
    let goalTitle = '維持體態建議';
    let macroRatio = { p: 0.28, c: 0.47, f: 0.25 };

    if (goal === 'cut') {
      targetKcal = Math.max(bmr, tdee - 300);
      goalTitle = '溫和減脂建議';
      macroRatio = { p: 0.32, c: 0.43, f: 0.25 };
    } else if (goal === 'bulk') {
      targetKcal = tdee + 250;
      goalTitle = '健康增肌建議';
      macroRatio = { p: 0.28, c: 0.50, f: 0.22 };
    }

    const proteinG = Math.round((targetKcal * macroRatio.p) / 4);
    const carbsG = Math.round((targetKcal * macroRatio.c) / 4);
    const fatG = Math.round((targetKcal * macroRatio.f) / 9);

    // Water: ~35 ml/kg + activity adjustment, rounded to nearest 50 ml
    const activityWaterBonus = activity >= 1.7 ? 450 : activity >= 1.5 ? 300 : 150;
    latestRecommendedWater = Math.round((weight * 35 + activityWaterBonus) / 50) * 50;

    // Render Calculator
    document.getElementById('res-bmi').textContent = bmi.toFixed(1);
    const bmiStatusEl = document.getElementById('res-bmi-status');
    bmiStatusEl.textContent = bmiText;
    bmiStatusEl.className = `pill ${bmiPill}`;
    document.getElementById('res-ideal-range').textContent = `${idealMin} – ${idealMax} kg`;
    document.getElementById('bmi-pointer').style.left = `${pointerPct}%`;

    document.getElementById('res-bmr').textContent = bmr.toLocaleString();
    document.getElementById('res-tdee').textContent = tdee.toLocaleString();
    document.getElementById('res-target').textContent = targetKcal.toLocaleString();
    document.getElementById('res-target-title').textContent = goalTitle;

    document.getElementById('bar-protein').style.width = `${macroRatio.p * 100}%`;
    document.getElementById('bar-carbs').style.width = `${macroRatio.c * 100}%`;
    document.getElementById('bar-fat').style.width = `${macroRatio.f * 100}%`;
    document.getElementById('res-protein').textContent = proteinG;
    document.getElementById('res-carbs').textContent = carbsG;
    document.getElementById('res-fat').textContent = fatG;
    document.getElementById('res-water').textContent = latestRecommendedWater.toLocaleString();

    // Sync Dashboard Calorie Card
    document.getElementById('dash-goal-label').textContent = goalTitle;
    document.getElementById('dash-target-kcal').textContent = targetKcal.toLocaleString();
    document.getElementById('dash-tdee-val').textContent = tdee.toLocaleString();
    document.getElementById('dash-protein-val').textContent = proteinG;
  }

  document.querySelectorAll('[data-gender]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.profile.gender = btn.dataset.gender;
      syncCalculatorInputs();
      calculateAndRenderHealth();
      saveState();
    });
  });

  document.querySelectorAll('[data-goal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.profile.goal = btn.dataset.goal;
      syncCalculatorInputs();
      calculateAndRenderHealth();
      saveState();
    });
  });

  [ageInput, heightInput, weightInput, activitySelect].forEach((el) => {
    el.addEventListener('input', () => {
      state.profile.age = Number(ageInput.value);
      state.profile.height = Number(heightInput.value);
      state.profile.weight = Number(weightInput.value);
      state.profile.activity = Number(activitySelect.value);
      calculateAndRenderHealth();
      saveState();
    });
  });

  document.getElementById('btn-apply-water').addEventListener('click', () => {
    state.water.goalMl = latestRecommendedWater;
    saveState();
    renderDashboardSummary();
    showToast(`今日飲水目標已更新為 ${latestRecommendedWater.toLocaleString()} ml 💧`);
  });

  // ==================== INIT ====================
  renderGreeting();
  syncCalculatorInputs();
  calculateAndRenderHealth();
  renderAllWorkouts();
  renderDashboardSummary();
  renderTimerSettings();
  resetTimer();
})();
