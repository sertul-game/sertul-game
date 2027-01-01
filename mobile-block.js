// Sperrt das Spiel auf Handys und Tablets. In index.html in den <head> einbinden.
(() => {
  const ua = navigator.userAgent;
  const mobile =
    /Android|iPhone|iPad|iPod|Mobile|Windows Phone/i.test(ua) ||
    (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) || // iPad gibt sich als Mac aus
    matchMedia("(hover: none) and (pointer: coarse)").matches; // nur Touch, keine Maus
  if (!mobile) return;

  window.stop(); // Rest der Seite (Spiel und Musik) gar nicht erst laden
  document.documentElement.innerHTML = `
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width,initial-scale=1">
      <title>Sertul-Game</title>
    </head>
    <body style="margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#1e2429;color:#fff;font-family:system-ui,sans-serif;text-align:center">
      <div style="padding:24px">
        <div style="font-size:64px">🖥️</div>
        <h1>Sertul-Game</h1>
        <p>Das Spiel funktioniert leider nicht auf Handys und Tablets.<br>Bitte spiele am PC oder Laptop.</p>
      </div>
    </body>`;
})();
