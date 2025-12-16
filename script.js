// Queue Killer (demo, no backend)
// Uses localStorage to persist queue state between pages.

const STORAGE_KEY = "qk_state";

const DEFAULT_STATE = {
  service: "University Canteen",
  nowServing: 12,
  queueSize: 5,
  paused: false,
  myTicket: null
};

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_STATE };
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_STATE, ...parsed };
  } catch (e) {
    return { ...DEFAULT_STATE };
  }
}

function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function setText(id, value) {
  const el = document.getElementById(id);
  if (el) el.textContent = String(value);
}

function getServiceFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const s = params.get("service");
  if (!s) return null;

  // Support simple values: canteen/doctor/advisor
  if (s === "canteen") return "University Canteen";
  if (s === "doctor") return "Campus Doctor";
  if (s === "advisor") return "Academic Advisor";

  // Or allow any custom text
  return s;
}

function calcEta(queueSize) {
  // demo formula: 2 minutes per person, minimum 5
  return Math.max(5, Number(queueSize) * 2);
}

function calcPosition(nowServing, myTicket) {
  if (!myTicket) return "-";
  const pos = myTicket - nowServing;
  return pos <= 0 ? 0 : pos;
}

function initCommon() {
  const state = loadState();

  const fromUrl = getServiceFromUrl();
  if (fromUrl) {
    state.service = fromUrl;
    saveState(state);
  }
}

/* -------------------- QUEUE PAGE -------------------- */
function initQueuePage() {
  const state = loadState();

  setText("serviceName", state.service);
  setText("nowServing", "#" + state.nowServing);
  setText("peopleWaiting", state.queueSize);
  setText("eta", calcEta(state.queueSize) + " min");

  const pausedBadge = document.getElementById("pausedBadge");
  if (pausedBadge) {
    pausedBadge.hidden = !state.paused; // clean way
    pausedBadge.textContent = "Paused";
  }

  const bookBtn = document.getElementById("bookBtn");
  if (bookBtn) {
    bookBtn.disabled = state.paused;
    bookBtn.textContent = state.paused ? "Queue Paused" : "Book Slot";

    bookBtn.addEventListener("click", () => {
      if (state.paused) return;

      // issue a ticket number based on current state
      const newTicket = state.nowServing + state.queueSize + 1;
      state.myTicket = newTicket;
      state.queueSize = state.queueSize + 1;

      saveState(state);
      window.location.href = "ticket.html";
    });
  }
}

/* -------------------- TICKET PAGE -------------------- */
function initTicketPage() {
  const state = loadState();

  // If user opened ticket page directly, create a ticket anyway (demo)
  if (!state.myTicket) {
    state.myTicket = state.nowServing + state.queueSize + 1;
    state.queueSize = state.queueSize + 1;
    saveState(state);
  }

  setText("ticketService", state.service);
  setText("ticketNo", "#" + state.myTicket);
  setText("ticketPos", calcPosition(state.nowServing, state.myTicket));
  setText("ticketEta", calcEta(state.queueSize) + " min");

  const cancelBtn = document.getElementById("cancelBtn");
  if (cancelBtn) {
    cancelBtn.addEventListener("click", () => {
      // demo: reduce queue size by 1 if possible, clear ticket
      if (state.queueSize > 0) state.queueSize = state.queueSize - 1;
      state.myTicket = null;
      saveState(state);

      alert("Demo: Ticket cancelled");
      window.location.href = "services.html";
    });
  }
}

/* -------------------- ADMIN PAGE -------------------- */
function initAdminPage() {
  const state = loadState();

  setText("adminService", state.service);
  setText("adminStatus", state.paused ? "Paused" : "Active");
  setText("adminNowServing", "#" + state.nowServing);
  setText("adminNext", "#" + (state.nowServing + 1));
  setText("adminQueueSize", state.queueSize);

  const callNextBtn = document.getElementById("callNextBtn");
  const skipBtn = document.getElementById("skipBtn");
  const pauseBtn = document.getElementById("pauseBtn");
  const resetBtn = document.getElementById("resetBtn");

  if (callNextBtn) {
    callNextBtn.addEventListener("click", () => {
      if (state.paused) return alert("Queue is paused (demo).");
      if (state.queueSize <= 0) return alert("No one is waiting (demo).");

      state.nowServing = state.nowServing + 1;
      state.queueSize = state.queueSize - 1;

      // If user's ticket has already passed, clear it
      if (state.myTicket && state.myTicket <= state.nowServing) {
        state.myTicket = null;
      }

      saveState(state);
      location.reload();
    });
  }

  if (skipBtn) {
    skipBtn.addEventListener("click", () => {
      if (state.paused) return alert("Queue is paused (demo).");

      state.nowServing = state.nowServing + 1;

      if (state.myTicket && state.myTicket <= state.nowServing) {
        state.myTicket = null;
      }

      saveState(state);
      alert("Demo: skipped one ticket");
      location.reload();
    });
  }

  if (pauseBtn) {
    pauseBtn.addEventListener("click", () => {
      state.paused = !state.paused;
      saveState(state);
      location.reload();
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      localStorage.removeItem(STORAGE_KEY);
      alert("Demo reset complete.");
      location.reload();
    });
  }
}

/* -------------------- MAIN ROUTER -------------------- */
(function main() {
  initCommon();

  const page = (document.body.getAttribute("data-page") || "").toLowerCase();

  if (page === "queue") initQueuePage();
  if (page === "ticket") initTicketPage();
  if (page === "admin") initAdminPage();
})();