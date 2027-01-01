(() => {
  'use strict';

  const STORAGE_KEY = 'mfit_training_state_v1';
  const WEEKDAY_LABELS = ['週一', '週二', '週三', '週四', '週五', '週六', '週日'];
  const WEEKDAY_SHORT = ['一', '二', '三', '四', '五', '六', '日'];

  // ==================== DATE & MONDAY 00:00 HELPERS ====================
  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function formatDateKey(date) {
    return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
  }

  function formatSlashMD(date) {
    return `${date.getMonth() + 1}/${date.getDate()}`;
  }

  function formatFullSlashDate(date) {
    return `${date.getFullYear()}/${pad2(date.getMonth() + 1)}/${pad2(date.getDate())}`;
  }

  /**
   * Returns local Monday 00:00:00.000 of the week containing `date`.
   * Week cycle is strictly Monday (週一) through Sunday (週日).
   */
  function getWeekStart(date) {
    const localMidnight = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const jsDay = localMidnight.getDay(); // 0 = Sun, 1 = Mon ... 6 = Sat
    const diffToMonday = jsDay === 0 ? -6 : 1 - jsDay;
    localMidnight.setDate(localMidnight.getDate() + diffToMonday);
    return localMidnight;
  }

  /**
   * Returns the 7 Date objects (Monday through Sunday) for the week containing `date`.
   */
  function getWeekDates(date) {
    const monday = getWeekStart(date);
    return Array.from({ length: 7 }, (_, idx) => {
      return new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + idx);
    });
  }

  /**
   * Returns the next Monday at 00:00:00.000 local time (每週一凌晨 12:00).
   */
  function getNextMondayMidnight(date) {
    const monday = getWeekStart(date);
    return new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + 7, 0, 0, 0, 0);
  }

  function getWeekdayNameZh(date) {
    const idx = (date.getDay() + 6) % 7; // Mon=0 ... Sun=6
    return WEEKDAY_LABELS[idx];
  }

  // ==================== STATE MANAGEMENT ====================
  function createFreshState(now) {
    return {
      weekKey: formatDateKey(getWeekStart(now)),
      weeklyTrained: [], // Keys 'YYYY-MM-DD' within current Mon-Sun week; initial count is 0
      historyTrained: {}, // Map of 'YYYY-MM-DD': true for monthly calendar display
    };
  }

  function sanitizeWeeklyTrained(keys, weekDateKeySet) {
    if (!Array.isArray(keys)) return [];
    const unique = new Set();
    keys.forEach((k) => {
      if (typeof k === 'string' && weekDateKeySet.has(k)) {
        unique.add(k);
      }
    });
    return Array.from(unique).sort();
  }

  function loadState(now) {
    const currentWeekKey = formatDateKey(getWeekStart(now));
    const currentWeekSet = new Set(getWeekDates(now).map(formatDateKey));
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createFreshState(now);
      const parsed = JSON.parse(raw);
      const historyTrained =
        parsed && typeof parsed.historyTrained === 'object' && parsed.historyTrained !== null
          ? { ...parsed.historyTrained }
          : {};

      // Automatic Monday 00:00 reset: if stored weekKey differs from current Monday, reset to 0
      if (!parsed || parsed.weekKey !== currentWeekKey) {
        const resetState = {
          weekKey: currentWeekKey,
          weeklyTrained: [],
          historyTrained,
        };
        saveState(resetState);
        return resetState;
      }

      return {
        weekKey: currentWeekKey,
        weeklyTrained: sanitizeWeeklyTrained(parsed.weeklyTrained, currentWeekSet),
        historyTrained,
      };
    } catch {
      return createFreshState(now);
    }
  }

  function saveState(targetState) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(targetState));
    } catch {
      // Ignore storage quota errors
    }
  }

  let nowRef = new Date();
  let state = loadState(nowRef);
  let viewYear = nowRef.getFullYear();
  let viewMonth = nowRef.getMonth(); // 0-11

  // ==================== DOM REFERENCES ====================
  const topbarDateEl = document.getElementById('topbar-date-text');
  const calendarMonthTitleEl = document.getElementById('calendar-month-title');
  const calendarMonthSummaryEl = document.getElementById('calendar-month-summary');
  const calendarBodyEl = document.getElementById('calendar-body');
  const weeklyCountValueEl = document.getElementById('weekly-count-value');
  const weeklySentenceHintEl = document.getElementById('weekly-sentence-hint');
  const weekRangeLabelEl = document.getElementById('week-range-label');
  const trackerCountBigEl = document.getElementById('tracker-count-big');
  const trackerStatusMsgEl = document.getElementById('tracker-status-msg');
  const trackerPctEl = document.getElementById('tracker-pct');
  const trackerProgressbarEl = document.getElementById('tracker-progressbar');
  const trackerProgressFillEl = document.getElementById('tracker-progress-fill');
  const weekDaysGridEl = document.getElementById('week-days-grid');
  const btnToggleTodayEl = document.getElementById('btn-toggle-today');
  const btnTodayIconEl = document.getElementById('btn-today-icon');
  const btnTodayLabelEl = document.getElementById('btn-today-label');
  const resetCountdownEl = document.getElementById('reset-countdown-text');
  const toastEl = document.getElementById('toast');

  let toastTimer = null;
  function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('is-visible');
    }, 2400);
  }

  // ==================== CORE WEEKLY CALCULATION ====================
  function calculateWeeklyTrainingDays(now = new Date()) {
    const currentWeekSet = new Set(getWeekDates(now).map(formatDateKey));
    return state.weeklyTrained.filter((dateKey) => currentWeekSet.has(dateKey)).length;
  }

  function isDateTrained(dateKey, currentWeekSet) {
    if (currentWeekSet.has(dateKey)) {
      return state.weeklyTrained.includes(dateKey);
    }
    return Boolean(state.historyTrained[dateKey]);
  }

  function animateBlankNumber() {
    weeklyCountValueEl.classList.remove('is-pop');
    void weeklyCountValueEl.offsetWidth;
    weeklyCountValueEl.classList.add('is-pop');
    setTimeout(() => {
      weeklyCountValueEl.classList.remove('is-pop');
    }, 240);
  }

  function toggleTrainingDate(dateKey, displayLabel) {
    const now = new Date();
    ensureCurrentWeekUpToDate(now);
    const currentWeekSet = new Set(getWeekDates(now).map(formatDateKey));

    if (currentWeekSet.has(dateKey)) {
      const exists = state.weeklyTrained.includes(dateKey);
      if (exists) {
        state.weeklyTrained = state.weeklyTrained.filter((k) => k !== dateKey);
        delete state.historyTrained[dateKey];
        showToast(`已取消 ${displayLabel} 的訓練紀錄`);
      } else {
        state.weeklyTrained = [...state.weeklyTrained, dateKey].sort();
        state.historyTrained[dateKey] = true;
        showToast(`已完成 ${displayLabel} 訓練打卡！`);
      }
      saveState(state);
      renderAll(now);
      animateBlankNumber();
    } else {
      const exists = Boolean(state.historyTrained[dateKey]);
      if (exists) {
        delete state.historyTrained[dateKey];
        showToast(`已移除 ${displayLabel} 的月曆紀錄`);
      } else {
        state.historyTrained[dateKey] = true;
        showToast(`已標記 ${displayLabel}（每週天數僅計算本週一至週日）`);
      }
      saveState(state);
      renderCalendar(now);
    }
  }

  // ==================== RENDERING ====================
  function renderTopbar(now) {
    topbarDateEl.textContent = `${now.getFullYear()} 年 ${now.getMonth() + 1} 月 ${now.getDate()} 日 · ${getWeekdayNameZh(now)}`;
  }

  function renderCalendar(now) {
    const todayKey = formatDateKey(now);
    const currentWeekSet = new Set(getWeekDates(now).map(formatDateKey));

    calendarMonthTitleEl.textContent = `${viewYear} 年 ${viewMonth + 1} 月`;

    const firstOfMonth = new Date(viewYear, viewMonth, 1);
    const lastOfMonth = new Date(viewYear, viewMonth + 1, 0);
    const daysInMonth = lastOfMonth.getDate();

    // Monday-first column index: Mon=0 ... Sun=6
    const startOffset = (firstOfMonth.getDay() + 6) % 7;
    const totalCells = Math.ceil((startOffset + daysInMonth) / 7) * 7;

    let monthTrainedCount = 0;
    for (let d = 1; d <= daysInMonth; d += 1) {
      const key = formatDateKey(new Date(viewYear, viewMonth, d));
      if (isDateTrained(key, currentWeekSet)) {
        monthTrainedCount += 1;
      }
    }
    calendarMonthSummaryEl.textContent = `本月已訓練 ${monthTrainedCount} 天`;

    calendarBodyEl.innerHTML = '';

    for (let rowStart = 0; rowStart < totalCells; rowStart += 7) {
      const tr = document.createElement('tr');
      let rowHasCurrentWeek = false;

      const rowDates = [];
      for (let col = 0; col < 7; col += 1) {
        const cellDate = new Date(viewYear, viewMonth, 1 - startOffset + rowStart + col);
        const key = formatDateKey(cellDate);
        if (currentWeekSet.has(key)) {
          rowHasCurrentWeek = true;
        }
        rowDates.push({ cellDate, key });
      }

      if (rowHasCurrentWeek) {
        tr.classList.add('is-current-week');
      }

      rowDates.forEach(({ cellDate, key }) => {
        const td = document.createElement('td');
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'day-cell-btn';

        const isOutside = cellDate.getMonth() !== viewMonth;
        const isToday = key === todayKey;
        const inWeek = currentWeekSet.has(key);
        const trained = isDateTrained(key, currentWeekSet);

        if (isOutside) btn.classList.add('is-outside');
        if (inWeek) btn.classList.add('is-in-current-week');
        if (isToday) btn.classList.add('is-today');
        if (trained) btn.classList.add('is-trained');

        const displayLabel = `${cellDate.getMonth() + 1}/${cellDate.getDate()}（${getWeekdayNameZh(cellDate)}）`;
        btn.dataset.date = key;
        btn.setAttribute('aria-pressed', String(trained));
        btn.setAttribute(
          'aria-label',
          `${cellDate.getFullYear()} 年 ${cellDate.getMonth() + 1} 月 ${cellDate.getDate()} 日 ${getWeekdayNameZh(cellDate)}${isToday ? '，今天' : ''}${trained ? '，已訓練' : '，未訓練'}`
        );

        btn.innerHTML = `<span class="day-num">${cellDate.getDate()}</span><span class="day-check-dot" aria-hidden="true"></span>`;
        btn.addEventListener('click', () => toggleTrainingDate(key, displayLabel));

        td.appendChild(btn);
        tr.appendChild(td);
      });

      calendarBodyEl.appendChild(tr);
    }
  }

  function getMotivationalMessage(count) {
    if (count === 0) return '目前初始值為 0 天，點擊今日打卡或任一天開始累積！';
    if (count === 1) return '很棒的起點！已經踏出這週的第一步。';
    if (count <= 3) return '節奏很穩喔，繼續保持這份輕盈活力！';
    if (count <= 5) return '太優秀了！這週的訓練表現非常亮眼。';
    if (count === 6) return '已經完成 6 天訓練，記得也要適度伸展與恢復！';
    return '全勤 7 天達成！你完成了滿滿一週的訓練！';
  }

  function renderWeeklyTracker(now) {
    const todayKey = formatDateKey(now);
    const weekDates = getWeekDates(now);
    const weekStart = weekDates[0];
    const weekEnd = weekDates[6];
    const count = calculateWeeklyTrainingDays(now);
    const pct = Math.round((count / 7) * 100);
    const trainedToday = state.weeklyTrained.includes(todayKey);

    // Update required text blank right below the calendar table
    weeklyCountValueEl.textContent = String(count);
    weeklySentenceHintEl.textContent =
      count === 0
        ? '週一至週日累積計算，點擊日曆或右側工具打卡即可即時更新'
        : `本週（${formatSlashMD(weekStart)}–${formatSlashMD(weekEnd)}）已累積完成 ${count} 天訓練，繼續加油！`;

    // Update tracker header & progress
    weekRangeLabelEl.textContent = `${formatFullSlashDate(weekStart)}（一）～ ${formatFullSlashDate(weekEnd)}（日）`;
    trackerCountBigEl.textContent = String(count);
    trackerStatusMsgEl.textContent = getMotivationalMessage(count);
    trackerPctEl.textContent = `${pct}%`;
    trackerProgressbarEl.setAttribute('aria-valuenow', String(count));
    trackerProgressFillEl.style.width = `${pct}%`;

    // Update today's quick check-in button
    btnToggleTodayEl.classList.toggle('is-done', trainedToday);
    btnTodayIconEl.textContent = trainedToday ? '✓' : '＋';
    btnTodayLabelEl.textContent = trainedToday ? '今日已完成訓練（點擊取消）' : '今日訓練打卡';

    // Render 7-day Monday-Sunday pills
    weekDaysGridEl.innerHTML = '';
    weekDates.forEach((d, idx) => {
      const key = formatDateKey(d);
      const isToday = key === todayKey;
      const trained = state.weeklyTrained.includes(key);

      const pill = document.createElement('button');
      pill.type = 'button';
      pill.className = 'week-day-pill';
      if (isToday) pill.classList.add('is-today');
      if (trained) pill.classList.add('is-trained');

      pill.dataset.weekDate = key;
      pill.setAttribute('aria-pressed', String(trained));
      pill.setAttribute(
        'aria-label',
        `${WEEKDAY_LABELS[idx]} ${formatSlashMD(d)}${isToday ? '（今天）' : ''}，${trained ? '已訓練' : '未訓練'}`
      );

      pill.innerHTML = `
        <span class="wd-label">${WEEKDAY_SHORT[idx]}</span>
        <span class="wd-date">${d.getDate()}</span>
        <span class="wd-mark" aria-hidden="true">${trained ? '✓' : '·'}</span>
      `;

      const displayLabel = `${formatSlashMD(d)}（${WEEKDAY_LABELS[idx]}）`;
      pill.addEventListener('click', () => toggleTrainingDate(key, displayLabel));
      weekDaysGridEl.appendChild(pill);
    });
  }

  function renderResetCountdown(now) {
    const nextMonday = getNextMondayMidnight(now);
    const diffMs = Math.max(0, nextMonday.getTime() - now.getTime());
    const totalSec = Math.floor(diffMs / 1000);
    const days = Math.floor(totalSec / 86400);
    const hours = Math.floor((totalSec % 86400) / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;

    resetCountdownEl.textContent = `下次重設（${formatSlashMD(nextMonday)} 00:00）：${days} 天 ${pad2(hours)} 時 ${pad2(mins)} 分 ${pad2(secs)} 秒`;
  }

  function renderAll(now) {
    renderTopbar(now);
    renderCalendar(now);
    renderWeeklyTracker(now);
    renderResetCountdown(now);
  }

  // ==================== AUTOMATIC MONDAY 00:00 RESET WATCHER ====================
  let lastSeenDateKey = formatDateKey(nowRef);

  function ensureCurrentWeekUpToDate(now) {
    const currentWeekKey = formatDateKey(getWeekStart(now));
    const currentDateKey = formatDateKey(now);
    let changed = false;

    if (state.weekKey !== currentWeekKey) {
      state.weekKey = currentWeekKey;
      state.weeklyTrained = [];
      saveState(state);
      changed = true;
      showToast('新的一週開始了！每週訓練天數已歸零重新計算');
    }

    if (currentDateKey !== lastSeenDateKey) {
      const prevYear = nowRef.getFullYear();
      const prevMonth = nowRef.getMonth();
      if (viewYear === prevYear && viewMonth === prevMonth) {
        viewYear = now.getFullYear();
        viewMonth = now.getMonth();
      }
      lastSeenDateKey = currentDateKey;
      nowRef = now;
      changed = true;
    }

    return changed;
  }

  function tickClock() {
    const now = new Date();
    const rolledOver = ensureCurrentWeekUpToDate(now);
    if (rolledOver) {
      renderAll(now);
    } else {
      renderResetCountdown(now);
    }
  }

  // ==================== EVENT LISTENERS ====================
  document.getElementById('btn-prev-month').addEventListener('click', () => {
    viewMonth -= 1;
    if (viewMonth < 0) {
      viewMonth = 11;
      viewYear -= 1;
    }
    renderCalendar(new Date());
  });

  document.getElementById('btn-next-month').addEventListener('click', () => {
    viewMonth += 1;
    if (viewMonth > 11) {
      viewMonth = 0;
      viewYear += 1;
    }
    renderCalendar(new Date());
  });

  document.getElementById('btn-this-month').addEventListener('click', () => {
    const now = new Date();
    viewYear = now.getFullYear();
    viewMonth = now.getMonth();
    renderCalendar(now);
  });

  btnToggleTodayEl.addEventListener('click', () => {
    const now = new Date();
    const todayKey = formatDateKey(now);
    toggleTrainingDate(todayKey, `今天 ${formatSlashMD(now)}`);
  });

  document.getElementById('btn-reset-week').addEventListener('click', () => {
    const now = new Date();
    ensureCurrentWeekUpToDate(now);
    if (state.weeklyTrained.length === 0) {
      showToast('本週訓練天數目前已經是 0 天');
      return;
    }
    state.weeklyTrained.forEach((key) => {
      delete state.historyTrained[key];
    });
    state.weeklyTrained = [];
    saveState(state);
    renderAll(now);
    animateBlankNumber();
    showToast('已將本週訓練天數歸零為 0 天');
  });

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
      tickClock();
    }
  });

  window.addEventListener('focus', tickClock);

  // ==================== INITIALIZE ====================
  renderAll(nowRef);
  setInterval(tickClock, 1000);
})();
