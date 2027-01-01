(() => {
  'use strict';

  const STORAGE_KEY = 'mfit_training_state_v1';
  const PLANS_STORAGE_KEY = 'mfit_plans_progress_v1';
  const WEEKDAY_LABELS = ['週一', '週二', '週三', '週四', '週五', '週六', '週日'];
  const WEEKDAY_SHORT = ['一', '二', '三', '四', '五', '六', '日'];

  // ==================== WORKOUT PLAN DEFINITIONS ====================
  const WORKOUT_PLANS = {
    plan23: {
      id: 'plan23',
      buttonLabel: '一週2-3練',
      badgeClass: 'tag-pink',
      title: '3 天重訓計畫（解鎖徒手引體 + 翹臀）',
      rules: [
        '頻率：週練 2–3 次（A / B / C 循環輪替，練一休一）',
        '原則：每日前 2 動作為力量精華，組間充分休息 90–120 秒',
      ],
      milestoneHeading: '關鍵進階里程碑（超負荷紀錄）',
      sessions: [
        {
          id: 'p23-a',
          code: 'A',
          accent: 'accent-blue',
          title: '離心引體 + 槓鈴臀推',
          exercises: [
            {
              name: '彈力帶離心引體',
              sets: '4 組 × 4 下',
              core: true,
              note: '踩中粗彈力帶跳至頂點，下巴過槓，強制默數 4 秒勻速下放到底，組間休滿 2 分鐘',
            },
            {
              name: '槓鈴臀推',
              sets: '4 組 × 8–10 下',
              core: true,
              note: '頂點骨盆後傾夾緊停頓 1–2 秒',
            },
            { name: '保加利亞分腿蹲', sets: '3 組 × 8–10 下' },
            { name: '上胸啞鈴／機械臥推', sets: '3 組 × 8–10 下' },
            { name: '髖外展', sets: '3 組 × 15–20 下' },
            {
              name: '機台肘撐抬膝',
              sets: '3 組 × 12–15 下',
              note: '不能只動大腿關節（那樣只練到髂腰肌），動作頂點必須將屁股骨盆微幅向上捲離靠墊，停頓 1 秒再慢速下放',
            },
          ],
        },
        {
          id: 'p23-b',
          code: 'B',
          accent: 'accent-pink',
          title: '背肌力量 + 臀拉長位',
          exercises: [
            {
              name: '寬握滑輪下拉',
              sets: '4 組 × 6–8 下',
              core: true,
              note: '回放 2–3 秒不撞片',
            },
            { name: 'RDL', sets: '3 組 × 8–10 下', core: true },
            { name: '寬握划船', sets: '3 組 × 10–12 下' },
            { name: '啞鈴肩推', sets: '3 組 × 8–10 下' },
            { name: '啞鈴飛鳥', sets: '3 組 × 20 下' },
            { name: '反向飛鳥', sets: '3 組 × 15 下' },
            { name: '負重羅馬椅挺身', sets: '3 組 × 12–15 下' },
            { name: '二頭彎舉 + 三頭下壓', sets: '各 2 組 × 12 下' },
          ],
        },
        {
          id: 'p23-c',
          code: 'C',
          accent: 'accent-blue',
          title: '引體懸停 + 下肢強化',
          exercises: [
            { name: '單槓頂點等長懸停', sets: '3 組 × 5–8 秒', core: true },
            { name: '高腳位腿推機／相撲硬舉', sets: '3 組 × 8–10 下', core: true },
            {
              name: '斜身引體',
              sets: '3 組 × 8–10 下',
              note: '槓鈴置於胸高，身體傾斜 45 度拉向胸口',
            },
            { name: '伏地挺身', sets: '3 組 × 10–12 下' },
            { name: '滑輪臉拉', sets: '3 組 × 15 下' },
            { name: '髖外展', sets: '3 組 × 20–25 下' },
          ],
        },
      ],
      milestones: [
        {
          id: 'pulldown',
          name: '滑輪下拉',
          note: '解鎖徒手門檻，4 組皆滿 8 下，下次進階 +2.5kg',
          steps: ['33kg', '35.5kg', '38kg', '40.5kg', '43kg', '45.5kg'],
        },
        {
          id: 'eccentric-pullup',
          name: '離心引體',
          note: '循序漸進控制慢降節奏',
          steps: ['中粗帶穩 4 秒', '細帶 4 秒', '徒手挑戰慢降 4–5 秒'],
        },
        {
          id: 'hip-thrust',
          name: '槓鈴臀推',
          note: '頂點停 1–2 秒',
          steps: ['50kg', '60kg', '70kg', '80kg+'],
        },
        {
          id: 'split-squat',
          name: '單腿分腿蹲',
          note: '臀部視覺上提關鍵',
          steps: ['15 磅（單手扶架）', '20 磅', '25 磅'],
        },
      ],
    },

    plan4: {
      id: 'plan4',
      buttonLabel: '一週4練',
      badgeClass: 'tag-blue',
      title: '4 天重訓計畫（徒手引體 + 翹臀專項）',
      rules: [
        '頻率：週練 4 次（上肢 A / 下肢 A / 上肢 B / 下肢 B 專項分化）',
        '原則：每日前 2 動作為力量精華，組間休息 90–120 秒',
      ],
      milestoneHeading: '關鍵進階數據追蹤',
      sessions: [
        {
          id: 'p4-ua',
          code: '上肢 A',
          accent: 'accent-pink',
          title: '引體離心與推拉基礎',
          exercises: [
            {
              name: '彈力帶離心引體',
              sets: '4 組 × 4 下',
              core: true,
              note: '踩中粗帶跳至頂點，胸口靠槓；強制默數 4 秒勻速下放到底，組間休滿 2 分鐘',
            },
            {
              name: '史密斯斜身引體',
              sets: '3 組 × 8–10 下',
              core: true,
              note: '槓鈴置於胸高，身體呈 45 度拉向胸口，肩胛夾緊',
            },
            {
              name: '上胸啞鈴臥推',
              sets: '3 組 × 8–10 下',
              note: '椅背 30 度，核心肋骨下壓，下放維持 2 秒張力',
            },
            { name: '啞鈴肩推', sets: '3 組 × 8–10 下' },
            { name: '飛鳥 + 滑輪臉拉', sets: '3 組 × 15 下' },
            { name: '反向捲腹', sets: '3 組 × 12 下（或撐 30 秒）' },
            { name: '俄羅斯轉體', sets: '3 組 × 12 下' },
          ],
        },
        {
          id: 'p4-la',
          code: '下肢 A',
          accent: 'accent-blue',
          title: '臀推主攻與下肢穩定',
          exercises: [
            { name: '槓鈴臀推', sets: '4 組 × 8–10 下', core: true },
            { name: '保加利亞分腿蹲', sets: '3 組 × 8–10 下／邊', core: true },
            {
              name: '高腳位腿推機',
              sets: '3 組 × 10–12 下',
              note: '雙腳踩踏板上緣略寬',
            },
            { name: '器械髖外展', sets: '3 組 × 15–20 下' },
            { name: '肘撐抬膝', sets: '3 組 × 12 下' },
          ],
        },
        {
          id: 'p4-ub',
          code: '上肢 B',
          accent: 'accent-pink',
          title: '垂直拉與等長懸停強化',
          exercises: [
            {
              name: '寬握滑輪下拉',
              sets: '4 組 × 6–8 下',
              core: true,
              note: '回放 2–3 秒不撞片',
            },
            {
              name: '彈力帶輔助頂點懸停',
              sets: '4 組 × 5–8 秒',
              core: true,
              note: '做法：將中粗彈力帶（扣除 15–20 公斤阻力）掛在單槓上，單腳踩入。踩箱起跳，下巴過槓、胸口貼近單槓。',
            },
            {
              name: '胸支撐划船',
              sets: '3 組 × 10–12 下',
              note: '胸貼靠墊，手肘貼身側往後拉，強化中下背厚度',
            },
            { name: '伏地挺身', sets: '3 組 × 10–12 下' },
            { name: '飛鳥 + 反向飛鳥', sets: '3 組 × 15 下' },
            { name: '二頭彎舉 + 三頭下壓 超級組', sets: '2 組 × 12 下' },
          ],
        },
        {
          id: 'p4-lb',
          code: '下肢 B',
          accent: 'accent-blue',
          title: '後側鏈伸展與核心收尾',
          exercises: [
            { name: 'RDL', sets: '4 組 × 8–10 下', core: true },
            { name: '負重羅馬椅挺身', sets: '3 組 × 12–15 下', core: true },
            { name: '啞鈴跨步反向弓箭步', sets: '3 組 × 10–12 下／邊' },
            { name: '髖外展', sets: '3 組 × 20–25 下' },
            { name: '反向捲腹', sets: '3 組 × 12 下' },
            { name: '俄羅斯轉體', sets: '3 組 × 12 下' },
          ],
        },
      ],
      milestones: [
        {
          id: 'pulldown',
          name: '滑輪下拉',
          note: '解鎖徒手門檻',
          steps: ['33kg', '35.5kg', '38kg', '40.5kg', '43kg', '45.5kg'],
        },
        {
          id: 'eccentric-pullup',
          name: '離心引體',
          note: '循序漸進控制慢降節奏',
          steps: ['中粗帶穩 4 秒', '細帶 4 秒', '徒手慢降 4–5 秒'],
        },
        {
          id: 'hip-thrust',
          name: '槓鈴臀推',
          note: '頂點停 1–2 秒',
          steps: ['50kg', '60kg', '70kg', '80kg+'],
        },
        {
          id: 'split-squat',
          name: '單腿分腿蹲',
          note: '臀部視覺上提關鍵',
          steps: ['15 磅（單手扶架）', '20 磅', '25 磅'],
        },
      ],
    },
  };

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

  function loadPlansProgress() {
    try {
      const raw = localStorage.getItem(PLANS_STORAGE_KEY);
      if (!raw) return { checked: {}, milestones: {} };
      const parsed = JSON.parse(raw);
      return {
        checked: parsed && typeof parsed.checked === 'object' && parsed.checked ? parsed.checked : {},
        milestones: parsed && typeof parsed.milestones === 'object' && parsed.milestones ? parsed.milestones : {},
      };
    } catch {
      return { checked: {}, milestones: {} };
    }
  }

  function savePlansProgress() {
    try {
      localStorage.setItem(PLANS_STORAGE_KEY, JSON.stringify(plansProgress));
    } catch {
      // Ignore storage quota errors
    }
  }

  let nowRef = new Date();
  let state = loadState(nowRef);
  let plansProgress = loadPlansProgress();
  let viewYear = nowRef.getFullYear();
  let viewMonth = nowRef.getMonth(); // 0-11
  let activeTab = 'home'; // 'home' | 'plans'
  let activePlanId = null; // null (picker view) | 'plan23' | 'plan4'
  let activeSessionFilter = 'all';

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

  const panelHomeEl = document.getElementById('panel-home');
  const panelPlansEl = document.getElementById('panel-plans');
  const navTabButtons = document.querySelectorAll('[data-tab]');
  const plansPickerViewEl = document.getElementById('plans-picker-view');
  const plansDetailViewEl = document.getElementById('plans-detail-view');
  const planDetailBadgeEl = document.getElementById('plan-detail-badge');
  const planDetailTitleEl = document.getElementById('plan-detail-title');
  const planDetailRulesEl = document.getElementById('plan-detail-rules');
  const planDayFilterEl = document.getElementById('plan-day-filter');
  const planDaysListEl = document.getElementById('plan-days-list');
  const milestonesHeadingEl = document.getElementById('milestones-heading');
  const milestonesGridEl = document.getElementById('milestones-grid');
  const btnPlanSyncCheckinEl = document.getElementById('btn-plan-sync-checkin');
  const btnPlanSyncTextEl = document.getElementById('btn-plan-sync-text');

  let toastTimer = null;
  function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('is-visible');
    }, 2400);
  }

  // ==================== TAB NAVIGATION ====================
  function switchTab(tabName) {
    activeTab = tabName;
    panelHomeEl.hidden = tabName !== 'home';
    panelHomeEl.classList.toggle('is-active', tabName === 'home');
    panelPlansEl.hidden = tabName !== 'plans';
    panelPlansEl.classList.toggle('is-active', tabName === 'plans');

    navTabButtons.forEach((btn) => {
      const isActive = btn.dataset.tab === tabName;
      btn.classList.toggle('is-active', isActive);
      btn.setAttribute('aria-selected', String(isActive));
    });

    if (tabName === 'plans') {
      renderPlansTab();
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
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

  // ==================== HOME RENDERING ====================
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

    // Sync plan detail check-in button
    btnPlanSyncCheckinEl.classList.toggle('is-done', trainedToday);
    btnPlanSyncTextEl.textContent = trainedToday
      ? '今日已完成主頁訓練打卡 ✓'
      : '今日已完成訓練・同步主頁打卡';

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

  // ==================== WORKOUT PLANS TAB RENDERING ====================
  function openPlan(planId) {
    if (!WORKOUT_PLANS[planId]) return;
    activePlanId = planId;
    activeSessionFilter = 'all';
    renderPlansTab();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function renderPlansTab() {
    if (!activePlanId) {
      plansPickerViewEl.hidden = false;
      plansDetailViewEl.hidden = true;
      return;
    }

    plansPickerViewEl.hidden = true;
    plansDetailViewEl.hidden = false;

    const plan = WORKOUT_PLANS[activePlanId];

    // Update quick switch active state
    document.querySelectorAll('.quick-switch-btn').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.openPlan === activePlanId);
    });

    planDetailBadgeEl.textContent = plan.buttonLabel;
    planDetailBadgeEl.className = `plan-freq-tag ${plan.badgeClass}`;
    planDetailTitleEl.textContent = plan.title;

    planDetailRulesEl.innerHTML = '';
    plan.rules.forEach((ruleText) => {
      const p = document.createElement('p');
      p.textContent = ruleText;
      planDetailRulesEl.appendChild(p);
    });

    // Session filter tabs
    planDayFilterEl.innerHTML = '';
    const allBtn = document.createElement('button');
    allBtn.type = 'button';
    allBtn.className = `day-filter-btn${activeSessionFilter === 'all' ? ' is-active' : ''}`;
    allBtn.textContent = '全部課表';
    allBtn.setAttribute('role', 'tab');
    allBtn.setAttribute('aria-selected', String(activeSessionFilter === 'all'));
    allBtn.addEventListener('click', () => {
      activeSessionFilter = 'all';
      renderPlansTab();
    });
    planDayFilterEl.appendChild(allBtn);

    plan.sessions.forEach((session) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `day-filter-btn${activeSessionFilter === session.id ? ' is-active' : ''}`;
      btn.textContent = `【${session.code}】${session.title}`;
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', String(activeSessionFilter === session.id));
      btn.addEventListener('click', () => {
        activeSessionFilter = session.id;
        renderPlansTab();
      });
      planDayFilterEl.appendChild(btn);
    });

    // Render sessions
    const visibleSessions =
      activeSessionFilter === 'all'
        ? plan.sessions
        : plan.sessions.filter((s) => s.id === activeSessionFilter);

    planDaysListEl.innerHTML = '';
    visibleSessions.forEach((session) => {
      const card = document.createElement('article');
      card.className = 'surface session-card';

      const doneCount = session.exercises.filter((_, i) => {
        return Boolean(plansProgress.checked[`${session.id}-${i}`]);
      }).length;

      const head = document.createElement('div');
      head.className = 'session-head';

      const titleWrap = document.createElement('div');
      titleWrap.className = 'session-title-wrap';
      titleWrap.innerHTML = `
        <span class="session-code ${session.accent}">【${session.code}】</span>
        <h3 class="session-title">${session.title}</h3>
      `;

      const actions = document.createElement('div');
      actions.className = 'session-actions';

      const progressPill = document.createElement('span');
      progressPill.className = 'session-progress-pill';
      progressPill.textContent = `${doneCount} / ${session.exercises.length} 完成`;

      const resetSessionBtn = document.createElement('button');
      resetSessionBtn.type = 'button';
      resetSessionBtn.className = 'reset-link-btn';
      resetSessionBtn.textContent = '重設勾選';
      resetSessionBtn.addEventListener('click', () => {
        session.exercises.forEach((_, idx) => {
          delete plansProgress.checked[`${session.id}-${idx}`];
        });
        savePlansProgress();
        renderPlansTab();
        showToast(`已重設【${session.code}】的完成勾選`);
      });

      actions.append(progressPill, resetSessionBtn);
      head.append(titleWrap, actions);

      const ul = document.createElement('ul');
      ul.className = 'exercise-list';

      session.exercises.forEach((ex, idx) => {
        const key = `${session.id}-${idx}`;
        const isDone = Boolean(plansProgress.checked[key]);

        const li = document.createElement('li');
        li.className = `exercise-row${isDone ? ' is-done' : ''}`;

        const checkBtn = document.createElement('button');
        checkBtn.type = 'button';
        checkBtn.className = 'ex-check-btn';
        checkBtn.setAttribute('aria-pressed', String(isDone));
        checkBtn.setAttribute('aria-label', `${ex.name}，${isDone ? '已完成' : '未完成'}`);
        checkBtn.innerHTML = isDone
          ? '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>'
          : '';
        checkBtn.addEventListener('click', () => {
          if (plansProgress.checked[key]) {
            delete plansProgress.checked[key];
          } else {
            plansProgress.checked[key] = true;
          }
          savePlansProgress();
          renderPlansTab();
        });

        const body = document.createElement('div');
        body.className = 'ex-body';

        const top = document.createElement('div');
        top.className = 'ex-top';

        const nameGroup = document.createElement('div');
        nameGroup.className = 'ex-name-group';
        nameGroup.innerHTML = `
          <span class="ex-num">${idx + 1}.</span>
          <span class="exercise-name">${ex.name}</span>
          ${ex.core ? '<span class="ex-core-tag">力量精華</span>' : ''}
        `;

        const setsBadge = document.createElement('span');
        setsBadge.className = 'ex-prescription';
        setsBadge.textContent = ex.sets;

        top.append(nameGroup, setsBadge);
        body.appendChild(top);

        if (ex.note) {
          const noteEl = document.createElement('p');
          noteEl.className = 'ex-note';
          noteEl.textContent = ex.note;
          body.appendChild(noteEl);
        }

        li.append(checkBtn, body);
        ul.appendChild(li);
      });

      card.append(head, ul);
      planDaysListEl.appendChild(card);
    });

    // Render progressive overload milestones
    milestonesHeadingEl.textContent = plan.milestoneHeading;
    milestonesGridEl.innerHTML = '';

    plan.milestones.forEach((m) => {
      const box = document.createElement('div');
      box.className = 'milestone-item';

      const reachedIdx = typeof plansProgress.milestones[m.id] === 'number'
        ? plansProgress.milestones[m.id]
        : -1;

      const titleRow = document.createElement('div');
      titleRow.className = 'milestone-title-row';
      titleRow.innerHTML = `
        <span class="milestone-name">${m.name}</span>
        <span class="milestone-note">${m.note}</span>
      `;

      const stepsRow = document.createElement('div');
      stepsRow.className = 'milestone-steps';

      m.steps.forEach((stepLabel, sIdx) => {
        if (sIdx > 0) {
          const arrow = document.createElement('span');
          arrow.className = 'milestone-arrow';
          arrow.setAttribute('aria-hidden', 'true');
          arrow.textContent = '→';
          stepsRow.appendChild(arrow);
        }

        const stepBtn = document.createElement('button');
        stepBtn.type = 'button';
        const isReached = sIdx <= reachedIdx;
        stepBtn.className = `milestone-step-btn${isReached ? ' is-reached' : ''}`;
        stepBtn.textContent = stepLabel;
        stepBtn.setAttribute('aria-pressed', String(isReached));
        stepBtn.addEventListener('click', () => {
          plansProgress.milestones[m.id] = reachedIdx === sIdx ? sIdx - 1 : sIdx;
          savePlansProgress();
          renderPlansTab();
          const newIdx = plansProgress.milestones[m.id];
          showToast(
            newIdx >= 0
              ? `已更新「${m.name}」目前進階：${m.steps[newIdx]}`
              : `已清除「${m.name}」進階標記`
          );
        });
        stepsRow.appendChild(stepBtn);
      });

      box.append(titleRow, stepsRow);
      milestonesGridEl.appendChild(box);
    });
  }

  function renderAll(now) {
    renderTopbar(now);
    renderCalendar(now);
    renderWeeklyTracker(now);
    renderResetCountdown(now);
    if (activeTab === 'plans') {
      renderPlansTab();
    }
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
  navTabButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.dataset.tab === 'plans' && activeTab === 'plans') {
        // Clicking 課表 tab again returns to the 2-button plan selector
        activePlanId = null;
        renderPlansTab();
        return;
      }
      switchTab(btn.dataset.tab);
    });
  });

  document.getElementById('brand-home-link').addEventListener('click', (e) => {
    e.preventDefault();
    switchTab('home');
  });

  document.querySelectorAll('[data-open-plan]').forEach((btn) => {
    btn.addEventListener('click', () => openPlan(btn.dataset.openPlan));
  });

  document.getElementById('btn-back-to-plans').addEventListener('click', () => {
    activePlanId = null;
    renderPlansTab();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  btnPlanSyncCheckinEl.addEventListener('click', () => {
    const now = new Date();
    const todayKey = formatDateKey(now);
    ensureCurrentWeekUpToDate(now);
    if (state.weeklyTrained.includes(todayKey)) {
      showToast('今天已經在主頁完成訓練打卡囉！');
      return;
    }
    toggleTrainingDate(todayKey, `今天 ${formatSlashMD(now)}`);
  });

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
