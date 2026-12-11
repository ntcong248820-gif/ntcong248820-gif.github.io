
/* Lớp ghi chú của trang trình bày, chạy sau demo.js trong từng cột. */
(function () {
  const TB = window.TB, D = window.DEMO_DATA, N = D.nodes, BAN = TB.ban;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const post = m => parent !== window && parent.postMessage(Object.assign({ tb: 1, ban: BAN }, m), '*');
  const root = document.documentElement;
  let notesOn = true;
  root.classList.add('tb-on');

  /* ---------- mở sẵn bảng Lọc, cho bảng vừa khung cột ---------- */
  const pbody = () => $('#demo-pbody');
  function ensureOpen() { if (!$('#demo-pop')) { const b = $('#demo-lockbtn'); if (b) b.click(); } }
  /* Bỏ phần không cần cho việc so bộ lọc: thanh trên, menu, banner, đường dẫn (mọi khối đứng trước hàng Lọc),
     và bài viết cuối trang. Hàng Lọc + bảng "Tất cả bộ lọc" lên sát đầu khung. */
  function trimPage() {
    let el = $('#demo-filter-root');
    while (el && el.parentElement && el !== document.body) {
      for (let s = el.previousElementSibling; s; s = s.previousElementSibling) s.style.setProperty('display', 'none', 'important');
      el = el.parentElement;
    }
    $$('article').forEach(a => a.style.setProperty('display', 'none', 'important'));
  }
  let lastW = 0;
  function reportWidth() {                              // bề ngang cần hiện: tới mép phải bảng Lọc, trang ngoài cắt phần lưới máy còn lại
    const p = $('#demo-pop'); if (!p) return;
    const w = Math.ceil(p.getBoundingClientRect().right + 16);
    if (w !== lastW) { lastW = w; post({ type: 'rong', w }); }
  }
  function fit() {
    const b = pbody(); if (!b) return;
    const top = b.getBoundingClientRect().top + scrollY;
    const foot = $('#demo-pfoot');
    const h = Math.max(240, innerHeight - top - (foot ? foot.offsetHeight : 70) - 14);
    b.style.setProperty('max-height', h + 'px', 'important');
    b.style.setProperty('padding-bottom', Math.max(10, h - 80) + 'px', 'important');   // bộ lọc cuối vẫn cuộn lên đỉnh được khi bấm để so
    reportWidth();
  }

  /* ---------- tô chip sau mỗi lần demo vẽ lại ---------- */
  const IMG = src => `<div class="w-full h-auto overflow-hidden relative" style="height: 40px; width: 40px;"><img width="40" height="40" alt="" loading="lazy" class="object-contain" src="${src}" style="width: 40px; height: 40px;"></div>`;
  const ghi = id => TB.chip[id];
  const CO_W = Object.values(TB.chip).some(c => c.w);   // chip có danh sách giá trị web gốc (bản 41 ngành); Laptop thì không
  const nhomByTen = Object.fromEntries(TB.nhom.map((g, i) => [g.ten, i]));
  let maLoc = null;                                     // mã luật đang lọc (bấm ở bảng luật trang ngoài)
  function decorate() { decorate0(); applyMa(); }
  const maCua = id => ((ghi(id) || {}).ma || []);
  function applyMa(cuon) {                              // tô mọi giá trị, khung, bộ lọc có mã luật đang lọc
    const b = pbody(); if (!b) return;
    $$('.tb-ma-on,.tb-ma-in,.tb-ma-g', b).forEach(x => x.classList.remove('tb-ma-on', 'tb-ma-in', 'tb-ma-g'));
    root.classList.toggle('tb-ma-loc', !!maLoc && notesOn);
    if (!maLoc || !notesOn) return;
    let nut = 0, an = 0, bo = 0;
    for (const id of Object.keys(TB.chip)) {
      if (!maCua(id).includes(maLoc)) continue;
      nut++;
      const el = $(`[data-tbid="${CSS.escape(id)}"]`, b);
      if (el) { el.classList.add('tb-ma-on'); continue; }
      an++;                                             // nằm trong khung ▾ đang đóng: viền nét đứt ở khung chứa nó
      for (let c = N[id] && N[id].cha; c; c = N[c] && N[c].cha) {
        const p = $(`[data-tbid="${CSS.escape(c)}"]`, b); if (p) { p.classList.add('tb-ma-in'); break; }
      }
    }
    for (const bl of $$('[data-tbg]', b)) {
      const g = bl.dataset.tbg === 'th' ? { ma: ['A5', 'E1'] } : (TB.nhom[+bl.dataset.tbg] || {});
      if ((g.ma || []).includes(maLoc)) { bl.classList.add('tb-ma-g'); bo++; }
    }
    if (!cuon) return;
    post({ type: 'ma-dem', ma: maLoc, nut, an, bo_loc: bo });
    const dau = $('.tb-ma-g > p, .tb-ma-on, .tb-ma-in', b);
    if (dau) b.scrollTo({ top: Math.max(0, dau.getBoundingClientRect().top - b.getBoundingClientRect().top + b.scrollTop - 40), behavior: 'smooth' });
  }
  function decorate0() {
    const b = pbody(); if (!b) return;
    for (const el of $$('[data-pnode],[data-pexp]', b)) {
      if (el.dataset.tbid || el.title === 'Bỏ chọn') continue;      // hàng "Đã chọn" giữ đúng như demo
      const id = el.dataset.pnode || el.dataset.pexp.split('|')[1];
      const g = ghi(id); if (!g) continue;
      el.dataset.tbid = id;
      el.classList.add('tb-chip');
      if (g.tag) el.dataset.tbtag = g.tag;                       // nhãn nhỏ trên chip: xoá, gộp, đổi tên, chuyển, đổi chỗ...
      if (g.m) el.dataset.tbm = g.m;
      if (g.lt != null) el.insertAdjacentHTML('beforeend', `<i class="tb-ma${g.it ? ' it' : ''}">${g.lt}</i>`);   // số ở góc = lượt tìm/tháng
      if (g.anh && !el.querySelector('img')) el.insertAdjacentHTML('afterbegin', IMG(g.anh));
    }
    for (const el of $$('[data-pbrand]', b)) {                  // logo hãng: số ở góc = lượt tìm/tháng của hãng
      if (el.dataset.tbh) continue;
      const h = (TB.hang || [])[+el.dataset.pbrand]; if (!h) continue;
      el.dataset.tbh = el.dataset.pbrand;
      el.insertAdjacentHTML('beforeend', `<i class="tb-ma">${h.so}</i>`);
    }
    const wrap = b.firstElementChild;
    if (wrap) for (const bl of wrap.children) {
      if (bl.dataset.tbg) continue;
      const p = bl.firstElementChild; if (!p || p.tagName !== 'P') continue;
      const ten = (p.firstChild && p.firstChild.textContent || '').trim();
      if (ten === 'Thương hiệu') bl.dataset.tbg = 'th';
      else if (ten in nhomByTen) { bl.dataset.tbg = String(nhomByTen[ten]); if (TB.nhom[nhomByTen[ten]].cau) bl.dataset.tbgn = '1'; }
    }
    applySel();
  }
  let pend = false;
  // Cột đang bấm đứng yên (owner 13/11): demo vẽ lại cả bảng sau mỗi lần bấm, hàng "Đã chọn" hiện ra ở đầu bảng đẩy mọi thứ xuống.
  // Nhớ khối bộ lọc vừa bấm và chỗ của nó trong khung, vẽ lại xong thì kéo về đúng chỗ đó.
  let neo = null;                                       // {tbg, off, het}
  document.addEventListener('click', e => {
    const bl = e.target.closest('#demo-pbody [data-tbg]'), b = pbody();
    neo = bl && b ? { tbg: bl.dataset.tbg, off: bl.getBoundingClientRect().top - b.getBoundingClientRect().top, het: Date.now() + 600 } : null;
  }, true);
  function giuNeo() {
    if (!neo) return;
    if (Date.now() > neo.het) { neo = null; return; }
    const b = pbody(), bl = b && $(`#demo-pbody [data-tbg="${neo.tbg}"]`); if (!bl) return;
    const d = bl.getBoundingClientRect().top - b.getBoundingClientRect().top - neo.off;
    if (Math.abs(d) > 0.5) b.scrollTop += d;
  }
  new MutationObserver(() => { if (pend) return; pend = true; requestAnimationFrame(() => { pend = false; trimPage(); decorate(); fit(); giuNeo(); placePin(); }); })
    .observe(document.body, { childList: true, subtree: true });

  /* ---------- vị trí bộ lọc trong bảng, cuộn đồng bộ ---------- */
  const blockKeys = bl => bl.dataset.tbg === 'th' ? ['Thương hiệu'] : TB.nhom[+bl.dataset.tbg].k;
  const blockPos = bl => bl.getBoundingClientRect().top - pbody().getBoundingClientRect().top + pbody().scrollTop;
  function findBlock(keys) {
    const ks = new Set(keys), bls = $$('[data-tbg]', pbody());
    const exact = bls.find(bl => blockKeys(bl).some(k => k.startsWith('ten|') && ks.has(k)));
    return exact || bls.find(bl => blockKeys(bl).some(k => ks.has(k)));
  }
  const relOf = bl => { const b = pbody(); return (bl.getBoundingClientRect().top - b.getBoundingClientRect().top) / b.clientHeight; };
  function alignTo(keys, rel) {                         // khối bộ lọc tương ứng nằm cùng chỗ (tính theo tỉ lệ chiều cao khung) như ở cột vừa bấm
    const b = pbody(), bl = b && findBlock(keys); if (!bl) return;
    if (rel == null) return goTo(keys, 0, true);
    b.scrollTo({ top: Math.max(0, blockPos(bl) - rel * b.clientHeight), behavior: 'smooth' });
  }
  function goTo(keys, frac, smooth) {
    const b = pbody(), bl = b && findBlock(keys); if (!bl) return;
    const y = blockPos(bl) + (frac ? frac * bl.offsetHeight : -6);
    b.scrollTo({ top: Math.max(0, y), behavior: smooth ? 'smooth' : 'auto' });
  }
  // Mỗi cột cuộn riêng (owner chốt 11/11): cuộn tay không kéo cột khác theo. Chỉ khi bấm tên bộ lọc hay chip thì các cột mới cùng cuộn tới.
  document.addEventListener('scroll', e => {
    if (e.target === pbody()) { hideHover(); placePin(); }
    else if (e.target === document) placePin();
  }, true);

  /* ---------- câu ghi chú ---------- */
  const hov = document.createElement('div'); hov.className = 'tb-bub';
  const pin = document.createElement('div'); pin.className = 'tb-bub pin';
  document.body.append(hov, pin);
  let pinFor = null;                                    // {sel: chuỗi chọn phần tử, text}
  function place(bub, el) {
    if (!el || !el.isConnected) { bub.classList.remove('show'); return; }
    const r = el.getBoundingClientRect(), b = pbody(), br = b ? b.getBoundingClientRect() : { top: 0, bottom: innerHeight };
    if (r.bottom < br.top || r.top > br.bottom) { bub.classList.remove('show'); return; }
    bub.classList.add('show');
    bub.style.fontSize = ''; bub.dataset.s = '';                                             // khung ghi chú cao hơn khung nhìn thì thu chữ lại cho vừa (không bao giờ bị cắt đầu)
    for (let i = 0; i < 3 && bub.classList.contains('nb') && bub.offsetHeight > innerHeight - 12; i++) {
      const ratio = Math.max(.55, (innerHeight - 12) / bub.offsetHeight * (i ? .97 : 1));
      bub.style.fontSize = `calc(13.5px * var(--k) * ${(ratio * (+bub.dataset.s || 1)).toFixed(3)})`; bub.dataset.s = (ratio * (+bub.dataset.s || 1)).toFixed(3);
    }
    const w = bub.offsetWidth, h = bub.offsetHeight, gap = 8 * (+getComputedStyle(root).getPropertyValue('--k') || 2);
    let x = Math.min(Math.max(6, r.left), innerWidth - w - 6), y = r.bottom + gap;
    if (y + h > innerHeight - 4) y = r.top - gap - h;
    y = Math.max(4, Math.min(y, innerHeight - h - 4));                  // khung ghi chú dài không tràn ra khỏi màn hình
    bub.style.left = x + 'px'; bub.style.top = y + 'px';
  }
  /* Khung ghi chú chuẩn (owner 11/12): mỗi ý một dòng, tên trường in đậm, ví dụ in nghiêng, từ khoá thành khối riêng.
     Chỉ vẽ trường có dữ liệu. Mọi chữ đưa vào đều qua esc(). */
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const so = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  function noteHtml(n) {
    const r = (l, v) => v ? `<span class="nb-r"><b>${l}:</b> ${v}</span>` : '';
    const li = a => (a || []).map(x => `<span class="nb-li">${esc(x)}</span>`).join('');
    let h = `<span class="nb-d">${esc(n.d)}</span><b class="nb-t">${esc(n.t)}</b>`;
    if (n.hd && n.hd.length) h += `<span class="nb-r"><b>Hành động:</b></span>` + li(n.hd);
    if (n.ds && n.ds.length) h += `<span class="nb-r"><b>Ở bản đề xuất:</b></span>` + li(n.ds);
    const lt0 = String(n.lt || '').split('\n');
    h += r('Lượt tìm', n.lt && esc(lt0[0])) + lt0.slice(1).map(x => `<span class="nb-ly">${esc(x)}</span>`).join('');
    if (n.kw && n.kw.length)
      h += `<span class="nb-kw"><b>Từ khoá nổi bật</b>` + n.kw.map(k => `<span class="nb-k"><em>${esc(k[0])}</em><i>${so(k[1])}</i></span>`).join('')
        + (n.kwn ? `<span class="nb-more">và ${so(n.kwn)} từ khoá nữa</span>` : '') + `</span>`;
    h += r('Máy TGDĐ', n.may && (esc(n.may) + (n.vd && n.vd.length ? `, ví dụ <em>${n.vd.map(esc).join(', ')}</em>` : '')));
    h += r('Nguồn trên web', n.web && esc(n.web));
    h += r('Vị trí', n.vt && esc(n.vt));
    if (n.ly && n.ly.length) h += `<span class="nb-r"><b>Lý do:</b></span>` + n.ly.map(x => `<span class="nb-ly">${esc(x)}</span>`).join('');
    h += r('Trạng thái', n.tt && esc(n.tt));
    h += r('Ưu tiên', n.uu && `<span class="nb-u" data-u="${esc(n.uu)}">${esc(n.uu)}</span>`);
    h += r('Cần kiểm trước', n.kiem && esc(n.kiem));
    return h;
  }
  function showHover(el, text, note) {
    if (!notesOn || !(text || note)) return;
    if (note) { hov.innerHTML = noteHtml(note); hov.dataset.m = note.m || ''; hov.classList.add('nb'); }
    else { hov.textContent = text; delete hov.dataset.m; hov.classList.remove('nb'); }
    place(hov, el);
  }
  function hideHover() { hov.classList.remove('show'); }
  function pinEl() { return pinFor && $(pinFor.sel); }
  function placePin() { if (!pinFor) { pin.classList.remove('show'); return; } pin.textContent = pinFor.text; place(pin, pinEl()); }
  document.addEventListener('mouseover', e => {
    if (!notesOn) return;
    const hb = e.target.closest('#demo-pbody [data-tbh]');
    if (hb) return showHover(hb, ((TB.hang || [])[+hb.dataset.tbh] || {}).cau);
    const c = e.target.closest('#demo-pbody [data-tbid]');
    if (c) { const g = ghi(c.dataset.tbid) || {}; return showHover(c, g.cau, g.note); }
    const h = e.target.closest('#demo-pbody [data-tbg] > p');
    if (h) { const g = h.parentElement.dataset.tbg === 'th' ? { cau: TB.th_cau } : TB.nhom[+h.parentElement.dataset.tbg]; return showHover(h, g && g.cau); }
    hideHover();
  });

  /* ---------- chọn chip / bộ lọc: các cột cùng mở, cùng cuộn ---------- */
  let sel = null;                                       // {keys:Set, src, id}
  function deepestMatches(keys, ten) {
    const ks = new Set(keys);
    let hit = Object.keys(TB.chip).filter(id => TB.chip[id].k.some(k => ks.has(k)) && N[id].may.length);
    const same = hit.filter(id => ten && N[id].ten.toLowerCase() === ten);   // có chip cùng tên với chip vừa bấm thì chỉ lấy chip đó
    if (same.length) hit = hit.filter(id => same.includes(id) || same.some(s => isAnc(id, s)));
    const hs = new Set(hit);
    return hit.filter(id => !N[id].con.some(c => hs.has(c)));
  }
  function matchW(ws) {                                  // chip có chứa ít nhất 1 giá trị web gốc đang chọn (không còn khớp theo tên)
    const s = new Set(ws);
    const hit = Object.keys(TB.chip).filter(id => N[id] && (TB.chip[id].w || []).some(k => s.has(k)));
    const hs = new Set(hit);
    return hit.filter(id => !N[id].con.some(c => hs.has(c)));
  }
  function topOf(id) { while (N[id].cha) id = N[id].cha; return id; }
  function isAnc(a, id) { for (let c = N[id].cha; c; c = N[c].cha) if (c === a) return true; return false; }
  function applySel() {
    $$('.tb-hl').forEach(x => x.classList.remove('tb-hl'));
    $$('.tb-hl-g').forEach(x => x.classList.remove('tb-hl-g'));
    root.classList.toggle('tb-dim', CO_W && !!sel && !sel.nhom && !!sel.ids && sel.ids.length > 0 && notesOn);
    if (!sel || !notesOn) return;
    if (sel.nhom) { const bl = findBlock(sel.keys); if (bl) bl.classList.add('tb-hl-g'); return; }
    for (const id of sel.ids) $$(`#demo-pbody [data-tbid="${CSS.escape(id)}"]`).forEach(x => x.classList.add('tb-hl'));
  }
  function openFor(ids) {                                // mở khung ▾ chứa chip đầu tiên chưa thấy trên màn hình (bản 2 cấp)
    for (const id of ids) {
      if ($(`#demo-pbody [data-pnode="${CSS.escape(id)}"]`)) return;
      const top = topOf(id);
      const ex = $$('#demo-pbody [data-pexp]').find(x => x.dataset.pexp.endsWith('|' + top));
      if (ex) {                                         // chỉ mở khung để so, không chọn: bấm chip ▾ bây giờ là lọc
        if (!ex.classList.contains('is-open')) { const [gid, id] = ex.dataset.pexp.split('|'); window.demoMoKhung ? demoMoKhung(gid, id) : ex.click(); decorate(); }
        return;
      }
    }
  }
  function onChon(m) {
    ensureOpen(); decorate();
    const ids = Array.isArray(m.w) ? matchW(m.w) : deepestMatches(m.keys, m.ten);
    const mine = m.ban === BAN;
    if (!mine) openFor(ids); else if (m.id && !$(`#demo-pbody [data-tbid="${CSS.escape(m.id)}"]`)) openFor([m.id]);
    sel = { keys: m.keys, ids: mine && m.id ? [m.id, ...ids.filter(x => x !== m.id)] : ids };
    decorate(); applySel();
    const want = new Set(sel.ids);                      // chip đầu tiên theo thứ tự trên màn hình (chip vừa bấm luôn đứng đầu)
    const firstId = mine && m.id && $(`#demo-pbody [data-tbid="${CSS.escape(m.id)}"]`) ? m.id
      : ($$('#demo-pbody [data-tbid]').find(el => want.has(el.dataset.tbid)) || { dataset: {} }).dataset.tbid;
    if (firstId) {
      const el = $(`#demo-pbody [data-tbid="${CSS.escape(firstId)}"]`);
      const bl = el.closest('[data-tbg]');
      if (bl && !mine) alignTo(blockKeys(bl), m.rel);   // cột vừa bấm đứng yên
      pinFor = null;                                    // lời giải thích nằm ở khung phía trên cột (baoGT), không ghim bong bóng đè lên chip
    } else {
      pinFor = null;
      if (m.nhomKeys && !mine) alignTo(m.nhomKeys, m.rel);
    }
    hideHover();
    baoGT(giaiThichChon(m, mine));
    setTimeout(placePin, 30); setTimeout(placePin, 700);
  }
  const catDong = (a, n) => a.length > n ? [...a.slice(0, n), `… và ${a.length - n} dòng nữa`] : a;
  function giaiThichChon(m, mine) {                     // nội dung khung giải thích của cột này sau khi bấm
    if (mine) {
      const c = ghi(m.id); if (!c || !(c.ex || c.note)) return null;
      if (c.note) return { html: noteHtml(c.note), mau: c.note.m || c.m || '' };   // cùng khung ghi chú với lúc rê chuột
      return { tieu: c.tieu || m.nhan, mau: c.m || '', dong: c.ex.split('\n'), ly: c.ly || '' };
    }
    const ids = sel ? sel.ids : [];
    if (!ids.length) return { tieu: 'Không có giá trị tương ứng ở cột này', mau: m.vm || '', dong: [m.vang || 'Không có giá trị nào ở cột này ứng với giá trị vừa bấm.'], ly: m.vly || '' };
    const dong = [], nhieu = ids.length > 1;
    for (const id of ids) {
      const c = ghi(id) || {}, ex = (c.ex || '').split('\n');
      if (nhieu) dong.push(`${N[id].ten}: ${ex[0] || ''}`);
      else dong.push(...ex);                              // chỉ 1 giá trị tương ứng thì kể đủ, nhiều thì mỗi giá trị 1 dòng
    }
    const c0 = ghi(ids[0]) || {};
    if (!nhieu && c0.note) return { html: noteHtml(c0.note), mau: c0.note.m || c0.m || '' };
    return { tieu: m.tt || (nhieu ? `${ids.length} giá trị tương ứng` : (c0.tieu || 'Giá trị tương ứng')), mau: nhieu ? '' : (c0.m || ''),
             dong: catDong(dong, 6), ly: nhieu ? '' : (c0.ly || '') };
  }
  function baoGT(g) { post(g ? { type: 'giai-thich', ...g } : { type: 'giai-thich', hint: true }); }
  function onNhom(m) {
    ensureOpen(); decorate();
    sel = { nhom: true, keys: m.keys };
    applySel();
    const bl = findBlock(m.keys);
    if (bl) {
      if (m.ban !== BAN) alignTo(m.keys, m.rel);         // cột vừa bấm đứng yên
      const g = bl.dataset.tbg === 'th' ? null : TB.nhom[+bl.dataset.tbg];
      pinFor = g && g.cau ? { sel: `#demo-pbody [data-tbg="${bl.dataset.tbg}"] > p`, text: g.cau } : null;
    } else pinFor = null;
    const gn = bl ? (bl.dataset.tbg === 'th' ? TB.th_cau : (TB.nhom[+bl.dataset.tbg] || {}).cau) : '';
    baoGT({ tieu: bl ? ($('p', bl).textContent.trim()) : (m.nhan || 'Bộ lọc'), mau: '', dong: (gn || 'Không có bộ lọc tương ứng ở cột này').split('\n'), ly: '' });
    hideHover(); setTimeout(placePin, 30); setTimeout(placePin, 700);
  }
  function clearSel() { sel = null; pinFor = null; applySel(); placePin(); baoGT(null); }

  const msgChon = (id, bl) => { const g = ghi(id); return { type: 'chon', keys: g.k, w: g.grp || g.w, id, ma: g.ma || [], cau: g.cau || '', nhan: N[id].ten, ten: N[id].ten.toLowerCase(),
    tt: g.tt, vang: g.vang, vm: g.vm, vly: g.note && g.note.ly ? g.note.ly.join('\n') : (g.note ? '' : g.ly), nhomKeys: bl ? blockKeys(bl) : null, rel: bl ? relOf(bl) : null }; };
  document.addEventListener('click', e => {
    if (!notesOn || !e.isTrusted) return;
    const h = e.target.closest('#demo-pbody [data-tbg] > p');
    if (h) { const bl = h.parentElement, g = bl.dataset.tbg === 'th' ? { ma: ['A5', 'E1'], cau: TB.th_cau } : (TB.nhom[+bl.dataset.tbg] || {});
      return post({ type: 'nhom', keys: blockKeys(bl), rel: relOf(bl), ma: g.ma || [], cau: g.cau || '', nhan: h.textContent.trim() }); }
    // Bấm giá trị là lọc thật ở cột này (owner chốt 12/11), đồng thời cột kia cuộn tới giá trị tương ứng.
    const c = e.target.closest('#demo-pbody [data-pnode]');
    if (c && c.dataset.tbid) {
      if (c.className.includes('!border-blue-5')) return post({ type: 'bo' });   // đang chọn: bấm là bỏ chọn, thôi tô
      const bl = c.closest('[data-tbg]');
      return post(msgChon(c.dataset.tbid, bl));
    }
    const x = e.target.closest('#demo-pbody [data-pexp]');
    if (x && x.dataset.tbid) {
      if (x.classList.contains('is-open')) { post({ type: 'bo' }); return; }
      const bl = x.closest('[data-tbg]');
      return post(msgChon(x.dataset.tbid, bl));
    }
    if (e.target.closest('#demo-pbody') && !e.target.closest('a,button,input')) post({ type: 'bo' });
  }, true);
  addEventListener('keydown', e => { if (e.key === 'Escape') post({ type: 'bo' }); });

  /* ---------- nhận lệnh từ trang ngoài ---------- */
  addEventListener('message', e => {
    const m = e.data; if (!m || !m.tb) return;
    if (m.type === 'k') {
      root.style.setProperty('--k', m.k);
      trimPage(); fit(); scrollTo(0, 0);
      placePin();
    }
    else if (m.type === 'pop') { root.style.setProperty('--popw', m.w + 'px'); fit(); placePin(); }
    else if (m.type === 'moc') root.classList.toggle('tb-moc', !!m.on);
    else if (m.type === 'ghi-chu') { notesOn = !!m.on; root.classList.toggle('tb-on', notesOn); if (!notesOn) { hideHover(); } applySel(); applyMa(); placePin(); }
    else if (m.type === 'chon') onChon(m);
    else if (m.type === 'nhom') onNhom(m);
    else if (m.type === 'bo') clearSel();
    else if (m.type === 'ma') { maLoc = m.ma || null; ensureOpen(); decorate0(); applyMa(true); }
  });
  addEventListener('resize', () => { fit(); placePin(); });

  ensureOpen(); trimPage(); decorate(); fit();
  post({ type: 'san-sang' });
})();
