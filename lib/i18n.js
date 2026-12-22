// nfsmw-nx2: the page in German for a German browser, else in English (the page's button, kept in this browser, or ?lang=de / ?lang=en overrides). The English
// texts stay where they are (index.html, app.js, the libraries); this file only holds their German versions, and a
// text with none is shown in English.
const params = new URLSearchParams(globalThis.location?.search || '');
let kept = null;
try { kept = globalThis.localStorage?.getItem('lang'); } catch { /* storage blocked: the browser's language */ }
const wanted = params.get('lang') || kept || globalThis.navigator?.language || 'en';
export const lang = /^de\b/i.test(wanted) ? 'de' : 'en';

// The page's fixed texts: data-t="key" in index.html (HTML, trusted: the page's own)
const PAGE = {
  by: 'Switch-2-Version von <a href="https://github.com/Pyro1992" target="_blank" rel="noopener">Pyro1992</a>',
  lead: 'Erstellt das <strong>Nintendo-Switch-2</strong>-Paket von <strong data-game="title"></strong> aus deiner eigenen ' +
    'Kopie des Spiels. Alles läuft in <strong>diesem Browser</strong>: Es wird nichts hochgeladen.',
  choose: 'Spiel auswählen',
  iso: 'Disc-Image wählen (.iso)',
  folder: 'Entpackten Ordner wählen',
  nothing: 'Noch nichts ausgewählt.',
  make: 'Paket erstellen',
  create: 'ZIP erstellen',
  making: 'Die Shader werden aus den Dateien deines Spiels erstellt und die Spieldateien verlustfrei gepackt, auf allen ' +
    'Kernen dieses Computers. Die ZIP-Datei wird schon heruntergeladen, während sie entsteht.',
  copy: 'Auf die Switch 2 kopieren',
  old: 'Falls du eine ältere Version hast, lösche zuerst ihren Ordner ' +
    '<code>switch/<span data-game="package"></span>/game_root</code>: Ungepackte Dateien darin würden sonst statt der ' +
    'gepackten benutzt.',
  extract: 'Entpacke die ZIP-Datei in das Hauptverzeichnis der SD-Karte: Das ergibt ' +
    '<code>switch/<span data-game="package"></span>/</code>.',
  start: 'Öffne auf der Switch 2 das <strong>Homebrew-Menü (hbmenu)</strong> und starte dort <strong>Need for Speed: Most ' +
    'Wanted</strong>.',
  made: '<strong>Switch-2-Version und diese Installer-Seite: <a href="https://github.com/Pyro1992/nfsmw-Switch2" ' +
    'target="_blank" rel="noopener">Pyro1992</a></strong>',
  based: 'Basiert auf <a href="https://github.com/StevensND/nfsmw-nx" target="_blank" rel="noopener">nfsmw-nx</a> von ' +
    'StevensND und <a href="https://github.com/ChanseyIsTheBest/renut_nx_ultimate_installer" target="_blank" ' +
    'rel="noopener">renut_nx_ultimate_installer</a> von ChanseyIsTheBest (GPL-3.0). Siehe ' +
    '<a href="./NOTICES.md" target="_blank">NOTICES.md</a>.',
};

// What the page and the worker say while they work: whole texts, with the parts that change as groups.
const SAID = [
  [/^Create (.+)$/, '$1 erstellen'],
  [/^(.+): (\d+) files, (.+)$/, '$1: $2 Dateien, $3'],
  [/^Checking default\.xex\.\.\.$/, 'default.xex wird geprüft ...'],
  [/^No default\.xex: .+$/, 'Keine default.xex gefunden: Wähle den Ordner, in den die Spiel-Disc entpackt wurde, oder das Disc-Image.'],
  [/^This default\.xex is not one this release supports\. Its SHA-256: (.+)$/,
    'Diese default.xex wird von dieser Version nicht unterstützt. Ihre SHA-256: $1'],
  [/^(.+) \((.+)\), supported\.$/, '$1 ($2), wird unterstützt.'],
  [/^(.+) is not an Xbox 360 disc image\.$/, '$1 ist kein Xbox-360-Disc-Image.'],
  [/^This copy of the game is not whole\. (.+) Choose the whole extracted game, or the disc image\.$/s, (_, parts) =>
    'Diese Kopie des Spiels ist nicht vollständig. ' + parts
      .replace(/(\d+) of the game's (\d+) files (?:is|are) missing: /, 'Es fehlen $1 von $2 Dateien: ')
      .replace(/(\d+) files? (?:is|are) not the size of the game's \(damaged or cut short\): /,
        'Falsche Größe (beschädigt oder unvollständig) bei $1 Datei(en): ')
      .replace(/\(all (\d+) files?\)/g, '(alle $1)').replace(/\((\d+) of (\d+) files: /g, '($1 von $2 Dateien: ')
      .replace(/, the game's /g, ', richtig wären ').replace(/ and (\d+) more/g, ' und $1 weitere')
      .replace(/([\d,]+) bytes/g, (_, n) => `${n.replace(/,/g, '.')} Bytes`) + ' Wähle das vollständig entpackte Spiel oder das Disc-Image.'],
  [/^Downloading the program and its files\.\.\.$/, 'Das Programm und seine Dateien werden geladen ...'],
  [/^default\.xex: (\d+) of its (\d+) shaders$/, 'default.xex: $1 von $2 Shadern'],
  [/^the game's files: (\d+) shaders$/, 'Spieldateien: $1 Shader'],
  [/^Making the GLSL of (\d+) shaders on (\d+) threads\.\.\.$/, '$1 Shader werden mit $2 Threads erstellt ...'],
  [/^(\d+) shaders made$/, '$1 Shader erstellt'],
  [/^Shaders done in (\d+) s: (\d+) shaders, left for the Switch to compile(.*)$/, (_, s, n, rest) =>
    `Shader fertig nach ${s} s: ${n} Shader, die Switch kompiliert sie beim Spielen` +
    (rest.startsWith(', the same') ? ', identisch mit dem Referenz-Build' : rest ? ' (weicht vom Referenz-Build ab)' : '')],
  [/^LZ4 (\S+) and ZXC (\S+) on (\d+) threads for (\d+) files\.$/, 'LZ4 $1 und ZXC $2 mit $3 Threads für $4 Dateien.'],
  [/^LZ4 (\S+) on (\d+) threads for (\d+) files\.$/, 'LZ4 $1 mit $2 Threads für $3 Dateien.'],
  [/^Packing (.+)\.\.\.$/, 'Packe $1 ...'],
  [/^(\d+) files of the game folder were already packed .+$/, '$1 Dateien waren schon gepackt und werden unverändert übernommen.'],
  [/^The game folder's index is left out: .+$/,
    'Das Verzeichnis des Spielordners wird weggelassen, der erste Start liest den Ordner selbst ein.'],
  [/^The game folder's index: (.+) \(the first start skips the folder scan\)\.$/,
    'Verzeichnis des Spielordners: $1 (dadurch geht der erste Start schneller).'],
  [/^Packed (\d+) MB to (\d+) MB: (\d+) MB smaller on the SD card\.$/, '$1 MB auf $2 MB gepackt: $3 MB weniger auf der SD-Karte.'],
  [/^Not enough memory in this browser for (\d+) workers: going on with (\d+) \(slower\)\.$/,
    'Der Browser hat nicht genug Speicher für $1 Prozesse: Es geht mit $2 weiter (langsamer).'],
  [/^Download started: (.+), about (.+)\. Keep this page open until it finishes\.$/,
    'Download gestartet: $1, etwa $2. Lass diese Seite offen, bis er fertig ist.'],
  [/^Finished in (\d+) s: (.+) is (.+)\.$/, 'Fertig nach $1 s: $2 ist $3 groß.'],
  [/^Error: (.+)$/s, (_, m) => `Fehler: ${german(m)}`],
  [/^this browser cannot stream a download \(no service workers\)$/, 'Dieser Browser kann den Download nicht streamen (keine Service Worker).'],
  [/^this is a 32-bit browser, .+$/,
    'Das ist ein 32-Bit-Browser, der dafür zu wenig Speicher hat. Nimm die 64-Bit-Version von Chrome, Edge oder Brave.'],
  [/^the download was cancelled$/, 'Der Download wurde abgebrochen.'],
  [/^version (.+)$/, 'Version $1'],
];

export function german(text) {
  for (const [match, to] of SAID) if (match.test(text)) return text.replace(match, to);
  return text;
}

export const t = (text) => (lang === 'de' ? german(text) : text);

export function translatePage() {
  document.documentElement.lang = lang;
  if (lang === 'de') for (const el of document.querySelectorAll('[data-t]')) el.innerHTML = PAGE[el.dataset.t] ?? el.innerHTML;
  for (const b of document.querySelectorAll('[data-lang]')) {
    b.setAttribute('aria-pressed', String(b.dataset.lang === lang));
    b.addEventListener('click', () => {
      if (b.dataset.lang === lang) return;
      const url = new URL(location.href);
      url.searchParams.delete('lang');
      try { localStorage.setItem('lang', b.dataset.lang); } catch { url.searchParams.set('lang', b.dataset.lang); }
      location.replace(url);  // the page again in that language (a game already chosen has to be chosen again)
    });
  }
}

// While the zip is being made a reload would end it: the buttons rest.
export function lockLanguage(locked) {
  for (const b of document.querySelectorAll('[data-lang]')) b.disabled = locked;
}
