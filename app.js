/* ============================================================
   個人年度商業模式規劃｜AI 啟動懶人包
   Minimal 7-screen guided flow + commitment gate + copy prompt
   ============================================================ */

(() => {
  "use strict";

  const TOTAL_STEPS = 7;
  const RESCUE_TEXT = "請照指令，一次一批，先從目標開始。";

  let current = "1";
  let toastTimer = null;

  const progressFill = document.getElementById("progressFill");
  const stepCounter = document.getElementById("stepCounter");
  const btnBack = document.getElementById("btnBack");
  const btnNotReady = document.getElementById("btnNotReady");
  const btnBackToDecision = document.getElementById("btnBackToDecision");
  const commitCheckboxes = Array.from(document.querySelectorAll('[data-commit]'));
  const btnUnlockPrompt = document.getElementById("btnUnlockPrompt");
  const btnCopyPrompt = document.getElementById("btnCopyPrompt");
  const btnCopyRescue = document.getElementById("btnCopyRescue");
  const promptTextEl = document.getElementById("promptText");
  const toastEl = document.getElementById("toast");

  function showSlide(target) {
    current = String(target);
    document.querySelectorAll(".slide").forEach((s) => {
      s.classList.toggle("active", s.dataset.slide === current);
    });

    if (current === "not-ready") {
      progressFill.style.width = `${(5 / TOTAL_STEPS) * 100}%`;
      stepCounter.textContent = "先休息一下";
      btnBack.classList.remove("hidden");
    } else {
      const n = Number(current);
      progressFill.style.width = `${(n / TOTAL_STEPS) * 100}%`;
      stepCounter.textContent = `${n} / ${TOTAL_STEPS}`;
      btnBack.classList.toggle("hidden", n <= 1);
    }

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function goBack() {
    if (current === "not-ready") {
      showSlide("5");
      return;
    }
    const n = Number(current);
    if (n > 1) {
      showSlide(String(n - 1));
    }
  }

  function updateCommitState() {
    let count = 0;
    commitCheckboxes.forEach((cb) => {
      const card = cb.closest(".commit-item");
      if (card) card.classList.toggle("checked", cb.checked);
      if (cb.checked) count += 1;
    });

    const allDone = count === commitCheckboxes.length;
    btnUnlockPrompt.disabled = !allDone;
    btnUnlockPrompt.textContent = allDone
      ? "領取 AI 啟動指令 →"
      : `請先完成上方確認（${count} / ${commitCheckboxes.length}）`;
  }

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2400);
  }

  async function copyText(text, successMsg) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        throw new Error("fallback");
      }
      showToast(successMsg);
      return true;
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.left = "-9999px";
      ta.setAttribute("readonly", "");
      document.body.appendChild(ta);
      ta.select();
      let ok = false;
      try {
        ok = document.execCommand("copy");
        showToast(ok ? successMsg : "複製失敗，請手動選取框內文字複製");
      } catch {
        showToast("複製失敗，請手動選取框內文字複製");
      }
      document.body.removeChild(ta);
      return ok;
    }
  }

  // Navigation buttons
  document.querySelectorAll("[data-next]").forEach((btn) => {
    btn.addEventListener("click", () => showSlide(btn.dataset.next));
  });

  btnBack.addEventListener("click", goBack);
  btnNotReady.addEventListener("click", () => showSlide("not-ready"));
  btnBackToDecision.addEventListener("click", () => showSlide("5"));

  // Commitment checklist
  commitCheckboxes.forEach((cb) => {
    cb.addEventListener("change", updateCommitState);
  });

  btnUnlockPrompt.addEventListener("click", () => {
    if (!btnUnlockPrompt.disabled) showSlide("7");
  });

  // Copy main prompt
  btnCopyPrompt.addEventListener("click", async () => {
    const ok = await copyText(promptTextEl.textContent.trim(), "已複製！開新 AI 對話貼上送出即可");
    if (ok) {
      const orig = btnCopyPrompt.textContent;
      btnCopyPrompt.textContent = "✓ 已複製！去貼給 AI 吧";
      btnCopyPrompt.classList.add("btn-copied");
      setTimeout(() => {
        btnCopyPrompt.textContent = orig;
        btnCopyPrompt.classList.remove("btn-copied");
      }, 2200);
    }
  });

  // Copy rescue line
  btnCopyRescue.addEventListener("click", () => {
    copyText(RESCUE_TEXT, "已複製救場句！");
  });

  // Gentle keyboard support (ArrowLeft / ArrowRight on slides 1–4)
  document.addEventListener("keydown", (e) => {
    if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;
    if (e.key === "ArrowLeft" && current !== "1") {
      goBack();
    } else if (e.key === "ArrowRight") {
      const n = Number(current);
      if (n >= 1 && n <= 4) showSlide(String(n + 1));
    }
  });

  // Init
  updateCommitState();
  showSlide("1");
})();
