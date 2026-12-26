// Screen flow: splash -> text size -> scan speed -> chapter -> two numbers -> worksheet.
(() => {
  const SIZES = [
    { label: 'Large', fs: 3, ui: 1.8 },
    { label: 'Extra large', fs: 4.5, ui: 2.4 },
    { label: 'Huge', fs: 6, ui: 3 }];
  const SPEEDS = [
    { label: 'Fastest', ms: 2000 }, { label: 'Fast', ms: 3000 },
    { label: 'Slow', ms: 6000 }, { label: 'Slower', ms: 9000 }];
  const CHAPTERS = [
    { label: 'Addition', key: 'addition' }, { label: 'Subtraction', key: 'subtraction' },
    { label: 'Multiplication', key: 'multiplication' }, { label: 'Division', key: 'division' },
    { label: 'LCM', say: 'L C M, least common multiple', key: 'lcm' }];

  const saved = JSON.parse(localStorage.getItem('ma-settings') || '{}');
  const S = { size: saved.size ?? 1, speed: saved.speed ?? 1, touch: !!saved.touch, chapter: saved.chapter ?? 0 };
  const save = () => localStorage.setItem('ma-settings', JSON.stringify(S));

  const $ = id => document.getElementById(id);
  let sheet = null;          // active Sheet (number input or worksheet)
  let started = false;

  function applySettings() {
    const z = SIZES[S.size];
    document.documentElement.style.setProperty('--fs', z.fs + 'rem');
    document.documentElement.style.setProperty('--ui', z.ui + 'rem');
    Scanner.opts.interval = SPEEDS[S.speed].ms;
    Scanner.opts.touch = S.touch;
    document.body.classList.toggle('touch', S.touch);
  }

  function setScreen(title, question) {
    sheet = null;
    $('title').textContent = title;
    $('status').textContent = '';
    $('status').className = 'status';
    const main = $('main');
    main.innerHTML = '';
    if (question) { const q = document.createElement('p'); q.className = 'question'; q.textContent = question; main.append(q); }
  }

  function menu(title, question, items, startItem) {
    setScreen(title, question);
    Scanner.start([{ name: question, items }], { intro: question, startItem });
  }

  // ---------- setup menus ----------
  function sizeMenu() {
    menu('Math Assistant', 'Choose the size of letters and digits.',
      SIZES.map((z, i) => ({ label: z.label, cls: 'size-' + i, run() { S.size = i; save(); applySettings(); Speech.say(z.label + ' chosen.'); speedMenu(); } })).concat(exitItem(sizeMenu)), S.size);
  }
  function speedMenu() {
    menu('Math Assistant', 'Choose the speed of the moving highlight.',
      SPEEDS.map((z, i) => ({ label: z.label, say: `${z.label}, ${z.ms / 1000} seconds`, run() { S.speed = i; save(); applySettings(); Speech.say(z.label + ' chosen.'); chapterMenu(); } })).concat(exitItem(speedMenu)), S.speed);
  }
  function chapterMenu() {
    const items = CHAPTERS.map((ch, i) => ({ label: ch.label, say: ch.say, run() { S.chapter = i; save(); getNumbers(ch); } }));
    items.push({ label: 'Settings', say: 'Settings: size and speed', run: sizeMenu });
    items.push({ label: S.touch ? 'Touch mode: on' : 'Touch mode: off',
      say: S.touch ? 'Touch mode is on. Choose to turn it off.' : 'Touch mode is off. Choose to turn it on.',
      run() { S.touch = !S.touch; save(); applySettings(); Speech.say(S.touch ? 'Touch mode on. Tap a button to choose it.' : 'Touch mode off. Use your switch.'); chapterMenu(); } });
    items.push({ label: 'About', run: about });
    items.push(exitItem(chapterMenu));
    menu('Math Assistant', 'Choose the chapter.', items, S.chapter);
  }
  function about() {
    menu('About Math Assistant',
      'Math Assistant, web version by Team 201, under the MIT License. A math worksheet for specially enabled children. Based on Math Assistant 2.0 from Anna University, released in 2008 under the GNU General Public License. Original mentors: Ranjini Parthasarathi, T V Geetha, Bama S. Original developers: Venkatanathan Varadarajan, VenkataKrishnan G, Sanath Kumar R.',
      [{ label: 'Back', run: chapterMenu }, exitItem(about)]);
  }
  // Exit is on every screen. It always asks first; "No" returns to the same screen.
  function exitItem(back) {
    return { label: 'Exit', say: 'Exit Math Assistant', run: () => confirmQuit(back) };
  }
  function confirmQuit(back) {
    menu('Exit?', 'Close Math Assistant?', [
      { label: 'No, go back', run: back },
      { label: 'Yes, exit', run: goodbye }]);
  }
  // Return to a sheet screen (number entry or worksheet) with the typing kept.
  function backToSheet(keep, def, groups) {
    return () => {
      setScreen(def.title);
      const s = document.createElement('div'); s.id = 'sheet'; $('main').append(s);
      sheet = keep; draw();
      Scanner.start(groups(), { intro: `Back to the sheet. ${sheet.where()}.` });
    };
  }

  function goodbye() {
    Scanner.stop();
    setScreen('Math Assistant', 'Goodbye. Press the switch to start again.');
    Speech.say('Goodbye. Press the switch to start again.');
    started = false;
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  }

  // ---------- number entry ----------
  const digitItems = () => Array.from({ length: 10 }, (_, d) => ({ label: String(d), cls: 'digit', run() { typeDigit(String(d)); } }));
  function typeDigit(d) { if (!sheet) return; sheet.type(d); draw(); }
  function draw() { if (sheet) sheet.render($('sheet')); }

  function showSheet(def, groups, intro) {
    setScreen(def.title);
    const s = document.createElement('div'); s.id = 'sheet'; $('main').append(s);
    sheet = new Sheet(def);
    draw();
    Scanner.start(groups, { intro });
  }

  function getNumbers(ch, notice = '') {
    askNumber(1, ch, a => askNumber(2, ch, b => launch(ch, a, b), `Number 1 is ${a}. `), notice);
  }
  function askNumber(k, ch, done, notice = '') {
    const def = Worksheets.numberInput(k);
    def.title = `${ch.label}: enter number ${k}`;
    const act = fn => () => { fn(); draw(); };
    const groups = () => [
      { name: 'Digits', items: digitItems() },
      { name: 'Actions', items: [
        { label: 'Delete', run: act(() => sheet.del()) },
        { label: 'Read', say: 'Read the number', run: () => { const v = sheet.cell().v; Speech.say(v ? `Number ${k} is ${v}` : 'No number yet.'); } },
        { label: 'Done', say: 'Done, use this number', run() {
            const v = sheet.cell().v;
            if (!v) { Speech.say('Type a number first.'); return; }
            done(BigInt(v));
          } },
        { label: 'Back', say: 'Back to chapters', run: chapterMenu },
        { label: 'Exit', say: 'Exit Math Assistant', run: () => confirmQuit(backToSheet(sheet, def, groups)) }] }];
    showSheet(def, groups(), `${notice}${ch.label}. Enter number ${k}.`);
  }

  function launch(ch, a, b) {
    if (a < b && ch.key !== 'addition' && ch.key !== 'lcm') [a, b] = [b, a];   // larger number first, as in the original
    if (ch.key === 'division' && b === 0n) return getNumbers(ch, 'We cannot divide by zero. Enter the numbers again. ');
    if (ch.key === 'lcm' && (a === 0n || b === 0n)) return getNumbers(ch, 'For L C M both numbers must be more than zero. Enter the numbers again. ');
    const def = Worksheets[ch.key](a, b);
    showSheet(def, sheetGroups(def), `${def.title}. You are at ${new Sheet(def).where()}.`);
  }

  function sheetGroups(def) {
    const act = fn => () => { fn(); draw(); };
    return [
      { name: 'Digits', items: digitItems() },
      { name: 'Move', items: [
        { label: '◀ Left', say: 'Move left', run: act(() => sheet.move(-1)) },
        { label: 'Right ▶', say: 'Move right', run: act(() => sheet.move(1)) },
        { label: '▲ Up', say: 'Row up', run: act(() => sheet.moveRow(-1)) },
        { label: '▼ Down', say: 'Row down', run: act(() => sheet.moveRow(1)) }] },
      { name: 'Actions', items: [
        { label: 'Delete', run: act(() => sheet.del()) },
        { label: 'Where am I', run: () => Speech.say(sheet.where()) },
        { label: 'Read all', say: 'Read the whole sheet', run: () => sheet.readAll() },
        { label: 'Check', say: 'Check my answer', run: act(() => sheet.check()) },
        { label: 'Exit', say: 'Exit this sheet', run: () => confirmExit(def) }] }];
  }

  // Exit asks first, so one stray switch press cannot throw work away.
  function confirmExit(def) {
    const back = backToSheet(sheet, def, () => sheetGroups(def));
    menu('Exit?', 'Leave this sheet? Your work will be lost.', [
      { label: 'No, go back', run: back },
      { label: 'Chapters', say: 'Leave the sheet and go to chapters', run: chapterMenu },
      { label: 'Exit Math Assistant', run: goodbye }]);
  }

  // ---------- input: one switch, two switches, keyboard, touch ----------
  function begin() {
    started = true;
    applySettings();
    if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {});
    sizeMenu();
  }

  document.addEventListener('keydown', e => {
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!started) begin(); else Scanner.select(); return; }
    if (!started) return;
    if (e.key === 'Tab' || e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); Scanner.next(); return; }
    if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') { e.preventDefault(); Scanner.setPaused(!Scanner.isPaused()); return; }
    if (/^[0-9]$/.test(e.key) && sheet) { e.preventDefault(); typeDigit(e.key); }
  });

  document.addEventListener('pointerdown', e => {
    if (e.button > 0) return;
    e.preventDefault();
    if (!started) { begin(); return; }
    const btn = e.target.closest && e.target.closest('.scan-item');
    if (S.touch && btn && btn._item) Scanner.choose(btn._item);
    else Scanner.select();                     // switch mode: a click anywhere picks the highlight
  });
  document.addEventListener('contextmenu', e => e.preventDefault());

  applySettings();
  if (!Speech.available) $('splash-note').textContent = 'Speech is not available in this browser. Please use Chrome, Edge or Firefox.';
})();
