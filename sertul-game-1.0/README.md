# Sertul-Game v5

## Start
Öffne `index.html` in einem aktuellen Browser oder starte im Projektordner:
`python -m http.server 8000`
Danach `http://localhost:8000` öffnen. Beim ersten Start einmal klicken oder eine Taste drücken, um den Fernseher "einzuschalten" (Browser erlauben Ton erst nach einer Eingabe).

## Steuerung
- **Leertaste / Pfeil nach oben / Mausklick:** Fliegen
- **ESC:** Pause / Zurück zum Hauptmenü / Store schließen
- **TV-Tasten unten am Fernseher:** Ton (MUTE), Hauptmenü (MENU), Neustart mit Boot-Sound (Power)

## Neu in v5
- **Taler:** In jeder Lücke liegt eine Münze, dazwischen eine weitere, alle 5 Röhren ein Diamant (5 Taler). Dazu gibt es einen Rundenbonus.
- **Sertul Store (Hauptmenü oder Game-Over-Dialog):**
  - Upgrades: Weites Tor, Münz-Magnet, Taler-Boost, Schutzschild, Leichtgewicht
  - Themes: Abendrot, Nachtschicht, Neon-Stadt
  - 17 Erfolge mit Taler-Belohnung
- **Level & XP:** Jede Runde bringt Erfahrung, jedes Level eine Taler-Belohnung.
- **Schwierigkeit:** Das Tempo steigt langsam mit dem Punktestand.
- **Sounds:** Boot-Jingle beim Einschalten, eigener Klang beim Zurück ins Menü, Sounds für Münzen, Schild, Kauf und Erfolge.
- **Logo:** Das Sertul-OS-Logo (`assets/logo.png`) ist im Boot-Screen, in den Fenstern, im Start-Button und als Favicon.
- **Spielfigur:** Die Umrandung ist jetzt durchgehend dunkel statt weiß.
- **Monitor:** Der Bildschirm steht jetzt auf einem Standfuß.
- **Schreibtisch-Szene:** Pixelart-Raum mit Holzschreibtisch, weißer Konsole (ohne Logo) und Controller links, Controller auf dem Schreibtisch sowie Pflanze, Tasse und Logo-Poster.

Der Spielstand wird im Browser (localStorage) gespeichert. Den Rekord aus v4 übernimmt das Spiel automatisch.

## Hintergrundmusik
Lege deine eigene Audiodatei als `background-music.mp3` direkt neben `index.html` ab. Falls keine MP3-Datei vorhanden ist, läuft automatisch eine eingebaute Melodie.
