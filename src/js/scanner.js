// Switch-scanning engine.
// Groups (rows) of items. With more than one group the scan is two-level:
// the highlight moves over rows; one switch press enters a row, the next press picks an item.
// After an action the highlight returns to the same row.
const Scanner = (() => {
  let groups = [], level = 'row', gi = 0, ii = 0, timer = null, cycles = 0;
  let lastSelect = 0, gen = 0, paused = false, panel = null;
  const opts = { interval: 3000, debounce: 400, touch: false };

  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  function render(defs) {
    panel = document.getElementById('panel');
    panel.innerHTML = '';
    groups = defs.map(g => {
      const row = el('div', 'scan-row');
      row.setAttribute('role', 'group');
      if (g.name) {
        row.setAttribute('aria-label', g.name);
        if (defs.length > 1) row.append(el('span', 'row-name', g.name));
      }
      const items = g.items.map(it => {
        const b = el('button', 'scan-item' + (it.cls ? ' ' + it.cls : ''), it.label);
        b.type = 'button';
        b.tabIndex = -1;
        b.setAttribute('aria-label', it.say || it.label);
        row.append(b);
        const item = { ...it, el: b };
        b._item = item;
        return item;
      });
      panel.append(row);
      return { ...g, el: row, items };
    });
  }

  function clearHighlight() {
    if (!panel) return;
    panel.querySelectorAll('.hl, .hl-row').forEach(e => e.classList.remove('hl', 'hl-row'));
  }

  function highlight(speak) {
    clearHighlight();
    const g = groups[gi];
    if (!g) return;
    let target, text;
    if (level === 'row') { target = g.el; target.classList.add('hl-row'); text = g.name; }
    else { const it = g.items[ii]; target = it.el; target.classList.add('hl'); text = it.say || it.label; }
    target.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    if (speak) Speech.say(text, { queue: speak === 'queue' });
  }

  function schedule(ms) {
    clearTimeout(timer);
    if (paused) return;
    timer = setTimeout(tick, ms == null ? opts.interval : ms);
  }
  // Wait for speech to finish before moving on, so every label is heard in full.
  function tick() { if (Speech.busy()) { timer = setTimeout(tick, 250); return; } step(); }

  function step() {
    if (!groups.length) return;
    if (level === 'row') gi = (gi + 1) % groups.length;
    else {
      ii++;
      if (ii >= groups[gi].items.length) {
        ii = 0; cycles++;
        if (cycles >= 2 && groups.length > 1) level = 'row';   // nothing chosen: go back up
      }
    }
    highlight(true);
    schedule();
  }

  function start(defs, o = {}) {
    gen++;
    clearTimeout(timer);
    render(defs);
    cycles = 0;
    if (groups.length === 1) { level = 'item'; gi = 0; ii = Math.min(o.startItem || 0, groups[0].items.length - 1); }
    else { level = 'row'; gi = o.startGroup || 0; ii = 0; }
    if (o.intro) Speech.say(o.intro);
    highlight(o.intro ? 'queue' : true);
    schedule();
  }

  function run(item) {
    clearTimeout(timer);
    const myGen = gen;
    item.run();
    if (myGen !== gen) return;               // the action opened a new screen
    if (groups.length > 1) { level = 'row'; cycles = 0; }
    highlight(false);
    schedule();
  }

  // The switch was pressed: act on whatever is highlighted.
  function select() {
    const now = Date.now();
    if (now - lastSelect < opts.debounce) return;   // ignore tremor / double presses
    lastSelect = now;
    if (paused) { setPaused(false); return; }
    if (!groups.length) return;
    if (level === 'row') { level = 'item'; ii = 0; cycles = 0; highlight(true); schedule(); }
    else run(groups[gi].items[ii]);
  }

  // Second switch (or Tab): move the highlight on immediately.
  function next() { if (paused) setPaused(false); clearTimeout(timer); step(); }

  function setPaused(p) {
    paused = p;
    document.body.classList.toggle('paused', p);
    if (p) { clearTimeout(timer); Speech.say('Scanning paused. Press the switch to continue.'); }
    else { Speech.say('Scanning on.'); highlight('queue'); schedule(); }
  }

  // Direct touch on a button (only used in touch mode).
  function choose(item) { lastSelect = Date.now(); run(item); }

  function stop() { gen++; clearTimeout(timer); groups = []; clearHighlight(); }

  return { start, select, next, stop, choose, setPaused, isPaused: () => paused, opts };
})();
