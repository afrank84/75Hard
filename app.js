import "./landscape.js";
import { valid } from "./model.js";
const $ = (id) => document.getElementById(id);
const iso = () => {
  let d = new Date();
  return new Date(+d - d.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
};
const fresh = () => ({ start: iso(), days: Array(75).fill(0) });
const tasks = [
  [
    "First workout",
    "45 minutes • indoors or outdoors",
    "M3 20h18L14 6l-4 7-2-3z M3 5a2 2 0 1 0 4 0a2 2 0 1 0-4 0",
  ],
  [
    "Second workout",
    "45 minutes • indoors or outdoors",
    "M3 8v8m3-11v14m12-14v14m3-11v8M1 12h22",
  ],
  [
    "Check off my daily list",
    "Complete every item",
    "M3 6l2 2 4-5M12 6h9M3 13l2 2 4-5M12 13h9M3 20l2 2 4-5M12 20h9",
  ],
  [
    "Drink water",
    "1 liter",
    "M12 2Q5 11 5 15a7 7 0 0 0 14 0Q19 11 12 2 M9 15q0 3 3 3",
  ],
  [
    "Practice a foreign language",
    "Speak, listen, read, or write",
    "M3 4h18v13H9l-6 4z M7 10h1m3 0h1m3 0h1",
  ],
  [
    "Read scripture",
    "Daily Bible reading",
    "M6 2h13v16H6a2 2 0 0 0 0 4h13M4 20V4q0-2 2-2M12 6v8m-3-5h6",
  ],
];
const incoming = location.hash.slice(1);
const key = /^[a-f0-9]{32}$/.test(incoming)
  ? incoming
  : localStorage.getItem("room") || crypto.randomUUID().replaceAll("-", "");
localStorage.setItem("room", key);
const storage = "75hard." + key;
let enabled = !!incoming || !!localStorage.getItem(storage + ".shared");
let players =
  JSON.parse(localStorage.getItem(storage) || "null") ||
  ["Player 1", "Player 2"].map((name) => ({
    data: { ...fresh(), name },
    revision: 0,
    dirty: false,
  }));
let active = Number(localStorage.getItem(storage + ".player")) || 0;
let state = players[active],
  busy = false;
function scoreboard() {
  const scores = players.map(({ data: { name, days, start } }, i) => {
    const today = (Date.parse(iso()) - Date.parse(start)) / 86400000;
    const count = days.filter((x) => x === 63).length;
    let streak = 0;
    for (
      let j = Math.min(74, today - (days[today] !== 63 ? 1 : 0));
      j >= 0 && days[j] === 63;
      j--
    )
      streak++;
    const checks = (days[today] || 0).toString(2).split("1").length - 1;
    const button = $(i ? "two" : "one");
    button.setAttribute("aria-pressed", i === active);
    button.innerHTML =
      "<span></span><sub>" +
      count +
      " days · " +
      streak +
      " streak · " +
      checks +
      "/6 today</sub>";
    button.firstChild.textContent = name;
    button.onclick = () => {
      active = i;
      localStorage.setItem(storage + ".player", i);
      state = players[i];
      visit(current());
    };
    return count * 100 + streak;
  });
  $("result").textContent =
    scores[0] === scores[1]
      ? "Tied"
      : players[Number(scores[1] > scores[0])].data.name + " leads";
}
const elapsed = () =>
  Math.floor((Date.parse(iso()) - Date.parse(state.data.start)) / 86400000);
const current = () => Math.max(0, Math.min(74, elapsed()));
let day = current(),
  last = iso();
function status(t) {
  $("status").textContent = $("message").textContent = t;
}
function persist() {
  try {
    localStorage.setItem(storage, JSON.stringify(players));
  } catch {
    status("Storage unavailable. Export your backup before leaving.");
    return false;
  }
  return true;
}
function render() {
  scoreboard();
  const { days, start } = state.data;
  const count = days.filter((x) => x === 63).length;
  const date = new Date(Date.parse(start) + day * 86400000);
  $("date").textContent = date.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
  $("number").textContent = String(day + 1).padStart(2, "0");
  $("prev").disabled = !day;
  $("next").disabled = day >= current();
  $("today").textContent = elapsed() > 74 ? "Last day" : "Today";
  $("history").textContent = state.data.name + " · Progress";
  const offsets = players.map(
    ({ data }) => (+date - Date.parse(data.start)) / 86400000,
  );
  const labels = players.map(({ data }, j) => {
    const mask = data.days[offsets[j]];
    const n =
      mask === undefined ? "—" : mask.toString(2).split("1").length - 1 + "/6";
    return "<span><b></b><sub>" + n + "</sub></span>";
  });
  $("count").innerHTML = labels.join("");
  $("count")
    .querySelectorAll("b")
    .forEach((b, i) => (b.textContent = players[i].data.name));
  $("tasks").innerHTML = tasks
    .map(([title, desc, path], i) => {
      const controls = players
        .map(({ data }, j) => {
          const mask = data.days[offsets[j]];
          return `<button data-player="${j}" data-day="${offsets[j]}" aria-pressed="${!!(mask & (1 << i))}" ${mask === undefined ? "disabled" : ""}></button>`;
        })
        .join("");
      return `<div class="row"><div class="task"><svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg><span>${title}<sub>${desc}</sub></span></div>${controls}</div>`;
    })
    .join("");
  $("tasks")
    .querySelectorAll("button")
    .forEach((button, i) => {
      const task = tasks[Math.floor(i / 2)];
      button.setAttribute(
        "aria-label",
        players[i % 2].data.name + ", " + task[0] + ", " + task[1],
      );
    });
  let streak = 0;
  for (
    let i = current() - (days[current()] !== 63 && elapsed() < 75 ? 1 : 0);
    i >= 0 && days[i] === 63;
    i--
  )
    streak++;
  $("done").innerHTML = count + "<sub>Completed</sub>";
  $("streak").innerHTML = streak + "<sub>Day streak</sub>";
  $("left").innerHTML = 75 - count + "<sub>Remaining</sub>";
  $("percent").textContent = Math.floor((count * 100) / 75) + "%";
  document.querySelector("progress").value = count;
  $("grid").innerHTML = days
    .map(
      (x, i) =>
        `<button aria-label="Day ${i + 1}, ${x === 63 ? "complete" : x ? "partial" : "empty"}" aria-current="${i === day}" class="${x === 63 ? "full" : x ? "partial" : ""}" ${i > current() ? "disabled" : ""}>${i + 1}</button>`,
    )
    .join("");
}
function change(data, player = state) {
  player.data = data;
  player.dirty = true;
  render();
  if (persist())
    status("Saved on this device" + (enabled ? " · Sync pending" : ""));
  if (enabled) sync();
}
function visit(i) {
  day = i;
  render();
}
$("prev").onclick = () => visit(day - 1);
$("next").onclick = () => visit(day + 1);
$("today").onclick = () => visit(current());
for (const id of ["tasks", "grid"])
  $(id).onclick = (e) => {
    const button = e.target.closest("button");
    if (!button || button.disabled) return;
    const i = [...$(id).querySelectorAll("button")].indexOf(button);
    if (id === "grid") visit(i);
    else {
      const player = players[button.dataset.player];
      const data = structuredClone(player.data);
      data.days[button.dataset.day] ^= 1 << Math.floor(i / 2);
      change(data, player);
    }
    $(id).querySelectorAll("button")[i].focus({ preventScroll: true });
  };
$("rename").onclick = () => {
  const name = $("name").value.trim();
  if (name) change({ ...state.data, name });
};
$("settings").onclick = () => {
  $("name").value = state.data.name;
  $("start").max = iso();
  $("start").value = state.data.start;
  document.querySelector("dialog").showModal();
};
function replace(data) {
  if (
    !valid(data) ||
    data.start > iso() ||
    data.days.some(
      (v, i) =>
        v && i > (Date.parse(iso()) - Date.parse(data.start)) / 86400000,
    )
  )
    return alert("Check the start date and backup. Future days must be empty.");
  if (!confirm("Replace your current challenge with this one?")) return;
  change({ start: data.start, days: data.days, name: state.data.name });
  visit(current());
  document.querySelector("dialog").close();
}
$("change").onclick = () => replace({ ...state.data, start: $("start").value });
$("reset").onclick = () => replace(fresh());
$("save").onclick = () => {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify(state.data)], { type: "application/json" }),
  );
  a.download = "75-hard-" + iso() + ".json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};
$("load").onclick = () => $("file").click();
$("file").onchange = async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  e.target.value = "";
  try {
    replace(JSON.parse(await file.text()));
  } catch {
    alert("Cannot read this backup.");
  }
};
async function api(payload) {
  const r = await fetch("./api/state", {
    method: payload ? "PUT" : "GET",
    headers: {
      Authorization: "Bearer " + key,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(10000),
  });
  if (r.status === 401) throw Error("Check your sync key.");
  if (r.status === 409)
    throw Error("Cloud progress changed. Sync again to review.");
  if (!r.ok || !r.headers.get("content-type")?.includes("application/json"))
    throw Error("Cloud unavailable. Check database setup.");
  return r.json();
}

async function sync() {
  if (busy || !enabled) return false;
  busy = true;
  try {
    const remote = await api();
    let refresh = false;
    for (let i = 0; i < 2; i++) {
      const local = players[i],
        other = remote.players[i];
      if (other && other.revision !== local.revision) {
        if (!valid(other.data)) throw Error("Invalid remote progress.");
        if (local.dirty) {
          if (
            !confirm(
              local.data.name +
                " changed on another device. Load that version? Cancel to pause and export your local backup.",
            )
          ) {
            enabled = false;
            throw Error("Sync paused. Export your backup and sync again.");
          }
        }
        players[i] = { ...other, dirty: false };
        state = players[active];
        refresh = true;
        persist();
      }
    }
    if (refresh) visit(Math.min(day, current()));
    for (let i = 0; i < 2; i++) {
      const local = players[i];
      if (!remote.players[i] && !local.dirty && incoming) continue;
      while (local.dirty || !remote.players[i]) {
        const sent = local.data;
        const result = await api({
          player: i,
          data: sent,
          revision: local.revision,
        });
        local.revision = result.revision;
        local.dirty = sent !== local.data;
        persist();
        if (!local.dirty) break;
      }
    }
    localStorage.setItem(storage + ".shared", "1");
    status("Synced · Both players");
    return true;
  } catch (e) {
    status("Saved locally · " + e.message);
    return false;
  } finally {
    busy = false;
  }
}
$("connect").onclick = () => {
  enabled = true;
  sync();
};
$("invite").onclick = async () => {
  enabled = true;
  if (!(await sync())) return;
  const link = location.href.split("#")[0] + "#" + key;
  $("link").hidden = false;
  $("link").value = link;
  $("link").select();
  try {
    await navigator.clipboard.writeText(link);
    status("Shared link copied");
  } catch {
    status("Copy the selected link");
  }
};
window.addEventListener("hashchange", () => location.reload());
window.addEventListener("storage", (e) => {
  if (e.key === storage && e.newValue && !busy) {
    players = JSON.parse(e.newValue);
    state = players[active];
    visit(Math.min(day, current()));
  }
});
setInterval(() => {
  if (last !== iso()) {
    last = iso();
    visit(current());
  }
  if (enabled && !document.hidden) sync();
}, 15000);
if (persist()) status("Saved on this device");
render();
if (enabled) sync();
if ("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js");
