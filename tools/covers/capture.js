const { chromium } = require('playwright');
// Usage (game served on localhost:8765): node tools/covers/capture.js <forge 0-2> <tag> [outdir]
// Plays every machine with perfect timing, then saves 40 frames right after staged strikes.
const forge = +(process.argv[2] || 0), tag = process.argv[3] || 'a', DIR = process.argv[4] || 'store/shots/';
(async () => {
  const b = await chromium.launch(); const errs = [];
  const p = await b.newPage({ viewport: { width: 720, height: 1280 } });
  p.on('pageerror', e => errs.push(e.message));
  const d = new Date(), day = d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  await p.addInitScript(s => localStorage.setItem('forgedrop_v2', JSON.stringify(s)),
    { level: 6, cash: 48250, forge, mastered: forge, lastDay: day, last: Date.now(), upg: { smelt: 6, hammer: 3, grade: 4, belt: 2, sort: 1 }, lever: 'refine', autoOn: true, stats: { taps: 500, ingots: 300 },
      seenHelp: true, ach: ['first','ing100','ing1k','c10','c20','gem50','tap500','ord10','upg25','ref1','f2','f3','cash1m','day7'], muted: true });
  await p.goto('http://localhost:8765/?debug'); await p.waitForTimeout(6500);
  await p.evaluate(() => {
    const s = __fdGame.scene.getScene('forge');
    s.cameras.main.shake = () => {};
    const want = { hammer: ['liquid'], fold: ['slab'], press: ['bar', 'lump'], engrave: ['ingot', 'slug'], gem: ['bar', 'lump'], polish: ['ingot'], plate: ['ingot'] };
    s.events.on('update', () => {
      for (const st of s.stations) {
        if (st.locked || st.busy) continue;
        const ok = s.items.some(it => it.mode === 'belt' && it.belt === st.belt && Math.abs(it.x - st.x) < 14 && want[st.kind].includes(it.state) && !(st.kind === 'gem' && it.gem) && !(st.kind === 'fold' && it.folded) && !(st.kind === 'engrave' && it.engraved) && !(st.kind === 'polish' && (it.polished || it.scrap)) && !(st.kind === 'plate' && (!it.polished || it.plated)));
        if (ok) s.strike(st, true);
        st.timer = 0;   // no random auto strikes: only "perfect taps"
      }
    });
  });
  await p.waitForTimeout(22000);
  const log = [];
  for (let i = 0; i < 40; i++) {
    await p.waitForTimeout(250 + (i * 137) % 400);
    const n = await p.evaluate(() => {
      const s = __fdGame.scene.getScene('forge');
      const want = { hammer: ['liquid'], fold: ['slab'], press: ['bar', 'lump'], engrave: ['ingot', 'slug'], gem: ['bar', 'lump'], polish: ['ingot'], plate: ['ingot'] };
      let n = 0;
      for (const st of s.stations) {
        if (st.locked || st.busy) continue;
        if (s.items.some(it => it.mode === 'belt' && it.belt === st.belt && Math.abs(it.x - st.x) < 38 && want[st.kind].includes(it.state) && !(st.kind === 'gem' && it.gem) && !(st.kind === 'fold' && it.folded) && !(st.kind === 'engrave' && it.engraved) && !(st.kind === 'polish' && (it.polished || it.scrap)) && !(st.kind === 'plate' && (!it.polished || it.plated)))) { s.strike(st, true); n++; }
      }
      return n;
    });
    await p.waitForTimeout(95);
    await p.screenshot({ path: `${DIR}${tag}${String(i).padStart(2, '0')}.png` });
    log.push(i + ':' + n);
  }
  console.log(log.join(' '));
  console.log(errs.join('\n') || 'no errors'); await b.close();
})();
