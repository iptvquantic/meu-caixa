// Novo lançamento no celular: a folha inteira cabe na tela, sem rolar (2.7.1).
// No Chromium em modo demonstração, com a conta do tamanho da do dono (29 categorias de gasto, 1 cartão), mede cada
// parte da folha (tipo, valor, pagou com, categoria, descrição, data e Salvar) em telas de celular, com o "Lançar com
// IA" ligado e desligado, nos 4 tipos; confere que nada some, corta ou vaza, e que o PC continua como era.
// Uso: node test-novo-celular.js [--medir]   (--medir só imprime as medidas)
const { launch, routeSite, appHtml, SITE, sleep, checker } = require('./lib');

const MEDIR = process.argv.includes('--medir');
const html = appHtml({ demo: true });
// a tela do dono (Android 1220×2712 a 440 dpi, no Chrome com a barra de endereço) e as mais comuns no Brasil, já sem
// a barra do Chrome: Motorola G (412×800), Redmi (393×770), iPhone (390×844), Galaxy A (360×780 e 360×680)
const SCREENS = [
  { name: 'dono 444×854', w: 444, h: 854 },
  { name: '412×800', w: 412, h: 800 },
  { name: '393×770', w: 393, h: 770 },
  { name: '390×844', w: 390, h: 844 },
  { name: '360×780', w: 360, h: 780 },
  { name: '360×680', w: 360, h: 680 },
  { name: '360×640', w: 360, h: 640 },
];
const PARTS = ['#tx-seg', '#tx-amount-wrap', '#tx-pay', '#tx-cats', '#tx-desc', '#tx-date', '#tx-save'];

// a conta do dono: 29 categorias de gasto, 8 de entrada, 8 de investimento e 1 cartão (nomes longos de propósito)
async function ownerShape(p) {
  await p.evaluate(() => {
    const M = window.__mc, S = M.S;
    const names = { out: ['Manutenção do carro', 'Mensalidade da escola', 'Banca de Apostas', 'Contas da casa', 'Cerveja', 'Shopee', 'Presentes', 'Pets', 'Academia', 'Barbearia', 'Doações', 'Viagens', 'Eletrônicos'], in: ['Venda de IPTV', 'Juros Agiota', 'Comissões'], invest: [] };
    let n = 0;
    for (const [kind, list] of Object.entries(names)) {
      const have = S.cats.filter(c => c.kind === kind && !c.archived).length, want = { out: 29, in: 8, invest: 8 }[kind];
      for (const name of list.slice(0, Math.max(0, want - have))) S.cats.push({ id: 'x' + (++n), kind, name, icon: 'i:tag', color: '#64748b', sort: 900 + n, archived: false });
    }
    S.catMap = Object.fromEntries(S.cats.map(c => [c.id, c]));
    const first = S.cards.find(c => !c.archived);
    S.cards = first ? [first] : S.cards;
    S.cardMap = Object.fromEntries(S.cards.map(c => [c.id, c]));
    M.render();
  });
}

async function measure(p) {
  return p.evaluate(parts => {
    const sheet = document.querySelector('.sheet');
    const sr = sheet.getBoundingClientRect();
    const rel = el => { const r = el.getBoundingClientRect(); return { top: Math.round(r.top - sr.top), bottom: Math.round(r.bottom - sr.top), left: Math.round(r.left), right: Math.round(r.right), h: Math.round(r.height) }; };
    const out = { sheetH: Math.round(sr.height), scrollH: sheet.scrollHeight, clientH: sheet.clientHeight, vh: innerHeight, parts: {} };
    for (const s of parts) { const el = document.querySelector(s); out.parts[s] = el ? rel(el) : null; }
    out.fits = sheet.scrollHeight <= sheet.clientHeight + 1;
    out.overflowX = document.documentElement.scrollWidth - innerWidth;
    // Salvar à vista assim que a folha abre (fica preso embaixo mesmo quando a folha rola)
    const save = document.querySelector('#tx-save').getBoundingClientRect();
    out.saveVisible = save.top >= sr.top - 1 && save.bottom <= sr.bottom + 1 && save.height >= 40;
    // grade de categorias: linhas inteiras à vista, sinal de "tem mais", nenhum nome cortado de lado
    const g = document.querySelector('#tx-cats'), gr = g.getBoundingClientRect(), tiles = [...g.querySelectorAll('.cat')];
    const top0 = tiles[0].getBoundingClientRect().top;
    const perRow = tiles.filter(t => Math.abs(t.getBoundingClientRect().top - top0) < 2).length;
    out.perRow = perRow;
    out.fullRows = 0;
    for (let i = 0; i < tiles.length; i += perRow) { const r = tiles[i].getBoundingClientRect(); if (r.top >= gr.top - 1 && r.bottom <= gr.bottom + 1) out.fullRows++; else break; }
    out.scrollable = g.scrollHeight > g.clientHeight + 1;
    out.moreSign = g.classList.contains('more');
    out.clipped = tiles.map(t => t.querySelector('span')).filter(s => s.scrollWidth > s.clientWidth + 1).map(s => s.textContent);
    // linha de data: Hoje, Ontem e o dia lado a lado
    const dates = ['[data-act="txDate"][data-d="0"]', '[data-act="txDate"][data-d="1"]', '#tx-date'].map(s => document.querySelector(s).getBoundingClientRect());
    out.dateRow = Math.max(...dates.map(r => r.top + r.height / 2)) - Math.min(...dates.map(r => r.top + r.height / 2)) < 3;
    // IA: o título e o "foto não fica salva" na mesma linha, sem um cobrir o outro
    const h4 = document.querySelector('#as-title'), note = document.querySelector('.sheet .ai-note');
    if (h4 && note) {
      const a = h4.getBoundingClientRect(), b = note.getBoundingClientRect();
      out.aiHead = { sameLine: Math.abs((a.top + a.height / 2) - (b.top + b.height / 2)) < 6, apart: a.right <= b.left + 1, noteOneLine: b.height < 24, inside: b.right <= sr.right - 10 };
    }
    // nomes para o leitor de tela continuam lá
    out.a11y = !!document.querySelector('#tx-pay-label') === !!document.querySelector('#tx-pay .chips') && (!document.querySelector('#tx-pay .chips') || document.querySelector('#tx-pay .chips').getAttribute('aria-labelledby') === 'tx-pay-label') && document.querySelector('#tx-date').getAttribute('aria-label') === 'Data do lançamento';
    return out;
  }, PARTS);
}

const closeAll = p => p.evaluate(() => { while (document.querySelector('.sheet')) document.querySelector('.sheet [data-act="closeSheet"]').click(); });
async function openPage(br, w, h, theme = 'dark') {
  const p = await br.newPage();
  await p.setViewport({ width: w, height: h, deviceScaleFactor: 1, isMobile: w < 900, hasTouch: w < 900 });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await routeSite(p, { html });
  await p.evaluateOnNewDocument(t => { window.__MC_TEST__ = true; localStorage.setItem('mc_theme_v2', JSON.stringify(t)); localStorage.setItem('mc_page', JSON.stringify('home')); }, theme);
  await p.goto(SITE + 'app.html', { waitUntil: 'load' }); await sleep(400);
  await ownerShape(p);
  return { p, errs };
}

(async () => {
  const c = checker('Novo lançamento no celular sem rolar (2.7.1)');
  const br = await launch();
  for (const sc of SCREENS) {
    for (const ai of [true, false]) {
      const { p, errs } = await openPage(br, sc.w, sc.h);
      if (!ai) await p.evaluate(() => { const M = window.__mc; M.S.profile.settings = { ...(M.S.profile.settings || {}), features: { ...((M.S.profile.settings || {}).features || {}), assist: false } }; M.render(); });
      for (const type of ['out', 'card', 'in', 'invest']) {
        await closeAll(p);
        await p.click('#mnav .fab'); await sleep(300);
        if (type === 'card') await p.evaluate(() => document.querySelector('[data-act="txPay"][data-card]:not([data-card=""])').click());
        if (type === 'in' || type === 'invest') await p.evaluate(t => document.querySelector(`[data-act="txType"][data-t="${t}"]`).click(), type);
        await sleep(150);
        await p.evaluate(() => { document.querySelector('.sheet').scrollTop = 0; });
        const m = await measure(p);
        const tag = `${sc.name} ${ai ? 'com IA' : 'sem IA'} ${type}`;
        if (MEDIR) {
          console.log(`${m.fits ? '✅' : '↕️ '} ${tag.padEnd(28)} folha ${m.sheetH}/${m.vh} conteúdo ${m.scrollH} (sobra ${m.clientH - m.scrollH}) categorias ${m.fullRows}×${m.perRow}${m.moreSign ? ' +mais' : ''}  ` + PARTS.map(s => m.parts[s] ? `${s.slice(4)} ${m.parts[s].top}-${m.parts[s].bottom}` : '').filter(Boolean).join(' · '));
          continue;
        }
        // até 700 px de altura (quase todo celular, inclusive o do dono): nada de rolar a folha, em nenhum tipo
        if (sc.h >= 700) c.ok(m.fits, `${tag}: a folha rola (${m.scrollH}px de conteúdo em ${m.clientH}px)`);
        // celular baixo: rola pouco e o Salvar continua à vista
        else c.ok(m.fits || m.scrollH - m.clientH <= 100, `${tag}: rola demais (${m.scrollH - m.clientH}px)`);
        c.ok(m.saveVisible, `${tag}: Salvar fora da tela ao abrir`);
        c.ok(m.overflowX <= 1, `${tag}: vaza ${m.overflowX}px na horizontal`);
        c.ok(m.fullRows >= 1, `${tag}: nenhuma linha inteira de categorias à vista`);
        c.ok(m.moreSign === m.scrollable, `${tag}: sinal de "tem mais categorias" errado (rola=${m.scrollable}, sinal=${m.moreSign})`);
        c.ok(!m.clipped.length, `${tag}: nome de categoria cortado: ${m.clipped.join(', ')}`);
        c.ok(m.dateRow, `${tag}: Hoje, Ontem e o dia não estão na mesma linha`);
        c.ok(m.a11y, `${tag}: "Pagou com"/"Data" sumiram para o leitor de tela`);
        if (ai) c.ok(m.aiHead && m.aiHead.sameLine && m.aiHead.apart && m.aiHead.noteOneLine && m.aiHead.inside, `${tag}: título da IA e "Foto não fica salva" ${JSON.stringify(m.aiHead)}`);
        if (sc.name.startsWith('dono') && type === 'out') c.ok(m.fullRows >= 2, `${tag}: no celular do dono, ao menos 2 linhas de categorias à vista (${m.fullRows})`);
      }
      c.ok(!errs.length, `${sc.name}: erro de JavaScript ${errs.join(' ; ')}`);
      await p.close();
    }
  }
  if (MEDIR) { await br.close(); process.exit(0); }

  // editar um lançamento com a categoria lá no fim da grade: ela aparece selecionada, sem precisar procurar
  {
    const { p, errs } = await openPage(br, 444, 854, 'light');
    const r = await p.evaluate(async () => {
      const M = window.__mc, S = M.S;
      const cat = M.S.cats.filter(c => c.kind === 'out' && !c.archived).at(-1);
      const t = S.txs.find(x => x.type === 'out');
      t.category_id = cat.id;
      M.openTx(t.id);
      await new Promise(res => setTimeout(res, 250));
      const g = document.querySelector('#tx-cats'), b = g.querySelector('[aria-pressed="true"]');
      const gr = g.getBoundingClientRect(), br = b.getBoundingClientRect();
      const visible = br.top >= gr.top - 1 && br.bottom <= gr.bottom + 1;
      const sheet = document.querySelector('.sheet');
      // rolar a grade até o fim tira o sinal de "tem mais"
      g.scrollTop = g.scrollHeight; g.dispatchEvent(new Event('scroll'));
      await new Promise(res => setTimeout(res, 50));
      return { name: b.textContent.trim(), want: cat.name, visible, sheetTop: sheet.scrollTop, fits: sheet.scrollHeight <= sheet.clientHeight + 1, moreAtEnd: g.classList.contains('more'), title: document.querySelector('#tx-title').textContent };
    });
    c.ok(r.title === 'Editar lançamento' && r.name === r.want && r.visible, `editar: a categoria do fim da grade fica à vista e marcada (${JSON.stringify(r)})`);
    c.ok(r.sheetTop === 0 && r.fits, `editar: a folha não rolou para mostrar a categoria (${r.sheetTop})`);
    c.ok(!r.moreAtEnd, 'grade rolada até o fim: some o sinal de "tem mais"');
    c.ok(!errs.length, `editar: erro de JavaScript ${errs.join(' ; ')}`);
    await p.close();
  }

  // a descrição escolhe a categoria (lá no fim da grade): a grade mostra a escolhida
  {
    const { p, errs } = await openPage(br, 390, 844);
    await p.click('#mnav .fab'); await sleep(300);
    await p.type('#tx-desc', 'Academia'); await sleep(500);
    const r = await p.evaluate(() => {
      const g = document.querySelector('#tx-cats'), b = g.querySelector('[aria-pressed="true"]');
      if (!b) return { none: true, hint: document.querySelector('#tx-hint').textContent };
      const gr = g.getBoundingClientRect(), br = b.getBoundingClientRect();
      return { name: b.textContent.trim(), visible: br.top >= gr.top - 1 && br.bottom <= gr.bottom + 1, sheetTop: document.querySelector('.sheet').scrollTop };
    });
    c.ok(r.none || (r.visible && r.sheetTop === 0), `descrição → categoria: a escolhida aparece na grade (${JSON.stringify(r)})`);
    c.ok(!errs.length, `descrição: erro de JavaScript ${errs.join(' ; ')}`);
    await p.close();
  }

  // gravando a voz: o medidor fica no lugar dos botões e a folha continua sem rolar
  {
    const { p, errs } = await openPage(br, 444, 854);
    await p.click('#mnav .fab'); await sleep(300);
    const r = await p.evaluate(() => {
      const M = window.__mc;
      Object.assign(M.REC, { mr: { state: 'recording', stop() { } }, where: 'tx', t0: Date.now() - 2000, vad: { level: 0.5, heard: true, lastVoice: Date.now(), voiced: 900, noise: 0.005, an: { getFloatTimeDomainData() { } }, buf: new Float32Array(8) }, hint: '' });
      M.asRow();
      const sheet = document.querySelector('.sheet'), live = document.querySelector('.sheet .ai-live');
      const out = { live: !!live, fits: sheet.scrollHeight <= sheet.clientHeight + 1, h: live && Math.round(live.getBoundingClientRect().height) };
      M.REC.mr = null; M.asRow();
      return out;
    });
    c.ok(r.live && r.fits && r.h <= 100, `gravando: medidor no lugar dos botões e do campo de escrever, sem rolar (${JSON.stringify(r)})`);
    c.ok(!errs.length, `gravando: erro de JavaScript ${errs.join(' ; ')}`);
    await p.close();
  }

  // PC: a folha continua como era (linha "ou preencha", texto da IA, títulos "Pagou com" e "Data", grade de 252 px)
  {
    const { p, errs } = await openPage(br, 1280, 860);
    await p.click('.top .btn.primary'); await sleep(300);
    const r = await p.evaluate(() => {
      const vis = s => { const el = document.querySelector(s); if (!el) return false; const st = getComputedStyle(el), r = el.getBoundingClientRect(); return st.display !== 'none' && r.width > 1 && r.height > 1; };
      const sheet = document.querySelector('.sheet');
      return {
        flex: getComputedStyle(sheet).display, or: vis('.sheet .or'), aiText: vis('.sheet .ai-top p'), kinds: vis('.sheet .ai-kinds'), noteLong: vis('.sheet .ai-note-l'), noteShort: vis('.sheet .ai-note-s'),
        payLabel: vis('#tx-pay-label'), dateLabel: vis('.tx-datefield>span'), gridMax: getComputedStyle(document.querySelector('#tx-cats')).maxHeight,
        segTop: getComputedStyle(document.querySelector('#tx-seg')).marginTop,
      };
    });
    c.ok(r.flex === 'block' && r.or && r.aiText && r.kinds && r.noteLong && !r.noteShort && r.payLabel && r.dateLabel && r.gridMax === '252px' && r.segTop === '12px', `PC sem mudança: ${JSON.stringify(r)}`);
    await p.evaluate(() => document.querySelector('[data-act="txPay"][data-card]:not([data-card=""])').click()); await sleep(150);
    const inst = await p.evaluate(() => { const row = document.querySelector('.tx-inst'), f = row.querySelector('.field'); return { align: getComputedStyle(row).alignItems, mt: getComputedStyle(row).marginTop, basis: getComputedStyle(f).flexBasis, dir: getComputedStyle(f).flexDirection, pb: getComputedStyle(row.querySelector('small')).paddingBottom }; });
    c.ok(inst.align === 'end' && inst.mt === '10px' && inst.basis === '120px' && inst.dir === 'column' && inst.pb === '10px', `PC: linha de parcelas como era ${JSON.stringify(inst)}`);
    await p.evaluate(() => document.querySelector('[data-act="txType"][data-t="invest"]').click()); await sleep(150);
    const inv = await p.evaluate(() => getComputedStyle(document.querySelector('.tx-inv')).marginBottom);
    c.ok(inv === '14px', `PC: aporte/resgate como era (${inv})`);
    c.ok(!errs.length, `PC: erro de JavaScript ${errs.join(' ; ')}`);
    await p.close();
  }
  await br.close();
  c.done();
})().catch(e => { console.log('❌ exceção', e.stack || e.message); process.exit(1); });
