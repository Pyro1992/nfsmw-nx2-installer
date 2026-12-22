# NFS Most Wanted – Switch 2 Installer

**[Deutsch](#deutsch)** · **[English](#english)**

Switch 2 version by [Pyro1992](https://github.com/Pyro1992). Port: [nfsmw-Switch2](https://github.com/Pyro1992/nfsmw-Switch2)

## Deutsch

Diese Webseite erstellt aus **deiner eigenen Kopie** von Need for Speed: Most Wanted (Xbox 360) das fertige Paket für
die **Nintendo Switch 2**. Alles läuft in deinem Browser, es wird nichts hochgeladen. Spieldateien sind hier nicht
enthalten.

Das Spiel läuft auf der Switch 2 mit **stabilen 60 FPS**.

### Was du brauchst

- Need for Speed: Most Wanted für Xbox 360 als `.iso` oder entpackter Ordner: **PAL Deutsch** oder **USA**
- eine Switch 2 mit kaiHEN und dem Homebrew-Menü (hbmenu)
- einen PC mit einem **64-Bit-Browser**: Chrome, Edge oder Brave
- etwa 5 GB freien Platz auf der SD-Karte, auf dem PC für ZIP und entpackte Dateien etwa 10 GB

### So geht's

1. Seite öffnen, Disc-Image oder entpackten Ordner wählen.
2. `nfsmw-nx.zip` erstellen. Die Seite offen lassen, bis der Download fertig ist.
3. Bei einem Update zuerst `switch/nfsmw-nx/game_root` auf der SD-Karte löschen. Spielstände liegen in
   `switch/nfsmw-nx/saves`, diesen Ordner behalten.
4. ZIP in das Hauptverzeichnis der SD-Karte entpacken.
5. Need for Speed: Most Wanted im Homebrew-Menü starten.

### Gut zu wissen

- **Kurze Ruckler beim ersten Mal sind normal.** Die Konsole bereitet die Shader einmal vor und speichert sie in
  `deko3d_shaders.bin`. Diese Datei nicht löschen.
- Die vier Dateien `NFS/PADA1`, `PADA2`, `PADB1` und `PADB2.BIN` werden weggelassen. Es sind Fülldateien der Disc: Das
  Programm und das Inhaltsverzeichnis des Spiels verweisen nicht auf sie. Das spart 1,8 GB.
- Einstellungen stehen in `switch/nfsmw-nx/nfsmw.toml`. Eigene Änderungen vor einem Update sichern, das ZIP bringt die
  Standarddatei mit.
- Bei Problemen hilft die neueste Datei aus `switch/nfsmw-nx/logs`.

## English

This web page makes the ready-to-play **Nintendo Switch 2** package of Need for Speed: Most Wanted (Xbox 360) from
**your own copy**. Everything runs in your browser and nothing is uploaded. No game files are included here.

The game runs at a **stable 60 FPS** on the Switch 2.

### What you need

- Need for Speed: Most Wanted for Xbox 360 as an `.iso` or an extracted folder: **PAL German** or **USA**
- a Switch 2 with kaiHEN and the Homebrew Menu (hbmenu)
- a computer with a **64-bit browser**: Chrome, Edge or Brave
- about 5 GB free on the SD card, and about 10 GB on the computer for the zip and its extracted files

### How to use it

1. Open the page and choose the disc image or the extracted folder.
2. Create `nfsmw-nx.zip`. Keep the page open until the download has finished.
3. When updating, first delete `switch/nfsmw-nx/game_root` on the SD card. Saves are in `switch/nfsmw-nx/saves`: keep
   that folder.
4. Extract the zip to the root of the SD card.
5. Start Need for Speed: Most Wanted from the Homebrew Menu.

### Good to know

- **Short stutters the first time are normal.** The console prepares the shaders once and keeps them in
  `deko3d_shaders.bin`. Do not delete that file.
- The four files `NFS/PADA1`, `PADA2`, `PADB1` and `PADB2.BIN` are left out. They are filler from the disc: neither the
  game's program nor its file directory refers to them. This saves 1.8 GB.
- Settings are in `switch/nfsmw-nx/nfsmw.toml`. Keep a copy of your own changes before an update: the zip brings the
  default file.
- If something goes wrong, the newest file in `switch/nfsmw-nx/logs` helps.

## Development

- Run it locally: `python serve.py 8193 .`, then open `http://127.0.0.1:8193/`
- Build a package without a browser: `node test/full_node.mjs <game folder> <out.zip> --no-compile`
- A new NRO into the release: `python tools/publish_nro.py --nro <renut.nro> --toml <nfsmw.toml> --version <version>`
- German texts: `lib/i18n.js`, checked with `node test/i18n_node.mjs <log of full_node.mjs>`
- The template's own documentation: [docs/template-readme.md](docs/template-readme.md)

## Credits

- [nfsmw-nx](https://github.com/StevensND/nfsmw-nx) and
  [nfsmw-nx-installer](https://github.com/StevensND/nfsmw-nx-installer) by StevensND
- [renut_nx_ultimate_installer](https://github.com/ChanseyIsTheBest/renut_nx_ultimate_installer) by ChanseyIsTheBest,
  which this installer is built on
- Everything else that is used: [NOTICES.md](NOTICES.md)

License: GPL-3.0. Need for Speed: Most Wanted is a trademark of Electronic Arts Inc. This project is not affiliated with
or endorsed by EA, Microsoft or Nintendo.
