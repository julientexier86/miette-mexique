// This namespace is intentionally outside the classic campaign import / restore set.
const journey = (() => {
  const params = new URLSearchParams(location.search);
  if (["libre", "carnet", "manual", "chapitre"].some((k) => params.has(k)))
    location.replace("./classique.html" + location.search + location.hash);
  const name = "miette.renaissance.4";
  const fresh = () => ({ wins: {}, check: {}, sound: true });
  let reliable = true;
  function read() {
    try {
      const data = JSON.parse(localStorage.getItem(name) || "null");
      if (data?.wins && data.check) return data;
      // Same checkpoint indices. Keep V110 records in their original slot only.
      const last = JSON.parse(
        localStorage.getItem("miette.renaissance.3") || "null",
      );
      if (last?.wins && last.check) {
        for (const n of Object.keys(last.wins)) last.wins[n] = 0;
        return last;
      }
      const prior = JSON.parse(
        localStorage.getItem("miette.renaissance.2") || "null",
      );
      if (prior?.wins && prior.check) {
        for (const key of Object.keys(prior.wins)) prior.wins[key] = 0;
        for (const point of Object.values(prior.check))
          if (point) point.previous = true;
        return prior;
      }
      // Preserve the shorter edition and import progress, not its records.
      const legacy = JSON.parse(
        localStorage.getItem("miette.renaissance.1") || "null",
      );
      if (!legacy?.wins || !legacy.check) return fresh();
      for (const key of Object.keys(legacy.wins)) legacy.wins[key] = 0;
      for (const point of Object.values(legacy.check))
        if (point) point.legacy = true;
      return legacy;
    } catch {
      reliable = false;
      return fresh();
    }
  }
  const data = read();
  function write(change) {
    const copy = reliable ? read() : data;
    change(copy);
    Object.assign(data, copy);
    try {
      localStorage.setItem(name, JSON.stringify(data));
      reliable = true;
    } catch {
      reliable = false;
    }
  }
  // Import access only. Classic medals and a partially completed run stay intact.
  function classic() {
    try {
      const val = (k) => localStorage.getItem("miette-" + k);
      const mask = Number(val("chapter-one-v1")) || 0;
      let temple = false;
      try {
        temple = JSON.parse(val("chichen-missions-1"))?.done === true;
      } catch {}
      const done = (k) => val(k + "-v1") === "done";
      const progress = [
        mask & 1 || Number(val("best-500k-v49")) > 0,
        mask & 2,
        mask & 4 || temple,
        done("coba-clairiere"),
        val("coba-prototype-1") === "done",
        done("coba-finale") || val("coba-finale-v1") === "legacy",
        val("tulum-premier-signal") === "done" ||
          /^[0-3]$/.test(val("tulum-passe-v1")),
        val("tulum-passe-v1") === "3",
        done("tulum-finale") || val("tulum-finale-v1") === "legacy",
        !!val("bacalar-original-v1"),
        ...[
          "bacalar-chenaux",
          "bacalar-fort",
          "puerto-fanaux",
          "puerto-jetee",
          "puerto-vente",
          "holbox-brume",
          "holbox-mangrove",
          "holbox-feu",
        ].map(done),
      ];
      return progress.reduce((r, x, i) => (x ? i + 1 : r), 0);
    } catch {
      return 0;
    }
  }
  const unlocked = () =>
    Math.min(
      19,
      1 +
        Math.max(
          classic(),
          0,
          ...Object.keys(data.wins)
            .map(Number)
            .filter((x) => Number.isInteger(x) && x > 0 && x <= 18),
        ),
    );
  const unlocked3D = () =>
    Math.min(
      19,
      1 +
        Math.max(
          0,
          ...Object.keys(data.wins)
            .map(Number)
            .filter((x) => Number.isInteger(x) && x > 0 && x <= 18),
        ),
    );
  const suggested =
    data.last >= 1 && data.last <= unlocked() && Number.isInteger(data.last)
      ? data.last
      : unlocked3D();
  const want = Number(params.get("n")),
    id = want >= 1 && want <= 19 && Number.isInteger(want) ? want : suggested;
  const showcase =
    id % 3 === 0 &&
    params.get("finale") === "1" &&
    params.get("piste") !== "112";
  const trial = showcase || id > unlocked() || params.get("essai") === "1";
  // Keep the V111 race and the free garden in different slots. Both unlock level six.
  const garden = id === 5 && params.get("piste") !== "111";
  const free = id !== 19 && id !== 5 && params.get("piste") !== "112";
  const saved = trial
    ? null
    : garden
      ? data.gardenSave
      : free
        ? data.roam?.[id]
        : data.check[id];
  function checkpoint(snap) {
    if (trial || id === 19) return;
    write((d) => {
      d.last = id;
      if (free) {
        d.roam ??= {};
        if (snap) d.roam[id] = snap;
        else delete d.roam[id];
      } else if (garden) {
        if (snap) d.gardenSave = snap;
        else delete d.gardenSave;
      } else if (snap) d.check[id] = snap;
      else delete d.check[id];
    });
  }
  function victory(time, result, assisted = false) {
    if (trial || id === 19) return;
    write((d) => {
      d.last = id + 1;
      if (assisted) {
        d.adventure ??= {};
        d.adventure[id] = Math.min(
          d.adventure[id] || Infinity,
          Number(time.toFixed(2)),
        );
      }
      if (free) {
        if (d.roam) delete d.roam[id];
        d.wins[id] ??= 0;
        d.explored ??= {};
        if (!assisted && result.finale?.finishTime) {
          const f = result.finale.freestyle;
          if (f?.score) {
            d.freestyle ??= {};
            const prior = d.freestyle[id];
            d.freestyle[id] = {
              score: Math.max(prior?.score || 0, f.score),
              best: Math.max(prior?.best || 0, f.best),
              perfect: Math.max(prior?.perfect || 0, f.perfect),
            };
          }
          d.sportFinals ??= {};
          const time = Number(result.finale.finishTime.toFixed(2)),
            last = d.sportFinals[id];
          if (!last || time < last.time)
            d.sportFinals[id] = { time, path: result.finale.choices.slice() };
        }
        const old = d.explored[id];
        d.explored[id] = {
          time: assisted
            ? old?.time
            : Math.min(old?.time || Infinity, Number(time.toFixed(2))),
          secrets: (old?.secrets || 0) | result.secrets,
          cuts: (old?.cuts || 0) | result.cuts,
        };
        return;
      }
      if (garden) {
        delete d.gardenSave;
        d.wins[5] ??= 0;
        if (!assisted)
          d.gardenTime = Math.min(
            d.gardenTime || Infinity,
            Number(time.toFixed(2)),
          );
        d.gardenSecrets = (d.gardenSecrets || 0) | result.secrets;
        if (!assisted)
          d.gardenCombo = Math.max(d.gardenCombo || 0, result.best);
        return;
      }
      delete d.check[id];
      d.wins[id] = Math.min(
        Number(d.wins[id]) || Infinity,
        Number(time.toFixed(2)),
      );
    });
  }
  return {
    id,
    garden,
    free,
    data,
    trial,
    showcase,
    suggested,
    saved,
    checkpoint,
    victory,
    unlocked,
    sound: (on) => write((d) => (d.sound = on)),
    ok: () => reliable,
  };
})();
if ("serviceWorker" in navigator && window.isSecureContext) {
  const indicator = document.getElementById("offline");
  let confirmed = null;
  let retry;
  let request = 0,
    attempts = 0;
  navigator.serviceWorker.addEventListener("message", (e) => {
    if (e.data?.build !== "120" || confirmed) return;
    if (e.data.assetError)
      indicator.textContent =
        "Installation interrompue · Rouvre le jeu en ligne";
    if (e.data.downloaded)
      indicator.textContent =
        "Hors ligne · " + e.data.downloaded + " / " + e.data.total;
  });
  function verify() {
    clearTimeout(retry);
    const worker = navigator.serviceWorker.controller;
    if (!worker || confirmed === worker) return;
    const token = ++request;
    // Ignore stale replies if the active worker changes on first installation.
    // Retry an unanswered status request after the worker finishes activating.
    if (++attempts < 4) retry = setTimeout(verify, 4500);
    const channel = new MessageChannel();
    channel.port1.onmessage = ({ data }) => {
      channel.port1.close();
      if (token !== request || worker !== navigator.serviceWorker.controller)
        return;
      clearTimeout(retry);
      confirmed = data.build === "120" && data.complete ? worker : null;
      indicator.textContent =
        data.build === "120" && data.complete
          ? "Jeu disponible hors ligne"
          : "Installation hors ligne en cours";
    };
    worker.postMessage("offline-status", [channel.port2]);
  }
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    confirmed = null;
    attempts = 0;
    verify();
  });
  navigator.serviceWorker.ready.then(verify);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) verify();
  });
  navigator.serviceWorker
    .register("./sw.js", { updateViaCache: "none" })
    .then(verify)
    .catch(() => (indicator.textContent = "Hors ligne indisponible"));
}
function fault() {
  const error = document.getElementById("fault");
  error.hidden = false;
  document.getElementById("intro").hidden = true;
}
window.addEventListener("error", fault);
window.addEventListener("unhandledrejection", fault);
document.querySelector("canvas").addEventListener("webglcontextlost", fault);
