(() => {
  "use strict";
  // Sertul-Game v7
  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");
  const W = 1280, H = 720;
  const $ = id => document.getElementById(id);

  // =========================================================
  // SPIELSTAND (Taler, Upgrades, Themes, Erfolge, Level)
  // =========================================================
  const SAVE_KEY = "sertulGameSave_v5";

  const UPGRADES = [
    { id: "gap",    icon: "🚪", name: "Weites Tor",     desc: "Die Lücke zwischen den Röhren wird größer.",
      effect: l => `+${l * 8} px Lücke`,            costs: [100, 200, 350, 500, 700, 900, 1100, 1400, 1700, 2000] },
    { id: "magnet", icon: "🧲", name: "Münz-Magnet",    desc: "Zieht Münzen und Diamanten aus der Umgebung an.",
      effect: l => `${l * 45} px Reichweite`,       costs: [100, 200, 350, 550, 800, 1100] },
    { id: "boost",  icon: "🪙", name: "Taler-Boost",    desc: "Jede eingesammelte Münze ist mehr wert.",
      effect: l => `+${l * 25} % Taler`,            costs: [100, 200, 350, 500, 700, 900, 1200, 1500, 1800, 2200] },
    { id: "shield", icon: "🛡️", name: "Schutzschild",   desc: "Übersteht Treffer. Wird jede Runde neu aufgeladen.",
      effect: l => `${l} Treffer pro Runde`,        costs: [250, 500, 800, 1100, 1500, 1900, 2300, 2800] },
    { id: "float",  icon: "🪶", name: "Leichtgewicht",  desc: "Weniger Schwerkraft, sanfterer Flug.",
      effect: l => `−${l * 5} % Schwerkraft`,       costs: [250, 600, 1100, 1800] },
    { id: "mini", icon: "🐜", name: "Mini-Modus", desc: "Kleinere Trefferfläche.", effect: l => `−${l * 6} px Trefferfläche`, costs: [250, 500, 850, 1300, 1800] },
    { id: "calm", icon: "🧘", name: "Ruhige Röhren", desc: "Weniger bewegliche Röhren und Minen.", effect: l => `Stufe ${l} Ruhe`, costs: [200, 450, 800, 1200] },
    { id: "regen", icon: "🔋", name: "Schild-Ladegerät", desc: "Lädt beim Fliegen Schilde nach.", effect: l => `+1 Schild alle ${45 - l * 7} Röhren`, costs: [400, 800, 1300, 1900, 2600] },
    { id: "revive", icon: "🔥", name: "Phönix-Ei", desc: "Wiederbelebung nach dem letzten Treffer (ohne Schilde).", effect: l => `${l}× pro Runde`, costs: [800, 1600, 3000] },
    { id: "start", icon: "⏩", name: "Raketenstart", desc: "Starte mit mehr Punkten.", effect: l => `Start bei ${l * 20} Punkten`, costs: [300, 700, 1300, 2200] },
    { id: "dmg", icon: "💪", name: "Schwere Taler", desc: "Mehr Schaden gegen Bosse.", effect: l => `${1 + l} Schaden pro Taler`, costs: [300, 600, 1000, 1500, 2200] },
    { id: "rate", icon: "⚡", name: "Schnellfeuer", desc: "Schießt schneller.", effect: l => `Stufe ${l} Feuerrate`, costs: [250, 500, 900, 1400, 2000] },
    { id: "auto", icon: "🤖", name: "Auto-Feuer", desc: "Schießt im Bosskampf von selbst.", effect: l => `Automatisch`, costs: [900] },
    { id: "heart", icon: "❤️", name: "Boss-Herzen", desc: "Mehr Leben in Bosskämpfen.", effect: l => `${3 + l} Herzen`, costs: [300, 600, 1000, 1500, 2200] }
  ];

  const SKINS = [
    { id: "sertul", name: "Sertul",       rar: "Standard", rk: "std",  price: 0,    img: "assets/sertul-controller.png", trail: null,      desc: "It's Tommy my Homeboys." },
    { id: "tobi",   name: "tobispeedrun", rar: "Selten",   rk: "rare", price: 1500, img: "assets/skins/skin-tobi.png",   trail: "#ff4d4d", desc: "Das Schwein ist am Aurafarmen." },
    { id: "baer",   name: "Erklärbär",    rar: "Selten",   rk: "rare", price: 2500, img: "assets/skins/skin-baer.png",   trail: "#d9a066", desc: "Klug und immer am Erklären." },
    { id: "unc", name: "Der Unc", rar: "Selten", rk: "rare", price: 2500, img: "assets/skins/skin-unc.png", trail: "#b8bcc8", desc: "Der Unc muss loslassen." },
    { id: "fahd",   name: "Fahd",         rar: "Episch",   rk: "epic", price: 4500, img: "assets/skins/skin-fahd.png",   trail: "#ffb347", desc: "Gönn den cheeks bro 🙌🔥." },
    { id: "baby", name: "Locked-in Baby", rar: "Episch", rk: "epic", price: 5000, img: "assets/skins/skin-baby.png", trail: "#cfd3dc", desc: "Voll fokussiert. Kein Blinzeln." },
    { id: "mars",   name: "Mars Stone",   rar: "Legendär", rk: "leg",  price: 8000, img: "assets/skins/skin-mars.png",   trail: "#ffd84a", desc: "Mars Stone wurde revived." },
    { id: "boxwill", name: "Das mysteriöse Ei", rar: "Legendär", rk: "leg", price: 0, secret: true, img: "assets/skins/skin-boxwill.png", trail: "#4fc3ff", desc: "Man nennt ihn auch Boxwill." }
  ];

  function mkTheme(id, name, price, sky, sun, win, stars, birds) {
    return { id: "x_" + id, name, price, sky, win, desc: stars ? "Leuchtende Nacht über Sertul-City." : "Neue Farben für Sertul-City.",
      sun: { x: 1010, y: 135, r: 44, c: sun }, cloud: stars ? "rgba(200,190,255,0.25)" : "rgba(255,255,255,0.8)",
      tint: sky[1] + "22", winBoost: stars ? 4 : 1, stars: !!stars, birds: !!birds };
  }
  const THEMES = [
    { id: "tag",    name: "Klassisch",   desc: "Der freundliche Tageshimmel.", price: 0,
      sky: ["#4a90e2", "#7ab4f5", "#a8d0fa"], sun: { x: 1030, y: 125, r: 42, c: "#fff7cc" },
      cloud: "rgba(255,255,255,0.92)", tint: null, win: "#fef08a", winBoost: 0, stars: false, birds: true },
    { id: "abend",  name: "Abendrot",    desc: "Goldene Stunde über der Stadt.", price: 500,
      sky: ["#d8603f", "#f0925a", "#f9cf8e"], sun: { x: 960, y: 300, r: 64, c: "#ffe9a8" },
      cloud: "rgba(255,226,196,0.9)", tint: "rgba(255,110,40,0.10)", win: "#ffd36b", winBoost: 2, stars: false, birds: true },
    { id: "nacht",  name: "Nachtschicht", desc: "Sterne, Mond und erleuchtete Fenster.", price: 1100,
      sky: ["#0a1330", "#122450", "#1f3a6e"], sun: { x: 1030, y: 120, r: 34, c: "#eef3ff" },
      cloud: "rgba(150,170,215,0.35)", tint: "rgba(5,10,45,0.28)", win: "#fff2a0", winBoost: 4, stars: true, birds: false },
    { id: "neon",   name: "Neon-Stadt",  desc: "Cyberpunk-Himmel mit leuchtenden Fenstern.", price: 2000,
      sky: ["#190a3a", "#3c1070", "#7b1fa6"], sun: { x: 1000, y: 140, r: 48, c: "#ff4fd8" },
      cloud: "rgba(255,120,230,0.28)", tint: "rgba(120,0,200,0.18)", win: "#3df5ff", winBoost: 4, stars: true, birds: false },
    { id: "wueste", name: "Wüstenglut",   desc: "Flimmernde Hitze über sandigen Dächern.", price: 800,
      sky: ["#c9772e", "#e9a350", "#f8d98a"], sun: { x: 900, y: 230, r: 78, c: "#fff1b8" },
      cloud: "rgba(255,238,200,0.55)", tint: "rgba(230,130,30,0.14)", win: "#ffe08a", winBoost: 1, stars: false, birds: true },
    { id: "schnee", name: "Schneetreiben", desc: "Eisblauer Winterhimmel, warme Fenster.", price: 1400,
      sky: ["#8fb4d9", "#b9d3ec", "#e6f1fb"], sun: { x: 1050, y: 110, r: 36, c: "#ffffff" },
      cloud: "rgba(255,255,255,0.95)", tint: "rgba(190,220,255,0.18)", win: "#ffc766", winBoost: 3, stars: false, birds: false },
    { id: "vulkan", name: "Vulkannacht",  desc: "Glutroter Himmel und Funkenflug.", price: 2400,
      sky: ["#1a0505", "#4a0f0a", "#a8301a"], sun: { x: 980, y: 200, r: 58, c: "#ff7a2e" },
      cloud: "rgba(120,40,30,0.55)", tint: "rgba(255,60,0,0.16)", win: "#ff9a3c", winBoost: 5, stars: true, birds: false },
    { id: "candy",  name: "Candy-Land",   desc: "Zuckersüßer Pastell-Himmel.", price: 3500,
      sky: ["#f58fc4", "#f9b8dc", "#fde0f0"], sun: { x: 1020, y: 130, r: 46, c: "#fff6a8" },
      cloud: "rgba(255,255,255,0.9)", tint: "rgba(255,120,200,0.14)", win: "#7af0ff", winBoost: 3, stars: false, birds: true },
    { id: "matrix", name: "Matrix-Grün",  desc: "Hacker-Nacht mit grünem Leuchten.", price: 5000,
      sky: ["#010a03", "#04210c", "#0a4a1c"], sun: { x: 1000, y: 140, r: 30, c: "#7dff9a" },
      cloud: "rgba(60,200,100,0.22)", tint: "rgba(0,255,90,0.12)", win: "#4dff7c", winBoost: 5, stars: true, birds: false },
    mkTheme("meer","Meeresbrise",900,["#1677b8","#3fb0d8","#a8e6ef"],"#fff3b0","#ffe9a0",0,1),
    mkTheme("wald","Waldlichtung",1200,["#3f8f7a","#7fc29b","#d9efc2"],"#fff6c2","#ffe58a",0,1),
    mkTheme("kirsch","Kirschblüte",1600,["#c86fa0","#f2a7c3","#ffe3ec"],"#fffaf0","#ffd1e3",0,1),
    mkTheme("herbst","Herbstlaub",1800,["#8a3b1e","#cf7a2b","#f2c36b"],"#ffe6a0","#ffb84d",0,1),
    mkTheme("mitter","Mitternacht",2200,["#02030d","#070c24","#141f45"],"#dfe8ff","#ffd966",1,0),
    mkTheme("aurora","Polarlicht",2800,["#031a2b","#0b4f57","#2fb98a"],"#d8fff0","#9dffd9",1,0),
    mkTheme("sturm","Gewitterfront",2000,["#1f2633","#3b4658","#6b7789"],"#c9d3e0","#ffe27a",0,0),
    mkTheme("lavendel","Lavendelfeld",2600,["#5b4b9e","#9d86d6","#e2cdf5"],"#fff0c9","#ffe9a8",0,1),
    mkTheme("gold","Goldene Stadt",4000,["#7a4b00","#c98a0c","#ffd96b"],"#fff7d0","#fff2a0",1,1),
    mkTheme("tiefsee","Tiefsee",3200,["#010b17","#03233d","#0a4f6e"],"#7ff0ff","#66f2ff",1,0),
    mkTheme("mars","Roter Planet",3600,["#2b0d0a","#8a3020","#d9774a"],"#ffd2b0","#ffb070",1,0),
    mkTheme("galaxie","Galaxie",4500,["#0b0220","#2a0b52","#6a2a8f"],"#f5d0ff","#c79bff",1,0),
    mkTheme("synth","Synthwave",3800,["#12002e","#6b0f6e","#ff5e8a"],"#ffd23f","#00f0ff",1,0),
    mkTheme("blut","Blutmond",4200,["#0d0003","#3d0410","#8c1420"],"#ff3b3b","#ff6a5a",1,0),
    mkTheme("minze","Minzeis",1000,["#5cc9b5","#a6e8d8","#e8fff7"],"#ffffff","#fff0a8",0,1),
    mkTheme("regen","Regenbogen",6000,["#4a6cf7","#59d98e","#ffd166"],"#ff7bac","#ffffff",0,1)
    ,{ id: "aurum", secret: true, name: "Goldene Ewigkeit", desc: "Nur für 100 %. Alles glänzt.", price: 0, sky: ["#120a02", "#5a3a05", "#e0a520"], sun: { x: 1000, y: 150, r: 70, c: "#fff4c0" },
      cloud: "rgba(255,210,90,0.45)", tint: "rgba(255,190,20,0.20)", win: "#fff3a0", winBoost: 6, stars: true, birds: false }
  ];

  const ACHIEVEMENTS = [
    { id: "room",  icon: "🔍", name: "Zimmerforscher",  desc: "Klicke alle Gegenstände im Zimmer an.", reward: 150, test: s => s.stats.roomAll > 0 },
    { id: "perf5", icon: "🎯", name: "Zentimetergenau", desc: "5-mal PERFEKT in Folge.",               reward: 100, test: s => s.stats.combo >= 5 },
    { id: "dodge", icon: "🥚", name: "Eierflüchtling",  desc: "Überstehe Boxwills Besuch ohne Treffer.", reward: 80, test: s => s.stats.dodged > 0 },
    { id: "turbo", icon: "💨", name: "Turbo-Pilot",     desc: "Überstehe 2 Turbos.",                   reward: 80, test: s => s.stats.turbos >= 2 },
    { id: "unc",   icon: "👴", name: "Losgelassen",     desc: "Hol dir den Skin „Der Unc“.",           reward: 100, test: s => !!s.skins.unc },
    { id: "s1",    icon: "🐣", name: "Erster Flug",        desc: "Fliege durch 1 Röhre.",           reward: 5,   test: s => s.best >= 1 },
    { id: "s10",   icon: "🎯", name: "Zehnerpack",         desc: "Erreiche 10 Punkte.",             reward: 15,  test: s => s.best >= 10 },
    { id: "s25",   icon: "🚀", name: "Im Flow",            desc: "Erreiche 25 Punkte.",             reward: 40,  test: s => s.best >= 25 },
    { id: "s50",   icon: "🏅", name: "Röhrenmeister",      desc: "Erreiche 50 Punkte.",             reward: 100, test: s => s.best >= 50 },
    { id: "s100",  icon: "👑", name: "Sertul-Legende",     desc: "Erreiche 100 Punkte.",            reward: 300, test: s => s.best >= 100 },
    { id: "r10",   icon: "🔁", name: "Dranbleiber",        desc: "Spiele 10 Runden.",               reward: 20,  test: s => s.stats.runs >= 10 },
    { id: "r50",   icon: "🕹️", name: "Stammspieler",       desc: "Spiele 50 Runden.",               reward: 100, test: s => s.stats.runs >= 50 },
    { id: "c100",  icon: "💰", name: "Sparschwein",        desc: "Verdiene insgesamt 100 Taler.",   reward: 20,  test: s => s.stats.coins >= 100 },
    { id: "c500",  icon: "🏦", name: "Kleiner Tresor",     desc: "Verdiene insgesamt 500 Taler.",   reward: 80,  test: s => s.stats.coins >= 500 },
    { id: "c2000", icon: "💎", name: "Taler-Tycoon",       desc: "Verdiene insgesamt 2000 Taler.",  reward: 250, test: s => s.stats.coins >= 2000 },
    { id: "gem10", icon: "🔷", name: "Diamantenjäger",     desc: "Sammle 10 Diamanten.",            reward: 30,  test: s => s.stats.diamonds >= 10 },
    { id: "buy1",  icon: "🛒", name: "Erster Einkauf",     desc: "Kaufe dein erstes Upgrade.",      reward: 10,  test: s => s.stats.bought >= 1 },
    { id: "max1",  icon: "⭐", name: "Voll ausgebaut",     desc: "Bringe ein Upgrade auf MAX.",     reward: 100, test: s => UPGRADES.some(u => s.upgrades[u.id] >= u.costs.length) },
    { id: "theme", icon: "🎨", name: "Neuer Anstrich",     desc: "Kaufe ein Theme.",                reward: 25,  test: s => Object.keys(s.themes).length > 1 },
    { id: "shield5", icon: "🛡️", name: "Glück gehabt",     desc: "Lass dich 5× vom Schild retten.", reward: 30,  test: s => s.stats.shields >= 5 },
    { id: "lvl5",  icon: "📈", name: "Level 5",            desc: "Erreiche Level 5.",               reward: 60,  test: s => levelInfo(s.xp).lvl >= 5 },
    { id: "lvl10", icon: "🏆", name: "Level 10",           desc: "Erreiche Level 10.",              reward: 150, test: s => levelInfo(s.xp).lvl >= 10 },
    // ---- Version 7: die harten Brocken ----
    { id: "s150",  icon: "🔥", name: "Unaufhaltsam",       desc: "Erreiche 150 Punkte.",            reward: 600,  test: s => s.best >= 150 },
    { id: "s250",  icon: "⚡", name: "Röhren-Gott",        desc: "Erreiche 250 Punkte.",            reward: 1500, test: s => s.best >= 250 },
    { id: "run250", icon: "⚙️", name: "Grinder",           desc: "Spiele 125 Runden.",              reward: 600,  test: s => s.stats.runs >= 125 },
    { id: "c10k",  icon: "🤑", name: "Taler-Baron",        desc: "Verdiene insgesamt 10.000 Taler.", reward: 800, test: s => s.stats.coins >= 10000 },
    { id: "c50k",  icon: "🏰", name: "Sertul-Bank",        desc: "Verdiene insgesamt 50.000 Taler.", reward: 4000, test: s => s.stats.coins >= 50000 },
    { id: "gem100", icon: "💠", name: "Diamantenmine",     desc: "Sammle 100 Diamanten.",           reward: 400,  test: s => s.stats.diamonds >= 100 },
    { id: "gem500", icon: "🧊", name: "Kristallkönig",     desc: "Sammle 500 Diamanten.",           reward: 1500, test: s => s.stats.diamonds >= 500 },
    { id: "pp1k",  icon: "🧵", name: "Röhrenflüsterer",    desc: "Fliege durch 1.000 Röhren.",      reward: 300,  test: s => s.stats.pipes >= 1000 },
    { id: "pp10k", icon: "🌀", name: "Röhrenmythos",       desc: "Fliege durch 10.000 Röhren.",     reward: 2500, test: s => s.stats.pipes >= 10000 },
    { id: "clap100", icon: "🦷", name: "Klappen-Künstler", desc: "Passiere 100 klappende Röhren.",  reward: 500,  test: s => s.stats.claps >= 100 },
    { id: "mine100", icon: "💣", name: "Minensucher",      desc: "Weiche 100 Stachelminen aus.",    reward: 500,  test: s => s.stats.mines >= 100 },
    { id: "shield100", icon: "😇", name: "Schutzengel",    desc: "Lass dich 100× vom Schild retten.", reward: 600, test: s => s.stats.shields >= 100 },
    { id: "rich",  icon: "💸", name: "Goldrausch",         desc: "Sammle 250 Taler in einer Runde.", reward: 700, test: s => s.stats.bestRunCoins >= 250 },
    { id: "lvl25", icon: "🎖️", name: "Level 25",           desc: "Erreiche Level 25.",              reward: 1000, test: s => levelInfo(s.xp).lvl >= 25 },
    { id: "lvl40", icon: "🪖", name: "Level 40",           desc: "Erreiche Level 40.",              reward: 4000, test: s => levelInfo(s.xp).lvl >= 40 },
    { id: "skins", icon: "🎭", name: "Sammler",            desc: "Besitze alle Controller-Skins.",  reward: 1000, test: s => SKINS.every(k => s.skins[k.id]) },
    { id: "themes", icon: "🖼️", name: "Innenarchitekt",    desc: "Besitze alle Themes.",            reward: 800,  test: s => THEMES.every(t => t.secret || s.themes[t.id]) },
    { id: "maxall", icon: "🧰", name: "Perfektionist",     desc: "Bringe ALLE Upgrades auf MAX.",   reward: 3000, test: s => UPGRADES.every(u => s.upgrades[u.id] >= u.costs.length) },
    { id: "mars75", icon: "🤠", name: "Sheriff von Sertul-City", desc: "75 Punkte mit Mars Stone.", reward: 500,  test: s => (s.skinBest.mars || 0) >= 75 },
    { id: "skin50", icon: "🏵️", name: "Skin-Meister",      desc: "Erreiche 50 Punkte mit jedem Skin.", reward: 1500, test: s => SKINS.every(k => (s.skinBest[k.id] || 0) >= 50) },
    { id: "eye1", icon: "👁️", name: "Blickkontakt", desc: "Besiege das erste Auge des Eies.", reward: 200, test: s => (s.stats.b_eye1 || 0) >= 1 },
    { id: "eye2", icon: "👀", name: "Doppelt sieht besser", desc: "Besiege das zweite Auge des Eies.", reward: 400, test: s => (s.stats.b_eye2 || 0) >= 1 },
    { id: "egg", icon: "🥚", name: "Ei, ei, ei", desc: "Besiege das mysteriöse Ei.", reward: 800, test: s => (s.stats.b_egg || 0) >= 1 },
    { id: "ben", icon: "🐝", name: "Abgestochen", desc: "Besiege Bens Kopf.", reward: 1500, test: s => (s.stats.b_ben || 0) >= 1 },
    { id: "clear1", icon: "🎬", name: "Durchgespielt", desc: "Spiele das Spiel durch.", reward: 1000, test: s => (s.stats.clears || 0) >= 1 },
    { id: "clear3", icon: "🌟", name: "Nochmal von vorn", desc: "Spiele das Spiel 3× durch.", reward: 2000, test: s => (s.stats.clears || 0) >= 3 },
    { id: "sh100", icon: "🎯", name: "Münzwerfer", desc: "Schieße 100 Taler.", reward: 50, test: s => (s.stats.shots || 0) >= 100 },
    { id: "sh1000", icon: "🔫", name: "Geld regiert", desc: "Schieße 1.000 Taler.", reward: 300, test: s => (s.stats.shots || 0) >= 1000 },
    { id: "sh5000", icon: "💥", name: "Taler-Kanone", desc: "Schieße 5.000 Taler.", reward: 1200, test: s => (s.stats.shots || 0) >= 5000 },
    ...[["w_eye1","😠","Wutblick",500],["w_eye2","💢","Augen zu und durch",700],["w_egg","🍳","Rührei",1000],["w_ben","🌶️","Wespennest",1500],
      ["t_eye1","🩸","Impfschutz",1800],["t_eye2","🦇","Doppelt tollwütig",2200],["t_egg","🐲","Faules Ei",2800],["t_ben","☣️","Ben-Bezwinger",4000]]
      .map(([k,icon,name,reward]) => ({ id: k, icon, name, reward, desc: `Besiege ${k[0] === "w" ? "den wütenden" : "den tollwütigen"} Boss: ${{ eye1: "Erstes Auge", eye2: "Zweites Auge", egg: "Mysteriöses Ei", ben: "Bens Kopf" }[k.slice(2)]}.`, test: s => (s.stats["b_" + k] || 0) >= 1 })),
    { id: "endless", icon: "🌌", name: "Ohne Ende", desc: "Besiege einen Boss nach Score 1200.", reward: 5000, test: s => (s.stats.b_endless || 0) >= 1 }
  ];

  // Gesamtfortschritt in %: Erfolge 50 %, Upgrades 20 %, Skins 15 %, Themes 15 %
  function completion() {
    const a = ACHIEVEMENTS.filter(x => save.ach[x.id]).length / ACHIEVEMENTS.length;
    const ul = UPGRADES.reduce((n, u) => n + Math.min(up(u.id), u.costs.length), 0) / UPGRADES.reduce((n, u) => n + u.costs.length, 0);
    const sk = (SKINS.filter(x => save.skins[x.id]).length - 1) / (SKINS.length - 1);
    const th = (THEMES.filter(x => !x.secret && save.themes[x.id]).length - 1) / (THEMES.filter(x => !x.secret).length - 1);
    const pct = (a * 50 + ul * 20 + sk * 15 + th * 15);
    return pct >= 99.999 ? 100 : Math.floor(pct * 10) / 10;
  }

  function defaultSave() {
    return {
      coins: 0, xp: 0, best: 0, last: 0,
      upgrades: { gap: 0, magnet: 0, boost: 0, shield: 0, float: 0 },
      themes: { tag: true }, theme: "tag", ach: {},
      skins: { sertul: true }, skin: "sertul", skinBest: {}, done100: false, mile: {},
      stats: { runs: 0, coins: 0, diamonds: 0, shields: 0, bought: 0, pipes: 0, claps: 0, mines: 0, bestRunCoins: 0, bestPure: 0 }
    };
  }

  function loadSave() {
    const d = defaultSave();
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) {
        const s = JSON.parse(raw);
        return {
          ...d, ...s,
          upgrades: { ...d.upgrades, ...(s.upgrades || {}) },
          themes: { ...d.themes, ...(s.themes || {}) },
          skins: { ...d.skins, ...(s.skins || {}) },
          skinBest: { ...(s.skinBest || {}) },
          mile: { ...(s.mile || {}) },
          ach: { ...(s.ach || {}) },
          stats: { ...d.stats, ...(s.stats || {}) }
        };
      }
      d.best = +(localStorage.getItem("sertulGameBest") || 0); // Rekord aus v4 übernehmen
    } catch (e) { /* Speicher nicht verfügbar */ }
    return d;
  }

  const save = loadSave();
  function persist() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) { /* ignorieren */ }
  }

  const lvlNeed = l => 30 + l * 20 + l * l * 3;
  function levelInfo(xp) {
    let lvl = 1, rem = xp;
    while (rem >= lvlNeed(lvl)) { rem -= lvlNeed(lvl); lvl++; }
    return { lvl, rem, need: lvlNeed(lvl) };
  }
  const up = id => save.upgrades[id] || 0;
  const skin = () => SKINS.find(k => k.id === save.skin) || SKINS[0];
  const isGold = () => save.theme === "aurum";
  const trailColor = () => isGold() ? "#ffd54a" : skin().trail;
  const theme = () => THEMES.find(t => t.id === save.theme) || THEMES[0];

  // =========================================================
  // AUDIO
  // =========================================================
  const music = $("bg-music");
  // Eigener Boot-Sound: Datei "boot-sound.mp3" neben index.html legen
  const bootAudio = new Audio("boot-sound.mp3");
  bootAudio.preload = "auto";
  bootAudio.addEventListener("ended", () => { if (state === "home") startMusic(); });
  const bootPlaying = () => !bootAudio.paused && !bootAudio.ended;
  const gameMusic = $("game-music");
  const bossMusic = $("boss-music");
  music.volume = 0.45;
  gameMusic.volume = 0.45;
  bossMusic.volume = 0.45;
  const musicVolumeSlider = $("music-volume");
  const musicVolumeValue = $("music-volume-value");
  function setMusicVolume(value) {
    const volume = Math.max(0, Math.min(1, Number(value) / 100));
    music.volume = volume;
    gameMusic.volume = volume;
    bossMusic.volume = volume;
    musicVolumeValue.textContent = `${Math.round(volume * 100)}%`;
  }
  musicVolumeSlider.addEventListener("input", event => setMusicVolume(event.target.value));
  let bossMusicStarted = false;
  let musicStarted = false;
  let audioMuted = false;
  let audioCtx = null;
  let echoBus = null;
  let synthLoopTimer = null;
  let usingCustomMp3 = false;

  music.addEventListener("canplaythrough", () => {
    usingCustomMp3 = true;
    stopFallbackChiptune();
    if (!audioMuted && !bootPlaying() && !musicStarted && state === "home") {
      music.play().then(() => { musicStarted = true; }).catch(() => {});
    }
  });
  music.addEventListener("error", () => { usingCustomMp3 = false; });

  function ensureAudioCtx() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  // Kleines Echo für den Boot-Sound
  function getEcho(ac) {
    if (echoBus) return echoBus;
    const input = ac.createGain();
    const delay = ac.createDelay(1);
    const fb = ac.createGain();
    const wet = ac.createGain();
    delay.delayTime.value = 0.23;
    fb.gain.value = 0.38;
    wet.gain.value = 0.55;
    input.connect(delay);
    delay.connect(fb);
    fb.connect(delay);
    delay.connect(wet);
    wet.connect(ac.destination);
    echoBus = input;
    return echoBus;
  }

  // Einzelner Ton: freq, Startzeit (s), Dauer (s)
  function tone(freq, start, dur, o = {}) {
    if (audioMuted) return;
    const ac = ensureAudioCtx();
    if (!ac) return;
    const { type = "sine", vol = 0.1, slideTo = null, echo = false, attack = 0.015 } = o;
    const t = ac.currentTime + start;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g);
    g.connect(ac.destination);
    if (echo) g.connect(getEcho(ac));
    osc.start(t);
    osc.stop(t + dur + 0.03);
  }

  function playBootSound() {
    if (audioMuted) return;
    bootAudio.currentTime = 0; bootAudio.volume = music.volume;
    bootAudio.play().catch(e => { if (e.name !== "AbortError") playBootSynth(); });
  }
  function playBootSynth() {
    // Aufsteigendes "ta-ta-ta-taaa" mit weichem Akkord
    [[392.0, 0.00], [523.25, 0.20], [659.25, 0.40], [783.99, 0.62]].forEach(([f, t]) =>
      tone(f, t, 0.34, { type: "triangle", vol: 0.12, echo: true }));
    [523.25, 659.25, 783.99, 1046.5].forEach(f =>
      tone(f, 1.0, 1.9, { type: "sine", vol: 0.075, echo: true, attack: 0.08 }));
    tone(130.81, 1.0, 1.9, { type: "triangle", vol: 0.13, attack: 0.05 });
    tone(196.0, 1.0, 1.9, { type: "sine", vol: 0.07, attack: 0.05 });
  }

  function playMenuBackSound() {
    // Absteigender "Fenster schließt sich"-Klang
    [[783.99, 0.00], [659.25, 0.10], [523.25, 0.20]].forEach(([f, t]) =>
      tone(f, t, 0.24, { type: "triangle", vol: 0.11 }));
    tone(392.0, 0.32, 0.55, { type: "sine", vol: 0.09, echo: true });
    tone(261.63, 0.32, 0.55, { type: "sine", vol: 0.09, echo: true });
  }

  function playUiClick() { tone(880, 0, 0.05, { type: "square", vol: 0.025 }); }

  function playCoinSound(gem) {
    if (gem) {
      [1175, 1568, 2093].forEach((f, i) => tone(f, i * 0.06, 0.14, { type: "triangle", vol: 0.1 }));
    } else {
      tone(988, 0, 0.06, { type: "square", vol: 0.05 });
      tone(1319, 0.05, 0.16, { type: "square", vol: 0.05 });
    }
  }

  function playShieldSound() {
    tone(520, 0, 0.28, { type: "sawtooth", vol: 0.08, slideTo: 130 });
    tone(880, 0, 0.2, { type: "sine", vol: 0.1, slideTo: 330 });
  }

  function playBuySound() {
    tone(1046.5, 0, 0.09, { type: "square", vol: 0.05 });
    tone(1568, 0.08, 0.3, { type: "square", vol: 0.05 });
    tone(2093, 0.08, 0.3, { type: "triangle", vol: 0.06 });
  }

  function playAwardSound() {
    [659.25, 783.99, 1046.5, 1318.5].forEach((f, i) =>
      tone(f, i * 0.085, 0.22, { type: "triangle", vol: 0.1, echo: true }));
  }

  function startFallbackChiptune() {
    if (synthLoopTimer || audioMuted || usingCustomMp3 || state === "credits") return;
    const ac = ensureAudioCtx();
    if (!ac) return;
    const melody = [
      261.63, 329.63, 392.00, 523.25,
      392.00, 329.63, 293.66, 392.00,
      246.94, 293.66, 392.00, 493.88,
      392.00, 329.63, 261.63, 196.00
    ];
    let step = 0;
    synthLoopTimer = setInterval(() => {
      if (audioMuted || usingCustomMp3) return;
      const a = ensureAudioCtx();
      if (!a || a.state !== "running") return;
      const freq = melody[step % melody.length];
      step++;
      const now = a.currentTime;
      const osc = a.createOscillator();
      const gain = a.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.055, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      osc.connect(gain);
      gain.connect(a.destination);
      osc.start(now);
      osc.stop(now + 0.25);
    }, 280);
  }

  function stopFallbackChiptune() {
    if (synthLoopTimer) { clearInterval(synthLoopTimer); synthLoopTimer = null; }
  }

  let gameMusicStarted = false;

  function pauseAllMusic() {
    bootAudio.pause();
    [music, gameMusic, bossMusic].forEach(track => track.pause());
    musicStarted = false;
    gameMusicStarted = false;
    bossMusicStarted = false;
    stopFallbackChiptune();
  }

  function playTrack(track, kind) {
    if ( audioMuted ) return;
    [music, gameMusic, bossMusic].forEach(other => { if (other !== track) other.pause(); });
    stopFallbackChiptune();
    track.loop = true;
    if (track.ended) track.currentTime = 0;
    const p = track.play();
    if (p !== undefined) {
      p.then(() => {
        if (kind === "lobby") musicStarted = true;
        if (kind === "game") gameMusicStarted = true;
        if (kind === "boss") bossMusicStarted = true;
      }).catch(() => {
        if (kind === "lobby") { musicStarted = false; startFallbackChiptune(); }
        if (kind === "game") gameMusicStarted = false;
        if (kind === "boss") bossMusicStarted = false;
      });
    }
  }

  function startMusic() {
    if (audioMuted || bootPlaying()) return;
    ensureAudioCtx();
    playTrack(music, "lobby");
  }
  function startGameplayMusic() {
    if (audioMuted) return;
    ensureAudioCtx();
    playTrack(gameMusic, "game");
  }
  function startBossMusic() {
    if (audioMuted) return;
    ensureAudioCtx();
    playTrack(bossMusic, "boss");
  }

  [music, gameMusic, bossMusic].forEach(track => {
    track.addEventListener("ended", () => {
      if (audioMuted) return;
      track.currentTime = 0;
      if (track === bossMusic && boss) startBossMusic();
      else if (track === gameMusic && state !== "home" && !boss) startGameplayMusic();
      else if (track === music && state === "home") startMusic();
    });
  });

  // Audio bei der ersten Interaktion entsperren (Musik startet erst nach dem Booten)
  ["pointerdown", "keydown", "touchstart", "click"].forEach(evt => {
    window.addEventListener(evt, () => {
      if (audioMuted) return;
      ensureAudioCtx();
      if (state === "home" && !musicStarted) startMusic();
      else if ((state === "playing" || state === "ready") && !boss && !gameMusicStarted) startGameplayMusic();
      else if (boss && !bossMusicStarted) startBossMusic();
    }, { passive: true });
  });

  // Klick-Geräusch für alle Buttons
  document.addEventListener("click", e => {
    const b = e.target.closest("button");
    if (b && !b.disabled) playUiClick();
  });

  function playDieSound() {
    if (audioMuted) return;
    const ac = ensureAudioCtx();
    if (!ac) return;
    const now = ac.currentTime;
    const notes = [
      { freq: 330.0, start: 0.00, dur: 0.16 },
      { freq: 277.18, start: 0.17, dur: 0.16 },
      { freq: 220.0, start: 0.34, dur: 0.18 },
      { freq: 146.83, start: 0.52, dur: 0.48, slideTo: 98.0 }
    ];
    notes.forEach(n => {
      const osc = ac.createOscillator();
      const sub = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = "triangle";
      sub.type = "sawtooth";
      osc.frequency.setValueAtTime(n.freq, now + n.start);
      sub.frequency.setValueAtTime(n.freq * 0.5, now + n.start);
      if (n.slideTo) {
        osc.frequency.exponentialRampToValueAtTime(n.slideTo, now + n.start + n.dur);
        sub.frequency.exponentialRampToValueAtTime(n.slideTo * 0.5, now + n.start + n.dur);
      }
      gain.gain.setValueAtTime(0.001, now + n.start);
      gain.gain.linearRampToValueAtTime(0.24, now + n.start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + n.start + n.dur);
      const filter = ac.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(950, now + n.start);
      osc.connect(filter);
      sub.connect(filter);
      filter.connect(gain);
      gain.connect(ac.destination);
      osc.start(now + n.start);
      sub.start(now + n.start);
      osc.stop(now + n.start + n.dur + 0.02);
      sub.stop(now + n.start + n.dur + 0.02);
    });
  }

  function playFlapSound() {
    if (audioMuted) return;
    const ac = ensureAudioCtx();
    if (!ac) return;
    const now = ac.currentTime;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(260, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.09);
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + 0.11);
  }

  function playScoreSound() {
    if (audioMuted) return;
    const ac = ensureAudioCtx();
    if (!ac) return;
    const now = ac.currentTime;
    [587.33, 880].forEach((freq, idx) => {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now + idx * 0.07);
      gain.gain.setValueAtTime(0.12, now + idx * 0.07);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.07 + 0.14);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(now + idx * 0.07);
      osc.stop(now + idx * 0.07 + 0.15);
    });
  }

  function toggleMute() {
    audioMuted = !audioMuted;
    $("audio-label").textContent = audioMuted ? "TON AUS" : "TON AN";
    $("audio-icon").textContent = audioMuted ? "🔇" : "🔊";
    if (audioMuted) {
      pauseAllMusic();
    } else if (state !== "boot") {
      if (boss) startBossMusic();
      else if (state === "playing" || state === "ready") startGameplayMusic();
      else if (state === "home") startMusic();
    }
  }

  $("audio-toggle").addEventListener("click", toggleMute);
  $("tv-vol-btn").addEventListener("click", toggleMute);

  // Gesamten lokalen Spielfortschritt zurücksetzen
  $("reset-progress").addEventListener("click", () => {
    const btn = $("reset-progress");
    if (!btn.dataset.sure) {
      btn.dataset.sure = "1"; btn.textContent = "Nochmal drücken: alles löschen";
      setTimeout(() => { delete btn.dataset.sure; btn.textContent = "Fortschritt zurücksetzen"; }, 4000);
      return;
    }
    try {
      localStorage.removeItem(SAVE_KEY);
      localStorage.removeItem("sertulGameBest");
    } catch (e) { /* Speicher eventuell nicht verfügbar */ }
    window.location.reload();
  });

  // =========================================================
  
  // =========================================================
  function updateClock() {
    const d = new Date();
    const hh = String(d.getHours()).padStart(2, "0");
    const mm = String(d.getMinutes()).padStart(2, "0");
    if ($("tray-clock")) $("tray-clock").textContent = `${hh}:${mm}`;
  }
  updateClock();
  setInterval(updateClock, 15000);

  // =========================================================
  // UI & ASSETS
  // =========================================================
  const ui = {
    boot: $("boot"), home: $("home"), pause: $("pause"), over: $("over"),
    shop: $("shop"), hud: $("hud"), tip: $("start-tip"), loading: $("game-loading")
  };

  const skinArt = {};
  SKINS.forEach(k => { const i = new Image(); i.src = k.img; skinArt[k.id] = i; });
  const pipeArt = new Image();
  pipeArt.src = "assets/green-pipe.png";

  let lastScore = save.last || 0;
  let state = "boot";
  let score = 0;
  let frame = 0;
  let last = 0;
  let spawn = 0;
  let pipes = [];
  let coins = [];
  let mines = [];
  let particles = [];
  let shake = 0;
  let bootTimer = null;
  let bootFadeTimer = null;
  let bootGate = null;

  // Lauf-Zustand
  let runCoins = 0;
  let runGems = 0;
  let shields = 0;
  let invuln = 0;
  let pipeCount = 0;
  let runPipes = 0, runClaps = 0, runMines = 0, startShields = 0;
  let nextTop = null;

  const player = { x: 275, y: 330, vy: 0, angle: 0, w: 94, h: 100 };
  const BASE_GRAVITY = 1500, flap = -490, BASE_GAP = 218, speed = 315, SPAWN_EVERY = 1.62;
  const curGap = () => BASE_GAP + up("gap") * 8;
  const curGravity = () => BASE_GRAVITY * (1 - up("float") * 0.05);
  const curSpeed = () => speed * (1 + Math.min(0.28, score * 0.0055));
  const coinMult = () => 1 + up("boost") * 0.25;

  // UI skaliert mit der Bildschirmgröße des Monitors
  function fitUi() {
    const screen = document.querySelector(".tv-screen");
    if (!screen) return;
    const s = Math.max(0.45, Math.min(1, screen.clientWidth / 1180, screen.clientHeight / 664));
    screen.style.setProperty("--ui", s.toFixed(3));
  }

  // =========================================================
  // STADT / HINTERGRUND
  // =========================================================
  const clouds = Array.from({ length: 9 }, (_, i) => ({
    x: (i * 185) % (W + 250) - 100,
    y: 55 + (i % 4) * 44,
    scale: 0.75 + (i % 3) * 0.28,
    speed: 14 + (i % 3) * 7
  }));

  const birds = Array.from({ length: 6 }, (_, i) => ({
    x: (i * 240) % W, y: 110 + (i % 3) * 55, speed: 42 + (i % 3) * 14, phase: i * 1.1
  }));

  const stars = Array.from({ length: 70 }, (_, i) => {
    const r = Math.sin(i * 91.7) * 43758.5453, r2 = Math.sin(i * 17.3) * 23421.631;
    return { x: (r - Math.floor(r)) * W, y: (r2 - Math.floor(r2)) * 420, p: i * 0.7 };
  });

  const balloons = [
    { x: 300, y: 190, s: 1.0, speed: 9,  c1: "#ff5a5f", c2: "#ffd84a" },
    { x: 860, y: 140, s: 0.7, speed: 6,  c1: "#4dd0e1", c2: "#ffffff" }
  ];

  const cars = Array.from({ length: 18 }, (_, i) => ({
    x: (i * 110) % (W + 200),
    lane: i % 2,
    speed: (i % 2 === 0 ? 1 : -1) * (120 + (i % 4) * 35),
    color: ["#d93829", "#f5f5f5", "#2b59c3", "#eab308", "#374151", "#16a34a"][i % 6],
    w: 28 + (i % 2) * 8
  }));

  function createRealisticCity(count, minW, maxW, minH, maxH, seed) {
    const buildings = [];
    let cursorX = -50;
    const facades = ["#8b7b9d", "#7894b5", "#a18a7d", "#70958f", "#a18caf", "#7f88ae"];
    for (let i = 0; i < count; i++) {
      const r1 = Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453;
      const rand1 = r1 - Math.floor(r1);
      const r2 = Math.sin(i * 93.9898 + seed * 19.133) * 23421.631;
      const rand2 = r2 - Math.floor(r2);
      const bw = Math.floor(minW + rand1 * (maxW - minW));
      const bh = Math.floor(minH + rand2 * (maxH - minH));
      const overlap = Math.floor(bw * 0.14);
      buildings.push({
        x: cursorX, w: bw, h: bh,
        color: facades[(i + seed) % facades.length],
        roofType: i % 4,
        hasCrane: seed === 1 && i % 8 === 2,
        winSeed: i * 19 + seed * 29
      });
      cursorX += bw - overlap;
    }
    return { buildings, totalWidth: Math.max(W + 300, cursorX) };
  }

  const cityFar = createRealisticCity(32, 52, 92, 160, 340, 1);
  const cityMid = createRealisticCity(28, 62, 115, 130, 290, 2);
  const cityNear = createRealisticCity(24, 72, 135, 100, 235, 3);

  // =========================================================
  // BOOT-SEQUENZ
  // full = Einschalten mit Jingle (erster Start / Power-Taste)
  // sonst = kurzer Wechsel zurück ins Hauptmenü
  // =========================================================
  function runBootToMenu(full) {
    clearTimeout(bootTimer);
    clearTimeout(bootFadeTimer);
    if (bootGate) { window.removeEventListener("pointerdown", bootGate); window.removeEventListener("keydown", bootGate); bootGate = null; }

    state = "boot";
    ui.home.hidden = true;
    ui.pause.hidden = true;
    ui.over.hidden = true;
    ui.hud.hidden = true;
    ui.tip.hidden = true;
    ui.boot.classList.remove("fade");
    ui.boot.hidden = false;

    const statusEl = $("boot-status");
    const ledEl = $("tv-led");
    music.pause();
    bossMusic.pause();
    stopFallbackChiptune();
    musicStarted = false;
    bossMusicStarted = false;

    const duration = full ? 900 : 600;

    const go = () => {
      if (statusEl) statusEl.textContent = "Sertul-Game wird gestartet...";
      if (full) playBootSound();
      bootTimer = setTimeout(() => {
        if (statusEl) statusEl.textContent = "Willkommen!";
        ui.boot.classList.add("fade");
        bootFadeTimer = setTimeout(() => {
          ui.boot.hidden = true;
          ui.boot.classList.remove("fade");
          state = "home";
          updateMenuStats();
          show("home");
          startMusic();
        }, 450);
      }, duration);
    };

    // Erster Start: Browser erlauben Ton erst nach einer Eingabe
    const ac = ensureAudioCtx();
    if (full && ac && ac.state !== "running" && !audioMuted) {
      if (statusEl) statusEl.textContent = "Klicken oder Taste drücken zum Einschalten";
      if (ledEl) ledEl.style.opacity = "0.35";
      bootGate = () => {
        window.removeEventListener("pointerdown", bootGate);
        window.removeEventListener("keydown", bootGate);
        bootGate = null;
        if (ledEl) ledEl.style.opacity = "";
        const a = ensureAudioCtx();
        if (a && a.resume) a.resume().catch(() => {});
        go();
      };
      window.addEventListener("pointerdown", bootGate);
      window.addEventListener("keydown", bootGate);
    } else {
      go();
    }
  }

  function updateMenuStats() {
    const creditsButton = $("credits-menu-btn");
    if (creditsButton) creditsButton.hidden = (save.stats.clears || 0) < 1;
    const li = levelInfo(save.xp);
    $("best").textContent = save.best;
    $("stat-best").textContent = save.best;
    $("stat-last").textContent = lastScore;
    $("stat-coins").textContent = save.coins;
    $("stat-level").textContent = li.lvl;
    $("xp-fill").style.width = Math.round((li.rem / li.need) * 100) + "%";
    $("xp-label").textContent = `${li.rem} / ${li.need} XP bis Level ${li.lvl + 1}`;
    $("tray-coins").textContent = save.coins;
    const cp = completion();
    $("comp-fill").style.width = cp + "%";
    const fmt = n => n.toFixed(1).replace(".", ",");
    const stage = cp >= 100 ? 6 : cp >= 99 ? 5 : cp >= 90 ? 4 : cp >= 75 ? 3 : cp >= 50 ? 2 : cp >= 25 ? 1 : 0;
    const labels = ["Die Reise beginnt …", "Du kommst in Fahrt!", "Über die Hälfte – weiter so!", "Das Finale rückt näher …",
      `Nur noch ${fmt(100 - cp)} % – gleich geschafft!`, `🔥 NOCH ${fmt(100 - cp)} % – DER LETZTE SCHRITT! 🔥`, "👑 100 % – DU BIST EINE LEGENDE! 👑"];
    $("comp-pct").textContent = fmt(cp) + " %";
    $("comp-label").textContent = labels[stage];
    $("comp-box").title = labels[stage];
    const box = $("comp-box");
    box.dataset.stage = Math.min(stage, 5);
    box.classList.toggle("full", cp >= 100);
    document.querySelectorAll("#comp-bar u").forEach(u => u.classList.toggle("hit", cp >= +u.dataset.at));
    $("shop-comp-fill").style.width = cp + "%";
    $("shop-comp-label").textContent = cp >= 100 ? "👑 100 %" : cp.toFixed(1).replace(".", ",") + " %";
    document.body.classList.toggle("gold", isGold());
    const k = skin();
    const ci = document.querySelector(".character-card img");
    if (ci && ci.getAttribute("src") !== k.img) ci.src = k.img;
    $("skin-tag").textContent = k.name;
    $("skin-tag").className = "skin-tag rar-" + k.rk;
  }

  function updateHud() {
    $("score").textContent = score;
    $("best").textContent = save.best;
    $("hud-coins").textContent = Math.floor(runCoins);
    const hasShield = up("shield") > 0 || shields > 0;
    $("hud-shield-sep").hidden = !hasShield;
    $("hud-shield-wrap").hidden = !hasShield;
    $("hud-shield").textContent = shields;
  }

  function show(which) {
    ui.home.hidden = which !== "home" && which !== "shop";
    ui.pause.hidden = which !== "pause";
    ui.over.hidden = which !== "over";
    ui.home.classList.toggle("shopping", which === "shop");
    markTabs();
    ui.hud.hidden = which !== "playing";
    ui.tip.hidden = which !== "ready";
    ui.loading.hidden = which !== "loading";
  }

  function reset() {
    score = startScore = up("start") * 20;
    revives = up("revive");
    spawn = 0;
    pipes = [];
    coins = [];
    particles = [];
    shake = 0;
    runCoins = 0;
    runGems = 0;
    shields = up("shield");
    invuln = 0;
    pipeCount = 0;
    mines = [];
    runPipes = runClaps = runMines = 0;
    startShields = up("shield");
    nextTop = null;
    player.y = 330;
    player.vy = 0;
    player.angle = 0;
    extraReset();
    boss = null; bossIdx = 0; hazards = []; shots = []; firing = false; dying = null;
    wasBeaten = !!save.beaten;
    updateHud();
  }

  function begin() {
    reset();
    startGameplayMusic();
    state = "ready";
    show("playing");
    ui.tip.hidden = false;
    last = performance.now();
    flapNow();
  }

  function flapNow() {
    if (state === "ready") state = "playing";
    if (state !== "playing") return;
    player.vy = flap;
    player.angle = -0.32;
    ui.tip.hidden = true;
    playFlapSound();
    burst(player.x + 36, player.y + 68, trailColor() || "#ffffff", 6);
  }

  function rndTop() { return 100 + Math.random() * 245; }

  function addPipe() {
    const g = curGap();
    const top = nextTop !== null ? nextTop : rndTop();
    nextTop = rndTop();
    const cy = top + g / 2;
    // Neue Hindernisse: schwingende Röhren (ab 4 Punkten) und auf-/zuklappende Röhren (ab 8 Punkten)
    const r = Math.random() * (1 + up("calm") * 0.5);
    const type = score >= 8 && r < 0.26 ? "clap" : score >= 4 && r < 0.52 ? "sway" : "normal";
    const pipe = { x: W + 40, top, bottom: top + g, passed: false, type, g, cy0: cy, cy, t: 0, ph: Math.random() * 6.28 };
    pipes.push(pipe);
    pipeCount++;

    // Münze (alle 5 Röhren ein Diamant) in der Mitte der Lücke
    coins.push({ x: W + 40 + 59, y: cy, kind: pipeCount % 5 === 0 ? "gem" : "coin", spin: Math.random() * 6, pipe });
    // Münze zwischen dieser und der nächsten Röhre – zeigt den Flugweg
    const nextCy = nextTop + g / 2;
    coins.push({ x: W + 40 + 59 + (speed * SPAWN_EVERY) / 2, y: (cy + nextCy) / 2, kind: "coin", spin: Math.random() * 6 });
    // Stachelminen zwischen den Röhren (ab 14 Punkten)
    if (score >= 14 && Math.random() < 0.4 * (1 - up("calm") * 0.2)) {
      const my = Math.min(H - 110, Math.max(70, (cy + nextCy) / 2 + (Math.random() < 0.5 ? -1 : 1) * 100));
      mines.push({ x: W + 40 + 59 + (speed * SPAWN_EVERY) / 2, base: my, y: my, ph: Math.random() * 6.28, r: 20, passed: false });
    }
  }

  function burst(x, y, color, n = 8) {
    for (let i = 0; i < n; i++) {
      particles.push({
        x, y,
        vx: (Math.random() - 0.5) * 210,
        vy: (Math.random() - 0.5) * 190,
        life: 0.45 + Math.random() * 0.35,
        color,
        size: 3 + Math.random() * 4
      });
    }
  }

  function hit(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  // Treffer: Schild verbraucht oder Game Over. Gibt true zurück, wenn überlebt.
  function crash(kind) {
    let revived = false;
    if (!shields && !(boss && hearts > 1) && revives > 0) {
      revives--; revived = true;
      toast("🔥", "Phönix-Ei!", "Du wurdest wiederbelebt.", true);
    }
    if (revived || shields > 0 || (boss && hearts > 1)) {
      if (shields > 0) { shields--; save.stats.shields++; } else if (!revived) hearts--;
      invuln = 1.4;
      shake = 10;
      playShieldSound();
      burst(player.x + 47, player.y + 50, "#7fd6ff", 18);
      if (kind === "floor") {
        player.y = H - 36 - player.h - 2;
        player.vy = -Math.abs(flap) * 0.9;
      } else if (kind === "ceil") {
        player.y = 3;
        player.vy = Math.abs(flap) * 0.55;
      }
      updateHud();
      return true;
    }
    gameOver();
    return false;
  }

  function gameOver(win) {
    if (state !== "playing") return;
    state = "over";
    lastScore = score;
    shake = 14;
    if (!win) playDieSound();
    burst(player.x + 50, player.y + 55, "#ffffff", 22);
    burst(player.x + 50, player.y + 55, skin().trail || "#36b336", 14);

    const bonus = Math.floor((score - startScore) / 5);
    const earned = Math.floor(runCoins) + bonus;
    const newRecord = score > save.best;
    if (newRecord) save.best = score;

    save.coins += earned;
    save.last = score;
    save.stats.runs++;
    save.stats.coins += earned;
    save.stats.diamonds += runGems;
    save.stats.pipes += runPipes;
    save.stats.claps += runClaps;
    save.stats.mines += runMines;
    save.stats.bestRunCoins = Math.max(save.stats.bestRunCoins, Math.floor(runCoins));
    if (startShields === 0) save.stats.bestPure = Math.max(save.stats.bestPure, score);
    save.skinBest[save.skin] = Math.max(save.skinBest[save.skin] || 0, score);

    // Erfahrung & Level-Ups
    const xpGain = (score - startScore) * 3 + earned;
    const before = levelInfo(save.xp).lvl;
    save.xp += xpGain;
    const after = levelInfo(save.xp).lvl;
    const awards = [];
    for (let l = before + 1; l <= after; l++) {
      const reward = 15 + l * 5;
      save.coins += reward;
      awards.push({ icon: "📈", title: `Level ${l} erreicht!`, text: `+${reward} Taler Belohnung` });
    }

    persist();
    updateMenuStats();
    $("final-score").textContent = score;
    $("final-best").textContent = save.best;
    $("final-coins").textContent = "+" + earned;
    const note = $("final-note");
    note.classList.toggle("record", newRecord && score > 0);
    note.textContent = (newRecord && score > 0)
      ? `Neuer Rekord! +${xpGain} XP${bonus ? ` · Rundenbonus ${bonus}` : ""}`
      : `+${xpGain} XP${bonus ? ` · Rundenbonus ${bonus}` : ""}`;
    if (win) note.textContent = "🏆 Durchgespielt! " + note.textContent;
    show("over");

    awards.forEach(a => toast(a.icon, a.title, a.text, true));
    checkAchievements();
  }

  // =========================================================
  // ERFOLGE & SPRECHBLASEN
  // =========================================================
  const toastQueue = [];
  let toastBusy = false;

  function toast(icon, title, text, sound) {
    toastQueue.push({ icon, title, text, sound });
    if (!toastBusy) nextToast();
  }

  function nextToast() {
    const t = toastQueue.shift();
    if (!t) { toastBusy = false; return; }
    toastBusy = true;
    const el = document.createElement("div");
    el.className = "toast";
    el.innerHTML = `<div class="xb-logo"><img src="assets/sertul-controller.png" alt=""></div><div class="xb-text"><b></b><span></span></div><div class="toast-icon"></div>`;
    el.querySelector(".toast-icon").textContent = t.icon;
    el.querySelector("b").textContent = t.title.replace("Erfolg freigeschaltet: ", "");
    el.querySelector("span").textContent = t.title.startsWith("Erfolg freigeschaltet") ? "Erfolg freigeschaltet · " + t.text : t.text;
    $("toast-area").appendChild(el);
    if (t.sound) playAwardSound();
    setTimeout(() => {
      el.classList.add("out");
      setTimeout(() => el.remove(), 360);
    }, 3200);
    setTimeout(nextToast, 1100);
  }

  function confetti() {
    const host = document.querySelector(".tv-screen");
    if (!host) return;
    const cols = ["#ff3b3b", "#ffd84a", "#3cdc5a", "#2fb7ff", "#a35bff", "#ffffff"];
    for (let i = 0; i < 70; i++) {
      const d = document.createElement("div");
      d.className = "confetti";
      d.style.left = Math.random() * 100 + "%";
      d.style.background = cols[i % cols.length];
      d.style.animationDuration = 2 + Math.random() * 2.2 + "s";
      d.style.animationDelay = Math.random() * 0.8 + "s";
      host.appendChild(d);
      setTimeout(() => d.remove(), 5500);
    }
  }

  function checkAchievements() {
    let changed = false;
    ACHIEVEMENTS.forEach(a => {
      if (!save.ach[a.id] && a.test(save)) {
        save.ach[a.id] = true;
        save.coins += a.reward;
        changed = true;
        toast(a.icon, "Erfolg freigeschaltet: " + a.name, `+${a.reward} Taler`, true);
      }
    });
    const cp = completion();
    [[25, "🌱", "Ein Viertel geschafft!"], [50, "🔥", "Halbzeit!"], [75, "⚡", "Nur noch ein Viertel!"], [90, "😱", "Die Spannung steigt – 90 %!"], [99, "💀", "99 % – noch ein winziger Schritt!"]]
      .forEach(([m, ic, tx]) => {
        if (cp >= m && !save.mile[m]) { save.mile[m] = true; changed = true; toast(ic, `${m} % Fortschritt`, tx, true); }
      });
    if (cp >= 100 && !save.done100) {
      save.done100 = true; changed = true;
      toast("👑", "100 % GESCHAFFT!", "Du hast Sertul-Game komplett abgeschlossen!", true);
      confetti();
    }
    if (cp >= 100 && !save.themes.aurum) { save.themes.aurum = true; save.theme = "aurum"; changed = true; toast("✨", "Geheimes Theme!", "Goldene Ewigkeit ist freigeschaltet.", true); confetti(); }
    if (changed) { persist(); updateMenuStats(); if (state === "shop") renderShop(); }
  }

  // =========================================================
  // SERTUL STORE
  // =========================================================
  let shopTab = "upgrades";

  function openShop() {
    if (state !== "home" && state !== "over") return;
    state = "shop";
    show("shop");
    renderShop();
  }

  function closeShop() {
    if (state !== "shop") return;
    state = "home";
    updateMenuStats();
    show("home");
  }

  function renderShop() {
    const focusId = document.activeElement && document.activeElement.dataset.id;
    $("shop-coins").textContent = save.coins;
    const doneCount = ACHIEVEMENTS.filter(a => save.ach[a.id]).length;
    $("tab-ach").innerHTML = `Erfolge <span class="num">${doneCount}/${ACHIEVEMENTS.length}</span>`;
    markTabs();

    let html = "";
    if (shopTab === "upgrades") {
      html = UPGRADES.map(u => {
        const lvl = up(u.id), max = u.costs.length, maxed = lvl >= max;
        const cost = u.costs[lvl];
        const pips = Array.from({ length: max }, (_, i) => `<i class="${i < lvl ? "on" : ""}"></i>`).join("");
        const now = lvl > 0 ? u.effect(lvl) : "Noch nicht gekauft";
        const next = maxed ? "" : ` → nächste Stufe: ${u.effect(lvl + 1)}`;
        const btn = maxed
          ? `<span class="shop-max">MAX</span>`
          : `<button type="button" class="shop-buy" data-act="buy" data-id="${u.id}" ${save.coins < cost ? "disabled" : ""}>${cost} 🪙</button>`;
        return `<div class="shop-row ${maxed ? "done" : ""}">
          <div class="shop-icon">${u.icon}</div>
          <div class="shop-info"><b>${u.name} <small>(Stufe ${lvl}/${max})</small></b><span>${u.desc}</span><em>${now}${next}</em><div class="shop-pips">${pips}</div></div>
          ${btn}</div>`;
      }).join("");
    } else if (shopTab === "skins") {
      html = SKINS.map(k => {
        const owned = !!save.skins[k.id], active = save.skin === k.id;
        let btn;
        if (active) btn = `<button type="button" class="shop-use active" disabled>Aktiv</button>`;
        else if (!owned && k.secret) btn = `<button type="button" class="shop-buy" disabled>Secret</button>`;
        else if (owned) btn = `<button type="button" class="shop-use" data-act="useskin" data-id="${k.id}">Benutzen</button>`;
        else btn = `<button type="button" class="shop-buy" data-act="buyskin" data-id="${k.id}" ${save.coins < k.price ? "disabled" : ""}>${k.price} 🪙</button>`;
        return `<div class="shop-row skin-row rar-${k.rk} ${active ? "done" : ""} ${k.secret && !owned ? "secret-locked" : ""}"><img class="skin-prev" src="${k.img}" alt="">
          <div class="shop-info"><b>${k.name} <small class="rar-badge">${k.rar}</small></b><span>${k.secret && !owned ? "" : k.desc}</span><em>Bester Lauf: ${save.skinBest[k.id] || 0} Punkte</em></div>${btn}</div>`;
      }).join("");
    } else if (shopTab === "themes") {
      html = THEMES.map(t => {
        const owned = !!save.themes[t.id], active = save.theme === t.id;
        const swatch = `<div class="swatch">${t.sky.map(c => `<i style="background:${c}"></i>`).join("")}</div>`;
        let btn;
        if (active) btn = `<button type="button" class="shop-use active" disabled>Aktiv</button>`;
        else if (owned) btn = `<button type="button" class="shop-use" data-act="use" data-id="${t.id}">Benutzen</button>`;
        else if (t.secret) btn = `<button type="button" class="shop-buy" disabled>Secret</button>`;
        else btn = `<button type="button" class="shop-buy" data-act="buytheme" data-id="${t.id}" ${save.coins < t.price ? "disabled" : ""}>${t.price} 🪙</button>`;
        return `<div class="shop-row ${active ? "done" : ""}">${swatch}
          <div class="shop-info"><b>${t.secret && !owned ? "???" : t.name}</b><span>${t.secret && !owned ? "Erst bei 100 % Fortschritt." : t.desc}</span></div>${btn}</div>`;
      }).join("");
    } else {
      html = ACHIEVEMENTS.map(a => {
        const done = !!save.ach[a.id];
        return `<div class="shop-row ${done ? "done" : "locked"}">
          <div class="shop-icon">${done ? a.icon : "🔒"}</div>
          <div class="shop-info"><b>${a.name}</b><span>${a.desc}</span></div>
          <div class="shop-reward">${done ? "✔ erledigt" : "+" + a.reward + " 🪙"}</div></div>`;
      }).join("");
    }
    $("shop-list").innerHTML = html;
    if (focusId) {
      const next = $("shop-list").querySelector(`[data-id="${focusId}"]:not([disabled])`) || $("shop-list").querySelector("button:not([disabled])");
      if (next) next.focus();
    }
  }

  function buyUpgrade(id) {
    const u = UPGRADES.find(x => x.id === id);
    if (!u) return;
    const lvl = up(id);
    if (lvl >= u.costs.length || save.coins < u.costs[lvl]) return;
    save.coins -= u.costs[lvl];
    save.upgrades[id] = lvl + 1;
    save.stats.bought++;
    persist();
    playBuySound();
    updateMenuStats();
    renderShop();
    checkAchievements();
  }

  function buyTheme(id) {
    const t = THEMES.find(x => x.id === id);
    if (!t || t.secret || save.themes[id] || save.coins < t.price) return;
    save.coins -= t.price;
    save.themes[id] = true;
    save.theme = id;
    persist();
    playBuySound();
    updateMenuStats();
    renderShop();
    checkAchievements();
  }

  function buySkin(id) {
    const k = SKINS.find(x => x.id === id);
    if (!k || k.secret || save.skins[id] || save.coins < k.price) return;
    save.coins -= k.price;
    save.skins[id] = true;
    save.skin = id;
    save.stats.bought++;
    persist(); playBuySound(); updateMenuStats(); renderShop(); checkAchievements();
  }

  $("shop").addEventListener("click", e => {
    const tab = e.target.closest(".shop-tab");
    if (tab) { shopTab = tab.dataset.tab; renderShop(); return; }
    const b = e.target.closest("[data-act]");
    if (!b) return;
    if (b.dataset.act === "buy") buyUpgrade(b.dataset.id);
    else if (b.dataset.act === "buytheme") buyTheme(b.dataset.id);
    else if (b.dataset.act === "buyskin") buySkin(b.dataset.id);
    else if (b.dataset.act === "useskin") { save.skin = b.dataset.id; persist(); updateMenuStats(); renderShop(); }
    else if (b.dataset.act === "use") { save.theme = b.dataset.id; persist(); updateMenuStats(); renderShop(); }
  });

  // =========================================================
  // UPDATE LOOP
  // =========================================================
  function update(dt) {
    frame += dt;

    clouds.forEach(c => { c.x -= c.speed * dt; if (c.x < -220) c.x = W + 180; });
    birds.forEach(b => { b.x -= b.speed * dt; if (b.x < -40) b.x = W + 40; });
    balloons.forEach(b => { b.x -= b.speed * dt; if (b.x < -90) b.x = W + 90; });
    cars.forEach(c => {
      c.x += c.speed * dt;
      if (c.speed > 0 && c.x > W + 80) c.x = -80;
      if (c.speed < 0 && c.x < -80) c.x = W + 80;
    });

    if (state === "dying") { updateBossDeath(dt); return; }
    if (state !== "playing") return;

    const spd = curSpeed() * (turbo > 0 ? 1.25 : 1);
    extraUpdate(dt, spd);
    if (state !== "playing") return;
    if (invuln > 0) invuln = Math.max(0, invuln - dt);

    player.vy = Math.min(850, player.vy + curGravity() * dt);
    player.y += player.vy * dt;
    player.angle = Math.min(0.85, Math.max(-0.38, player.vy / 900));
    const tr = trailColor();
    if (tr && Math.random() < (isGold() ? 1 : 0.5)) {
      particles.push({ x: player.x + 8, y: player.y + 55 + Math.random() * 30, vx: -110 - Math.random() * 60, vy: (Math.random() - 0.5) * 50, life: 0.4, color: tr, size: 3 + Math.random() * 3 });
    }

    if (!boss && score >= (bossIdx + 1) * 100) startBoss();
    if (boss) updateBoss(dt);
    if (state !== "playing") return;

    if (!boss) spawn -= dt;
    if (!boss && spawn <= 0) {
      addPipe();
      spawn = SPAWN_EVERY * speed / spd;
    }

    const m3 = up("mini") * 3;
    const box = { x: player.x + 26 + m3, y: player.y + 23 + m3, w: player.w - 48 - m3 * 2, h: player.h - 42 - m3 * 2 };
    for (const p of pipes) {
      p.x -= spd * dt;
      p.t += dt;
      if (p.type === "sway") {
        p.cy = Math.min(H - 90 - p.g / 2, Math.max(50 + p.g / 2, p.cy0 + Math.sin(p.t * 1.5 + p.ph) * 70));
        p.top = p.cy - p.g / 2; p.bottom = p.cy + p.g / 2;
      } else if (p.type === "clap") {
        const mg = Math.max(126, p.g * 0.58);
        const gn = mg + (p.g - mg) * (0.5 + 0.5 * Math.cos(p.t * 2.4 + p.ph));
        p.gapNow = gn; p.top = p.cy - gn / 2; p.bottom = p.cy + gn / 2;
      }
      const topH = p.top, bottomY = p.bottom;
      const pipeW = 118;

      if (invuln <= 0 && (
        hit(box, { x: p.x + 9, y: -4, w: pipeW - 18, h: topH - 4 }) ||
        hit(box, { x: p.x + 9, y: bottomY + 4, w: pipeW - 18, h: H - bottomY - 4 })
      )) {
        if (!crash("pipe")) return;
      }

      if (!p.passed && p.x + pipeW < player.x + player.w * 0.5) {
        p.passed = true;
        score++;
        runPipes++;
        if (up("regen") && runPipes % (45 - up("regen") * 7) === 0 && shields < Math.max(3, up("shield"))) { shields++; updateHud(); }
        if (p.type === "clap") runClaps++;
        $("score").textContent = score;
        playScoreSound();
        burst(player.x + 50, player.y + 30, "#5ce65c", 10);
      }
    }
    pipes = pipes.filter(p => p.x > -150);

    // Münzen & Diamanten
    const cx = player.x + player.w / 2, cy = player.y + player.h / 2;
    const mag = up("magnet") * 45;
    // Minen: schweben auf und ab, Kreis-Kollision
    for (const m of mines) {
      m.x -= spd * dt;
      m.y = m.base + Math.sin(frame * 2.2 + m.ph) * 38;
      const nx = Math.max(player.x + 26, Math.min(m.x, player.x + 26 + player.w - 48));
      const ny = Math.max(player.y + 23, Math.min(m.y, player.y + 23 + player.h - 42));
      if (invuln <= 0 && !m.dead && Math.hypot(m.x - nx, m.y - ny) < m.r - 2 - up("mini") * 2) {
        m.dead = true;
        burst(m.x, m.y, "#ff5a3c", 16);
        if (!crash("mine")) return;
      }
      if (!m.passed && m.x < player.x - 30) { m.passed = true; if (!m.dead) runMines++; }
    }
    mines = mines.filter(m => !m.dead && m.x > -60);
    for (const c of coins) {
      c.x -= spd * dt;
      if (c.pipe && !c.pulled) c.y = c.pipe.cy;
      c.spin += dt * 6;
      const dx = cx - c.x, dy = cy - c.y;
      const d = Math.hypot(dx, dy);
      if (mag > 0 && d < mag + 40 && d > 1) {
        const pull = (520 + mag * 2) * dt;
        c.pulled = true;
        c.x += (dx / d) * pull;
        c.y += (dy / d) * pull;
      }
      if (d < 50) {
        c.taken = true;
        const gem = c.kind === "gem";
        runCoins += (gem ? 5 : 1) * coinMult();
        if (gem) runGems++;
        playCoinSound(gem);
        burst(c.x, c.y, gem ? "#7fe8ff" : "#ffd84a", gem ? 12 : 6);
        $("hud-coins").textContent = Math.floor(runCoins);
      }
    }
    coins = coins.filter(c => !c.taken && c.x > -60);

    if (player.y < -20 || player.y + player.h > H - 36) {
      const kind = player.y < -20 ? "ceil" : "floor";
      if (invuln > 0) {
        if (kind === "floor") {
          player.y = H - 36 - player.h - 2;
          player.vy = -Math.abs(flap) * 0.6;
        } else {
          player.y = 3;
          player.vy = Math.abs(flap) * 0.45;
        }
      } else if (!crash(kind)) {
        return;
      }
    }

    updateParticles(dt);
  }

  function updateParticles(dt) {
    particles.forEach(p => {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 260 * dt;
      p.life -= dt;
    });
    particles = particles.filter(p => p.life > 0);
  }

  // =========================================================
  // RENDERING
  // =========================================================
  function drawCloud(x, y, s) {
    ctx.fillStyle = theme().cloud;
    ctx.beginPath();
    ctx.arc(x, y, 26 * s, 0, Math.PI * 2);
    ctx.arc(x + 24 * s, y - 10 * s, 32 * s, 0, Math.PI * 2);
    ctx.arc(x + 54 * s, y - 4 * s, 28 * s, 0, Math.PI * 2);
    ctx.arc(x + 76 * s, y + 6 * s, 20 * s, 0, Math.PI * 2);
    ctx.arc(x - 22 * s, y + 6 * s, 18 * s, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawSkylineLayer(layer, baseY, scrollSpeed, shadeMix, winLitRatio) {
    const th = theme();
    const span = layer.totalWidth;
    const offset = (frame * scrollSpeed) % span;
    const lit = Math.min(9, winLitRatio + th.winBoost);

    for (let rep = -1; rep <= 1; rep++) {
      const shiftX = rep * span - offset;
      for (const b of layer.buildings) {
        const bx = b.x + shiftX;
        if (bx + b.w < -60 || bx > W + 60) continue;
        const by = baseY - b.h;

        ctx.fillStyle = b.color;
        ctx.fillRect(bx, by, b.w, b.h + 40);
        ctx.fillStyle = `rgba(15, 23, 34, ${shadeMix})`;
        ctx.fillRect(bx + b.w * 0.72, by, b.w * 0.28, b.h + 40);
        ctx.fillStyle = "#334155";
        ctx.fillRect(bx - 2, by, b.w + 4, 4);

        if (b.roofType === 0) {
          ctx.fillStyle = "#475569";
          ctx.fillRect(bx + 12, by - 10, 18, 10);
        } else if (b.roofType === 1) {
          ctx.fillStyle = "#334155";
          ctx.fillRect(bx + b.w * 0.48, by - 26, 2, 26);
          ctx.fillRect(bx + b.w * 0.48 - 6, by - 18, 14, 2);
        } else if (b.roofType === 2) {
          ctx.fillStyle = b.color;
          ctx.fillRect(bx + b.w * 0.22, by - 16, b.w * 0.56, 16);
          ctx.fillStyle = "#334155";
          ctx.fillRect(bx + b.w * 0.22, by - 16, b.w * 0.56, 3);
        } else if (b.roofType === 3) {
          ctx.fillStyle = "#7c583a";
          ctx.fillRect(bx + 14, by - 18, 14, 12);
          ctx.fillStyle = "#334155";
          ctx.fillRect(bx + 16, by - 6, 2, 6);
          ctx.fillRect(bx + 24, by - 6, 2, 6);
        }

        if (b.hasCrane) {
          ctx.strokeStyle = "#d97706";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(bx + b.w * 0.5, by);
          ctx.lineTo(bx + b.w * 0.5, by - 48);
          ctx.lineTo(bx + b.w * 0.5 + 56, by - 44);
          ctx.moveTo(bx + b.w * 0.5, by - 48);
          ctx.lineTo(bx + b.w * 0.5 - 22, by - 44);
          ctx.stroke();
        }

        const cols = Math.floor((b.w - 14) / 12);
        const rows = Math.floor((b.h - 20) / 15);
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const wx = bx + 8 + c * 12;
            const wy = by + 11 + r * 15;
            const hash = (r * 23 + c * 13 + b.winSeed) % 10;
            ctx.fillStyle = hash < lit ? th.win : "#263342";
            ctx.fillRect(wx, wy, 6, 8);
          }
        }
      }
    }
  }

  function drawMountains() {
    const peaks = [[0, 470], [140, 380], [300, 450], [470, 340], [650, 440], [820, 360], [1000, 455], [1150, 385], [1280, 450]];
    ctx.fillStyle = "rgba(60,50,110,0.38)";
    ctx.beginPath(); ctx.moveTo(0, 660);
    peaks.forEach(([x, y]) => ctx.lineTo(x, y));
    ctx.lineTo(W, 660); ctx.closePath(); ctx.fill();
    // Schneekappen
    ctx.fillStyle = "rgba(255,255,255,0.35)";
    [[140, 380], [470, 340], [820, 360], [1150, 385]].forEach(([x, y]) => {
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 26, y + 34); ctx.lineTo(x - 26, y + 34); ctx.closePath(); ctx.fill();
    });
  }

  function drawBalloon(b) {
    const r = 30 * b.s, bob = Math.sin(frame * 0.8 + b.x * 0.01) * 5;
    ctx.save(); ctx.translate(b.x, b.y + bob);
    ctx.fillStyle = b.c1; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = b.c2; ctx.beginPath(); ctx.ellipse(0, 0, r * 0.38, r, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#3a2a1a"; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(-r * 0.6, r * 0.8); ctx.lineTo(-7 * b.s, r + 14 * b.s);
    ctx.moveTo(r * 0.6, r * 0.8); ctx.lineTo(7 * b.s, r + 14 * b.s); ctx.stroke();
    ctx.fillStyle = "#8b5a2b"; ctx.fillRect(-9 * b.s, r + 14 * b.s, 18 * b.s, 11 * b.s);
    ctx.restore();
  }

  function background() {
    const th = theme();
    ctx.fillStyle = th.sky[0];
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = th.sky[1];
    ctx.fillRect(0, 220, W, 240);
    ctx.fillStyle = th.sky[2];
    ctx.fillRect(0, 380, W, 260);

    if (th.stars) {
      ctx.fillStyle = "#ffffff";
      stars.forEach(s => {
        ctx.globalAlpha = 0.45 + 0.5 * Math.abs(Math.sin(frame * 1.3 + s.p));
        ctx.fillRect(s.x, s.y, 2, 2);
      });
      ctx.globalAlpha = 1;
    }

    ctx.fillStyle = th.sun.c;
    ctx.beginPath();
    ctx.arc(th.sun.x, th.sun.y, th.sun.r, 0, Math.PI * 2);
    ctx.fill();

    clouds.forEach(c => drawCloud(c.x, c.y, c.scale));
    if (theme().birds) balloons.forEach(drawBalloon);

    if (th.birds) {
      ctx.strokeStyle = "#1e293b";
      ctx.lineWidth = 2;
      birds.forEach(b => {
        const flapY = Math.sin(frame * 7 + b.phase) * 4;
        ctx.beginPath();
        ctx.moveTo(b.x - 7, b.y + flapY);
        ctx.quadraticCurveTo(b.x - 3, b.y - 4, b.x, b.y);
        ctx.quadraticCurveTo(b.x + 3, b.y - 4, b.x + 7, b.y + flapY);
        ctx.stroke();
      });
    }

    drawMountains();
    drawSkylineLayer(cityFar, 645, 16, 0.18, 3);
    drawSkylineLayer(cityMid, 660, 34, 0.14, 4);
    drawSkylineLayer(cityNear, 675, 58, 0.09, 5);

    if (th.tint) {
      ctx.fillStyle = th.tint;
      ctx.fillRect(0, 0, W, 656);
    }

    ctx.fillStyle = "#36b336";
    ctx.fillRect(0, 656, W, 16);
    ctx.fillStyle = "#248f24";
    ctx.fillRect(0, 668, W, 4);

    ctx.fillStyle = "#2b3036";
    ctx.fillRect(0, 672, W, 48);

    const dashOffset = (frame * speed) % 64;
    ctx.fillStyle = "#e2e8f0";
    for (let x = -dashOffset; x < W; x += 64) ctx.fillRect(x, 694, 30, 3);

    cars.forEach(c => {
      const cy = c.lane === 0 ? 677 : 700;
      ctx.fillStyle = c.color;
      ctx.fillRect(c.x, cy, c.w, 10);
      ctx.fillStyle = "#cbd5e1";
      ctx.fillRect(c.x + 5, cy - 5, c.w - 10, 5);
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(c.x + 4, cy + 8, 5, 4);
      ctx.fillRect(c.x + c.w - 9, cy + 8, 5, 4);
    });
  }

  function drawMine(m) {
    ctx.save();
    ctx.translate(m.x, m.y);
    ctx.rotate(frame * 1.8 + m.ph);
    const pulse = 0.5 + 0.5 * Math.sin(frame * 8 + m.ph);
    ctx.fillStyle = `rgba(255,70,50,${0.12 + pulse * 0.12})`;
    ctx.beginPath(); ctx.arc(0, 0, 32, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#1f232d";
    for (let i = 0; i < 8; i++) {
      ctx.rotate(Math.PI / 4);
      ctx.beginPath(); ctx.moveTo(-5, -14); ctx.lineTo(0, -28); ctx.lineTo(5, -14); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = "#3a4050"; ctx.beginPath(); ctx.arc(0, 0, 17, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = pulse > 0.5 ? "#ff3b2f" : "#a81f18"; ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawPipe(p) {
    const w = 118;
    drawPipeBody(p, w);
    if (p.type === "normal") return;
    // Farbmarkierung: blau = schwingt, orange = klappt (rot blinkend, wenn fast zu)
    const closing = p.type === "clap" && p.gapNow < p.g * 0.75;
    ctx.fillStyle = p.type === "sway" ? "rgba(70,150,255,0.30)" : closing ? "rgba(255,50,40,0.38)" : "rgba(255,170,0,0.30)";
    ctx.fillRect(p.x, 0, w, p.top);
    ctx.fillRect(p.x, p.bottom, w, H - p.bottom);
    ctx.fillStyle = p.type === "sway" ? "#4696ff" : "#ffaa00";
    ctx.fillRect(p.x - 3, p.top - 6, w + 6, 6);
    ctx.fillRect(p.x - 3, p.bottom, w + 6, 6);
  }

  function drawPipeBody(p, w) {
    if (pipeArt.complete && pipeArt.naturalWidth) {
      ctx.save();
      ctx.translate(p.x, p.top);
      ctx.scale(1, -1);
      ctx.drawImage(pipeSkin(), 0, 0, w, p.top);
      ctx.restore();
      ctx.drawImage(pipeSkin(), p.x, p.bottom, w, H - p.bottom);
    } else {
      ctx.fillStyle = "#36b336";
      ctx.fillRect(p.x, 0, w, p.top);
      ctx.fillRect(p.x, p.bottom, w, H - p.bottom);
    }
  }

  function drawCoin(c) {
    const bob = Math.sin(frame * 4 + c.spin) * 3;
    const sx = Math.max(0.28, Math.abs(Math.cos(c.spin)));
    ctx.save();
    ctx.translate(c.x, c.y + bob);
    if (c.kind === "gem") {
      ctx.scale(Math.max(0.5, sx), 1);
      ctx.fillStyle = "#0e7490";
      ctx.beginPath();
      ctx.moveTo(0, -23); ctx.lineTo(17, 0); ctx.lineTo(0, 23); ctx.lineTo(-17, 0);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#5ee0ff";
      ctx.beginPath();
      ctx.moveTo(0, -19); ctx.lineTo(13, 0); ctx.lineTo(0, 19); ctx.lineTo(-13, 0);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#d9f9ff";
      ctx.beginPath();
      ctx.moveTo(0, -19); ctx.lineTo(-13, 0); ctx.lineTo(-3, 0); ctx.closePath(); ctx.fill();
    } else {
      ctx.scale(sx, 1);
      ctx.fillStyle = "#a16207";
      ctx.beginPath(); ctx.arc(0, 0, 17, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#facc15";
      ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fde68a";
      ctx.fillRect(-2, -8, 4, 16);
    }
    ctx.restore();
  }

  const tintCanvas = document.createElement("canvas");
  function tinted(art, w, h, color) {
    tintCanvas.width = Math.ceil(w); tintCanvas.height = Math.ceil(h);
    const c = tintCanvas.getContext("2d");
    c.drawImage(art, 0, 0, w, h);
    c.globalCompositeOperation = "source-atop";
    c.fillStyle = color; c.fillRect(0, 0, w, h);
    return tintCanvas;
  }

  function drawPlayer() {
    ctx.save();
    ctx.translate(player.x + player.w / 2, player.y + player.h / 2);
    ctx.rotate(player.angle);
    if (invuln > 0 && Math.floor(frame * 16) % 2 === 0) ctx.globalAlpha = 0.45;
    const art = skinArt[skin().id];
    if (art && art.complete && art.naturalWidth) {
      const dw = player.h * art.naturalWidth / art.naturalHeight;
      ctx.drawImage(isGold() ? tinted(art, dw, player.h, `rgba(255,200,30,${0.38 + Math.sin(frame * 4) * 0.1})`) : art, -dw / 2, -player.h / 2, dw, player.h);
    } else {
      ctx.fillStyle = "#36b336";
      ctx.fillRect(-35, -35, 70, 70);
    }
    ctx.globalAlpha = 1;
    if (shields > 0) {
      ctx.strokeStyle = "rgba(127,214,255,0.95)";
      ctx.fillStyle = "rgba(127,214,255,0.18)";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, 66 + Math.sin(frame * 6) * 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  function render() {
    ctx.save();
    if (shake > 0) {
      ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
      shake *= 0.88;
    }

    background();
    if (dying) drawBossDeath();

    if (state === "playing" || state === "ready" || (state === "over" && pipes.length)) {
      pipes.forEach(drawPipe);
      mines.forEach(drawMine);
      coins.forEach(drawCoin);
    }

    particles.forEach(p => {
      ctx.globalAlpha = Math.max(0, p.life / 0.8);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x, p.y, p.size, p.size);
    });
    ctx.globalAlpha = 1;

    if (boss && state !== "home") drawBoss();
    if (state !== "boot") { drawGoldFx(); drawPlayer(); }
    extraDraw();
    if (boss && state !== "home") drawBossUi();
    if (dying) drawDeathFlash();
    ctx.restore();
  }

  function loop(t) {
    const dt = Math.min(0.032, (t - last) / 1000 || 0);
    last = t;
    update(dt);
    render();
    requestAnimationFrame(loop);
  }

  // =========================================================
  // BOSSKÄMPFE & CREDITS
  // =========================================================
  const img = src => { const i = new Image(); i.src = src; return i; };
  const eyeArt = img("assets/boss-auge.png");
  const BOSSES = [
    { key: "eye1", at: 100, name: "Das erste Auge des Eies", hp: 200, h: 220, r: 100, art: eyeArt, color: "#e5484d", atk: ["laser", "tears", "grid", "rain"] },
    { key: "eye2", at: 200, name: "Das zweite Auge des Eies", hp: 280, h: 220, r: 100, art: eyeArt, color: "#a855f7", atk: ["laser", "tears", "grid", "rain"] },
    { key: "egg", at: 300, name: "Das mysteriöse Ei", hp: 380, h: 280, r: 105, art: img("assets/skins/skin-boxwill.png"), flip: true, color: "#22b8cf", atk: ["buttons", "grapes", "eggs", "dash", "laser"] },
    { key: "ben", at: 400, name: "Bens Kopf", hp: 500, h: 260, r: 110, art: img("assets/boss-ben.png"), color: "#f59e0b", atk: ["stingers", "honey", "swarm", "scream", "dash"] }
  ];
  let startScore = 0, revives = 0;
  let boss = null, bossIdx = 0, hazards = [], shots = [], hearts = 3, firing = false, cooldown = 0, wasBeaten = false;
  const FIRE = { x: 84, y: 624, r: 54 };
  const rnd = (a, b) => a + Math.random() * (b - a);

  function startBoss() {
    const base = BOSSES[bossIdx % 4];
    const tier = bossIdx < 4 ? 0 : bossIdx < 8 ? 1 : 2;
    const names = [null,
      ["Wütendes erstes Auge des Eies", "Wütendes zweites Auge des Eies", "Wütendes mysteriöses Ei", "Wütender Kopf von Ben"],
      ["Tollwütiges erstes Auge des Eies", "Tollwütiges zweites Auge des Eies", "Tollwütiges mysteriöses Ei", "Tollwütiger Kopf von Ben"]][tier];
    const d = { ...base, tier, key: ["", "w_", "t_"][tier] + base.key, base: base.key,
      name: names ? names[bossIdx % 4] : base.name, hp: Math.round(base.hp * [1, 1.8, 2.8][tier]),
      atk: [...base.atk, ...[[], ["ring", "double"], ["ring", "wall", "double", "storm"]][tier]] };
    if (base.key === "egg" && tier) d.atk.push("grapes");
    boss = { ...d, max: d.hp, ghost: d.hp, x: W + 200, y: 330, t: 0, wait: 2, n: 0, flash: 0, dash: null };
    pipes = []; coins = []; mines = []; hazards = []; shots = [];
    hearts = 3 + up("heart"); invuln = 1.5;
    toast("⚠️", d.name, "Schieße mit X oder dem Taler-Knopf!", true);
    startBossMusic();
  }

  function orb(x, y, vx, vy, color, r = 13, g = 0) { const f = 1 + (boss ? boss.tier : 0) * 0.1; hazards.push({ x, y, vx: vx * f, vy: vy * f, color, r, g }); }
  function beam(y, warn = 0.9) { hazards.push({ beam: true, y, warn, dur: 0.4 }); }
  // Schuss Richtung Spieler, "off" verdreht den Winkel
  function aim(off, v, color, r) {
    const a = Math.atan2(player.y + 52 - boss.y, player.x + 47 - boss.x) + off;
    orb(boss.x - 60, boss.y, Math.cos(a) * v, Math.sin(a) * v, color, r);
  }

  const ATTACKS = {
    grapes: () => { for (let i = 0; i < 10 + boss.tier * 4; i++) { const x = boss.x - 40 + i * 75, y = boss.y + rnd(-60, 60), an = Math.atan2(player.y + 52 - y, player.x + 47 - x) + rnd(-0.3, 0.3); orb(x, y, Math.cos(an) * 370, Math.sin(an) * 370, "#5fd13a", 15); hazards[hazards.length - 1].grape = true; } },
    ring: () => { for (let i = -7; i <= 7; i++) { const an = Math.PI + i * 0.23 + (boss.n % 2) * 0.11; orb(boss.x - 40, boss.y, Math.cos(an) * 270, Math.sin(an) * 270, "#ff2d2d", 12); } },
    double: () => { const y = player.y + 52; beam(y, 1); beam(y < 360 ? y + 220 : y - 220, 1.7); },
    wall: () => { const gap = rnd(150, 500); for (let y = 20; y < 660; y += 52) if (Math.abs(y - gap) > 110) orb(W + 20, y, -300, 0, "#c026d3", 17); },
    storm: () => { for (let i = 0; i < 16; i++) orb(rnd(250, 1250), -30 - i * 55, -110, 340, "#e11d74", 13); },
    laser: () => beam(player.y + 52),
    grid: () => { const gap = Math.floor(rnd(0, 4)); for (let i = 0; i < 4; i++) if (i !== gap) beam(110 + i * 150, 1.2); },
    tears: () => [-0.45, -0.22, 0, 0.22, 0.45].forEach(o => aim(o, 390, "#8ecbff")),
    rain: () => { for (let i = 0; i < 9; i++) orb(rnd(80, 900), -30 - i * 70, 0, 330, "#2a1b2e", 14); },
    buttons: () => ["#22c55e", "#ef4444", "#3b82f6", "#ec4899"].forEach((c, i) => { aim((i - 1.5) * 0.26, 340 + i * 45, c, 15); }),
    eggs: () => { for (let i = 0; i < 6; i++) orb(boss.x - 60, boss.y - 80, -150 - i * 95, -360, "#fff3d6", 19, 620); },
    dash: () => { boss.dash = { t: 0, y: player.y + 52 }; },
    stingers: () => { [-0.12, 0, 0.12].forEach(o => aim(o, 560, "#3b1d0c", 10)); aim(rnd(-0.5, 0.5), 420, "#3b1d0c", 10); },
    honey: () => { for (let i = 0; i < 11; i++) orb(rnd(60, 950), -30 - rnd(0, 320), 0, 120, "#ffb703", 18, 260); },
    swarm: () => { for (let i = 0; i < 6; i++) hazards.push({ x: W + i * 130, y: 0, base: rnd(120, 560), vx: -330, vy: 0, g: 0, r: 15, color: "#ffd60a", bee: true, t: i }); },
    scream: () => { const gap = Math.floor(rnd(-3, 4)); for (let i = -8; i <= 8; i++) if (Math.abs(i - gap) > 1) { const a = Math.PI + i * 0.11; orb(boss.x - 40, boss.y, Math.cos(a) * 310, Math.sin(a) * 310, "#ff7b00", 12); } }
  };

  function shoot() {
    cooldown = 0.22 - up("rate") * 0.025;
    shots.push({ x: player.x + player.w - 10, y: player.y + 55, kind: "coin", spin: 0 });
    save.stats.shots = (save.stats.shots || 0) + 1;
    playCoinSound(false);
  }

  function updateBoss(dt) {
    const b = boss, px = player.x + 47, py = player.y + 52;
    b.t += dt; b.flash -= dt; b.ghost = Math.max(b.hp, b.ghost - dt * 9);
    cooldown -= dt;
    if ((firing || up("auto")) && cooldown <= 0) shoot();
    if (b.dash) {
      const d = b.dash; d.t += dt;
      if (d.t < 0.9) b.y += (d.y - b.y) * Math.min(1, dt * 7);
      else b.x -= 1250 * dt;
      if (b.x < -220) { b.x = W + 200; b.dash = null; }
    } else {
      b.x += (1050 - b.x) * Math.min(1, dt * 2.5);
      b.y += (340 + Math.sin(b.t * 1.3) * 190 - b.y) * Math.min(1, dt * 3);
      b.wait -= dt;
      if (b.wait <= 0) {
        ATTACKS[b.atk[b.n++ % b.atk.length]]();
        b.wait = (b.hp < b.max / 2 ? 1.5 : 2.1) - b.tier * 0.22; // ab halber Lebensleiste wütend
      }
    }
    let damaged = b.dash && Math.hypot(px - b.x, py - b.y) < b.r + 15;
    for (const h of hazards) {
      if (h.beam) {
        if (h.warn > 0) h.warn -= dt;
        else { h.dur -= dt; if (Math.abs(py - h.y) < 46) damaged = true; }
        h.dead = h.dur <= 0;
      } else {
        h.vy += h.g * dt; h.x += h.vx * dt; h.y += h.vy * dt;
        if (h.bee) { h.t += dt; h.y = h.base + Math.sin(h.t * 5) * 75; }
        if (Math.hypot(px - h.x, py - h.y) < h.r + 28 - up("mini") * 3) { damaged = true; h.dead = true; }
        if (h.y > H + 40 || h.x < -60 || (h.y < -60 && h.vy < 0)) h.dead = true;
      }
    }
    hazards = hazards.filter(h => !h.dead);
    for (const s of shots) {
      s.x += 900 * dt; s.spin += dt * 14;
      if (Math.hypot(s.x - b.x, s.y - b.y) < b.r) {
        s.dead = true; b.hp -= 1 + up("dmg"); b.flash = 0.08;
        burst(s.x, s.y, "#ffd84a", 5);
      }
    }
    shots = shots.filter(s => !s.dead && s.x < W + 40);
    if (b.hp <= 0) return defeatBoss();
    if (damaged && invuln <= 0) crash("boss");
  }

  function defeatBoss() {
    const key = boss.key, base = boss.base;
    for (let i = 0; i < 5; i++) burst(boss.x + rnd(-80, 80), boss.y + rnd(-80, 80), i % 2 ? boss.color : "#ffffff", 24);
    shake = 22; playAwardSound();
    save.stats["b_" + key] = (save.stats["b_" + key] || 0) + 1;
    const fallen = boss;
    boss = null; hazards = []; shots = []; firing = false;
    bossIdx++; spawn = 1.6; nextTop = null; invuln = 1.8; bossMusicStarted = false;
    if (bossIdx > 12) save.stats.b_endless = (save.stats.b_endless || 0) + 1;
    if (base === "egg" && !save.skins.boxwill) {
      save.skins.boxwill = true;
      toast("🥚", "Neuer Charakter!", "Das mysteriöse Ei ist jetzt im Sertul Shop.", true);
    }
    if (bossIdx === 4) {
      save.beaten = true;
      save.stats.clears = (save.stats.clears || 0) + 1;
    }
    save.best = Math.max(save.best, score);
    save.skinBest[save.skin] = Math.max(save.skinBest[save.skin] || 0, score);
    persist(); checkAchievements();
    startBossDeath(fallen);
  }

  // Kurze Sterbeanimation für jeden Boss
  const DEATH_TIME = 3.2;
  let dying = null;
  function startBossDeath(b) {
    state = "dying"; pauseAllMusic(); note = null;
    dying = { art: b.art, h: b.h, r: b.r, flip: b.flip, tier: b.tier, color: b.color, x: Math.max(200, Math.min(b.x, W - 200)), y: b.y, t: 0, boom: 0, final: false };
  }
  function updateBossDeath(dt) {
    const d = dying;
    d.t += dt;
    if (d.t < 2 && (d.boom -= dt) <= 0) {
      d.boom = 0.18;
      const x = d.x + rnd(-d.r, d.r), y = d.y + rnd(-d.r, d.r);
      burst(x, y, "#ffd84a", 14); burst(x, y, d.color, 10);
      tone(rnd(110, 190), 0, 0.22, { type: "sawtooth", vol: 0.08, slideTo: 45 });
      shake = 9;
    }
    if (d.t >= 2.4 && !d.final) {
      d.final = true; shake = 34;
      ["#ffffff", "#ffd84a", d.color].forEach(c => burst(d.x, d.y + 90, c, 50));
      tone(220, 0, 0.9, { type: "sawtooth", vol: 0.16, slideTo: 30, echo: true });
      tone(80, 0, 0.9, { type: "triangle", vol: 0.2, slideTo: 30 });
    }
    updateParticles(dt);
    if (d.t >= DEATH_TIME) finishBossDeath();
  }
  // Danach geht es weiter wie vorher: Credits, Reise-Bildschirm oder nächste Röhren
  function finishBossDeath() {
    dying = null; particles = [];
    if (bossIdx === 4) startCredits();
    else if (bossIdx === 8 || bossIdx === 12) journey();
    else {
      player.y = 330; player.vy = 0; player.angle = 0; invuln = 1.8;
      state = "ready"; show("playing"); ui.tip.hidden = false; updateHud();
      startGameplayMusic();
    }
  }
  function drawBossDeath() {
    const d = dying;
    if (!d.art.complete || !d.art.naturalWidth || d.t >= 2.4) return;
    const w = d.h * d.art.naturalWidth / d.art.naturalHeight;
    const k = Math.max(0, (d.t - 1.5) / 0.9); // Absturz: drehen, schrumpfen, fallen
    const jitter = d.t < 1.5 ? 4 + d.t * 8 : 0;
    const tint = Math.floor(d.t * 12) % 2 === 0 ? "rgba(255,40,40,0.6)" : d.tier === 1 ? "rgba(255,0,0,0.42)" : d.tier === 2 ? "rgba(200,0,125,0.52)" : null;
    ctx.save();
    ctx.translate(d.x + rnd(-jitter, jitter), d.y + rnd(-jitter, jitter) + k * k * 90);
    ctx.rotate(k * k * Math.PI * 3);
    ctx.scale((d.flip ? -1 : 1) * (1 - k * 0.75), 1 - k * 0.75);
    ctx.drawImage(tint ? tinted(d.art, w, d.h, tint) : d.art, -w / 2, -d.h / 2, w, d.h);
    ctx.restore();
  }
  function drawDeathFlash() {
    const t = dying.t;
    if (t < 2.4) return;
    // weißer Blitz; nur vor den Credits danach nach Schwarz
    const fade = Math.min(1, (t - 2.4) / 0.8);
    ctx.fillStyle = `rgba(255,255,255,${Math.max(0, 1 - fade * 2.5)})`;
    ctx.fillRect(-40, -40, W + 80, H + 80);
    if (bossIdx !== 4) return;
    ctx.fillStyle = `rgba(0,0,0,${Math.max(0, fade * 1.6 - 0.6)})`;
    ctx.fillRect(-40, -40, W + 80, H + 80);
  }

  let journeyTimer = null;
  function journey() {
    state = "journey"; pauseAllMusic(); ui.hud.hidden = true;
    const el = document.createElement("div");
    el.id = "journey";
    el.innerHTML = "<p>Die Reise geht weiter...</p>";
    document.querySelector(".tv-screen").appendChild(el);
    journeyTimer = setTimeout(() => {
      el.remove();
      pipes = []; coins = []; mines = []; particles = [];
      player.y = 330; player.vy = 0; player.angle = 0; invuln = 2; firing = false;
      state = "ready"; show("playing"); ui.tip.hidden = false; updateHud();
      startGameplayMusic();
    }, 4000);
  }
  function cancelOverlays() {
    clearTimeout(journeyTimer); creditsMusic.pause(); creditsReturnToMenu = false;
    ["journey", "credits"].forEach(id => { if ($(id)) $(id).remove(); });
  }

  function drawBoss() {
    const b = boss;
    for (const h of hazards) {
      if (h.beam) {
        if (h.warn > 0) { ctx.fillStyle = "rgba(255,40,60,0.22)"; ctx.fillRect(0, h.y - 32, W, 64); ctx.fillStyle = "#ff2a3c"; ctx.fillRect(0, h.y - 2, W, 4); }
        else { ctx.fillStyle = b.color; ctx.fillRect(0, h.y - 32, W, 64); ctx.fillStyle = "#fff"; ctx.fillRect(0, h.y - 14, W, 28); }
      } else if (h.grape) {
        [[-7,-6],[7,-6],[0,-5],[-4,5],[4,5],[0,13]].forEach(([x, y]) => { ctx.fillStyle = "#1f5c14"; ctx.beginPath(); ctx.arc(h.x + x, h.y + y, 8, 0, 7); ctx.fill(); ctx.fillStyle = h.color; ctx.beginPath(); ctx.arc(h.x + x - 1, h.y + y - 1, 6, 0, 7); ctx.fill(); });
        ctx.fillStyle = "#7a4a1e"; ctx.fillRect(h.x - 2, h.y - 20, 4, 9);
      } else {
        ctx.fillStyle = "#1a0d12"; ctx.beginPath(); ctx.arc(h.x, h.y, h.r + 3, 0, 7); ctx.fill();
        ctx.fillStyle = h.color; ctx.beginPath(); ctx.arc(h.x, h.y, h.r, 0, 7); ctx.fill();
        if (h.bee) { ctx.fillStyle = "#222"; ctx.fillRect(h.x - 4, h.y - h.r, 8, h.r * 2); ctx.fillStyle = "#fff"; ctx.fillRect(h.x - 10, h.y - h.r - 10, 16, 10); }
      }
    }
    if (b.dash && b.dash.t < 0.9) { ctx.fillStyle = "rgba(255,40,60,0.2)"; ctx.fillRect(0, b.dash.y - b.r, W, b.r * 2); }
    if (b.art.complete && b.art.naturalWidth) {
      const w = b.h * b.art.naturalWidth / b.art.naturalHeight;
      ctx.save(); ctx.translate(b.x, b.y);
      if (b.flip) ctx.scale(-1, 1);
      if (b.flash > 0) ctx.globalAlpha = 0.55;
      ctx.drawImage(b.tier ? tinted(b.art, w, b.h, b.tier === 1 ? "rgba(255,0,0,0.42)" : "rgba(200,0,125,0.52)") : b.art, -w / 2, -b.h / 2, w, b.h);
      ctx.restore();
    }
    shots.forEach(drawCoin);
  }

  function drawBossUi() {
    const b = boss, x = 250, y = 662, w = 780;
    ctx.save();
    ctx.fillStyle = "rgba(10,8,14,0.85)"; ctx.fillRect(x - 14, y - 36, w + 28, 74);
    ctx.strokeStyle = "#e8b84a"; ctx.lineWidth = 3; ctx.strokeRect(x - 14, y - 36, w + 28, 74);
    ctx.fillStyle = "#300c12"; ctx.fillRect(x, y, w, 24);
    ctx.fillStyle = "#fff"; ctx.fillRect(x, y, w * Math.max(0, b.ghost) / b.max, 24);
    const g = ctx.createLinearGradient(x, 0, x + w, 0);
    g.addColorStop(0, "#7a0f1e"); g.addColorStop(1, b.color);
    ctx.fillStyle = g; ctx.fillRect(x, y, w * Math.max(0, b.hp) / b.max, 24);
    ctx.fillStyle = "rgba(255,255,255,0.25)"; ctx.fillRect(x, y, w * Math.max(0, b.hp) / b.max, 7);
    ctx.fillStyle = "rgba(0,0,0,0.5)"; for (let i = 1; i < 10; i++) ctx.fillRect(x + i * w / 10, y, 3, 24);
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.font = "800 24px 'Space Grotesk', sans-serif"; ctx.fillStyle = "#ffe9b0";
    ctx.fillText("☠ " + b.name + " ☠", x + w / 2, y - 17);
    ctx.font = "26px sans-serif"; ctx.textAlign = "left"; ctx.fillText("❤️".repeat(hearts), 20, 540); ctx.textAlign = "center";
    if (b.t < 5) {
      ctx.fillStyle = "rgba(10,8,14,0.85)"; ctx.fillRect(W / 2 - 390, 130, 780, 70);
      ctx.fillStyle = "#ffe9b0"; ctx.font = "800 26px 'Space Grotesk', sans-serif";
      ctx.fillText(up("auto") ? "🤖 Auto-Feuer ist aktiv!" : "Schießen: X oder F halten · Rechtsklick · 🪙-Knopf", W / 2, 165);
    }
    ctx.fillStyle = firing ? "#b7791f" : "#f6c445"; ctx.beginPath(); ctx.arc(FIRE.x, FIRE.y, FIRE.r, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#3b2304"; ctx.font = "800 20px 'Space Grotesk', sans-serif";
    ctx.fillText("🪙 [X]", FIRE.x, FIRE.y);
    ctx.restore();
  }

  const creditsMusic = new Audio("assets/credits-music.mp3");
  creditsMusic.loop = true;
  let creditsReturnToMenu = false;
  function startCredits(fromMenu = false) {
    creditsReturnToMenu = fromMenu;
    state = "credits";
    pauseAllMusic(); ui.hud.hidden = true;
    creditsMusic.currentTime = 0; creditsMusic.muted = audioMuted;
    creditsMusic.play().catch(() => {});
    const roles = ["Spielidee", "Regie", "Programmierung", "Game Design", "Grafik & Pixel-Art", "Boss-Design", "Level-Design", "Musik & Sound", "Story", "Testing", "Produktion"];
    const el = document.createElement("div");
    el.id = "credits";
    el.innerHTML = `<div class="cr-roll"><h2>SERTUL-GAME</h2>${roles.map(r => `<h4>${r}</h4><p>tobi7960</p>`).join("")}<h4>Special Thanks</h4><p>Claude & SertulGames</p><h2>Danke fürs Spielen!</h2></div><button type="button">Überspringen</button>`;
    document.querySelector(".tv-screen").appendChild(el);
    for (let i = 0; i < 16; i++) { const im = document.createElement("img"); im.className = "cr-pad"; im.src = SKINS[i % SKINS.length].img; im.alt = "";
      im.style.cssText = `left:${(i % 2 ? 72 : 2) + Math.random() * 18}%;width:${6 + Math.random() * 7}%;animation-duration:${7 + Math.random() * 8}s;animation-delay:${-Math.random() * 14}s`; el.prepend(im); }
    el.querySelector("button").addEventListener("click", endCredits);
    el.querySelector(".cr-roll").addEventListener("animationend", endCredits);
  }
  function endCredits() {
    const el = $("credits");
    if (!el) return;
    el.remove(); creditsMusic.pause();
    if (creditsReturnToMenu) {
      creditsReturnToMenu = false;
      state = "home";
      show("home");
      updateMenuStats();
      startMusic();
    } else {
      journey();
    }
  }
  $("credits-menu-btn").addEventListener("click", () => {
    if (state === "home" && (save.stats.clears || 0) >= 1) startCredits(true);
  });
  $("tv-vol-btn").addEventListener("click", () => { creditsMusic.muted = audioMuted; });

  window.addEventListener("keydown", e => { if (e.code === "KeyX" || e.code === "KeyF") firing = true; });
  window.addEventListener("keyup", e => { if (e.code === "KeyX" || e.code === "KeyF") firing = false; });
  ["pointerup", "pointercancel", "blur"].forEach(n => window.addEventListener(n, () => { firing = false; }));
  canvas.addEventListener("contextmenu", e => e.preventDefault());
  // Läuft vor der Flug-Steuerung: Feuerknopf oder Rechtsklick schießt statt zu flattern
  canvas.addEventListener("pointerdown", e => {
    if (!boss || state !== "playing") return;
    const rc = canvas.getBoundingClientRect();
    const x = (e.clientX - rc.left) * W / rc.width, y = (e.clientY - rc.top) * H / rc.height;
    if (e.button === 2 || Math.hypot(x - FIRE.x, y - FIRE.y) < FIRE.r + 20) {
      e.preventDefault(); e.stopImmediatePropagation(); firing = true;
    }
  });

  // ===== Extras: Events, Boxwill-Besuch, Effekte =====
  var turbo = 0, eventIn = 14, visitIn = 20, visit = null, eggs = [], combo = 0, seen = 0, note = null, trail = [], pipeCache = {};
  const PX = s => `700 ${s}px 'Pixelify Sans', monospace`;
  const TAUNTS = ["D-d-du fliegst wie ein R-rührei!", "G-gib doch einfach a-auf!", "D-das war's sch-schon? P-peinlich.", "M-meine Oma f-fliegt besser!", "D-dein Rekord? L-l-lächerlich!"];
  addEventListener("room-all", () => { save.stats.roomAll = 1; persist(); checkAchievements(); });
  function extraReset() { turbo = 0; eventIn = 14; visitIn = 20; visit = null; eggs = []; combo = 0; seen = 0; note = null; trail = []; }
  function say(text, color = "#ffd84a") { note = { text, color, t: 1.8 }; }
  function extraUpdate(dt, spd) {
    trail.forEach(p => p.x -= spd * dt); trail.unshift({ x: player.x + 18, y: player.y + player.h / 2 }); trail.length = Math.min(trail.length, 26);
    if (note && (note.t -= dt) <= 0) note = null;
    if (boss) { visit = null; eggs = []; turbo = 0; return; }
    for (const p of pipes) if (p.passed && !p.rated) {
      p.rated = true;
      if (Math.abs(player.y + player.h / 2 - (p.top + p.bottom) / 2) < 45) { combo++; save.stats.combo = Math.max(save.stats.combo || 0, combo); if (combo === 5) { persist(); checkAchievements(); } runCoins += Math.min(combo, 8); say(`PERFEKT x${combo}  +${Math.min(combo, 8)}`); updateHud(); } else combo = 0;
    }
    if (turbo > 0 && (turbo -= dt) <= 0) { say("TURBO VORBEI", "#8ecbff"); save.stats.turbos = (save.stats.turbos || 0) + 1; persist(); checkAchievements(); }
    if ((eventIn -= dt) <= 0) {
      eventIn = 18 + Math.random() * 10;
      const e = seen++ % 2;
      if (e === 0) { say("TALER-REGEN!"); for (let i = 0; i < 18; i++) coins.push({ x: W + 60 + i * 55, y: 330 + Math.sin(i * 0.6) * 130, kind: i % 9 === 8 ? "gem" : "coin", spin: i }); }
      else if (e === 1) { say("TURBO!", "#ff6a5a"); turbo = 7; }

    }
    if (!visit && (visitIn -= dt) <= 0 && score % 100 < 90) visit = { t: 0, x: W + 150, n: 0, text: TAUNTS[Math.floor(Math.random() * TAUNTS.length)] };
    if (visit) {
      const v = visit; v.t += dt; v.y = 300 + Math.sin(v.t * 2.2) * 130;
      v.x += ((v.t < 5 ? W - 130 : W + 260) - v.x) * Math.min(1, dt * 3);
      if (v.n < 3 && v.t > 1.4 + v.n * 1.1) { v.n++; eggs.push({ x: v.x - 60, y: v.y, vx: -430, vy: (player.y + 50 - v.y) * 0.7 - 300, g: 620 }); }
      if (v.t > 6) { if (!v.hit) { save.stats.dodged = (save.stats.dodged || 0) + 1; persist(); checkAchievements(); } visit = null; visitIn = 22 + Math.random() * 14; }
    }
    for (const e of eggs) {
      e.vy += e.g * dt; e.x += e.vx * dt; e.y += e.vy * dt;
      if (!e.dead && invuln <= 0 && Math.hypot(player.x + 47 - e.x, player.y + 52 - e.y) < 44) { e.dead = true; combo = 0; if (visit) visit.hit = true; if (!crash("egg")) return; }
    }
    eggs = eggs.filter(e => !e.dead && e.x > -60 && e.y < H + 60);
  }
  function extraDraw() {
    if (state === "home" || state === "boot") return;
    ctx.save();
    for (const e of eggs) { ctx.fillStyle = "#1a0d12"; ctx.beginPath(); ctx.arc(e.x, e.y, 22, 0, 7); ctx.fill(); ctx.fillStyle = "#fff3d6"; ctx.beginPath(); ctx.arc(e.x, e.y, 19, 0, 7); ctx.fill(); }
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    const box = (text, x, y, size, bg, fg) => { ctx.font = PX(size); const w = ctx.measureText(text).width + 28; x = Math.min(x, W - w / 2 - 12); ctx.fillStyle = "#000"; ctx.fillRect(x - w / 2 - 4, y - size, w + 8, size * 2); ctx.fillStyle = bg; ctx.fillRect(x - w / 2, y - size + 4, w, size * 2 - 8); ctx.fillStyle = fg; ctx.fillText(text, x, y); };
    if (visit) {
      const art = skinArt.boxwill;
      if (art.complete && art.naturalWidth) { const h = 190, w = h * art.naturalWidth / art.naturalHeight; ctx.save(); ctx.translate(visit.x, visit.y); ctx.scale(-1, 1); ctx.drawImage(art, -w / 2, -h / 2, w, h); ctx.restore(); }
      if (visit.t > 0.6 && visit.t < 5) box(visit.text.slice(0, Math.floor((visit.t - 0.6) * 24)) || "D-", visit.x - 180, Math.max(60, visit.y - 130), 24, "#fff", "#111");
    }
    if (note) { ctx.font = PX(38); ctx.lineJoin = "miter"; ctx.lineWidth = 7; ctx.strokeStyle = "#000"; ctx.strokeText(note.text, W / 2, 130); ctx.fillStyle = note.color; ctx.fillText(note.text, W / 2, 130); }
    ctx.restore();
  }
  const PIPES = { abend: "#e0662f", nacht: "#2b4ea8", neon: "#e023c9", wueste: "#c99a3f", schnee: "#8fd0f0", vulkan: "#9c2410", candy: "#ff6fb5", meer: "#1ba7b8", kirsch: "#e8789f", herbst: "#b8581c", mitter: "#3a3f7a", aurora: "#22b88a", sturm: "#66758c", lavendel: "#8d6fd1", gold: "#e2a400", tiefsee: "#0b6f96", mars: "#b4492a", galaxie: "#7a35c0", synth: "#ff3f8e", blut: "#a30f22", minze: "#4fd6ba", regen: "#7a5cff", aurum: "#ffc400" };
  function pipeSkin() {
    const col = PIPES[save.theme]; if (!col) return pipeArt;
    if (!pipeCache[col]) {
      const c = document.createElement("canvas"); c.width = pipeArt.naturalWidth; c.height = pipeArt.naturalHeight; const x = c.getContext("2d");
      x.drawImage(pipeArt, 0, 0); x.globalCompositeOperation = "color"; x.fillStyle = col; x.fillRect(0, 0, c.width, c.height);
      x.globalCompositeOperation = "destination-in"; x.drawImage(pipeArt, 0, 0); pipeCache[col] = c;
    }
    return pipeCache[col];
  }
  function drawGoldFx() {
    if (!isGold() || state === "home") return;
    const cx = player.x + player.w / 2, cy = player.y + player.h / 2;
    ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.lineCap = "round";
    if (state === "playing") [["#ff8a00", 46, 0.22], ["#ffd54a", 24, 0.45], ["#fffbe0", 8, 0.8]].forEach(([col, w, al]) => { ctx.strokeStyle = col; for (let i = 1; i < trail.length; i++) { const k = 1 - i / trail.length; ctx.globalAlpha = al * k; ctx.lineWidth = w * k; ctx.beginPath(); ctx.moveTo(trail[i - 1].x, trail[i - 1].y); ctx.lineTo(trail[i].x, trail[i].y); ctx.stroke(); } });
    const gr = ctx.createRadialGradient(cx, cy, 20, cx, cy, 105); gr.addColorStop(0, "rgba(255,200,40,0.55)"); gr.addColorStop(1, "rgba(255,160,0,0)");
    ctx.globalAlpha = 0.8 + Math.sin(frame * 5) * 0.2; ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(cx, cy, 105, 0, 7); ctx.fill();
    ctx.fillStyle = "#fff6b0";
    for (let i = 0; i < 9; i++) { const an = frame * 1.8 + i * 0.7, r = 62 + Math.sin(frame * 3 + i) * 18, s = 3 + 3 * Math.abs(Math.sin(frame * 6 + i * 2)), x = cx + Math.cos(an) * r, y = cy + Math.sin(an) * r; ctx.fillRect(x - s, y - 1, s * 2, 3); ctx.fillRect(x - 1, y - s, 3, s * 2); }
    ctx.restore();
  }
  // =========================================================
  // STEUERUNG
  // =========================================================
  function pause() {
    if (state === "playing" || state === "ready") {
      state = "paused";
      $("pause-score").textContent = score;
      $("pause-best").textContent = save.best;
      show("pause");
    }
  }

  function resume() {
    if (state === "paused") {
      state = "playing";
      show("playing");
      last = performance.now();
    }
  }

  // Zurück ins Hauptmenü: Rückkehr-Sound + kurze Boot-Anzeige
  function menu() {
    if (state === "boot") return;
    if (loadingTimer) { clearTimeout(loadingTimer); loadingTimer = null; }
    pauseAllMusic();
    cancelOverlays();
    if (!audioMuted) {
      bootAudio.currentTime = 0; bootAudio.volume = music.volume;
      bootAudio.play().catch(e => { if (e.name !== "AbortError") playMenuBackSound(); });
    }
    reset();
    runBootToMenu(false);
  }

  // Power-Taste: kompletter Neustart mit Boot-Jingle
  function powerCycle() {
    if (loadingTimer) { clearTimeout(loadingTimer); loadingTimer = null; }
    pauseAllMusic();
    cancelOverlays();
    reset();
    runBootToMenu(true);
  }

  let loadingTimer = null;
  function startFromMenu() {
    if (loadingTimer) clearTimeout(loadingTimer);
    state = "loading";
    show("loading");
    pauseAllMusic();
    loadingTimer = setTimeout(() => {
      loadingTimer = null;
      begin();
    }, 650);
  }

  // Tastatursteuerung ohne Zahlen-Tasten-Test-/Teleportfunktion.
  window.addEventListener("keydown", e => {
    if (e.code === "Space" || e.code === "ArrowUp") {
      e.preventDefault();
      if (e.repeat) return;
      if (state === "home" || state === "over") { begin(); return; }
      if (state === "paused") { resume(); return; }
      if (state === "ready" || state === "playing") flapNow();
    }
    if (e.code === "Escape") {
      if (state === "playing" || state === "ready") pause();
      else if (state === "shop") closeShop();
      else if (state === "paused" || state === "over") menu();
    }
  });

  canvas.addEventListener("pointerdown", e => {
    e.preventDefault();
    if (state === "home" || state === "over") startFromMenu();
    else if (state === "ready" || state === "playing") flapNow();
    else if (state === "paused") resume();
  });

  $("play").addEventListener("click", startFromMenu);
  $("again").addEventListener("click", begin);
  $("resume").addEventListener("click", resume);
  $("to-menu").addEventListener("click", menu);
  $("over-menu").addEventListener("click", menu);
  $("open-shop").addEventListener("click", openShop);
  $("over-shop").addEventListener("click", openShop);
  $("shop-close").addEventListener("click", closeShop);
  $("tv-menu-btn").addEventListener("click", menu);
  $("tv-power-btn").addEventListener("click", powerCycle);

  window.addEventListener("blur", () => { if (state === "playing") pause(); });

  function resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    fitUi();
  }

  window.addEventListener("resize", resize);
  resize();
  updateMenuStats();
  checkAchievements();

  // Einschalten: Boot-Jingle, danach Hauptmenü
  runBootToMenu(true);
  last = performance.now();
  requestAnimationFrame(loop);

  // ===== Konsolen-Steuerung: Pfeiltasten + Gamepad =====
  const TABS = ["start", "upgrades", "skins", "themes", "ach"];
  function markTabs() {
    const cur = state === "shop" ? shopTab : "start";
    document.querySelectorAll("[data-shop]").forEach(b => b.classList.toggle("on", b.dataset.shop === cur));
  }
  function goTab(tab) {
    const dir = TABS.indexOf(tab) - TABS.indexOf(state === "shop" ? shopTab : "start");
    if (!dir) return;
    if (tab === "start") { closeShop(); return; }
    shopTab = tab;
    if (state === "shop") renderShop(); else openShop();
    markTabs();
    const list = $("shop-list");
    list.scrollTop = 0;
    list.animate([{ transform: `translateX(${dir > 0 ? 100 : -100}%)` }, { transform: "none" }], { duration: 300, easing: "ease-out" });
  }
  document.querySelectorAll("[data-shop]").forEach(b => b.addEventListener("click", () => goTab(b.dataset.shop)));
  const ROOTS = { home: "home", shop: "home", paused: "pause", over: "over" };
  const menuOpen = () => state in ROOTS;
  const focusables = () => [...$(ROOTS[state]).querySelectorAll("button:not([disabled]), input, .character-card")].filter(e => !e.dataset.shop)
    .filter(e => e.offsetParent && getComputedStyle(e).visibility !== "hidden");
  const mid = e => { const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; };
  function firstFocus() {
    const list = focusables();
    const el = list.find(e => ["play", "resume", "again"].includes(e.id)) || list.find(e => e.closest("#shop-list")) || list.find(e => e.classList.contains("on")) || list[0];
    if (el) el.focus();
  }
  function moveFocus(dx, dy) {
    const list = focusables(), cur = document.activeElement;
    if (!list.includes(cur)) { firstFocus(); return; }
    if (cur.type === "range" && dx) { changeVolume(dx * 5); return; }
    const [x, y] = mid(cur), r = cur.getBoundingClientRect();
    let best = null, score = Infinity;
    for (const e of list) {
      const [a, b] = mid(e), ahead = (a - x) * dx + (b - y) * dy;
      const q = e.getBoundingClientRect();
      const gap = Math.max(0, dx ? Math.max(q.top - r.bottom, r.top - q.bottom) : Math.max(q.left - r.right, r.left - q.right));
      const v = ahead + 10 * gap + 0.5 * Math.abs((a - x) * dy + (b - y) * dx);
      if (e !== cur && ahead > 4 && v < score) { best = e; score = v; }
    }
    if (best) best.focus();
    else if (state === "shop" && dy) $("shop-list").scrollTop += dy * 80;
  }
  function changeVolume(step) {
    const v = Math.max(0, Math.min(100, +musicVolumeSlider.value + step));
    musicVolumeSlider.value = v; setMusicVolume(v);
    bootAudio.volume = creditsMusic.volume = v / 100;
  }
  window.addEventListener("keydown", e => {
    const d = { ArrowLeft: [-1, 0], ArrowUp: [0, -1], ArrowRight: [1, 0], ArrowDown: [0, 1] }[e.code];
    if (!d || !menuOpen()) return;
    e.preventDefault(); e.stopImmediatePropagation(); moveFocus(...d);
  }, true);
  let held = [], lastState = "", lastDir = "", repeatAt = 0;
  (function pad(time = 0) {
    requestAnimationFrame(pad);
    const g = [...(navigator.getGamepads ? navigator.getGamepads() : [])].find(Boolean);
    if (!g) return;
    const now = g.buttons.map(b => b.pressed), hit = i => now[i] && !held[i];
    const was = state;
    if (document.getElementById("fs-gate")) { held = now; return; }
    const card = document.querySelector(".v11");
    if (card) { if (now.some((p, i) => p && !held[i])) card.click(); held = now; return; }
    if (state === "boot") { if (now.some((p, i) => p && !held[i])) window.dispatchEvent(new Event("pointerdown")); }
    else if (state === "credits") { if (hit(0) || hit(1) || hit(9)) endCredits(); }
    else if (hit(0)) {
      const f = document.activeElement;
      if (was === "ready" || was === "playing") flapNow();
      else if (menuOpen() && focusables().includes(f)) f.click();
      else if (menuOpen()) firstFocus();
    }
    else if (hit(1)) { if (was === "shop") closeShop(); else if (was === "paused") resume(); else if (was === "over") menu(); }
    else if (hit(9)) { if (was === "paused") resume(); else pause(); }
    else if (hit(8) && ["paused", "over", "shop"].includes(was)) { if (was === "shop") closeShop(); else menu(); }
    if (hit(3)) toggleMute();
    if (hit(6)) changeVolume(-10);
    if (hit(7)) changeVolume(10);
    if ((state === "home" || state === "shop") && (hit(4) || hit(5))) {
      const i = TABS.indexOf(state === "shop" ? shopTab : "start") + (hit(5) ? 1 : -1);
      if (TABS[i]) { goTab(TABS[i]); firstFocus(); }
    }
    if (now[2] !== held[2]) firing = !!now[2];
    if (menuOpen()) {
      const [ax = 0, ay = 0, , ry = 0] = g.axes;
      const d = now[14] || ax < -0.6 ? [-1, 0] : now[15] || ax > 0.6 ? [1, 0] : now[12] || ay < -0.6 ? [0, -1] : now[13] || ay > 0.6 ? [0, 1] : null;
      const key = String(d);
      if (d && (key !== lastDir || time > repeatAt)) { repeatAt = time + (key !== lastDir ? 380 : 140); moveFocus(...d); }
      lastDir = key;
      if (state === "shop" && Math.abs(ry) > 0.3) $("shop-list").scrollTop += ry * 14;
      if (state !== lastState) firstFocus();
    }
    lastState = state;
    held = now;
  })();
  function wallClock() {
    const d = new Date();
    $("hand-h").style.rotate = (d.getHours() % 12) * 30 + d.getMinutes() / 2 + "deg";
    $("hand-m").style.rotate = d.getMinutes() * 6 + "deg";
  }
  wallClock(); setInterval(wallClock, 15000);

  // Vollbild beim ersten Klick / Tastendruck (ohne Eingabe erlauben Browser es nicht)
  const goFull = e => {
    if (e.key === "Escape") return;
    const root = document.documentElement;
    if (!document.fullscreenElement && root.requestFullscreen) {
      root.requestFullscreen().then(stop, () => {});
    }
  };
  const events = ["pointerup", "keydown"];
  const stop = () => events.forEach(n => window.removeEventListener(n, goFull, true));
  events.forEach(n => window.addEventListener(n, goFull, true));

  // Startfläche: der erste Klick / die erste Taste schaltet sofort ins Vollbild
  if (!document.fullscreenElement && !matchMedia("(display-mode: fullscreen)").matches) {
    document.documentElement.requestFullscreen?.().catch(() => {});
    const gate = document.createElement("div");
    gate.id = "fs-gate";
    gate.innerHTML = "<b>Sertul-Game</b><span>Klicken oder Taste drücken, um im Vollbild zu starten</span>";
    document.body.appendChild(gate);
    const close = () => setTimeout(() => gate.remove(), 50);
    ["pointerup", "keydown", "fullscreenchange"].forEach(n => document.addEventListener(n, close, { once: true }));
    (function padClose() {
      if ([...(navigator.getGamepads?.() || [])].some(g => g && g.buttons.some(b => b.pressed))) close();
      else if (gate.isConnected) requestAnimationFrame(padClose);
    })();
  }
})();

// Esc im Vollbild fürs Spiel reservieren (Chrome/Edge): kurz = Pause, lang gedrückt = Vollbild verlassen
(() => {
  const lock = () => { if (document.fullscreenElement) navigator.keyboard?.lock?.(["Escape"]).catch(() => {}); };
  document.addEventListener("fullscreenchange", lock); lock();
})();
