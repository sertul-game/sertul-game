// Anklickbare Sachen im Zimmer
(() => {
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const beep = f => {
    if (document.getElementById("audio-label")?.textContent !== "TON AN") return;
    const a = beep.a ||= new AudioContext(), o = a.createOscillator(), g = a.createGain();
    o.type = "square"; o.frequency.value = f; g.gain.value = .04; g.gain.exponentialRampToValueAtTime(.001, a.currentTime + .2);
    o.connect(g).connect(a.destination); o.start(); o.stop(a.currentTime + .2);
  };
  const move = (el, frames, ms = 600) => el.animate(frames, { duration: ms, easing: "ease-in-out" });
  const wiggle = el => move(el, [{ rotate: "0deg" }, { rotate: "-9deg" }, { rotate: "7deg" }, { rotate: "-4deg" }, { rotate: "0deg" }]);
  const hop = el => move(el, [{ translate: "0 0" }, { translate: "0 -26px" }, { translate: "0 0" }, { translate: "0 -8px" }, { translate: "0 0" }]);
  const burst = (x, y) => {
    const bit = (css, frames) => { const s = document.createElement("span"); s.className = "room-bit"; s.style.cssText = `left:${x}px;top:${y}px;${css}`; document.body.append(s); s.animate(frames, { duration: 550, easing: "steps(7)" }).onfinish = () => s.remove(); };
    bit("width:20px;height:20px;border:4px solid #fff;translate:-50% -50%", [{ scale: 1, opacity: 1 }, { scale: 5, opacity: 0 }]);
    for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5; bit(`width:8px;height:8px;background:${i % 2 ? "#fff" : "#ffd84a"}`, [{ translate: "0 0", opacity: 1 }, { translate: `${Math.cos(a) * 70}px ${Math.sin(a) * 70}px`, opacity: 0 }]); }
  };
  // Pixelreihen der Konsole leicht überlappen, sonst blitzen beim Hüpfen Striche durch
  document.querySelectorAll(".console-svg rect").forEach(n => n.setAttribute("height", +n.getAttribute("height") + .15));
  const found = new Set((() => { try { return JSON.parse(localStorage.getItem("sertul-room")) || []; } catch { return []; } })());
  const names = ["Fenster", "Uhr", "Neon-Schrift", "Lavalampe", "Regal", "Lichterkette", "linkes Poster", "rechtes Poster", "Konsole", "Pflanze", "Tasse", "Controller", "Notizzettel"];
  // Abdunkeln mit Aussparung für den Bildschirm
  const shade = document.createElement("div"); shade.className = "room-shade"; document.body.append(shade);
  const fit = () => { const b = document.querySelector(".tv-screen").getBoundingClientRect(); Object.assign(shade.style, { left: b.left + "px", top: b.top + "px", width: b.width + "px", height: b.height + "px" }); };
  const dim = on => { fit(); shade.classList.toggle("on", on); };
  addEventListener("resize", fit); document.addEventListener("fullscreenchange", () => setTimeout(fit, 100));
  let hue = 0, bubble;
  // [Element, Aktion, Symbol, Ton, Sprüche]
  const things = [
    [".deco.win", el => { dim(el.classList.toggle("night")); }, "✨", 520, ["Tag und Nacht, wie du willst."]],
    [".deco.clock", el => move(el, [{ rotate: "0deg" }, { rotate: "720deg" }], 900), "⏰", 880, ["Zeit für noch eine Runde!"]],
    [".deco.neon", el => el.classList.toggle("off"), "⚡", 220, ["Bzzzt!"]],
    [".deco.lava", el => el.style.filter = `hue-rotate(${hue += 70}deg)`, "🫧", 330, ["Blubb."]],
    [".deco.shelf", hop, "📚", 180, ["Rumms!"]],
    [".deco.fairy, .fairy", () => document.body.classList.toggle("dark"), "💡", 660, ["Klick."]],
    [".poster:not(.poster-right)", wiggle, "🐷", 150, ["1:07:13"]],
    [".poster-right", wiggle, "⭐", 440, ["König der Incidents."]],
    [".console", hop, "💾", 990, ["Disk wird gelesen..."]],
    [".plant", wiggle, "🍃", 600, ["Gieß mich mal."]],
    [".mug", hop, "☕", 700, ["Kaffee."]],
    [".desk-controller", el => move(el, [{ rotate: "0deg", scale: 1 }, { rotate: "360deg", scale: 1.4 }, { rotate: "360deg", scale: 1 }], 700), "🎮", 780, ["Combo!"]],
    [".dk.note", wiggle, "🏆", 500, ["Du schaffst das!"]]
  ];
  const find = e => {
    if (e.target.closest(".tv-cabinet, button, input")) return;
    for (const t of things) for (const el of document.querySelectorAll(t[0])) {
      const r = el.getBoundingClientRect();
      if (r.width && e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) return [el, t];
    }
  };
  addEventListener("pointermove", e => document.documentElement.style.cursor = find(e) ? "pointer" : "");
  addEventListener("pointerdown", e => {
    const hit = find(e); if (!hit) return;
    const [el, [, act, icon, f, lines]] = hit;
    act(el); beep(f); burst(e.clientX, e.clientY);
    bubble?.remove(); const b = bubble = document.createElement("div"); b.className = "room-say"; b.textContent = pick(lines);
    document.body.append(b); setTimeout(() => b.remove(), 2500);
    // alle Dinge unter dem Klick zählen (auch überlappende), Fortschritt merken
    const inside = (n, x, y) => { const q = n.getBoundingClientRect(); return q.width && x >= q.left && x <= q.right && y >= q.top && y <= q.bottom; };
    things.forEach((t, i) => { if ([...document.querySelectorAll(t[0])].some(n => inside(n, e.clientX, e.clientY))) found.add(t[0]); });
    try { localStorage.setItem("sertul-room", JSON.stringify([...found])); } catch {}
    const tv = document.querySelector(".tv-cabinet");
    const reachable = t => [...document.querySelectorAll(t[0])].some(n => { const q = n.getBoundingClientRect(), x = q.left + q.width / 2, y = q.top + q.height / 2; return q.width && x >= 0 && x <= innerWidth && y >= 0 && y <= innerHeight && !inside(tv, x, y); });
    const all = things.filter(t => found.has(t[0]) || reachable(t)), missing = all.filter(t => !found.has(t[0]));
    b.textContent += missing.length ? `  (${all.length - missing.length}/${all.length}, fehlt: ${names[things.indexOf(missing[0])]})` : "";
    const o = el.getBoundingClientRect(), half = b.offsetWidth / 2 + 6;
    b.style.left = Math.min(innerWidth - half, Math.max(half, o.left + o.width / 2)) + "px";
    b.style.top = Math.max(b.offsetHeight + 4, o.top - 10) + "px";
    if (!missing.length) dispatchEvent(new Event("room-all"));
  });
})();

// Version 1.1: Versionsanzeige und Update-Karte
(() => {
  const tag = document.createElement("div"); tag.className = "version-tag"; tag.textContent = "FULL GAME | Version 10"; document.body.append(tag);
  const home = document.getElementById("home");
  const show = () => {
    if (home.hidden) return;
    watch.disconnect();
    const c = document.createElement("div"); c.className = "v11";
    c.innerHTML = '<h2>UPDATE 10</h2><img src="assets/skins/skin-unc.png" alt="Der Unc"><ul><li>Neuer Skin: Der Unc</li><li>Geheimes Theme bei 100 %</li><li>Boxwill kommt zu Besuch</li><li>Taler-Regen, Turbo und Perfekt-Bonus</li></ul><p class="go">Drücke eine Taste, um fortzufahren</p>';
    document.querySelector(".tv-screen").append(c);
    const close = e => { if (document.getElementById("fs-gate")) return; e?.stopImmediatePropagation(); e?.preventDefault(); c.remove(); removeEventListener("keydown", close, true); };
    c.addEventListener("click", () => close());
    addEventListener("keydown", close, true);
  };
  const watch = new MutationObserver(show);
  watch.observe(home, { attributes: true, attributeFilter: ["hidden"] });
  show();
})();

// Ab und zu schaut jemand links hinter dem Monitor hervor (Bild: assets/peek.png)
(() => {
  const img = new Image();
  img.onload = () => {
    const box = document.createElement("div"); box.className = "peek"; box.append(img); document.body.append(box);
    const later = () => setTimeout(() => {
      const r = document.querySelector(".tv-cabinet").getBoundingClientRect(), w = Math.min(180, r.left);
      if (w > 30) {
        box.style.cssText = `left:${r.left - w}px;top:${r.top + r.height * .35}px;width:${w}px;height:${w * 1.2}px`;
        box.classList.add("out"); setTimeout(() => box.classList.remove("out"), 3500);
      }
      later();
    }, 60000 + Math.random() * 90000);
    later();
  };
  img.src = "assets/peek.png";
})();
