/* ============================================================
   個人商業模式規劃懶人包｜AI 啟動指令生成器
   Pure client-side state, auto-save (localStorage), prompt builder
   ============================================================ */

(() => {
  "use strict";

  const STORAGE_KEY = "business_model_kit_state_v1";
  const PDF_DOWNLOAD_URL = "https://drive.google.com/uc?export=download&id=1PmYXoX4wTcqlEo17N09OTIsUvhX1MzI5";
  const PDF_VIEW_URL = "https://drive.google.com/file/d/1PmYXoX4wTcqlEo17N09OTIsUvhX1MzI5/view?usp=drivesdk";

  const DEFAULT_STATE = () => ({
    planYear: "2027 年",
    userRole: "",
    targetIncome: "",
    currentIncome: "",
    incomeModels: [],
    incomeModelCustom: "",
    coreCriterion: "",
    aiToolPref: "通用 AI Agent（ChatGPT / Claude / Gemini / Muse 等）",

    // Stage 1 - Time
    timeFixed: "",
    timeWeeklyHours: "",
    timeBlockMinutes: "",
    timeSellingRatio: "",
    timeSlots: "",
    timeDrain1: "",
    timeDrain2: "",
    timeDrain3: "",

    // Stage 1 - Energy
    energySleep: "",
    energyPeak: "",
    rlLateNight: false,
    rlLateNightDetail: "",
    rlOverbooked: false,
    rlOverbookedDetail: "",
    rlHighLoad: false,
    rlHighLoadDetail: "",
    rlOther: "",
    energyPhases: "",

    // Stage 1 - Network & Income
    incomeRows: [
      { name: "", monthly: "", nature: "待補" }
    ],
    networkCircles: "",
    networkDormant: "",

    // Stage 1 - Skills
    skillPaid1: "",
    skillPaid2: "",
    skillPaid3: "",
    skillUnmonetized: "",
    skillLearning: "",

    // Stage 1 - Money
    moneyFixedExpense: "",
    moneyInvestCap: "",
    moneyLossCap: "",
    moneyNotes: "",

    // Stage 2 & 3 - Tracks
    trackRows: [],
    extraNotes: "",

    // Output options
    optIncludePdf: true,
    optIncludeWorksheet: true,
    optIncludeSafety: true,
    promptMode: "full",

    // Monthly Check-in (Step 5)
    mMonth: "",
    mIncome: "",
    mSources: "",
    mDealsCount: "",
    mDealsAmount: "",
    mDone: "",
    mStuck: "",
    mThresholdBreach: "",
    mBudgetStatus: ""
  });

  // Demo scenario directly echoing the PDF's hypothetical example (p.2 & p.10)
  const DEMO_STATE = () => ({
    ...DEFAULT_STATE(),
    planYear: "2027 年",
    userRole: "專業顧問／講師（假設示範情境）",
    targetIncome: "2000000",
    currentIncome: "1200000",
    incomeModels: ["高單價案件", "延伸分潤／加購收入", "內容／品牌／數位資產"],
    incomeModelCustom: "",
    coreCriterion: "不減弱基本盤，新收入要能累積",

    timeFixed: "週二上午例會、週三晚上運動、週六家庭日",
    timeWeeklyHours: "6",
    timeBlockMinutes: "60",
    timeSellingRatio: "80",
    timeSlots: "週一與週四晚間 20:00–22:00、週日上午 09:00–11:00",
    timeDrain1: "沒有轉介潛力的免費諮詢",
    timeDrain2: "手動整理重複報表與行政雜務",
    timeDrain3: "缺乏主題規劃的社群零散互動",

    energySleep: "23:30 睡、07:00 起",
    energyPeak: "08:30–11:30，一次可高專注約 90 分鐘",
    rlLateNight: true,
    rlLateNightDetail: "23:30 後睡視為熬夜；隔天有固定早會的前一晚 23:00 前入睡，當晚不排新事業工作",
    rlOverbooked: true,
    rlOverbookedDetail: "一天以一場主要輸出（演講／重要客戶）為上限；演講加聚餐同日，當晚不排工作",
    rlHighLoad: true,
    rlHighLoadDetail: "高負荷日隔天不排關鍵演講或重要客戶",
    rlOther: "週日保留給家人休息",
    energyPhases: "Q2 預計準備專業進修考試，新事業降速；Q3 起全力放量",

    incomeRows: [
      { name: "既有顧問／服務基本盤", monthly: "80000", nature: "賣時間" },
      { name: "續約／既有轉介收入", monthly: "20000", nature: "能累積" }
    ],
    networkCircles: "1. 既有付費客戶群\n2. 專業商會／異業轉介夥伴\n3. 社群讀者與演講受眾",
    networkDormant: "合作夥伴 A（會計師）、企業內訓窗口 B",

    skillPaid1: "一對一專業諮詢與方案規劃",
    skillPaid2: "主題演講與實戰工作坊帶領",
    skillPaid3: "專業內容寫作與案例拆解",
    skillUnmonetized: "AI 工作流教學、工具懶人包模板",
    skillLearning: "專業進修認證（期限 Q2 結束，每週需投入約 6 小時）",

    moneyFixedExpense: "65000",
    moneyInvestCap: "120000",
    moneyLossCap: "40000",
    moneyNotes: "維持既有緊急預備金，不動用家庭儲蓄",

    trackRows: [
      {
        name: "高單價專案規劃（主賽道候選）",
        role: "主賽道",
        sharedAudience: "是",
        weeklyHours: "3",
        note: "示範假設：單件收入約 15 萬元，目標 4 件；利潤率與費用率待補"
      },
      {
        name: "延伸服務／合作轉介分潤",
        role: "輔賽道",
        sharedAudience: "是",
        weeklyHours: "1.5",
        note: "示範假設：單件收入約 7 萬元，目標 3 件；實際分潤比例待補"
      },
      {
        name: "專欄內容與懶人包名單經營",
        role: "長期資產",
        sharedAudience: "是",
        weeklyHours: "1.5",
        note: "每週固定產出，短期不求高收入，累積轉介與名單"
      }
    ],
    extraNotes: "（此為 PDF 示範數字，請依你自己的真實數字修改後再複製給 AI）"
  });

  let state = loadState();
  let currentStep = "goals";
  let currentOutTab = "kickoff";
  let toastTimer = null;

  // ---------- Utility Helpers ----------
  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function parseNum(val) {
    if (val === null || val === undefined) return null;
    const cleaned = String(val).replace(/,/g, "").replace(/[^\d.-]/g, "").trim();
    if (!cleaned) return null;
    const n = Number(cleaned);
    return Number.isFinite(n) ? n : null;
  }

  function formatTWD(num) {
    if (num === null || num === undefined || !Number.isFinite(num)) return "待補";
    return Math.round(num).toLocaleString("zh-Hant-TW") + " 元";
  }

  function formatWan(num) {
    if (num === null || num === undefined || !Number.isFinite(num)) return "";
    const abs = Math.abs(num);
    if (abs < 10000) return formatTWD(num);
    const wan = num / 10000;
    const rounded = Number.isInteger(wan) ? String(wan) : wan.toFixed(1).replace(/\.0$/, "");
    return `約 ${rounded} 萬`;
  }

  function formatMoneyFull(val) {
    const n = parseNum(val);
    if (n === null) return "待補";
    const wan = formatWan(n);
    return n >= 10000 ? `${formatTWD(n)}（${wan}）` : formatTWD(n);
  }

  function trimVal(val) {
    return String(val ?? "").trim();
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return DEFAULT_STATE();
      const parsed = JSON.parse(raw);
      return {
        ...DEFAULT_STATE(),
        ...parsed,
        incomeModels: Array.isArray(parsed.incomeModels) ? parsed.incomeModels : [],
        incomeRows: Array.isArray(parsed.incomeRows) && parsed.incomeRows.length > 0
          ? parsed.incomeRows
          : [{ name: "", monthly: "", nature: "待補" }],
        trackRows: Array.isArray(parsed.trackRows) ? parsed.trackRows : []
      };
    } catch {
      return DEFAULT_STATE();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      const status = document.getElementById("autosaveStatus");
      if (status) {
        const now = new Date();
        const hh = String(now.getHours()).padStart(2, "0");
        const mm = String(now.getMinutes()).padStart(2, "0");
        status.textContent = `已於 ${hh}:${mm} 自動儲存於本機`;
      }
    } catch {
      // Ignore storage errors (private mode / quota)
    }
  }

  function showToast(msg) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2400);
  }

  async function copyText(text, successMsg = "已複製！可直接貼給你的 AI Agent") {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        throw new Error("fallback");
      }
      showToast(successMsg);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.left = "-9999px";
      ta.setAttribute("readonly", "");
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
        showToast(successMsg);
      } catch {
        showToast("複製失敗，請手動選取框內文字複製");
      }
      document.body.removeChild(ta);
    }
  }

  function downloadTxt(filename, content) {
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast("已下載指令文字檔");
  }

  // ---------- Computed Stats ----------
  function computeIncomeStats() {
    let monthlyTotal = 0;
    let timeMonthly = 0;
    let accumMonthly = 0;
    let validRows = 0;

    state.incomeRows.forEach((row) => {
      const m = parseNum(row.monthly);
      if (m !== null && m > 0) {
        validRows += 1;
        monthlyTotal += m;
        if (row.nature === "賣時間") timeMonthly += m;
        if (row.nature === "能累積") accumMonthly += m;
      }
    });

    const annualTotal = validRows > 0 ? monthlyTotal * 12 : null;
    let mixText = "待補";
    if (monthlyTotal > 0 && (timeMonthly > 0 || accumMonthly > 0)) {
      const tPct = Math.round((timeMonthly / monthlyTotal) * 100);
      const aPct = Math.round((accumMonthly / monthlyTotal) * 100);
      mixText = `賣時間 ${tPct}% ／ 能累積 ${aPct}%`;
    }

    return { monthlyTotal: validRows > 0 ? monthlyTotal : null, annualTotal, mixText, validRows };
  }

  function getSectionCompletion() {
    const goalsDone = Boolean(
      trimVal(state.targetIncome) ||
      trimVal(state.currentIncome) ||
      state.incomeModels.length > 0 ||
      trimVal(state.incomeModelCustom) ||
      trimVal(state.coreCriterion)
    );
    const timeDone = Boolean(
      trimVal(state.timeFixed) ||
      trimVal(state.timeWeeklyHours) ||
      trimVal(state.timeBlockMinutes) ||
      trimVal(state.timeSellingRatio) ||
      trimVal(state.timeSlots) ||
      trimVal(state.timeDrain1) || trimVal(state.timeDrain2) || trimVal(state.timeDrain3)
    );
    const energyDone = Boolean(
      trimVal(state.energySleep) ||
      trimVal(state.energyPeak) ||
      state.rlLateNight || trimVal(state.rlLateNightDetail) ||
      state.rlOverbooked || trimVal(state.rlOverbookedDetail) ||
      state.rlHighLoad || trimVal(state.rlHighLoadDetail) ||
      trimVal(state.rlOther) ||
      trimVal(state.energyPhases)
    );
    const networkDone = Boolean(
      state.incomeRows.some((r) => trimVal(r.name) || parseNum(r.monthly) !== null) ||
      trimVal(state.networkCircles) ||
      trimVal(state.networkDormant)
    );
    const skillsDone = Boolean(
      trimVal(state.skillPaid1) || trimVal(state.skillPaid2) || trimVal(state.skillPaid3) ||
      trimVal(state.skillUnmonetized) ||
      trimVal(state.skillLearning)
    );
    const moneyDone = Boolean(
      trimVal(state.moneyFixedExpense) ||
      trimVal(state.moneyInvestCap) ||
      trimVal(state.moneyLossCap) ||
      trimVal(state.moneyNotes)
    );
    const tracksDone = Boolean(
      state.trackRows.some((t) => trimVal(t.name)) ||
      trimVal(state.extraNotes)
    );

    const map = {
      goals: goalsDone,
      time: timeDone,
      energy: energyDone,
      network: networkDone,
      skills: skillsDone,
      money: moneyDone,
      tracks: tracksDone
    };
    const count = Object.values(map).filter(Boolean).length;
    return { map, count, total: 7 };
  }

  function getGapInfo() {
    const target = parseNum(state.targetIncome);
    const current = parseNum(state.currentIncome);
    const incStats = computeIncomeStats();
    const effectiveCurrent = current !== null ? current : incStats.annualTotal;
    const isFromRows = current === null && incStats.annualTotal !== null;

    if (target === null && effectiveCurrent === null) {
      return { target: null, current: null, gap: null, isFromRows: false };
    }
    if (target !== null && effectiveCurrent !== null) {
      return {
        target,
        current: effectiveCurrent,
        gap: target - effectiveCurrent,
        isFromRows
      };
    }
    return { target, current: effectiveCurrent, gap: null, isFromRows };
  }

  // ---------- Prompt Builders ----------
  function buildRedlineLines() {
    const lines = [];
    if (state.rlLateNight || trimVal(state.rlLateNightDetail)) {
      lines.push(`熬夜：${trimVal(state.rlLateNightDetail) || "有此紅線（具體門檻待補）"}`);
    }
    if (state.rlOverbooked || trimVal(state.rlOverbookedDetail)) {
      lines.push(`行程太滿：${trimVal(state.rlOverbookedDetail) || "有此紅線（具體門檻待補）"}`);
    }
    if (state.rlHighLoad || trimVal(state.rlHighLoadDetail)) {
      lines.push(`連續高強度：${trimVal(state.rlHighLoadDetail) || "有此紅線（具體門檻待補）"}`);
    }
    if (trimVal(state.rlOther)) {
      lines.push(`其他：${trimVal(state.rlOther)}`);
    }
    return lines;
  }

  function buildIncomeModelsText() {
    const items = [...state.incomeModels];
    if (trimVal(state.incomeModelCustom)) items.push(trimVal(state.incomeModelCustom));
    return items.join("、");
  }

  function buildKickoffPrompt() {
    const { map } = getSectionCompletion();
    const gapInfo = getGapInfo();
    const incStats = computeIncomeStats();
    const isShort = state.promptMode === "short";

    const lines = [];
    const pendingItems = [];

    // 1. Opening + optional PDF link
    if (state.optIncludePdf) {
      lines.push("請先下載並讀取這份《個人商業模式規劃懶人包》：");
      lines.push(PDF_DOWNLOAD_URL);
      lines.push("");
      lines.push("讀完後，請依照懶人包的三階段方法，陪我完成我的年度商業模式規劃。");
    } else {
      lines.push("請依照《個人商業模式規劃懶人包》的三階段盤點法（第一階段：盤點時間／體力／人脈／技能／金錢五項資源 → 第二階段：決定賽道組合 → 第三階段：工具五面向評估與收入路徑試算），陪我完成我的年度商業模式規劃。");
    }

    // 2. Five strict rules (faithful to PDF p.2)
    lines.push("");
    lines.push("【請嚴格遵守五條規則】");
    lines.push("一、依三階段順序進行（盤點資源 → 決定賽道 → 評估工具），不要跳階段。");
    lines.push("二、一次只問我一批問題；先用我下方已提供的資訊預填讓我確認修正，不要重複從頭問已知資訊。");
    lines.push("三、我沒給的數字一律標「待補」，絕對不要自己編造數字（包含利潤率、費用率、分潤比例、單價等）。");
    lines.push("四、每完成一項盤點，就整理成清楚的結論給我確認，我確認後再進下一項。");
    lines.push("五、最後產出我的年度商業模式企劃書，至少包含：賽道組合（主賽道／輔賽道／長期資產／維持型／活動資產化）、工具五面向評估、收入路徑試算（基礎盤＋成交件數×單件收入）、季度節奏（含每季主題與里程碑）" + (state.optIncludeWorksheet ? "，以及一份可直接列印的「一頁式工作表」（Markdown 表格）。" : "。"));
    lines.push("※ 外部工具未經我核准前，不要先塞進評估表。");

    // 3. Gather Known Info & Pending Checklist
    const knownBlocks = [];

    // Goals
    const goalLines = [];
    if (trimVal(state.planYear)) goalLines.push(`- 規劃年度：${trimVal(state.planYear)}`);
    if (trimVal(state.userRole)) goalLines.push(`- 專業領域／角色：${trimVal(state.userRole)}`);
    if (gapInfo.target !== null) goalLines.push(`- 年度收入目標：${formatMoneyFull(gapInfo.target)}`);
    else pendingItems.push("年度收入目標");
    if (gapInfo.current !== null) {
      goalLines.push(`- 目前年收入約：${formatMoneyFull(gapInfo.current)}${gapInfo.isFromRows ? "（由每月收入來源自動年化估算，請向我確認）" : ""}`);
    } else {
      pendingItems.push("目前年收入（基本盤）");
    }
    if (gapInfo.gap !== null) {
      goalLines.push(`- 試算缺口：${gapInfo.gap >= 0 ? formatMoneyFull(gapInfo.gap) : `已超過目標 ${formatMoneyFull(Math.abs(gapInfo.gap))}`}`);
    }
    const modelsText = buildIncomeModelsText();
    if (modelsText) goalLines.push(`- 想要的收入型態：${modelsText}`);
    else pendingItems.push("想要的收入型態");
    if (trimVal(state.coreCriterion)) goalLines.push(`- 我的核心判準：${trimVal(state.coreCriterion)}`);
    else pendingItems.push("我的核心判準（一句話）");

    if (goalLines.length > 0 && !isShort) {
      knownBlocks.push("◆ 目標與判準\n" + goalLines.join("\n"));
    } else if (goalLines.length > 0 && isShort) {
      knownBlocks.push("目標與判準：" + goalLines.map((l) => l.replace(/^- /, "")).join("；"));
    }

    // Time
    const timeLines = [];
    if (trimVal(state.timeFixed)) timeLines.push(`- 每週固定行程：${trimVal(state.timeFixed)}`);
    if (trimVal(state.timeWeeklyHours)) timeLines.push(`- 新事業每週上限：${trimVal(state.timeWeeklyHours)} 小時`);
    if (trimVal(state.timeBlockMinutes)) timeLines.push(`- 可切分決策模組：每次約 ${trimVal(state.timeBlockMinutes)} 分鐘`);
    if (trimVal(state.timeSlots)) timeLines.push(`- 可用時段：${trimVal(state.timeSlots)}`);
    if (trimVal(state.timeSellingRatio)) timeLines.push(`- 目前「賣時間」收入占比：約 ${trimVal(state.timeSellingRatio)}%`);
    const drains = [state.timeDrain1, state.timeDrain2, state.timeDrain3].map(trimVal).filter(Boolean);
    if (drains.length > 0) timeLines.push(`- 最吃時間、收入最低的事：${drains.join("、")}`);
    if (timeLines.length > 0) {
      knownBlocks.push(isShort
        ? "一、時間：" + timeLines.map((l) => l.replace(/^- /, "")).join("；")
        : "◆ 一、時間\n" + timeLines.join("\n"));
    } else {
      pendingItems.push("一、時間盤點（固定行程、每週可用小時、賣時間占比、低產值耗時事項）");
    }

    // Energy
    const energyLines = [];
    if (trimVal(state.energySleep)) energyLines.push(`- 作息：${trimVal(state.energySleep)}`);
    if (trimVal(state.energyPeak)) energyLines.push(`- 高專注時段：${trimVal(state.energyPeak)}`);
    const redlines = buildRedlineLines();
    if (redlines.length > 0) energyLines.push(`- 體力紅線與門檻：${redlines.join("｜")}`);
    if (trimVal(state.energyPhases)) energyLines.push(`- 年度體力分期：${trimVal(state.energyPhases)}`);
    if (energyLines.length > 0) {
      knownBlocks.push(isShort
        ? "二、體力：" + energyLines.map((l) => l.replace(/^- /, "")).join("；")
        : "◆ 二、體力\n" + energyLines.join("\n"));
    } else {
      pendingItems.push("二、體力盤點（作息、高專注時段、紅線換算排程門檻、體力分期）");
    }

    // Network & Income
    const netLines = [];
    const filledIncRows = state.incomeRows.filter((r) => trimVal(r.name) || parseNum(r.monthly) !== null);
    if (filledIncRows.length > 0) {
      const rowStrs = filledIncRows.map((r) => {
        const name = trimVal(r.name) || "未命名來源";
        const m = parseNum(r.monthly);
        const amt = m !== null ? formatTWD(m) + "/月" : "金額待補";
        return `${name}（${amt}，${r.nature || "待補"}）`;
      });
      netLines.push(`- 收入來源：${rowStrs.join("、")}`);
      if (incStats.monthlyTotal !== null) {
        netLines.push(`- 來源月合計／年化：${formatTWD(incStats.monthlyTotal)}／年化約 ${formatMoneyFull(incStats.annualTotal)}（${incStats.mixText}）`);
      }
    }
    if (trimVal(state.networkCircles)) netLines.push(`- 圈子槓桿優先序：${trimVal(state.networkCircles).replace(/\n+/g, " / ")}`);
    if (trimVal(state.networkDormant)) netLines.push(`- 未啟動關鍵人脈：${trimVal(state.networkDormant)}`);
    if (netLines.length > 0) {
      knownBlocks.push(isShort
        ? "三、人脈與收入：" + netLines.map((l) => l.replace(/^- /, "")).join("；")
        : "◆ 三、人脈與收入結構\n" + netLines.join("\n"));
    } else {
      pendingItems.push("三、人脈盤點（各收入來源明細、圈子槓桿優先序、未啟動關鍵人脈）");
    }

    // Skills
    const skillLines = [];
    const paidSkills = [state.skillPaid1, state.skillPaid2, state.skillPaid3].map(trimVal).filter(Boolean);
    if (paidSkills.length > 0) skillLines.push(`- 收錢技能排序：${paidSkills.map((s, i) => `${i + 1}. ${s}`).join("、")}`);
    if (trimVal(state.skillUnmonetized)) skillLines.push(`- 有興趣未變現：${trimVal(state.skillUnmonetized)}`);
    if (trimVal(state.skillLearning)) skillLines.push(`- 未來一年擬新增技能／證照：${trimVal(state.skillLearning)}`);
    if (skillLines.length > 0) {
      knownBlocks.push(isShort
        ? "四、技能：" + skillLines.map((l) => l.replace(/^- /, "")).join("；")
        : "◆ 四、技能\n" + skillLines.join("\n"));
    } else {
      pendingItems.push("四、技能盤點（收錢技能排序、未變現興趣、進修／證照時程）");
    }

    // Money
    const moneyLines = [];
    if (parseNum(state.moneyFixedExpense) !== null) moneyLines.push(`- 每月固定支出約：${formatMoneyFull(state.moneyFixedExpense)}`);
    if (parseNum(state.moneyInvestCap) !== null) moneyLines.push(`- 新事業資金投入上限：${formatMoneyFull(state.moneyInvestCap)}`);
    if (parseNum(state.moneyLossCap) !== null) moneyLines.push(`- 試錯虧損容忍上限：${formatMoneyFull(state.moneyLossCap)}`);
    if (trimVal(state.moneyNotes)) moneyLines.push(`- 其他財務邊界：${trimVal(state.moneyNotes)}`);
    if (moneyLines.length > 0) {
      knownBlocks.push(isShort
        ? "五、金錢硬約束：" + moneyLines.map((l) => l.replace(/^- /, "")).join("；")
        : "◆ 五、金錢硬約束\n" + moneyLines.join("\n"));
    } else {
      pendingItems.push("五、金錢硬約束（每月固定支出、資金投入上限、試錯虧損上限）");
    }

    // Candidate Tracks
    const filledTracks = state.trackRows.filter((t) => trimVal(t.name));
    if (filledTracks.length > 0) {
      const tLines = filledTracks.map((t, idx) => {
        const parts = [`${idx + 1}. ${trimVal(t.name)}`];
        if (trimVal(t.role)) parts.push(`角色傾向：${trimVal(t.role)}`);
        if (trimVal(t.sharedAudience)) parts.push(`共用客戶群：${trimVal(t.sharedAudience)}`);
        if (trimVal(t.weeklyHours)) parts.push(`預估每週 ${trimVal(t.weeklyHours)} 小時`);
        if (trimVal(t.note)) parts.push(`備註：${trimVal(t.note)}`);
        return "- " + parts.join("｜");
      });
      knownBlocks.push(isShort
        ? "候選賽道：" + tLines.map((l) => l.replace(/^- /, "")).join("；")
        : "◆ 候選賽道（供第二、三階段對照評估）\n" + tLines.join("\n"));
    } else {
      pendingItems.push("第二階段：候選賽道清單（可由你依五項盤點先提出選項供我篩選）");
    }

    if (trimVal(state.extraNotes)) {
      knownBlocks.push((isShort ? "補充與卡點：" : "◆ 補充說明與目前卡點\n") + trimVal(state.extraNotes));
    }

    // Output Known Info block
    const hasAnyKnown = knownBlocks.length > 0;
    if (hasAnyKnown) {
      lines.push("");
      lines.push("【我目前已提供的資訊（僅供預填與確認，未填欄位請標待補）】");
      lines.push(knownBlocks.join(isShort ? "\n" : "\n\n"));
    }

    // Output Pending block
    if (pendingItems.length > 0 && !isShort) {
      lines.push("");
      lines.push("【尚未提供／待補項目（請依階段順序分批詢問我）】");
      pendingItems.forEach((p) => lines.push(`- ${p}`));
    }

    // Smart Opening Instruction
    lines.push("");
    let startInstruction = "";
    if (!hasAnyKnown) {
      startInstruction = "先從目標開始：問我今年收入目標、目前年收入和想要的收入型態。";
    } else if (!map.goals) {
      startInstruction = "請先簡短整理我已提供的資訊，然後從尚未確認的「目標與判準」開始：問我年度收入目標、目前年收入與想要的收入型態。";
    } else {
      const stage1Order = [
        ["time", "一、時間"],
        ["energy", "二、體力"],
        ["network", "三、人脈與收入結構"],
        ["skills", "四、技能"],
        ["money", "五、金錢硬約束"]
      ];
      const firstMissing = stage1Order.find(([key]) => !map[key]);
      if (firstMissing) {
        startInstruction = `請先整理上方我已提供的資訊成精簡預填摘要讓我確認，並接著只針對「${firstMissing[1]}」這一批提出問題（其餘項目下一批再問）。`;
      } else if (!map.tracks) {
        startInstruction = "我已先填完目標與五項資源初稿。請先幫我彙整成五項資源的結論（含硬約束檢查）讓我一次確認修正，確認後再進入第二階段幫我提出候選賽道組合。";
      } else {
        startInstruction = "我已填寫目標、五項資源初稿與候選賽道。請先逐項檢查我的候選賽道是否符合核心判準與硬約束（時間上限、體力門檻、金錢上限），整理結論讓我確認；確認後再進入第三階段進行「五面向評估」與「收入路徑試算」。";
      }
    }
    lines.push(`【第一步請這樣開始】\n${startInstruction}`);

    if (state.optIncludeSafety) {
      lines.push("");
      lines.push("※ 提醒：我不會提供身分證字號、銀行帳號或密碼，客戶與合作對象皆以代號表示；涉及法規、稅務、合約的資訊請提醒我以官方來源或專業人士意見為準。");
    }
    if (state.optIncludePdf) {
      lines.push("如果你無法開啟上方連結，請告訴我，我再把 PDF 上傳給你。");
    }

    return { text: lines.join("\n"), knownCount: knownBlocks.length, pendingCount: pendingItems.length };
  }

  function buildMonthlyPrompt() {
    const gapInfo = getGapInfo();
    const monthStr = trimVal(state.mMonth) || "＿＿＿＿年＿＿月";
    const incVal = parseNum(state.mIncome) !== null ? formatTWD(parseNum(state.mIncome)) : "＿＿＿＿元";
    const srcStr = trimVal(state.mSources) || "＿＿＿＿";
    const dealsCnt = trimVal(state.mDealsCount) || "＿＿";
    const dealsAmt = parseNum(state.mDealsAmount) !== null ? formatTWD(parseNum(state.mDealsAmount)) : "＿＿＿＿元";
    const doneStr = trimVal(state.mDone) || "＿＿＿＿";
    const stuckStr = trimVal(state.mStuck) || "＿＿＿＿";

    const lines = [
      "這是我的每月檢視。請對照我的企劃書，更新今年的達成進度。",
      ""
    ];

    if (gapInfo.target !== null || trimVal(state.coreCriterion)) {
      const refParts = [];
      if (gapInfo.target !== null) refParts.push(`年度目標 ${formatMoneyFull(gapInfo.target)}`);
      if (trimVal(state.coreCriterion)) refParts.push(`核心判準「${trimVal(state.coreCriterion)}」`);
      lines.push(`（背景對照：${refParts.join("／")}）`);
    }

    lines.push(`檢視月份：${monthStr}`);
    lines.push(`本月實際收入：${incVal}（分來源：${srcStr}）`);
    lines.push(`本月成交：${dealsCnt} 件，金額約 ${dealsAmt}`);
    lines.push(`本月完成的重要事項：${doneStr}`);
    lines.push(`卡住或沒做到的事：${stuckStr}`);

    if (trimVal(state.mThresholdBreach)) {
      lines.push(`時間／體力門檻突破次數與原因：${trimVal(state.mThresholdBreach)}`);
    }
    if (trimVal(state.mBudgetStatus)) {
      lines.push(`投入資金與試錯是否在硬約束內：${trimVal(state.mBudgetStatus)}`);
    }

    lines.push("");
    lines.push("請告訴我：目前累計達成率、距離年度目標還差多少、照這個速度年底會落在哪裡，以及下個月最該優先調整的一件事。（請記住：檢視只調整一件事。）");
    return lines.join("\n");
  }

  // ---------- Render Dynamic Rows ----------
  function renderIncomeRows() {
    const container = document.getElementById("incomeRowsContainer");
    if (!container) return;
    container.innerHTML = state.incomeRows.map((row, idx) => `
      <div class="income-row" data-inc-idx="${idx}">
        <input type="text" class="inc-name" data-inc-field="name" value="${escapeHtml(row.name)}" placeholder="來源名稱（如：既有顧問服務）" />
        <div class="input-with-unit">
          <input type="text" inputmode="numeric" data-inc-field="monthly" value="${escapeHtml(row.monthly)}" placeholder="每月約（元）" />
          <span class="unit">元</span>
        </div>
        <select data-inc-field="nature" aria-label="收入性質">
          <option value="待補" ${row.nature === "待補" ? "selected" : ""}>性質待補</option>
          <option value="賣時間" ${row.nature === "賣時間" ? "selected" : ""}>賣時間</option>
          <option value="能累積" ${row.nature === "能累積" ? "selected" : ""}>能累積</option>
        </select>
        <button type="button" class="btn-icon-remove" data-remove-inc="${idx}" title="移除此列" aria-label="移除收入來源">×</button>
      </div>
    `).join("");

    container.querySelectorAll("input, select").forEach((el) => {
      el.addEventListener("input", (e) => {
        const rowEl = e.target.closest("[data-inc-idx]");
        const idx = Number(rowEl.dataset.incIdx);
        const field = e.target.dataset.incField;
        state.incomeRows[idx][field] = e.target.value;
        saveState();
        updateAllComputedViews();
      });
    });

    container.querySelectorAll("[data-remove-inc]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.removeInc);
        if (state.incomeRows.length <= 1) {
          state.incomeRows = [{ name: "", monthly: "", nature: "待補" }];
        } else {
          state.incomeRows.splice(idx, 1);
        }
        saveState();
        renderIncomeRows();
        updateAllComputedViews();
      });
    });
  }

  function renderTrackRows() {
    const container = document.getElementById("trackRowsContainer");
    if (!container) return;
    if (state.trackRows.length === 0) {
      container.innerHTML = `<p class="hint" style="margin:0;">目前尚未新增候選賽道。點上方「＋ 新增候選賽道」即可加入，或直接留白交給 AI 幫你提案。</p>`;
      return;
    }

    container.innerHTML = state.trackRows.map((t, idx) => `
      <div class="track-card" data-track-idx="${idx}">
        <div class="track-card-top">
          <span class="track-index">候選賽道 ${idx + 1}</span>
          <button type="button" class="btn btn-xs btn-ghost" data-remove-track="${idx}">移除</button>
        </div>
        <div class="track-grid">
          <div>
            <label>賽道／產品名稱</label>
            <input type="text" data-track-field="name" value="${escapeHtml(t.name)}" placeholder="例如：高單價顧問方案" />
          </div>
          <div>
            <label>預設角色傾向</label>
            <select data-track-field="role">
              <option value="交給 AI 判斷" ${t.role === "交給 AI 判斷" ? "selected" : ""}>不確定，交給 AI 判斷</option>
              <option value="主賽道" ${t.role === "主賽道" ? "selected" : ""}>主賽道（補缺口主力）</option>
              <option value="輔賽道" ${t.role === "輔賽道" ? "selected" : ""}>輔賽道（延伸／分潤）</option>
              <option value="長期資產" ${t.role === "長期資產" ? "selected" : ""}>長期資產（內容／品牌）</option>
              <option value="維持型組織收入" ${t.role === "維持型組織收入" ? "selected" : ""}>維持型組織收入</option>
              <option value="活動資產化" ${t.role === "活動資產化" ? "selected" : ""}>活動資產化（演講／授課）</option>
            </select>
          </div>
          <div>
            <label>共用既有客戶群？</label>
            <select data-track-field="sharedAudience">
              <option value="待補" ${t.sharedAudience === "待補" ? "selected" : ""}>待補／不確定</option>
              <option value="是" ${t.sharedAudience === "是" ? "selected" : ""}>是（共用既有客群）</option>
              <option value="部分共用" ${t.sharedAudience === "部分共用" ? "selected" : ""}>部分共用</option>
              <option value="否" ${t.sharedAudience === "否" ? "selected" : ""}>否（需開發陌生市場）</option>
            </select>
          </div>
          <div>
            <label>預估每週時數</label>
            <div class="input-with-unit">
              <input type="text" inputmode="decimal" data-track-field="weeklyHours" value="${escapeHtml(t.weeklyHours)}" placeholder="例如：3" />
              <span class="unit">小時</span>
            </div>
          </div>
          <div class="full">
            <label>已知單價／利潤率／費用率或備註（沒數據請留空）</label>
            <input type="text" data-track-field="note" value="${escapeHtml(t.note)}" placeholder="例：單件收入約 15 萬元、需與團隊分潤，具體比例待補" />
          </div>
        </div>
      </div>
    `).join("");

    container.querySelectorAll("input, select").forEach((el) => {
      el.addEventListener("input", (e) => {
        const card = e.target.closest("[data-track-idx]");
        const idx = Number(card.dataset.trackIdx);
        const field = e.target.dataset.trackField;
        state.trackRows[idx][field] = e.target.value;
        saveState();
        updateAllComputedViews();
      });
    });

    container.querySelectorAll("[data-remove-track]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.removeTrack);
        state.trackRows.splice(idx, 1);
        saveState();
        renderTrackRows();
        updateAllComputedViews();
      });
    });
  }

  // ---------- Worksheet (PDF p.12) ----------
  function renderWorksheet() {
    const tableBody = document.querySelector("#worksheetTable tbody");
    const wsTitle = document.getElementById("wsTitle");
    const wsDate = document.getElementById("wsDate");
    if (!tableBody) return;

    const yearLabel = trimVal(state.planYear) || "年度";
    wsTitle.textContent = `${yearLabel}商業模式一頁式結論`;
    const today = new Date();
    wsDate.textContent = `更新日期：${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

    const gapInfo = getGapInfo();
    const goalCell = (gapInfo.target !== null || gapInfo.gap !== null)
      ? `目標 ${formatMoneyFull(gapInfo.target)} ／ 缺口 ${gapInfo.gap !== null ? formatMoneyFull(gapInfo.gap) : "待補"}`
      : null;

    const timeParts = [];
    if (trimVal(state.timeWeeklyHours)) timeParts.push(`每週上限 ${trimVal(state.timeWeeklyHours)} 小時`);
    if (trimVal(state.timeBlockMinutes)) timeParts.push(`每次 ${trimVal(state.timeBlockMinutes)} 分鐘模組`);
    if (trimVal(state.timeSlots)) timeParts.push(trimVal(state.timeSlots));

    const redlines = buildRedlineLines();
    const energyParts = [];
    if (trimVal(state.energyPeak)) energyParts.push(`高專注：${trimVal(state.energyPeak)}`);
    if (redlines.length > 0) energyParts.push(redlines.join("；"));

    const paidSkills = [state.skillPaid1, state.skillPaid2, state.skillPaid3].map(trimVal).filter(Boolean);

    const moneyParts = [];
    if (parseNum(state.moneyInvestCap) !== null) moneyParts.push(`投入上限 ${formatMoneyFull(state.moneyInvestCap)}`);
    if (parseNum(state.moneyLossCap) !== null) moneyParts.push(`試錯上限 ${formatMoneyFull(state.moneyLossCap)}`);

    const findTrackByRole = (role) => state.trackRows
      .filter((t) => trimVal(t.name) && t.role === role)
      .map((t) => trimVal(t.name) + (trimVal(t.note) ? `（${trimVal(t.note)}）` : ""))
      .join("、");

    const rows = [
      ["年度目標／缺口", goalCell],
      ["核心判準", trimVal(state.coreCriterion)],
      ["時間結論", timeParts.join("｜")],
      ["體力門檻", energyParts.join("｜")],
      ["人脈槓桿前兩名", trimVal(state.networkCircles).split(/\n+/).map((s) => s.trim()).filter(Boolean).slice(0, 2).join("；")],
      ["收錢技能前三名", paidSkills.map((s, i) => `${i + 1}. ${s}`).join("、")],
      ["金錢硬約束", moneyParts.join("｜")],
      ["主賽道（單件×件數）", findTrackByRole("主賽道")],
      ["輔賽道（單件×件數）", findTrackByRole("輔賽道")],
      ["長期資產", findTrackByRole("長期資產")],
      ["維持型／活動資產化", [findTrackByRole("維持型組織收入"), findTrackByRole("活動資產化")].filter(Boolean).join("｜")],
      ["Q1 里程碑", ""],
      ["Q2 里程碑", ""],
      ["Q3 里程碑", ""],
      ["Q4 里程碑", ""],
      ["每月檢視日", ""]
    ];

    tableBody.innerHTML = rows.map(([label, val]) => {
      const content = val
        ? escapeHtml(val)
        : `<span class="ws-pending">待補（交由 AI 企劃書補齊）</span>`;
      return `<tr><th>${escapeHtml(label)}</th><td>${content}</td></tr>`;
    }).join("");
  }

  // ---------- Update Computed Displays ----------
  function updateAllComputedViews() {
    const gapInfo = getGapInfo();
    const incStats = computeIncomeStats();
    const comp = getSectionCompletion();

    // Goal hints
    const targetHint = document.getElementById("targetIncomeHint");
    const currentHint = document.getElementById("currentIncomeHint");
    if (targetHint) {
      targetHint.textContent = gapInfo.target !== null
        ? `換算：${formatWan(gapInfo.target)}`
        : "可直接輸入數字，系統自動換算萬元。";
    }
    if (currentHint) {
      currentHint.textContent = parseNum(state.currentIncome) !== null
        ? `換算：${formatWan(parseNum(state.currentIncome))}`
        : (incStats.annualTotal !== null ? `已偵測「3. 人脈」年化約 ${formatWan(incStats.annualTotal)}（確認後亦可直接填入此欄）` : "只需約略數字或級距，不知道可留白。");
    }

    // Gap Banner
    const gapValEl = document.getElementById("goalGapValue");
    const gapNoteEl = document.getElementById("goalGapNote");
    if (gapValEl && gapNoteEl) {
      if (gapInfo.gap !== null) {
        if (gapInfo.gap > 0) {
          gapValEl.textContent = formatMoneyFull(gapInfo.gap);
          gapNoteEl.textContent = gapInfo.isFromRows
            ? "以上係依「3. 人脈」月收入年化估算；缺口將換算成後續成交件數。"
            : "這個缺口就是第二、三階段要透過主賽道與輔賽道成交件數補上的數字。";
        } else if (gapInfo.gap === 0) {
          gapValEl.textContent = "0 元（已達標）";
          gapNoteEl.textContent = "目前已達年度目標，規劃重點可放在提高「能累積」收入占比。";
        } else {
          gapValEl.textContent = `超過 ${formatMoneyFull(Math.abs(gapInfo.gap))}`;
          gapNoteEl.textContent = "目前年收入高於設定目標，請確認目標數字是否正確或要提高標準。";
        }
      } else {
        gapValEl.textContent = "待補";
        gapNoteEl.textContent = "填寫目標與目前年收入後，系統會自動換算缺口，協助後續推算成交件數。";
      }
    }

    // Income summary bar
    const sumM = document.getElementById("sumMonthly");
    const sumA = document.getElementById("sumAnnual");
    const sumMix = document.getElementById("sumMix");
    if (sumM) sumM.textContent = incStats.monthlyTotal !== null ? formatTWD(incStats.monthlyTotal) : "0 元";
    if (sumA) sumA.textContent = incStats.annualTotal !== null ? formatMoneyFull(incStats.annualTotal) : "0 元";
    if (sumMix) sumMix.textContent = incStats.mixText;

    // Money hints
    [
      ["moneyFixedExpense", "生活＋必要營運支出"],
      ["moneyInvestCap", "年度總預算硬約束"],
      ["moneyLossCap", "虧到這個數字就停"]
    ].forEach(([id, fallback]) => {
      const hintEl = document.getElementById(id + "Hint");
      const n = parseNum(state[id]);
      if (hintEl) hintEl.textContent = n !== null ? `換算：${formatWan(n)}（${fallback}）` : fallback;
    });

    // Step tab filled indicators
    document.querySelectorAll(".step-tab[data-step]").forEach((tab) => {
      const key = tab.dataset.step;
      if (comp.map[key]) tab.classList.add("filled");
      else tab.classList.remove("filled");
    });

    // Sidebar summary
    const pct = Math.round((comp.count / comp.total) * 100);
    document.getElementById("completionBadge").textContent = `${comp.count} / ${comp.total} 區`;
    document.getElementById("progressFill").style.width = `${pct}%`;
    document.getElementById("sbTarget").textContent = gapInfo.target !== null ? formatWan(gapInfo.target) : "待補";
    document.getElementById("sbCurrent").textContent = gapInfo.current !== null ? formatWan(gapInfo.current) : "待補";
    document.getElementById("sbGap").textContent = gapInfo.gap !== null
      ? (gapInfo.gap >= 0 ? formatWan(gapInfo.gap) : `超過 ${formatWan(Math.abs(gapInfo.gap))}`)
      : "待補";
    document.getElementById("sbHours").textContent = trimVal(state.timeWeeklyHours) ? `${trimVal(state.timeWeeklyHours)} 小時` : "待補";
    const inv = parseNum(state.moneyInvestCap);
    const loss = parseNum(state.moneyLossCap);
    document.getElementById("sbBudget").textContent = (inv !== null || loss !== null)
      ? `${inv !== null ? formatWan(inv) : "待補"} ／ ${loss !== null ? formatWan(loss) : "待補"}`
      : "待補";
    const trackCount = state.trackRows.filter((t) => trimVal(t.name)).length;
    document.getElementById("sbTracks").textContent = trackCount > 0 ? `${trackCount} 項` : "尚未填寫";

    // Mobile bar
    document.getElementById("msbProgress").textContent = `${comp.count} / ${comp.total} 區已填`;
    document.getElementById("msbGap").textContent = `缺口：${gapInfo.gap !== null ? formatWan(gapInfo.gap) : "待補"}`;

    // Prompts
    const kickoff = buildKickoffPrompt();
    const kickoffEl = document.getElementById("kickoffPromptText");
    if (kickoffEl) kickoffEl.textContent = kickoff.text;

    const statsEl = document.getElementById("promptStats");
    if (statsEl) {
      statsEl.innerHTML = `
        <span class="stat-tag">已整合 ${kickoff.knownCount} 項已知資訊</span>
        <span class="stat-tag pending">${kickoff.pendingCount > 0 ? `保留 ${kickoff.pendingCount} 項「待補」交由 AI 分批詢問` : "全部區塊皆已填寫初稿"}</span>
        <span class="stat-tag">約 ${kickoff.text.length} 字</span>
      `;
    }

    const monthlyEl = document.getElementById("monthlyPromptText");
    if (monthlyEl) monthlyEl.textContent = buildMonthlyPrompt();

    // Reflect preferred AI tool in launch bar
    const pref = trimVal(state.aiToolPref);
    const launchLabel = document.getElementById("aiLaunchLabel");
    if (launchLabel) {
      launchLabel.textContent = pref && !pref.startsWith("通用")
        ? `複製後，開一個全新的 ${pref} 對話貼上送出：`
        : "複製後，開新對話貼上送出：";
    }
    document.querySelectorAll(".launch-pill[data-ai-pill]").forEach((pill) => {
      pill.classList.toggle("preferred", pill.dataset.aiPill === pref);
    });

    renderWorksheet();
  }

  // ---------- Hydrate Form Controls from State ----------
  function hydrateInputs() {
    document.querySelectorAll("[data-field]").forEach((el) => {
      const key = el.dataset.field;
      if (el.type === "checkbox") {
        el.checked = Boolean(state[key]);
      } else {
        el.value = state[key] ?? "";
      }
    });

    document.querySelectorAll("[data-monthly]").forEach((el) => {
      el.value = state[el.dataset.monthly] ?? "";
    });

    document.querySelectorAll("#incomeModelChips .chip").forEach((chip) => {
      chip.classList.toggle("selected", state.incomeModels.includes(chip.dataset.value));
    });

    document.getElementById("optIncludePdf").checked = Boolean(state.optIncludePdf);
    document.getElementById("optIncludeWorksheet").checked = Boolean(state.optIncludeWorksheet);
    document.getElementById("optIncludeSafety").checked = Boolean(state.optIncludeSafety);

    document.querySelectorAll(".mode-btn[data-promptmode]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.promptmode === state.promptMode);
    });

    renderIncomeRows();
    renderTrackRows();
    updateAllComputedViews();
  }

  // ---------- Navigation ----------
  function goToStep(stepKey) {
    currentStep = stepKey;
    document.querySelectorAll(".step-tab[data-step]").forEach((t) => {
      t.classList.toggle("active", t.dataset.step === stepKey);
    });
    document.querySelectorAll(".step-panel[data-panel]").forEach((p) => {
      p.classList.toggle("active", p.dataset.panel === stepKey);
    });

    const nav = document.getElementById("stepNav");
    if (nav) {
      const y = nav.getBoundingClientRect().top + window.scrollY - 20;
      if (window.scrollY > y + 80 || window.innerWidth <= 860) {
        window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
      }
    }
    updateAllComputedViews();
  }

  function goToOutTab(tabKey) {
    currentOutTab = tabKey;
    document.querySelectorAll(".output-tab[data-outtab]").forEach((t) => {
      const active = t.dataset.outtab === tabKey;
      t.classList.toggle("active", active);
      t.setAttribute("aria-selected", String(active));
    });
    document.querySelectorAll(".outtab-panel[data-outpanel]").forEach((p) => {
      p.classList.toggle("active", p.dataset.outpanel === tabKey);
    });
  }

  // ---------- Bind Events ----------
  function bindEvents() {
    // Simple fields
    document.querySelectorAll("[data-field]").forEach((el) => {
      const eventName = el.type === "checkbox" || el.tagName === "SELECT" ? "change" : "input";
      el.addEventListener(eventName, (e) => {
        const key = e.target.dataset.field;
        state[key] = e.target.type === "checkbox" ? e.target.checked : e.target.value;
        saveState();
        updateAllComputedViews();
      });
    });

    // Monthly fields
    document.querySelectorAll("[data-monthly]").forEach((el) => {
      const eventName = el.tagName === "SELECT" ? "change" : "input";
      el.addEventListener(eventName, (e) => {
        state[e.target.dataset.monthly] = e.target.value;
        saveState();
        updateAllComputedViews();
      });
    });

    // Income model chips
    document.querySelectorAll("#incomeModelChips .chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        const val = chip.dataset.value;
        if (state.incomeModels.includes(val)) {
          state.incomeModels = state.incomeModels.filter((v) => v !== val);
          chip.classList.remove("selected");
        } else {
          state.incomeModels.push(val);
          chip.classList.add("selected");
        }
        saveState();
        updateAllComputedViews();
      });
    });

    // Quick fill buttons
    document.querySelectorAll(".qf-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const targetId = btn.dataset.target;
        const val = btn.dataset.value;
        const el = document.getElementById(targetId);
        if (el) {
          el.value = val;
          state[targetId] = val;
          saveState();
          updateAllComputedViews();
          showToast("已套用參考句，可再自由微調");
        }
      });
    });

    // Step nav tabs & goto buttons
    document.querySelectorAll("[data-step]").forEach((btn) => {
      btn.addEventListener("click", () => goToStep(btn.dataset.step));
    });
    document.querySelectorAll("[data-goto]").forEach((btn) => {
      btn.addEventListener("click", () => goToStep(btn.dataset.goto));
    });

    // Output subtabs
    document.querySelectorAll(".output-tab[data-outtab]").forEach((btn) => {
      btn.addEventListener("click", () => goToOutTab(btn.dataset.outtab));
    });

    // Dynamic add buttons
    document.getElementById("btnAddIncomeRow").addEventListener("click", () => {
      state.incomeRows.push({ name: "", monthly: "", nature: "待補" });
      saveState();
      renderIncomeRows();
      updateAllComputedViews();
    });

    document.getElementById("btnAddTrackRow").addEventListener("click", () => {
      state.trackRows.push({
        name: "",
        role: "交給 AI 判斷",
        sharedAudience: "待補",
        weeklyHours: "",
        note: ""
      });
      saveState();
      renderTrackRows();
      updateAllComputedViews();
    });

    // Prompt options
    [
      ["optIncludePdf", "optIncludePdf"],
      ["optIncludeWorksheet", "optIncludeWorksheet"],
      ["optIncludeSafety", "optIncludeSafety"]
    ].forEach(([id, key]) => {
      document.getElementById(id).addEventListener("change", (e) => {
        state[key] = e.target.checked;
        saveState();
        updateAllComputedViews();
      });
    });

    document.querySelectorAll(".mode-btn[data-promptmode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.promptMode = btn.dataset.promptmode;
        document.querySelectorAll(".mode-btn[data-promptmode]").forEach((b) => {
          b.classList.toggle("active", b.dataset.promptmode === state.promptMode);
        });
        saveState();
        updateAllComputedViews();
      });
    });

    // Copy buttons
    const copyMain = () => copyText(buildKickoffPrompt().text, "已複製啟動 Prompt！貼進新 AI 對話送出即可");
    document.getElementById("btnCopyMain").addEventListener("click", copyMain);
    document.getElementById("btnCopyMainBottom").addEventListener("click", copyMain);
    document.getElementById("btnCopySidebar").addEventListener("click", copyMain);
    document.getElementById("btnCopyMobile").addEventListener("click", copyMain);

    document.getElementById("btnCopyRescue").addEventListener("click", () => {
      copyText("請照指令，一次一批，先從還沒確認的項目開始。", "已複製救場句！");
    });

    document.getElementById("btnCopyMonthly").addEventListener("click", () => {
      copyText(buildMonthlyPrompt(), "已複製每月檢視 Prompt！貼回原對話即可");
    });

    document.getElementById("btnDownloadTxt").addEventListener("click", () => {
      const year = trimVal(state.planYear).replace(/[^\w\u4e00-\u9fff]/g, "") || "年度";
      downloadTxt(`個人商業模式規劃_AI啟動指令_${year}.txt`, buildKickoffPrompt().text);
    });

    document.getElementById("btnPrintWorksheet").addEventListener("click", () => {
      window.print();
    });

    // Demo & Reset
    document.getElementById("btnLoadDemo").addEventListener("click", () => {
      state = DEMO_STATE();
      saveState();
      hydrateInputs();
      showToast("已載入 PDF 示範資料（假設情境），可直接檢視 Prompt！");
    });

    document.getElementById("btnResetAll").addEventListener("click", () => {
      if (!confirm("確定要清空所有已填寫的內容並重新開始嗎？此動作無法復原。")) return;
      state = DEFAULT_STATE();
      saveState();
      hydrateInputs();
      goToStep("goals");
      showToast("已清空，可以重新填寫");
    });
  }

  // ---------- Init ----------
  hydrateInputs();
  bindEvents();
  // Quietly verify PDF view link is kept accessible for debugging
  void PDF_VIEW_URL;
  void currentStep;
  void currentOutTab;
})();
