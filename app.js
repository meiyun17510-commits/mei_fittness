(() => {
  'use strict';

  const STORAGE_KEY = 'mfit_training_state_v1';
  const PLANS_STORAGE_KEY = 'mfit_plans_progress_v2';
  const LEGACY_PLANS_KEY = 'mfit_plans_progress_v1';
  const TIMER_STORAGE_KEY = 'mfit_workout_timer_v1';
  const WEEKDAY_LABELS = ['週一', '週二', '週三', '週四', '週五', '週六', '週日'];
  const WEEKDAY_SHORT = ['一', '二', '三', '四', '五', '六', '日'];
  const KG_TO_LB = 2.20462262;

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
              setCount: 4,
              core: true,
              note: '踩中粗彈力帶跳至頂點，下巴過槓，強制默數 4 秒勻速下放到底，組間休滿 2 分鐘',
            },
            {
              name: '槓鈴臀推',
              sets: '4 組 × 8–10 下',
              setCount: 4,
              core: true,
              note: '頂點骨盆後傾夾緊停頓 1–2 秒',
            },
            { name: '保加利亞分腿蹲', sets: '3 組 × 8–10 下', setCount: 3 },
            { name: '上胸啞鈴／機械臥推', sets: '3 組 × 8–10 下', setCount: 3 },
            { name: '髖外展', sets: '3 組 × 15–20 下', setCount: 3 },
            {
              name: '機台肘撐抬膝',
              sets: '3 組 × 12–15 下',
              setCount: 3,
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
              setCount: 4,
              core: true,
              note: '回放 2–3 秒不撞片',
            },
            { name: 'RDL', sets: '3 組 × 8–10 下', setCount: 3, core: true },
            { name: '寬握划船', sets: '3 組 × 10–12 下', setCount: 3 },
            { name: '啞鈴肩推', sets: '3 組 × 8–10 下', setCount: 3 },
            { name: '啞鈴飛鳥', sets: '3 組 × 20 下', setCount: 3 },
            { name: '反向飛鳥', sets: '3 組 × 15 下', setCount: 3 },
            { name: '負重羅馬椅挺身', sets: '3 組 × 12–15 下', setCount: 3 },
            {
              name: '二頭彎舉 + 三頭下壓',
              sets: '各 2 組 × 12 下',
              setCount: 2,
              subItems: [
                { name: '二頭彎舉', setCount: 2 },
                { name: '三頭下壓', setCount: 2 },
              ],
            },
          ],
        },
        {
          id: 'p23-c',
          code: 'C',
          accent: 'accent-blue',
          title: '引體懸停 + 下肢強化',
          exercises: [
            { name: '單槓頂點等長懸停', sets: '3 組 × 5–8 秒', setCount: 3, unit: 's', core: true },
            { name: '高腳位腿推機／相撲硬舉', sets: '3 組 × 8–10 下', setCount: 3, core: true },
            {
              name: '斜身引體',
              sets: '3 組 × 8–10 下',
              setCount: 3,
              unit: '下',
              note: '槓鈴置於胸高，身體傾斜 45 度拉向胸口',
            },
            { name: '伏地挺身', sets: '3 組 × 10–12 下', setCount: 3, unit: '下' },
            { name: '滑輪臉拉', sets: '3 組 × 15 下', setCount: 3 },
            { name: '髖外展', sets: '3 組 × 20–25 下', setCount: 3 },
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
              setCount: 4,
              core: true,
              note: '踩中粗帶跳至頂點，胸口靠槓；強制默數 4 秒勻速下放到底，組間休滿 2 分鐘',
            },
            {
              name: '史密斯斜身引體',
              sets: '3 組 × 8–10 下',
              setCount: 3,
              unit: '下',
              core: true,
              note: '槓鈴置於胸高，身體呈 45 度拉向胸口，肩胛夾緊',
            },
            {
              name: '上胸啞鈴臥推',
              sets: '3 組 × 8–10 下',
              setCount: 3,
              note: '椅背 30 度，核心肋骨下壓，下放維持 2 秒張力',
            },
            { name: '啞鈴肩推', sets: '3 組 × 8–10 下', setCount: 3 },
            {
              name: '飛鳥 + 滑輪臉拉',
              sets: '3 組 × 15 下',
              setCount: 3,
              subItems: [
                { name: '飛鳥', setCount: 3 },
                { name: '滑輪臉拉', setCount: 3 },
              ],
            },
            { name: '反向捲腹', sets: '3 組 × 12 下（或撐 30 秒）', setCount: 3 },
            { name: '俄羅斯轉體', sets: '3 組 × 12 下', setCount: 3 },
          ],
        },
        {
          id: 'p4-la',
          code: '下肢 A',
          accent: 'accent-blue',
          title: '臀推主攻與下肢穩定',
          exercises: [
            { name: '槓鈴臀推', sets: '4 組 × 8–10 下', setCount: 4, core: true },
            { name: '保加利亞分腿蹲', sets: '3 組 × 8–10 下／邊', setCount: 3, core: true },
            {
              name: '高腳位腿推機',
              sets: '3 組 × 10–12 下',
              setCount: 3,
              note: '雙腳踩踏板上緣略寬',
            },
            { name: '器械髖外展', sets: '3 組 × 15–20 下', setCount: 3 },
            { name: '肘撐抬膝', sets: '3 組 × 12 下', setCount: 3 },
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
              setCount: 4,
              core: true,
              note: '回放 2–3 秒不撞片',
            },
            {
              name: '彈力帶輔助頂點懸停',
              sets: '4 組 × 5–8 秒',
              setCount: 4,
              unit: 's',
              core: true,
              note: '做法：將中粗彈力帶（扣除 15–20 公斤阻力）掛在單槓上，單腳踩入。踩箱起跳，下巴過槓、胸口貼近單槓。',
            },
            {
              name: '胸支撐划船',
              sets: '3 組 × 10–12 下',
              setCount: 3,
              note: '胸貼靠墊，手肘貼身側往後拉，強化中下背厚度',
            },
            { name: '伏地挺身', sets: '3 組 × 10–12 下', setCount: 3, unit: '下' },
            {
              name: '飛鳥 + 反向飛鳥',
              sets: '3 組 × 15 下',
              setCount: 3,
              subItems: [
                { name: '飛鳥', setCount: 3 },
                { name: '反向飛鳥', setCount: 3 },
              ],
            },
            {
              name: '二頭彎舉 + 三頭下壓 超級組',
              sets: '2 組 × 12 下',
              setCount: 2,
              subItems: [
                { name: '二頭彎舉', setCount: 2 },
                { name: '三頭下壓', setCount: 2 },
              ],
            },
          ],
        },
        {
          id: 'p4-lb',
          code: '下肢 B',
          accent: 'accent-blue',
          title: '後側鏈伸展與核心收尾',
          exercises: [
            { name: 'RDL', sets: '4 組 × 8–10 下', setCount: 4, core: true },
            { name: '負重羅馬椅挺身', sets: '3 組 × 12–15 下', setCount: 3, core: true },
            { name: '啞鈴跨步反向弓箭步', sets: '3 組 × 10–12 下／邊', setCount: 3 },
            { name: '髖外展', sets: '3 組 × 20–25 下', setCount: 3 },
            { name: '反向捲腹', sets: '3 組 × 12 下', setCount: 3 },
            { name: '俄羅斯轉體', sets: '3 組 × 12 下', setCount: 3 },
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

  function formatWeightNumber(val) {
    const num = Number(val);
    if (!Number.isFinite(num)) return '';
    return Number.isInteger(num) ? String(num) : String(Math.round(num * 10) / 10);
  }

  function parseValidWeight(raw) {
    if (raw === '' || raw === null || raw === undefined) return null;
    const n = Number(raw);
    if (!Number.isFinite(n) || n < 0) return null;
    return Math.round(n * 10) / 10;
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

  function defaultPlansProgress(now = new Date()) {
    return {
      lastActiveDate: formatDateKey(now),
      checked: {},
      milestones: {}, // { [milestoneId]: reachedIdx }
      currentWeights: {}, // { "${sessionId}-${exIdx}-${setIdx}": "50" } — auto-cleared daily
      lastWeights: {}, // { "${sessionId}-${exIdx}-${setIdx}": 50 } — preserved as previous reference
      preTodayLastWeights: {}, // { "${sessionId}-${exIdx}-${setIdx}": number | null } — snapshot before today's commit
      exerciseLogs: {}, // { [exerciseName]: { entries: [{ date, sessionId, weights: [] }] } }
      committedSnapshots: {}, // { "${sessionId}-${exIdx}-${setIdx}": 50 }
    };
  }

  function normalizeExerciseUnit(unit) {
    if (unit === 's' || unit === '下') return unit;
    return 'kg';
  }

  function getExerciseUnit(ex) {
    if (ex && (ex.unit === 's' || ex.unit === '下' || ex.unit === 'kg')) return ex.unit;
    if (ex && typeof ex.name === 'string' && (ex.name.includes('斜身引體') || ex.name.includes('伏地挺身'))) {
      return '下';
    }
    if (ex && typeof ex.sets === 'string' && /[×x]\s*[\d.–-]+\s*(秒|s)\b/i.test(ex.sets)) {
      return 's';
    }
    return 'kg';
  }

  function getCanonicalUnitForExerciseName(name, fallbackUnit = 'kg') {
    if (typeof name === 'string') {
      if (name.includes('斜身引體') || name.includes('伏地挺身')) {
        return '下';
      }
      const plans = Object.values(WORKOUT_PLANS);
      for (let p = 0; p < plans.length; p += 1) {
        const sessions = plans[p].sessions || [];
        for (let s = 0; s < sessions.length; s += 1) {
          const exercises = sessions[s].exercises || [];
          for (let e = 0; e < exercises.length; e += 1) {
            const subItems = getExerciseSubItems(exercises[e], sessions[s].id, e);
            for (let k = 0; k < subItems.length; k += 1) {
              if (subItems[k].name === name) {
                return normalizeExerciseUnit(subItems[k].unit);
              }
            }
          }
        }
      }
    }
    return normalizeExerciseUnit(fallbackUnit);
  }

  function getExerciseSubItems(ex, sessionId, exIdx) {
    const defaultUnit = getExerciseUnit(ex);
    if (Array.isArray(ex.subItems) && ex.subItems.length > 0) {
      return ex.subItems.map((sub, subIdx) => ({
        name: sub.name,
        setCount: sub.setCount || ex.setCount,
        unit: sub.unit || defaultUnit,
        slotPrefix: `${sessionId}-${exIdx}-sub${subIdx}`,
        isSub: true,
      }));
    }
    if (typeof ex.name === 'string' && ex.name.includes('+')) {
      const parts = ex.name
        .split('+')
        .map((s) => s.replace(/超級組/g, '').trim())
        .filter(Boolean);
      if (parts.length > 1) {
        return parts.map((partName, subIdx) => ({
          name: partName,
          setCount: ex.setCount,
          unit: defaultUnit,
          slotPrefix: `${sessionId}-${exIdx}-sub${subIdx}`,
          isSub: true,
        }));
      }
    }
    return [
      {
        name: ex.name,
        setCount: ex.setCount,
        unit: defaultUnit,
        slotPrefix: `${sessionId}-${exIdx}`,
        isSub: false,
      },
    ];
  }

  function normalizeExerciseLogs(rawLogs) {
    const normalized = {};
    if (!rawLogs || typeof rawLogs !== 'object') return normalized;
    Object.entries(rawLogs).forEach(([name, log]) => {
      if (!log || typeof log !== 'object') return;
      if (Array.isArray(log.entries)) {
        const cleanEntries = log.entries
          .filter((e) => e && Array.isArray(e.weights) && e.weights.length > 0)
          .map((e) => ({
            date: typeof e.date === 'string' ? e.date : '',
            sessionId: e.sessionId || null,
            unit: getCanonicalUnitForExerciseName(name, e.unit),
            weights: e.weights.map(parseValidWeight).filter((w) => w !== null),
          }))
          .filter((e) => e.weights.length > 0);
        if (cleanEntries.length > 0) {
          normalized[name] = { entries: cleanEntries };
        }
      } else if (Array.isArray(log.weights)) {
        const cleanWeights = log.weights.map(parseValidWeight).filter((w) => w !== null);
        if (cleanWeights.length > 0) {
          normalized[name] = {
            entries: [
              {
                date: typeof log.lastDate === 'string' ? log.lastDate : '',
                sessionId: null,
                unit: getCanonicalUnitForExerciseName(name, log.unit),
                weights: cleanWeights,
              },
            ],
          };
        }
      }
    });
    return normalized;
  }

  function loadPlansProgress(now = new Date()) {
    const todayStr = formatDateKey(now);
    try {
      const raw = localStorage.getItem(PLANS_STORAGE_KEY) || localStorage.getItem(LEGACY_PLANS_KEY);
      if (!raw) return defaultPlansProgress(now);
      const parsed = JSON.parse(raw);
      const base = defaultPlansProgress(now);
      const isNewDay = !parsed || parsed.lastActiveDate !== todayStr;

      const loaded = {
        lastActiveDate: todayStr,
        checked: {},
        milestones: parsed && typeof parsed.milestones === 'object' && parsed.milestones ? parsed.milestones : base.milestones,
        // Automatically clear daily workout inputs on every new calendar day
        currentWeights: !isNewDay && parsed && typeof parsed.currentWeights === 'object' && parsed.currentWeights ? parsed.currentWeights : {},
        lastWeights: parsed && typeof parsed.lastWeights === 'object' && parsed.lastWeights ? parsed.lastWeights : base.lastWeights,
        preTodayLastWeights: !isNewDay && parsed && typeof parsed.preTodayLastWeights === 'object' && parsed.preTodayLastWeights ? parsed.preTodayLastWeights : {},
        exerciseLogs: normalizeExerciseLogs(parsed && parsed.exerciseLogs),
        committedSnapshots: !isNewDay && parsed && typeof parsed.committedSnapshots === 'object' && parsed.committedSnapshots ? parsed.committedSnapshots : {},
      };

      if (isNewDay) {
        try {
          localStorage.setItem(PLANS_STORAGE_KEY, JSON.stringify(loaded));
        } catch {
          // Ignore storage errors
        }
      }
      return loaded;
    } catch {
      return defaultPlansProgress(now);
    }
  }

  function savePlansProgress() {
    try {
      localStorage.setItem(PLANS_STORAGE_KEY, JSON.stringify(plansProgress));
    } catch {
      // Ignore storage quota errors
    }
  }

  function loadWorkoutTimerState() {
    try {
      const raw = localStorage.getItem(TIMER_STORAGE_KEY);
      if (!raw) return { accumulatedMs: 0, running: false, startedAt: null };
      const parsed = JSON.parse(raw);
      return {
        accumulatedMs: Math.max(0, Number(parsed && parsed.accumulatedMs) || 0),
        running: Boolean(parsed && parsed.running && typeof parsed.startedAt === 'number'),
        startedAt: parsed && typeof parsed.startedAt === 'number' ? parsed.startedAt : null,
      };
    } catch {
      return { accumulatedMs: 0, running: false, startedAt: null };
    }
  }

  function saveWorkoutTimerState() {
    try {
      localStorage.setItem(TIMER_STORAGE_KEY, JSON.stringify(workoutTimer));
    } catch {
      // Ignore storage quota errors
    }
  }

  let nowRef = new Date();
  let state = loadState(nowRef);
  let plansProgress = loadPlansProgress(nowRef);
  let workoutTimer = loadWorkoutTimerState();
  let viewYear = nowRef.getFullYear();
  let viewMonth = nowRef.getMonth(); // 0-11
  let activeTab = 'home'; // 'home' | 'plans' | 'records'
  let activePlanId = null; // null (picker view) | 'plan23' | 'plan4'
  let activeSessionId = null;
  const exerciseConverters = {}; // { [rowKey]: { kg: string, lb: string } }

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
  const panelRecordsEl = document.getElementById('panel-records');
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

  const recordsContentEl = document.getElementById('records-content');
  const recordsTotalExercisesEl = document.getElementById('records-total-exercises');
  const recordsOverallMaxEl = document.getElementById('records-overall-max');
  const btnDeleteAllRecordsEl = document.getElementById('btn-delete-all-records');

  const introSplashEl = document.getElementById('intro-splash');

  const completionModalEl = document.getElementById('completion-modal');
  const completionModalDurationEl = document.getElementById('completion-modal-duration');
  const completionModalDescEl = document.getElementById('completion-modal-desc');
  const fireworksCanvasEl = document.getElementById('fireworks-canvas');
  const btnCloseModalEl = document.getElementById('btn-close-modal');
  const btnModalConfirmEl = document.getElementById('btn-modal-confirm');

  const btnOpenSettingsEl = document.getElementById('btn-open-settings');
  const settingsModalEl = document.getElementById('settings-modal');
  const btnCloseSettingsEl = document.getElementById('btn-close-settings');
  const settingsDataSummaryEl = document.getElementById('settings-data-summary');
  const btnExportBackupEl = document.getElementById('btn-export-backup');
  const btnImportBackupEl = document.getElementById('btn-import-backup');
  const inputImportBackupEl = document.getElementById('input-import-backup');
  const settingsStatusMsgEl = document.getElementById('settings-status-msg');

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
    const panels = {
      home: panelHomeEl,
      plans: panelPlansEl,
      records: panelRecordsEl,
    };

    Object.entries(panels).forEach(([key, el]) => {
      const isActive = key === tabName;
      el.hidden = !isActive;
      el.classList.toggle('is-active', isActive);
    });

    navTabButtons.forEach((btn) => {
      const isActive = btn.dataset.tab === tabName;
      btn.classList.toggle('is-active', isActive);
      btn.setAttribute('aria-selected', String(isActive));
    });

    if (tabName === 'plans') {
      renderPlansTab();
    } else if (tabName === 'records') {
      renderRecordsTab();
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

  // ==================== COMPACT WORKOUT DURATION TIMER ====================
  function getWorkoutTimerElapsedMs() {
    if (workoutTimer.running && typeof workoutTimer.startedAt === 'number') {
      return Math.max(0, workoutTimer.accumulatedMs + (Date.now() - workoutTimer.startedAt));
    }
    return Math.max(0, workoutTimer.accumulatedMs);
  }

  function formatHHMMSS(ms) {
    const totalSec = Math.floor(Math.max(0, ms) / 1000);
    const hrs = Math.floor(totalSec / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    return `${pad2(hrs)}:${pad2(mins)}:${pad2(secs)}`;
  }

  function formatDurationZh(ms) {
    const totalSec = Math.floor(Math.max(0, ms) / 1000);
    const hrs = Math.floor(totalSec / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    if (hrs > 0) {
      return `${hrs} 小時 ${pad2(mins)} 分 ${pad2(secs)} 秒`;
    }
    return `${pad2(mins)} 分 ${pad2(secs)} 秒`;
  }

  function renderWorkoutTimer() {
    const timerBarEl = document.getElementById('workout-timer-section');
    const displayEl = document.getElementById('workout-timer-display');
    const toggleBtnEl = document.getElementById('btn-workout-timer-toggle');
    if (!displayEl || !toggleBtnEl) return;

    const elapsedMs = getWorkoutTimerElapsedMs();
    displayEl.textContent = formatHHMMSS(elapsedMs);

    if (timerBarEl) {
      timerBarEl.classList.toggle('is-running', workoutTimer.running);
    }

    toggleBtnEl.classList.toggle('is-running', workoutTimer.running);
    toggleBtnEl.textContent = workoutTimer.running
      ? '暫停'
      : elapsedMs > 0
        ? '繼續'
        : '開始';
  }

  function toggleWorkoutTimer() {
    if (workoutTimer.running) {
      workoutTimer.accumulatedMs = getWorkoutTimerElapsedMs();
      workoutTimer.running = false;
      workoutTimer.startedAt = null;
    } else {
      workoutTimer.running = true;
      workoutTimer.startedAt = Date.now();
    }
    saveWorkoutTimerState();
    renderWorkoutTimer();
  }

  function pauseWorkoutTimer() {
    if (!workoutTimer.running) return;
    workoutTimer.accumulatedMs = getWorkoutTimerElapsedMs();
    workoutTimer.running = false;
    workoutTimer.startedAt = null;
    saveWorkoutTimerState();
    renderWorkoutTimer();
  }

  function resetWorkoutTimer() {
    workoutTimer.accumulatedMs = 0;
    workoutTimer.running = false;
    workoutTimer.startedAt = null;
    saveWorkoutTimerState();
    renderWorkoutTimer();
    showToast('訓練時間計時器已重設為 00:00:00');
  }

  // ==================== WEIGHT RECORDS & COMPLETION HELPERS ====================
  function commitSessionWeightsToHistory(session, now = new Date()) {
    const todayStr = formatDateKey(now);
    let committedAny = false;

    session.exercises.forEach((ex, exIdx) => {
      const subItems = getExerciseSubItems(ex, session.id, exIdx);
      subItems.forEach((sub) => {
        const validWeights = [];
        for (let sIdx = 0; sIdx < sub.setCount; sIdx += 1) {
          const slotKey = `${sub.slotPrefix}-${sIdx}`;
          const parsed = parseValidWeight(plansProgress.currentWeights[slotKey]);
          if (parsed !== null) {
            if (!Object.prototype.hasOwnProperty.call(plansProgress.preTodayLastWeights, slotKey)) {
              const prev = plansProgress.lastWeights[slotKey];
              plansProgress.preTodayLastWeights[slotKey] =
                prev !== undefined && prev !== null && prev !== '' ? prev : null;
            }
            plansProgress.lastWeights[slotKey] = parsed;
            plansProgress.committedSnapshots[slotKey] = parsed;
            validWeights.push(parsed);
            committedAny = true;
          }
        }

        if (validWeights.length > 0) {
          if (!plansProgress.exerciseLogs[sub.name] || !Array.isArray(plansProgress.exerciseLogs[sub.name].entries)) {
            plansProgress.exerciseLogs[sub.name] = { entries: [] };
          }
          const entries = plansProgress.exerciseLogs[sub.name].entries;
          const existingIdx = entries.findIndex(
            (entry) => entry.date === todayStr && entry.sessionId === session.id
          );
          const newEntry = {
            date: todayStr,
            sessionId: session.id,
            unit: sub.unit,
            weights: validWeights,
          };
          if (existingIdx >= 0) {
            entries[existingIdx] = newEntry;
          } else {
            entries.push(newEntry);
          }
        }
      });
    });

    if (committedAny) {
      savePlansProgress();
    }
    return committedAny;
  }

  function removeTodayRecordsOnly(now = new Date()) {
    const todayStr = formatDateKey(now);
    let removedAny = false;

    Object.keys(plansProgress.exerciseLogs || {}).forEach((name) => {
      const log = plansProgress.exerciseLogs[name];
      if (!log || !Array.isArray(log.entries)) return;
      const beforeLen = log.entries.length;
      const kept = log.entries.filter((entry) => entry.date !== todayStr);
      if (kept.length !== beforeLen) {
        removedAny = true;
      }
      if (kept.length === 0) {
        delete plansProgress.exerciseLogs[name];
      } else {
        log.entries = kept;
      }
    });

    return removedAny;
  }

  function cancelTodayHomeCheckin(now = new Date()) {
    ensureCurrentWeekUpToDate(now);
    const todayKey = formatDateKey(now);
    let canceled = false;

    if (state.weeklyTrained.includes(todayKey)) {
      state.weeklyTrained = state.weeklyTrained.filter((k) => k !== todayKey);
      canceled = true;
    }
    if (state.historyTrained[todayKey]) {
      delete state.historyTrained[todayKey];
      canceled = true;
    }
    if (canceled) {
      saveState(state);
    }
    return canceled;
  }

  function resetSessionRound(session, silent = false) {
    const now = new Date();
    ensureCurrentWeekUpToDate(now);

    // 1. Clear current session inputs and restore pre-today lastWeights snapshot
    session.exercises.forEach((ex, exIdx) => {
      const subItems = getExerciseSubItems(ex, session.id, exIdx);
      subItems.forEach((sub) => {
        for (let sIdx = 0; sIdx < sub.setCount; sIdx += 1) {
          const slotKey = `${sub.slotPrefix}-${sIdx}`;
          delete plansProgress.currentWeights[slotKey];
          delete plansProgress.committedSnapshots[slotKey];
          if (Object.prototype.hasOwnProperty.call(plansProgress.preTodayLastWeights, slotKey)) {
            const prevVal = plansProgress.preTodayLastWeights[slotKey];
            if (prevVal === null || prevVal === undefined) {
              delete plansProgress.lastWeights[slotKey];
            } else {
              plansProgress.lastWeights[slotKey] = prevVal;
            }
            delete plansProgress.preTodayLastWeights[slotKey];
          }
        }
      });
    });

    // 2. Delete ONLY today's entries in「紀錄」(preserving all previous days' data)
    removeTodayRecordsOnly(now);
    savePlansProgress();

    // 3. Cancel today's check-in on「主頁」
    cancelTodayHomeCheckin(now);

    renderAll(now);
    if (!silent) {
      showToast(`已清空【${session.code}】本輪重量，並移除今日紀錄與主頁今日打卡`);
    }
  }

  function syncTodayHomeCheckin(now) {
    ensureCurrentWeekUpToDate(now);
    const todayKey = formatDateKey(now);
    if (!state.weeklyTrained.includes(todayKey)) {
      state.weeklyTrained = [...state.weeklyTrained, todayKey].sort();
      state.historyTrained[todayKey] = true;
      saveState(state);
      return true;
    }
    return false;
  }

  function completeSession(session) {
    const now = new Date();
    ensureCurrentWeekUpToDate(now);
    pauseWorkoutTimer();
    const elapsedMs = getWorkoutTimerElapsedMs();
    commitSessionWeightsToHistory(session, now);
    syncTodayHomeCheckin(now);
    renderAll(now);
    openCompletionModal(session, elapsedMs);
  }

  // ==================== FULL-PAGE FIREWORKS EFFECT ====================
  const FIREWORK_COLORS = [
    '#ff8ab5',
    '#f29fbb',
    '#8bc5f5',
    '#63aee9',
    '#ffd166',
    '#ffe599',
    '#c7b4ff',
    '#ffffff',
  ];

  let fireworksRafId = null;
  let fireworksIntervalId = null;
  let fireworkParticles = [];
  let fireworkRockets = [];

  function resizeFireworksCanvas() {
    if (!fireworksCanvasEl) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    fireworksCanvasEl.width = Math.floor(window.innerWidth * dpr);
    fireworksCanvasEl.height = Math.floor(window.innerHeight * dpr);
    const ctx = fireworksCanvasEl.getContext('2d');
    if (ctx) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }

  function spawnFireworkBurst(x, y) {
    const baseColor = FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)];
    const accentColor = FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)];
    const count = 46 + Math.floor(Math.random() * 20);

    for (let i = 0; i < count; i += 1) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14;
      const speed = 1.9 + Math.random() * 4.6;
      fireworkParticles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: 1.8 + Math.random() * 2.4,
        alpha: 1,
        decay: 0.011 + Math.random() * 0.012,
        color: i % 3 === 0 ? accentColor : baseColor,
        twinkle: Math.random() > 0.55,
      });
    }
  }

  function launchFireworkRocket() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const startX = w * (0.12 + Math.random() * 0.76);
    const targetY = h * (0.12 + Math.random() * 0.44);
    fireworkRockets.push({
      x: startX,
      y: h + 10,
      vx: (Math.random() - 0.5) * 1.4,
      vy: -(9.5 + Math.random() * 3.5),
      targetY,
      color: FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)],
    });
  }

  function stepFireworks() {
    if (!fireworksCanvasEl || completionModalEl.hidden) {
      stopFireworks();
      return;
    }
    const ctx = fireworksCanvasEl.getContext('2d');
    if (!ctx) return;

    const w = window.innerWidth;
    const h = window.innerHeight;

    // Gentle clear with soft trail fade
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'lighter';

    // Update ascending rockets
    for (let i = fireworkRockets.length - 1; i >= 0; i -= 1) {
      const r = fireworkRockets[i];
      r.x += r.vx;
      r.y += r.vy;
      r.vy += 0.09;

      ctx.beginPath();
      ctx.arc(r.x, r.y, 2.8, 0, Math.PI * 2);
      ctx.fillStyle = r.color;
      ctx.fill();

      if (r.y <= r.targetY || r.vy >= -1.2) {
        spawnFireworkBurst(r.x, r.y);
        fireworkRockets.splice(i, 1);
      }
    }

    // Update burst particles
    for (let i = fireworkParticles.length - 1; i >= 0; i -= 1) {
      const p = fireworkParticles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.975;
      p.vy = p.vy * 0.975 + 0.065; // soft gravity
      p.alpha -= p.decay;

      if (p.alpha <= 0) {
        fireworkParticles.splice(i, 1);
        continue;
      }

      const flicker = p.twinkle ? 0.65 + Math.random() * 0.35 : 1;
      ctx.globalAlpha = Math.max(0, p.alpha * flicker);
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.fill();
    }

    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    fireworksRafId = requestAnimationFrame(stepFireworks);
  }

  function startFireworks() {
    if (!fireworksCanvasEl) return;
    stopFireworks();
    resizeFireworksCanvas();
    const w = window.innerWidth;
    const h = window.innerHeight;

    // Immediate opening celebratory bursts across the viewport
    spawnFireworkBurst(w * 0.24, h * 0.26);
    setTimeout(() => {
      if (!completionModalEl.hidden) spawnFireworkBurst(w * 0.76, h * 0.24);
    }, 180);
    setTimeout(() => {
      if (!completionModalEl.hidden) spawnFireworkBurst(w * 0.5, h * 0.18);
    }, 360);

    fireworksIntervalId = setInterval(() => {
      if (completionModalEl.hidden) {
        stopFireworks();
        return;
      }
      launchFireworkRocket();
      if (Math.random() > 0.45) {
        setTimeout(() => {
          if (!completionModalEl.hidden) launchFireworkRocket();
        }, 220);
      }
    }, 620);

    fireworksRafId = requestAnimationFrame(stepFireworks);
  }

  function stopFireworks() {
    if (fireworksRafId) {
      cancelAnimationFrame(fireworksRafId);
      fireworksRafId = null;
    }
    if (fireworksIntervalId) {
      clearInterval(fireworksIntervalId);
      fireworksIntervalId = null;
    }
    fireworkParticles = [];
    fireworkRockets = [];
    if (fireworksCanvasEl) {
      const ctx = fireworksCanvasEl.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, fireworksCanvasEl.width, fireworksCanvasEl.height);
      }
    }
  }

  function openCompletionModal(session, elapsedMs = getWorkoutTimerElapsedMs()) {
    if (completionModalDurationEl) {
      completionModalDurationEl.textContent = `本次訓練時間：${formatDurationZh(elapsedMs)}（${formatHHMMSS(elapsedMs)}）`;
    }
    completionModalDescEl.textContent = `已完成【${session.code}】${session.title}，已同步今日主頁打卡並將訓練數據記錄至「紀錄」分頁！`;
    completionModalEl.hidden = false;
    startFireworks();
    btnModalConfirmEl.focus();
  }

  function closeCompletionModal() {
    completionModalEl.hidden = true;
    stopFireworks();
  }

  // ==================== SETTINGS MODAL & BACKUP EXPORT / IMPORT ====================
  function setSettingsStatus(message, type = 'success') {
    if (!settingsStatusMsgEl) return;
    if (!message) {
      settingsStatusMsgEl.hidden = true;
      settingsStatusMsgEl.textContent = '';
      settingsStatusMsgEl.classList.remove('is-success', 'is-error');
      return;
    }
    settingsStatusMsgEl.textContent = message;
    settingsStatusMsgEl.classList.remove('is-success', 'is-error');
    settingsStatusMsgEl.classList.add(type === 'error' ? 'is-error' : 'is-success');
    settingsStatusMsgEl.hidden = false;
  }

  function countLocalSummary() {
    const trainedDates = new Set();
    if (state && state.historyTrained && typeof state.historyTrained === 'object') {
      Object.entries(state.historyTrained).forEach(([k, v]) => {
        if (v) trainedDates.add(k);
      });
    }
    if (state && Array.isArray(state.weeklyTrained)) {
      state.weeklyTrained.forEach((k) => {
        if (typeof k === 'string') trainedDates.add(k);
      });
    }
    const loggedExercises = Object.keys((plansProgress && plansProgress.exerciseLogs) || {}).length;
    const savedWeights = Object.keys((plansProgress && plansProgress.lastWeights) || {}).length;
    const reachedMilestones = Object.keys((plansProgress && plansProgress.milestones) || {}).length;
    return {
      trainedDays: trainedDates.size,
      loggedExercises,
      savedWeights,
      reachedMilestones,
      hasAny: trainedDates.size > 0 || loggedExercises > 0 || savedWeights > 0 || reachedMilestones > 0,
    };
  }

  function updateSettingsSummary() {
    if (!settingsDataSummaryEl) return;
    const summary = countLocalSummary();
    settingsDataSummaryEl.textContent = `目前本機紀錄：已打卡 ${summary.trainedDays} 天 · 已紀錄 ${summary.loggedExercises} 項動作`;
  }

  function openSettingsModal() {
    if (!settingsModalEl) return;
    ensureCurrentWeekUpToDate(new Date());
    updateSettingsSummary();
    setSettingsStatus('');
    settingsModalEl.hidden = false;
    if (btnExportBackupEl) btnExportBackupEl.focus();
  }

  function closeSettingsModal() {
    if (!settingsModalEl) return;
    settingsModalEl.hidden = true;
    if (btnOpenSettingsEl) btnOpenSettingsEl.focus();
  }

  function buildBackupPayload(now = new Date()) {
    return {
      app: 'mFit',
      schemaVersion: 1,
      exportedAt: now.toISOString(),
      data: {
        trainingState: {
          weekKey: state.weekKey,
          weeklyTrained: Array.isArray(state.weeklyTrained) ? [...state.weeklyTrained] : [],
          historyTrained: state.historyTrained && typeof state.historyTrained === 'object' ? { ...state.historyTrained } : {},
        },
        plansProgress: {
          lastActiveDate: plansProgress.lastActiveDate,
          checked: {},
          milestones: plansProgress.milestones && typeof plansProgress.milestones === 'object' ? { ...plansProgress.milestones } : {},
          currentWeights: plansProgress.currentWeights && typeof plansProgress.currentWeights === 'object' ? { ...plansProgress.currentWeights } : {},
          lastWeights: plansProgress.lastWeights && typeof plansProgress.lastWeights === 'object' ? { ...plansProgress.lastWeights } : {},
          preTodayLastWeights: plansProgress.preTodayLastWeights && typeof plansProgress.preTodayLastWeights === 'object' ? { ...plansProgress.preTodayLastWeights } : {},
          exerciseLogs: plansProgress.exerciseLogs && typeof plansProgress.exerciseLogs === 'object' ? plansProgress.exerciseLogs : {},
          committedSnapshots: plansProgress.committedSnapshots && typeof plansProgress.committedSnapshots === 'object' ? { ...plansProgress.committedSnapshots } : {},
        },
        workoutTimer: {
          accumulatedMs: getWorkoutTimerElapsedMs(now.getTime()),
          running: false,
          startedAt: null,
        },
      },
    };
  }

  function exportBackupFile() {
    const now = new Date();
    ensureCurrentWeekUpToDate(now);
    const payload = buildBackupPayload(now);
    const fileName = `mfit-backup-${formatDateKey(now)}.json`;
    const jsonText = JSON.stringify(payload, null, 2);
    const blob = new Blob([jsonText], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);

    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = fileName;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);

    setSettingsStatus(`已匯出備份檔：${fileName}`, 'success');
    showToast('已匯出 mFit 備份檔');
  }

  function parseMaybeJsonObject(val) {
    if (val && typeof val === 'object' && !Array.isArray(val)) return val;
    if (typeof val === 'string') {
      try {
        const parsed = JSON.parse(val);
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) return parsed;
      } catch {
        return null;
      }
    }
    return null;
  }

  function parseBackupPayload(rawText) {
    let parsed;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      throw new Error('檔案不是有效的 JSON 格式，請選擇由 mFit 匯出的備份檔。');
    }

    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      throw new Error('備份檔格式不正確，請確認選擇的是 mFit 備份檔。');
    }

    let trainingState = null;
    let plansData = null;
    let timerData = null;

    if (parsed.app === 'mFit' && parsed.data && typeof parsed.data === 'object') {
      trainingState = parseMaybeJsonObject(parsed.data.trainingState);
      plansData = parseMaybeJsonObject(parsed.data.plansProgress);
      timerData = parseMaybeJsonObject(parsed.data.workoutTimer);
    } else if (
      Object.prototype.hasOwnProperty.call(parsed, STORAGE_KEY) ||
      Object.prototype.hasOwnProperty.call(parsed, PLANS_STORAGE_KEY)
    ) {
      trainingState = parseMaybeJsonObject(parsed[STORAGE_KEY]);
      plansData = parseMaybeJsonObject(parsed[PLANS_STORAGE_KEY]);
      timerData = parseMaybeJsonObject(parsed[TIMER_STORAGE_KEY]);
    } else {
      throw new Error('這不是 mFit 的備份檔案，無法匯入。');
    }

    if (!trainingState && !plansData) {
      throw new Error('備份檔中沒有找到有效的訓練紀錄資料。');
    }

    return {
      trainingState,
      plansProgress: plansData,
      workoutTimer: timerData,
      exportedAt: typeof parsed.exportedAt === 'string' ? parsed.exportedAt : null,
    };
  }

  function formatBackupTimestampZh(isoStr) {
    if (!isoStr) return '';
    const dt = new Date(isoStr);
    if (Number.isNaN(dt.getTime())) return '';
    const pad = (n) => String(n).padStart(2, '0');
    return `${dt.getFullYear()}/${pad(dt.getMonth() + 1)}/${pad(dt.getDate())} ${pad(dt.getHours())}:${pad(dt.getMinutes())}`;
  }

  function importBackupFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const rawText = typeof reader.result === 'string' ? reader.result : '';
        const backup = parseBackupPayload(rawText);
        const currentSummary = countLocalSummary();
        const backupTimeLabel = formatBackupTimestampZh(backup.exportedAt);
        const timeHint = backupTimeLabel ? `\n備份時間：${backupTimeLabel}` : '';

        if (currentSummary.hasAny) {
          const ok = window.confirm(
            `確定要匯入這個備份檔嗎？\n這將會覆蓋目前裝置上的打卡與訓練紀錄。${timeHint}`
          );
          if (!ok) {
            setSettingsStatus('已取消匯入，保留原本的本機紀錄。', 'success');
            return;
          }
        }

        const now = new Date();

        if (backup.trainingState) {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(backup.trainingState));
        } else {
          localStorage.removeItem(STORAGE_KEY);
        }

        if (backup.plansProgress) {
          localStorage.setItem(PLANS_STORAGE_KEY, JSON.stringify(backup.plansProgress));
        } else {
          localStorage.removeItem(PLANS_STORAGE_KEY);
        }

        if (backup.workoutTimer) {
          const safeTimer = {
            accumulatedMs: Math.max(0, Number(backup.workoutTimer.accumulatedMs) || 0),
            running: false,
            startedAt: null,
          };
          localStorage.setItem(TIMER_STORAGE_KEY, JSON.stringify(safeTimer));
        } else {
          localStorage.removeItem(TIMER_STORAGE_KEY);
        }

        state = loadState(now);
        plansProgress = loadPlansProgress(now);
        workoutTimer = loadWorkoutTimerState();
        nowRef = now;
        lastSeenDateKey = formatDateKey(now);

        renderAll(now);
        updateSettingsSummary();
        setSettingsStatus('已成功匯入備份並還原所有紀錄！', 'success');
        showToast('備份匯入成功，紀錄已更新');
      } catch (err) {
        const msg = err && err.message ? err.message : '匯入失敗，請確認備份檔案是否完整。';
        setSettingsStatus(msg, 'error');
        showToast('備份匯入失敗');
      }
    };
    reader.onerror = () => {
      setSettingsStatus('讀取檔案時發生錯誤，請重新嘗試。', 'error');
      showToast('無法讀取選擇的檔案');
    };
    reader.readAsText(file, 'utf-8');
  }

  /**
   * Computes aggregated min/max records across all exercises recorded via「完成課表」.
   */
  function computeExerciseWeightRecords() {
    const map = new Map();

    function addSample(name, weight, dateStr, unit) {
      if (weight === null) return;
      const cleanUnit = getCanonicalUnitForExerciseName(name, unit);
      if (!map.has(name)) {
        map.set(name, {
          name,
          unit: cleanUnit,
          min: weight,
          max: weight,
          count: 1,
          lastDate: dateStr || '',
        });
      } else {
        const entry = map.get(name);
        if (weight < entry.min) entry.min = weight;
        if (weight > entry.max) entry.max = weight;
        entry.count += 1;
        entry.unit = cleanUnit;
        if (dateStr && (!entry.lastDate || dateStr > entry.lastDate)) {
          entry.lastDate = dateStr;
        }
      }
    }

    Object.entries(plansProgress.exerciseLogs || {}).forEach(([name, log]) => {
      if (!log || !Array.isArray(log.entries)) return;
      log.entries.forEach((entry) => {
        if (!entry || !Array.isArray(entry.weights)) return;
        entry.weights.forEach((w) => {
          const parsed = parseValidWeight(w);
          if (parsed !== null) {
            addSample(name, parsed, entry.date || '', entry.unit || 'kg');
          }
        });
      });
    });

    const unitOrder = { kg: 0, 下: 1, s: 2 };
    return Array.from(map.values()).sort((a, b) => {
      const orderDiff = (unitOrder[a.unit] ?? 3) - (unitOrder[b.unit] ?? 3);
      if (orderDiff !== 0) return orderDiff;
      return b.max - a.max || a.name.localeCompare(b.name, 'zh-Hant');
    });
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
        ? '點擊上方日曆或完成課表打卡，每週一凌晨 12:00 自動歸零重算'
        : `本週（${formatSlashMD(weekStart)}–${formatSlashMD(weekEnd)}）已累積完成 ${count} 天訓練，每週一凌晨 12:00 自動歸零重算`;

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

  // ==================== KG <-> LB UNIT CONVERTER COMPONENT ====================
  function createUnitConverterBar(rowKey, exerciseName = '') {
    if (!exerciseConverters[rowKey]) {
      exerciseConverters[rowKey] = { kg: '', lb: '' };
    }
    const convState = exerciseConverters[rowKey];

    const bar = document.createElement('div');
    bar.className = 'unit-converter-bar ex-converter-bar';
    bar.dataset.converterRow = rowKey;
    bar.setAttribute(
      'aria-label',
      exerciseName ? `${exerciseName} 公斤與磅數單位轉換器` : '公斤與磅數單位轉換工具'
    );

    bar.innerHTML = `
      <div class="converter-label-group">
        <span>單位換算</span>
      </div>
      <div class="converter-controls">
        <label class="conv-field">
          <input type="number" inputmode="decimal" step="0.5" min="0" class="conv-kg-input" placeholder="0" aria-label="${exerciseName ? `${exerciseName} 公斤數值` : '公斤數值'}" />
          <span class="conv-unit">kg</span>
        </label>
        <span class="conv-swap-icon" aria-hidden="true">⇄</span>
        <label class="conv-field">
          <input type="number" inputmode="decimal" step="0.5" min="0" class="conv-lb-input" placeholder="0" aria-label="${exerciseName ? `${exerciseName} 磅數數值` : '磅數數值'}" />
          <span class="conv-unit">lb</span>
        </label>
        <button type="button" class="conv-clear-btn">清除</button>
      </div>
    `;

    const kgInput = bar.querySelector('.conv-kg-input');
    const lbInput = bar.querySelector('.conv-lb-input');
    const clearBtn = bar.querySelector('.conv-clear-btn');

    kgInput.value = convState.kg;
    lbInput.value = convState.lb;

    kgInput.addEventListener('input', () => {
      convState.kg = kgInput.value;
      const val = parseValidWeight(kgInput.value);
      if (val === null) {
        convState.lb = '';
        lbInput.value = '';
      } else {
        convState.lb = formatWeightNumber(val * KG_TO_LB);
        lbInput.value = convState.lb;
      }
    });

    lbInput.addEventListener('input', () => {
      convState.lb = lbInput.value;
      const val = parseValidWeight(lbInput.value);
      if (val === null) {
        convState.kg = '';
        kgInput.value = '';
      } else {
        convState.kg = formatWeightNumber(val / KG_TO_LB);
        kgInput.value = convState.kg;
      }
    });

    clearBtn.addEventListener('click', () => {
      convState.kg = '';
      convState.lb = '';
      kgInput.value = '';
      lbInput.value = '';
    });

    return bar;
  }

  function createMiniWorkoutTimerBar() {
    const bar = document.createElement('div');
    bar.className = 'mini-timer-bar';
    bar.id = 'workout-timer-section';
    bar.setAttribute('aria-label', '訓練時間計時器');
    bar.innerHTML = `
      <span class="mini-timer-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2"/><path d="M9 2h6"/></svg>
      </span>
      <span class="mini-timer-clock" id="workout-timer-display" aria-live="off">00:00:00</span>
      <button type="button" class="mini-timer-toggle-btn" id="btn-workout-timer-toggle">開始</button>
      <button type="button" class="mini-timer-reset-btn" id="btn-workout-timer-reset">重設</button>
    `;

    const toggleBtn = bar.querySelector('#btn-workout-timer-toggle');
    const resetBtn = bar.querySelector('#btn-workout-timer-reset');
    toggleBtn.addEventListener('click', toggleWorkoutTimer);
    resetBtn.addEventListener('click', resetWorkoutTimer);

    return bar;
  }

  function buildExerciseGuideUrl(exerciseName) {
    const query = `${String(exerciseName || '').trim()} 如何做`;
    return `https://www.google.com/search?q=${encodeURIComponent(query)}`;
  }

  function createExerciseGuideLink(exerciseName, className) {
    const link = document.createElement('a');
    link.className = `${className} exercise-guide-link`;
    link.href = buildExerciseGuideUrl(exerciseName);
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.title = `在 Google 搜尋「${exerciseName} 如何做」動作講解`;

    const labelSpan = document.createElement('span');
    labelSpan.textContent = exerciseName;

    const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    icon.setAttribute('viewBox', '0 0 24 24');
    icon.setAttribute('width', '13');
    icon.setAttribute('height', '13');
    icon.setAttribute('fill', 'none');
    icon.setAttribute('stroke', 'currentColor');
    icon.setAttribute('stroke-width', '2.2');
    icon.setAttribute('stroke-linecap', 'round');
    icon.setAttribute('stroke-linejoin', 'round');
    icon.setAttribute('aria-hidden', 'true');
    icon.classList.add('exercise-guide-icon');
    icon.innerHTML = '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>';

    link.append(labelSpan, icon);
    return link;
  }

  // ==================== WORKOUT PLANS TAB RENDERING ====================
  function openPlan(planId) {
    if (!WORKOUT_PLANS[planId]) return;
    activePlanId = planId;
    activeSessionId = WORKOUT_PLANS[planId].sessions[0].id;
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
    const currentSession =
      plan.sessions.find((s) => s.id === activeSessionId) || plan.sessions[0];
    activeSessionId = currentSession.id;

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

    // Session selector buttons + centered compact workout timer row below the buttons
    planDayFilterEl.innerHTML = '';
    planDayFilterEl.classList.toggle('is-compact-tabs', plan.sessions.length >= 4);
    plan.sessions.forEach((session) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `day-filter-btn${activeSessionId === session.id ? ' is-active' : ''}`;
      btn.textContent = `【${session.code}】${session.title}`;
      btn.setAttribute('aria-pressed', String(activeSessionId === session.id));
      btn.addEventListener('click', () => {
        activeSessionId = session.id;
        renderPlansTab();
      });
      planDayFilterEl.appendChild(btn);
    });
    const timerRow = document.createElement('div');
    timerRow.className = 'plan-timer-row';
    timerRow.appendChild(createMiniWorkoutTimerBar());
    planDayFilterEl.appendChild(timerRow);

    // Render the active session card
    planDaysListEl.innerHTML = '';
    const session = currentSession;
    const card = document.createElement('article');
    card.className = 'surface session-card';

    const head = document.createElement('div');
    head.className = 'session-head';

    const titleWrap = document.createElement('div');
    titleWrap.className = 'session-title-wrap';
    titleWrap.innerHTML = `
      <span class="session-code ${session.accent}">【${session.code}】</span>
      <h3 class="session-title">${session.title}</h3>
    `;

    head.append(titleWrap);

    const ul = document.createElement('ul');
    ul.className = 'exercise-list';

    session.exercises.forEach((ex, idx) => {
      const subItems = getExerciseSubItems(ex, session.id, idx);
      const hasKgUnit = subItems.some((sub) => sub.unit === 'kg');

      const li = document.createElement('li');
      li.className = 'exercise-row';

      const body = document.createElement('div');
      body.className = 'ex-body';

      const top = document.createElement('div');
      top.className = 'ex-top';

      const nameGroup = document.createElement('div');
      nameGroup.className = 'ex-name-group';

      const numSpan = document.createElement('span');
      numSpan.className = 'ex-num';
      numSpan.textContent = `${idx + 1}.`;
      nameGroup.append(numSpan, createExerciseGuideLink(ex.name, 'exercise-name'));

      if (ex.core) {
        const coreTag = document.createElement('span');
        coreTag.className = 'ex-core-tag';
        coreTag.textContent = '力量精華';
        nameGroup.appendChild(coreTag);
      }

      const topRight = document.createElement('div');
      topRight.className = 'ex-top-right';

      if (hasKgUnit) {
        topRight.appendChild(createUnitConverterBar(`${session.id}-${idx}`, ex.name));
      }

      const setsBadge = document.createElement('span');
      setsBadge.className = 'ex-prescription';
      setsBadge.textContent = ex.sets;
      topRight.appendChild(setsBadge);

      top.append(nameGroup, topRight);
      body.appendChild(top);

      if (ex.note) {
        const noteEl = document.createElement('p');
        noteEl.className = 'ex-note';
        noteEl.textContent = ex.note;
        body.appendChild(noteEl);
      }

      // Build set input grid for a single item or each sub-item in A + B exercises
      function buildSetsGrid(subItem) {
        const setsSection = document.createElement('div');
        setsSection.className = 'sets-section';

        const setsGrid = document.createElement('div');
        setsGrid.className = 'sets-grid';
        const metricLabel =
          subItem.unit === 's' ? '秒數' : subItem.unit === '下' ? '次數' : '重量';
        const metricAriaUnit =
          subItem.unit === 's' ? '秒數（s）' : subItem.unit === '下' ? '次數（下）' : '重量（公斤）';

        setsGrid.setAttribute('aria-label', `${subItem.name} 每組訓練${metricLabel}`);

        const slotInputs = [];
        const slotElements = [];

        for (let sIdx = 0; sIdx < subItem.setCount; sIdx += 1) {
          const slotKey = `${subItem.slotPrefix}-${sIdx}`;
          const curVal = plansProgress.currentWeights[slotKey] ?? '';
          const lastVal = plansProgress.lastWeights[slotKey];
          const hasLast = lastVal !== undefined && lastVal !== null && lastVal !== '';

          const slot = document.createElement('label');
          slot.className = 'set-slot';

          const setLabel = document.createElement('span');
          setLabel.className = 'set-slot-label';
          setLabel.textContent = `第${sIdx + 1}組`;

          const input = document.createElement('input');
          input.type = 'number';
          input.inputMode = 'decimal';
          input.step = subItem.unit === 'kg' ? '0.5' : '1';
          input.min = '0';
          input.placeholder = '—';
          input.className = 'set-weight-input';
          input.value = curVal;
          input.dataset.slotKey = slotKey;
          input.setAttribute(
            'aria-label',
            `${subItem.name} 第 ${sIdx + 1} 組${metricAriaUnit}`
          );
          input.addEventListener('input', () => {
            const valStr = input.value.trim();
            delete plansProgress.committedSnapshots[slotKey];
            if (valStr === '') {
              delete plansProgress.currentWeights[slotKey];
            } else {
              plansProgress.currentWeights[slotKey] = valStr;
            }
            savePlansProgress();
          });

          const unitSpan = document.createElement('span');
          unitSpan.className = 'set-unit-kg';
          unitSpan.textContent = subItem.unit;

          const lastSpan = document.createElement('span');
          lastSpan.className = `set-last-weight${hasLast ? '' : ' is-empty'}`;
          lastSpan.textContent = hasLast
            ? `上次 ${formatWeightNumber(lastVal)} ${subItem.unit}`
            : '上次 —';

          slot.append(setLabel, input, unitSpan, lastSpan);
          setsGrid.appendChild(slot);
          slotInputs.push(input);
          slotElements.push(slot);
        }

        if (subItem.setCount > 1) {
          const setsToolbar = document.createElement('div');
          setsToolbar.className = 'sets-toolbar';

          const sameWeightBtn = document.createElement('button');
          sameWeightBtn.type = 'button';
          sameWeightBtn.className = 'same-weight-btn';
          sameWeightBtn.dataset.slotPrefix = subItem.slotPrefix;
          sameWeightBtn.setAttribute(
            'aria-label',
            `將 ${subItem.name} 第 1 組的數字自動填入以下空白組數`
          );
          sameWeightBtn.title = '將第 1 組的數字自動填入以下組數的空白欄位';
          sameWeightBtn.innerHTML =
            '<svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="7 13 12 18 17 13"/><polyline points="7 6 12 11 17 6"/></svg><span>同重量</span>';

          sameWeightBtn.addEventListener('click', () => {
            const firstInput = slotInputs[0];
            const firstRaw = firstInput ? firstInput.value.trim() : '';
            if (firstRaw === '' || parseValidWeight(firstRaw) === null) {
              showToast('請先在第 1 組輸入數字');
              if (firstInput) firstInput.focus();
              return;
            }

            let filledCount = 0;
            for (let sIdx = 1; sIdx < subItem.setCount; sIdx += 1) {
              const targetInput = slotInputs[sIdx];
              if (!targetInput || targetInput.value.trim() !== '') continue;

              const targetSlotKey = `${subItem.slotPrefix}-${sIdx}`;
              targetInput.value = firstRaw;
              delete plansProgress.committedSnapshots[targetSlotKey];
              plansProgress.currentWeights[targetSlotKey] = firstRaw;
              filledCount += 1;

              const targetSlotEl = slotElements[sIdx];
              if (targetSlotEl) {
                targetSlotEl.classList.add('is-autofilled');
                setTimeout(() => targetSlotEl.classList.remove('is-autofilled'), 650);
              }
            }

            if (filledCount > 0) {
              savePlansProgress();
              showToast(`已將第 1 組（${firstRaw} ${subItem.unit}）填入 ${filledCount} 個空白組數`);
            } else {
              showToast('以下組數皆已有數值，無空白欄位可填入');
            }
          });

          setsToolbar.appendChild(sameWeightBtn);
          setsSection.appendChild(setsToolbar);
        }

        setsSection.appendChild(setsGrid);
        return setsSection;
      }

      if (subItems.length > 1) {
        const subWrap = document.createElement('div');
        subWrap.className = 'sub-exercises-wrap';

        subItems.forEach((sub, subIdx) => {
          const group = document.createElement('div');
          group.className = 'sub-exercise-group';

          const subHead = document.createElement('div');
          subHead.className = 'sub-exercise-header';

          const subBadge = document.createElement('span');
          subBadge.className = 'sub-exercise-badge';
          subBadge.textContent = `動作 ${String.fromCharCode(65 + subIdx)}`;

          subHead.append(subBadge, createExerciseGuideLink(sub.name, 'sub-exercise-name'));

          group.append(subHead, buildSetsGrid(sub));
          subWrap.appendChild(group);
        });

        body.appendChild(subWrap);
      } else {
        body.appendChild(buildSetsGrid(subItems[0]));
      }

      li.append(body);
      ul.appendChild(li);
    });

    // Footer below the last exercise item: "完成課表" button + clear round button
    const footer = document.createElement('div');
    footer.className = 'session-footer';

    const completeBtn = document.createElement('button');
    completeBtn.type = 'button';
    completeBtn.id = 'btn-complete-session';
    completeBtn.className = 'complete-session-btn';
    completeBtn.textContent = '完成課表';
    completeBtn.addEventListener('click', () => completeSession(session));

    const clearRoundBtn = document.createElement('button');
    clearRoundBtn.type = 'button';
    clearRoundBtn.id = 'btn-clear-round';
    clearRoundBtn.className = 'clear-round-btn';
    clearRoundBtn.textContent = '清空本輪重量';
    clearRoundBtn.addEventListener('click', () => resetSessionRound(session));

    footer.append(completeBtn, clearRoundBtn);

    card.append(head, ul, footer);
    planDaysListEl.appendChild(card);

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

    // Immediately sync compact mini timer state inside the rendered session header
    renderWorkoutTimer();
  }

  // ==================== RECORDS TAB RENDERING (紀錄) ====================
  function renderRecordsTab() {
    const records = computeExerciseWeightRecords();
    recordsTotalExercisesEl.textContent = String(records.length);

    if (records.length === 0) {
      recordsOverallMaxEl.textContent = '—';
      recordsContentEl.innerHTML = `
        <section class="surface records-empty-card">
          <h3>目前尚無訓練重量紀錄</h3>
          <p>前往「課表」分頁輸入各組訓練重量（kg）、秒數（s）或次數（下），並點擊下方「完成課表」，系統就會自動整理每個動作的最低與最高紀錄。</p>
          <button type="button" class="sync-checkin-btn" id="btn-go-plans-from-records">前往課表開始紀錄 →</button>
        </section>
      `;
      document.getElementById('btn-go-plans-from-records').addEventListener('click', () => {
        switchTab('plans');
      });
      return;
    }

    const kgRecords = records.filter((r) => r.unit === 'kg');
    if (kgRecords.length > 0) {
      const overallMax = Math.max(...kgRecords.map((r) => r.max));
      recordsOverallMaxEl.textContent = `${formatWeightNumber(overallMax)} kg`;
    } else {
      recordsOverallMaxEl.textContent = '—';
    }

    recordsContentEl.innerHTML = '';
    const wrapper = document.createElement('section');
    wrapper.className = 'surface records-table-card';

    const head = document.createElement('div');
    head.className = 'records-table-head';
    head.innerHTML = '<h3>已執行課表項目（最輕／最重紀錄）</h3>';

    const list = document.createElement('div');
    list.className = 'records-list';

    records.forEach((rec) => {
      const card = document.createElement('article');
      card.className = 'record-exercise-card';
      const isSeconds = rec.unit === 's';
      const isReps = rec.unit === '下';
      const minLabel = isSeconds ? '最短秒數' : isReps ? '最少次數' : '最輕重量';
      const maxLabel = isSeconds ? '最長秒數' : isReps ? '最多次數' : '最重重量';
      const unitText = isSeconds ? 's' : isReps ? '下' : 'kg';

      card.innerHTML = `
        <div class="record-ex-top">
          <div>
            <h4 class="record-ex-name">${rec.name}</h4>
            <p class="record-ex-meta">已記錄 ${rec.count} 組${rec.lastDate ? ` · 最近 ${rec.lastDate}` : ''}</p>
          </div>
        </div>
        <div class="record-minmax-row">
          <div class="minmax-box minmax-light">
            <span>${minLabel}</span>
            <strong>${formatWeightNumber(rec.min)} ${unitText}</strong>
          </div>
          <div class="minmax-box minmax-heavy">
            <span>${maxLabel}</span>
            <strong>${formatWeightNumber(rec.max)} ${unitText}</strong>
          </div>
        </div>
      `;
      list.appendChild(card);
    });

    wrapper.append(head, list);
    recordsContentEl.appendChild(wrapper);
  }

  function renderAll(now) {
    renderTopbar(now);
    renderCalendar(now);
    renderWeeklyTracker(now);
    renderResetCountdown(now);
    renderWorkoutTimer();
    if (activeTab === 'plans') {
      renderPlansTab();
    } else if (activeTab === 'records') {
      renderRecordsTab();
    }
  }

  // ==================== AUTOMATIC MONDAY 00:00 & DAILY 00:00 RESET WATCHER ====================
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

    // Daily automatic clearing of the「課表」tab's current-day entries
    if (plansProgress.lastActiveDate !== currentDateKey) {
      plansProgress.lastActiveDate = currentDateKey;
      plansProgress.currentWeights = {};
      plansProgress.preTodayLastWeights = {};
      plansProgress.committedSnapshots = {};
      savePlansProgress();
      changed = true;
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

  btnDeleteAllRecordsEl.addEventListener('click', () => {
    const hasAny =
      Object.keys(plansProgress.exerciseLogs || {}).length > 0 ||
      Object.keys(plansProgress.lastWeights || {}).length > 0 ||
      Object.keys(plansProgress.currentWeights || {}).length > 0;
    plansProgress.exerciseLogs = {};
    plansProgress.lastWeights = {};
    plansProgress.preTodayLastWeights = {};
    plansProgress.currentWeights = {};
    plansProgress.committedSnapshots = {};
    savePlansProgress();
    renderRecordsTab();
    if (activeTab === 'plans') {
      renderPlansTab();
    }
    showToast(hasAny ? '已刪除全部訓練紀錄' : '目前沒有可刪除的紀錄');
  });

  btnCloseModalEl.addEventListener('click', closeCompletionModal);
  btnModalConfirmEl.addEventListener('click', closeCompletionModal);

  if (btnOpenSettingsEl) {
    btnOpenSettingsEl.addEventListener('click', openSettingsModal);
  }
  if (btnCloseSettingsEl) {
    btnCloseSettingsEl.addEventListener('click', closeSettingsModal);
  }
  if (settingsModalEl) {
    settingsModalEl.addEventListener('click', (e) => {
      if (e.target === settingsModalEl) {
        closeSettingsModal();
      }
    });
  }
  if (btnExportBackupEl) {
    btnExportBackupEl.addEventListener('click', exportBackupFile);
  }
  if (btnImportBackupEl && inputImportBackupEl) {
    btnImportBackupEl.addEventListener('click', () => {
      inputImportBackupEl.value = '';
      inputImportBackupEl.click();
    });
    inputImportBackupEl.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (file) {
        importBackupFile(file);
      }
      e.target.value = '';
    });
  }

  window.addEventListener('resize', () => {
    if (!completionModalEl.hidden) {
      resizeFireworksCanvas();
    }
  });

  completionModalEl.addEventListener('click', (e) => {
    if (e.target === completionModalEl) {
      closeCompletionModal();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (settingsModalEl && !settingsModalEl.hidden) {
        closeSettingsModal();
      } else if (!completionModalEl.hidden) {
        closeCompletionModal();
      }
    }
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
      renderWorkoutTimer();
    }
  });

  window.addEventListener('focus', () => {
    tickClock();
    renderWorkoutTimer();
  });

  // ==================== MFIT INTRO SPLASH ====================
  function initIntroSplash() {
    if (!introSplashEl) {
      document.body.classList.remove('is-intro-active');
      return;
    }

    const TOTAL_INTRO_MS = 4000;
    const FADE_OUT_MS = 420;
    const fadeStartMs = Math.max(0, TOTAL_INTRO_MS - FADE_OUT_MS);

    let dismissed = false;
    let holdTimerId = null;
    let hideTimerId = null;

    function dismissIntroSplash() {
      if (dismissed) return;
      dismissed = true;
      if (holdTimerId) {
        clearTimeout(holdTimerId);
        holdTimerId = null;
      }
      introSplashEl.classList.add('is-leaving');
      document.body.classList.remove('is-intro-active');
      hideTimerId = setTimeout(() => {
        introSplashEl.hidden = true;
        hideTimerId = null;
      }, FADE_OUT_MS);
    }

    // Overall intro splash appearance duration = 4000ms (bounce-in + center hold + 420ms fade-out)
    holdTimerId = setTimeout(dismissIntroSplash, fadeStartMs);

    introSplashEl.addEventListener('click', dismissIntroSplash, { once: true });
  }

  // ==================== INITIALIZE ====================
  initIntroSplash();
  renderAll(nowRef);
  setInterval(tickClock, 1000);
  setInterval(() => {
    if (workoutTimer.running) {
      renderWorkoutTimer();
    }
  }, 250);
})();
