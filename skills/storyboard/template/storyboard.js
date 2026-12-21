/* Storyboard page, neutral layer.
   Reads window.STORYBOARD (data.js) and, if present, window.STORYBOARD_LOOK (look.js).
   The pure functions at the top also load under node, so the data and the review text can be checked
   without a browser:  node -e "const SB=require('./storyboard.js'); ..."                                  */
(function (root) {
  'use strict';
  var SB = {};
  var STATUS = { shot: 'Shot', record: 'To record', pending: 'Recording pending' };
  var CHECKED = { ear: 'cut checked by ear', words: 'cut on a measured word boundary', silence: 'cut on a measured pause', estimate: 'cut point is an estimate' };

  SB.fmt = function (t) { var m = Math.floor(t / 60), s = (t - m * 60).toFixed(1); return m + ':' + (s.length < 4 ? '0' + s : s); };
  SB.esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  SB.pad = function (n) { return (n < 10 ? '0' : '') + n; };

  /* A panel as it stands in one cut: base fields with that cut's overrides (panel.per[cutId]) laid on top. */
  SB.inCut = function (p, cutId) {
    var o = {}, k, per = p.per && p.per[cutId];
    for (k in p) o[k] = p[k];
    if (per) for (k in per) o[k] = per[k];
    return o;
  };
  /* Panels of one cut, in order, with number and start time. */
  SB.timeline = function (S, cutId) {
    var t = 0, n = 0;
    return S.panels.filter(function (p) { return !p.cuts || p.cuts.indexOf(cutId) >= 0; }).map(function (p) {
      var q = SB.inCut(p, cutId), row = { p: q, n: ++n, t0: t, t1: t + (+q.dur || 0) };
      t = row.t1; return row;
    });
  };
  /* Subtitle groups: panel.subs if given, else the speech split a few words at a time. */
  SB.chunks = function (p, size) {
    if (p.subs && p.subs.length) return p.subs.slice();
    var w = String(p.speech || '').split(/\s+/).filter(Boolean), out = [], n = size || 3, i;
    for (i = 0; i < w.length; i += n) out.push(w.slice(i, i + n).join(' '));
    if (out.length > 1 && out[out.length - 1].split(' ').length === 1) { out[out.length - 2] += ' ' + out.pop(); }
    return out;
  };
  /* Everything wrong with the data that a person should not have to spot by eye. */
  SB.problems = function (S) {
    var out = [], seen = {}, secs = {}, cuts = {};
    if (!S || !S.panels) return ['data.js did not set window.STORYBOARD with a panels list'];
    (S.sections || []).forEach(function (s) { secs[s.id] = 1; });
    (S.cuts || []).forEach(function (c) { cuts[c.id] = 1; });
    if (!S.project) out.push('project is missing (comments are stored under it)');
    if (!S.round) out.push('round is missing (comments are stored under it)');
    if (!(S.cuts || []).length) out.push('no cuts listed');
    S.panels.forEach(function (p, i) {
      var id = p.id || ('panel ' + (i + 1));
      if (!p.id) out.push(id + ': no id');
      else if (seen[p.id]) out.push(id + ': id used twice');
      seen[p.id] = 1;
      if (!secs[p.section]) out.push(id + ': section "' + p.section + '" is not in sections');
      (p.cuts || []).forEach(function (c) { if (!cuts[c]) out.push(id + ': cut "' + c + '" is not in cuts'); });
      if (!(+p.dur > 0)) out.push(id + ': no duration');
      if (!STATUS[p.status]) out.push(id + ': status must be shot, record or pending');
      if (p.status === 'shot' && !(p.source && p.source.clip)) out.push(id + ': shot, but no source clip');
      if (p.status === 'shot' && p.source && !CHECKED[p.source.checked]) out.push(id + ': source.checked must be ear, words, silence or estimate');
      if (p.status !== 'shot' && !p.record) out.push(id + ': not shot, but "record" does not say what to record');
      if (p.graphic && !String(p.graphic.purpose || '').trim()) out.push(id + ': graphic has no purpose');
      if (p.graphic && !p.graphic.kind) out.push(id + ': graphic has no kind');
    });
    return out;
  };
  /* The text the reviewer copies back into the chat. comments: { panelId: text, '@all': text } */
  SB.review = function (S, comments, cutId) {
    var byId = {}, lines = [], ids = Object.keys(comments).filter(function (k) { return k !== '@all' && String(comments[k]).trim(); });
    var cut = cutId || (S.cuts[0] && S.cuts[0].id);
    SB.timeline(S, cut).forEach(function (r) { byId[r.p.id] = r; });
    var order = S.panels.map(function (p) { return p.id; });
    ids.sort(function (a, b) { return order.indexOf(a) - order.indexOf(b); });
    lines.push('Storyboard review: ' + (S.title || S.project) + ', round ' + S.round + ' (' + S.project + ')');
    lines.push('Numbers are for the ' + cut + ' cut.');
    lines.push('');
    ids.forEach(function (id) {
      var r = byId[id], p = r ? r.p : S.panels.filter(function (x) { return x.id === id; })[0];
      var where = p ? (r ? 'panel ' + SB.pad(r.n) : 'not in this cut') + ', ' + p.beat + ', "' + (p.gloss || p.speech || '') + '"' : 'panel no longer in the data';
      lines.push('- [' + id + '] (' + where + '): ' + String(comments[id]).trim().replace(/\s*\n+\s*/g, ' '));
    });
    if (!ids.length) lines.push('(no panel comments)');
    if (String(comments['@all'] || '').trim()) { lines.push(''); lines.push('Overall: ' + String(comments['@all']).trim()); }
    return lines.join('\n') + '\n';
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = SB;
  root.StoryboardPage = SB;
  if (typeof document === 'undefined') return;

  /* ------------------------------------------------------------------ page */
  var S = root.STORYBOARD, LOOK = root.STORYBOARD_LOOK || null, q = new URLSearchParams(location.search);
  var frozen = q.has('t') ? Math.max(0, Math.min(1, +q.get('t') || 0)) : null; /* ?t=0.5 freezes every frame halfway through its loop */
  var still = frozen != null || q.has('still') || (root.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  var el = document.getElementById('storyboard'), cur, C = {}, live = [];
  if (!S || !S.panels || !(S.cuts || []).length) { el.className = 'sb'; el.innerHTML = '<div class="sb-problems">' + SB.problems(S).map(SB.esc).join('<br>') + '</div>'; return; }
  var KEY = 'storyboard:' + S.project + ':r' + S.round;
  try { C = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(C)); } catch (e) { } }
  cur = q.get('cut') && S.cuts.some(function (c) { return c.id === q.get('cut'); }) ? q.get('cut') : S.cuts[0].id;
  var W = (S.canvas && S.canvas.w) || 9, H = (S.canvas && S.canvas.h) || 16, FH = 100 * H / W; /* frame height in cqw */
  if (LOOK && LOOK.css) { var st = document.createElement('style'); st.textContent = LOOK.css; document.head.appendChild(st); }

  var SIL = { close: [.42, .15, .52], medium: [.39, .09, .35], wide: [.44, .05, .2] }; /* head centre y, head radius, shoulder half-width: fractions of frame height / width */
  function silhouette(f) {
    var vb = '<svg viewBox="0 0 100 ' + FH + '" preserveAspectRatio="none" aria-hidden="true">';
    if (f === 'graphic') return vb + '</svg>';
    if (f === 'screen') {
      var t = FH * .585, h = FH * .38;
      return vb + '<rect x="0" y="0" width="100" height="' + (FH * .48) + '" fill="var(--wire2)" stroke="var(--wire)" stroke-width=".6" stroke-dasharray="2 2"/>' +
        '<rect x="6" y="' + t + '" width="88" height="' + h + '" rx="4" fill="none" stroke="var(--wire)" stroke-width=".8"/>' +
        '<circle cx="60" cy="' + (t + 9) + '" r="11" fill="var(--wire)"/><path d="M34 ' + (t + h) + ' q0 -' + (h - 24) + ' 26 -' + (h - 24) + ' q26 0 26 ' + (h - 24) + 'z" fill="var(--wire)"/></svg>';
    }
    var s = SIL[f] || SIL.medium, cy = FH * s[0], r = FH * s[1], hw = 100 * s[2], top = cy + r + 3, d = FH - top;
    return vb + '<circle cx="50" cy="' + cy + '" r="' + r + '" fill="var(--wire)"/>' +
      '<path d="M' + (50 - hw) + ' ' + FH + ' q0 -' + d + ' ' + hw + ' -' + d + ' q' + hw + ' 0 ' + hw + ' ' + d + 'z" fill="var(--wire)"/></svg>';
  }
  function neutralFrame(p) {
    var h = p.frame ? '<img class="sb-pic" src="' + SB.esc(p.frame) + '" alt="" style="object-position:' + ((p.focus && p.focus.x != null ? p.focus.x : .5) * 100) + '% ' + ((p.focus && p.focus.y != null ? p.focus.y : .4) * 100) + '%">' : silhouette(p.framing);
    if (p.graphic) {
      var b = p.graphic.box || [10, 12, 80, 26];
      h += '<div class="sb-slot" data-m="' + SB.esc(p.graphic.motion || 'rise') + '" style="left:' + b[0] + 'cqw;top:' + b[1] + 'cqw;width:' + b[2] + 'cqw;height:' + b[3] + 'cqw">' + SB.esc(p.graphic.text || p.graphic.kind) + '</div>';
    }
    if (p.showSubs !== false) h += '<div class="sb-subt" dir="auto"></div>';
    return h + '<div class="sb-prog"></div>';
  }
  var api = { esc: SB.esc, chunks: SB.chunks, silhouette: silhouette, frameHeight: FH };

  function draw() {
    var L = SB.timeline(S, cur), tot = L.length ? L[L.length - 1].t1 : 0, cut = S.cuts.filter(function (c) { return c.id === cur; })[0];
    var rec = L.filter(function (r) { return r.p.status !== 'shot'; }), recT = rec.reduce(function (a, r) { return a + r.t1 - r.t0; }, 0);
    var probs = SB.problems(S), secs = {}, h = '', last = null;
    (S.sections || []).forEach(function (s) { secs[s.id] = s; });

    h += '<h1 class="sb-h1">' + SB.esc(S.title || S.project) + '</h1><p class="sb-sub">Round ' + SB.esc(S.round) + (S.updated ? ' · ' + SB.esc(S.updated) : '') + (LOOK ? ' · look: ' + SB.esc(LOOK.name || 'project') : ' · no look applied: grey shapes show framing, dashed boxes show where a graphic goes') + '</p>';
    if (probs.length) h += '<div class="sb-problems">' + probs.length + ' problem' + (probs.length > 1 ? 's' : '') + ' in data.js<ul>' + probs.map(function (x) { return '<li>' + SB.esc(x) + '</li>'; }).join('') + '</ul></div>';
    h += '<div class="sb-bar"><div class="sb-tabs">' + S.cuts.map(function (c) {
      var l = SB.timeline(S, c.id), t = l.length ? l[l.length - 1].t1 : 0;
      return '<button aria-pressed="' + (c.id === cur) + '" data-cut="' + SB.esc(c.id) + '">' + SB.esc(c.label || c.id) + '<small>' + SB.fmt(t) + '</small></button>';
    }).join('') + '</div><div class="sb-stats"><span><b>' + L.length + '</b> panels</span>' +
      '<span class="' + (cut.target && tot > cut.target * 1.05 ? 'over' : '') + '">runtime <b>' + SB.fmt(tot) + '</b>' + (cut.target ? ' of ' + SB.fmt(cut.target) : '') + '</span>' +
      (rec.length ? '<span class="rec"><b>' + rec.length + '</b> to record (' + SB.fmt(recT) + ')</span>' : '<span>all shot</span>') + '</div></div>';
    h += '<div class="sb-strip">' + L.map(function (r) { return '<a href="#' + SB.esc(r.p.id) + '" class="' + (r.p.status !== 'shot' ? 'rec' : '') + '" style="flex:' + (r.t1 - r.t0) + '" title="' + SB.pad(r.n) + ' ' + SB.esc(r.p.beat) + '">' + SB.esc(r.p.beat) + '</a>'; }).join('') + '</div>';

    L.forEach(function (r) {
      var p = r.p, g = p.graphic, sec = secs[p.section] || { title: p.section };
      if (p.section !== last) {
        var inSec = L.filter(function (x) { return x.p.section === p.section; });
        h += '<div class="sb-sec"><h2>' + SB.esc(sec.title) + '</h2><span>' + SB.fmt(r.t0) + ' · ' + inSec.reduce(function (a, x) { return a + x.t1 - x.t0; }, 0).toFixed(1) + ' s · ' + inSec.length + ' panel' + (inSec.length > 1 ? 's' : '') + '</span><p>' + SB.esc(sec.job || '') + '</p></div>';
        last = p.section;
      }
      var custom = LOOK && LOOK.draw ? LOOK.draw(p, api) : null;
      var src = p.status === 'shot'
        ? '<dt>Source</dt>' + (p.source ? '<dd><b>' + SB.esc(p.source.clip) + '</b>' + (p.source.in != null ? ' · ' + SB.esc(p.source.in) + ' to ' + SB.esc(p.source.out) : '') + '<small>' + SB.esc(CHECKED[p.source.checked] || 'cut point not checked') + '</small></dd>' : '<dd class="bad">missing</dd>')
        : '<dt>To record</dt><dd class="rec">' + SB.esc(p.record || '') + (p.status === 'pending' && p.source ? '<small>voice exists: ' + SB.esc(p.source.clip) + '</small>' : '') + '</dd>';
      var snd = (p.sound || []).map(function (s) {
        return s.file ? '<button class="sb-play" data-snd="' + SB.esc(s.file) + '">' + SB.esc(s.name) + (s.at != null ? ' <small>+' + (+s.at).toFixed(1) + ' s</small>' : '') + '</button>'
          : '<span class="sb-play nofile" title="no file chosen yet">' + SB.esc(s.name) + (s.at != null ? ' <small>+' + (+s.at).toFixed(1) + ' s</small>' : '') + '</span>';
      }).join('');
      h += '<div class="sb-row" id="' + SB.esc(p.id) + '"><div>' +
        '<div class="sb-fr ' + (p.status !== 'shot' ? 'rec ' : '') + (custom != null ? 'look' : '') + '" style="aspect-ratio:' + W + '/' + H + '" data-id="' + SB.esc(p.id) + '">' + (custom != null ? custom : neutralFrame(p)) + '</div>' +
        '<div class="sb-num"><b>' + SB.pad(r.n) + '</b>' + SB.esc(p.framing || '') + '</div></div><div>' +
        '<div class="sb-top"><span class="sb-pill ' + (p.status !== 'shot' ? 'rec' : '') + '">' + (STATUS[p.status] || 'status?') + '</span><span class="sb-pill">' + SB.esc(p.beat) + '</span>' +
        (p.cuts && p.cuts.length < S.cuts.length ? '<span class="sb-pill">' + SB.esc(p.cuts.join(', ')) + ' only</span>' : '') +
        '<span class="sb-tm">' + SB.fmt(r.t0) + ' to ' + SB.fmt(r.t1) + ' · ' + (r.t1 - r.t0).toFixed(1) + ' s</span>' +
        '<span class="sb-lv" title="how much is happening on screen">' + [1, 2, 3].map(function (n) { return '<i class="' + (n <= (p.level || 0) ? 'on' : '') + '"></i>'; }).join('') + '</span></div>' +
        '<div class="sb-speech" dir="auto">' + SB.esc(p.speech || '') + '</div>' + (p.gloss ? '<div class="sb-gloss">' + SB.esc(p.gloss) + '</div>' : '') +
        '<dl class="sb-dl">' + src +
        '<dt>Graphic</dt>' + (g ? '<dd><b>' + SB.esc(g.kind) + '</b>' + (g.note ? ': ' + SB.esc(g.note) : '') + (g.purpose ? '<small>Purpose: ' + SB.esc(g.purpose) + '</small>' : '') + '</dd>' : '<dd>None. ' + (p.showSubs === false ? 'No subtitle.' : 'Subtitle only.') + '</dd>') +
        (p.cut ? '<dt>Cut in</dt><dd>' + SB.esc(p.cut) + '</dd>' : '') +
        '<dt>Sound</dt><dd>' + (snd || 'None.') + '</dd>' +
        (p.note ? '<dt>Note</dt><dd>' + SB.esc(p.note) + '</dd>' : '') +
        '</dl><div class="sb-cm"><textarea rows="1" dir="auto" placeholder="Comment on panel ' + SB.pad(r.n) + '" data-k="' + SB.esc(p.id) + '" class="' + (C[p.id] ? 'has' : '') + '">' + SB.esc(C[p.id] || '') + '</textarea></div></div></div>';
    });

    if (rec.length) h += '<div class="sb-note">To record</div><div class="sb-tw"><table><tr><th>Panel</th><th>Beat</th><th>What to record</th><th>Framing</th><th>Length</th></tr>' + rec.map(function (r) {
      return '<tr><td class="n">' + SB.pad(r.n) + '</td><td>' + SB.esc(r.p.beat) + '</td><td>' + SB.esc(r.p.record || '') + '<br><span dir="auto">' + SB.esc(r.p.speech || '') + '</span></td><td>' + SB.esc(r.p.framing || '') + '</td><td class="n">' + (r.t1 - r.t0).toFixed(1) + ' s</td></tr>';
    }).join('') + '</table></div>';
    h += '<div class="sb-all"><h2>Overall notes</h2><textarea dir="auto" data-k="@all" placeholder="Anything about the whole video: order, pacing, length, tone">' + SB.esc(C['@all'] || '') + '</textarea>' +
      '<div class="sb-act"><button id="sb-copy">Copy all comments</button><button class="quiet" id="sb-clear">Clear</button><span id="sb-n"></span></div><textarea id="sb-out" readonly></textarea></div>';
    el.className = 'sb' + (still ? ' sb-still' : '');
    el.innerHTML = h;
    count(); wire(L);
  }
  function count() {
    var n = Object.keys(C).filter(function (k) { return k !== '@all' && String(C[k]).trim(); }).length, all = String(C['@all'] || '').trim();
    document.getElementById('sb-n').textContent = n ? n + ' panel comment' + (n > 1 ? 's' : '') + (all ? ' + overall note' : '') : (all ? 'Overall note only' : 'No comments yet');
  }

  /* Each frame loops over its own duration: subtitle groups step through, the graphic enters at graphic.at. */
  function wire(L) {
    live = [];
    var byId = {}; L.forEach(function (r) { byId[r.p.id] = r.p; });
    Array.prototype.forEach.call(el.querySelectorAll('.sb-fr'), function (fr) {
      var p = byId[fr.dataset.id], ch = SB.chunks(p), sub = fr.querySelector('.sb-subt');
      var o = { fr: fr, p: p, ch: ch, sub: sub, prog: fr.querySelector('.sb-prog'), dur: Math.max(2.2, +p.dur || 0), at: p.graphic && p.graphic.at != null ? +p.graphic.at : .18, seen: !('IntersectionObserver' in root), i: -1 };
      if (still) {
        var f = frozen != null ? frozen : 1;
        if (sub) sub.textContent = ch[frozen != null ? Math.min(ch.length - 1, Math.floor(f * ch.length)) : 0] || '';
        fr.classList.toggle('on', f >= o.at); if (LOOK && LOOK.update) LOOK.update(fr, f, p, api); return;
      }
      live.push(o);
    });
    if (still || !live.length) return;
    if ('IntersectionObserver' in root) {
      var io = new IntersectionObserver(function (es) { es.forEach(function (e) { live.forEach(function (o) { if (o.fr === e.target) o.seen = e.isIntersecting; }); }); }, { rootMargin: '80px' });
      live.forEach(function (o) { io.observe(o.fr); });
    }
  }
  function tick(now) {
    live.forEach(function (o) {
      if (!o.seen) return;
      var span = o.dur + .7, f = Math.min(1, ((now / 1000) % span) / o.dur);
      var i = Math.min(o.ch.length - 1, Math.floor(f * o.ch.length));
      if (o.sub && i !== o.i) { o.sub.textContent = o.ch[i] || ''; o.i = i; }
      o.fr.classList.toggle('on', f >= o.at);
      if (o.prog) o.prog.style.width = (f * 100) + '%';
      if (LOOK && LOOK.update) LOOK.update(o.fr, f, o.p, api);
    });
    requestAnimationFrame(tick);
  }

  var audio = null;
  document.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.dataset.cut) { cur = b.dataset.cut; draw(); }
    else if (b.dataset.snd) {
      if (audio) audio.pause();
      audio = new Audio(b.dataset.snd);
      audio.play().catch(function () { b.classList.add('nofile'); b.title = 'could not play ' + b.dataset.snd; });
    }
    else if (b.id === 'sb-copy') {
      var t = SB.review(S, C, cur), o = document.getElementById('sb-out'), n = document.getElementById('sb-n');
      /* The text is always shown and selected, so it can be copied by hand wherever the clipboard is blocked. */
      o.style.display = 'block'; o.value = t; o.focus(); o.select();
      var ok = false; try { ok = document.execCommand('copy'); } catch (err) { }
      n.textContent = ok ? 'Copied. Paste it into the chat.' : 'Text is selected below: copy it and paste it into the chat.';
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(function () { n.textContent = 'Copied. Paste it into the chat.'; }, function () { });
    }
    else if (b.id === 'sb-clear') { C = {}; save(); draw(); }
  });
  document.addEventListener('input', function (e) {
    var t = e.target; if (t.tagName !== 'TEXTAREA' || !t.dataset.k) return;
    if (t.value.trim()) C[t.dataset.k] = t.value; else delete C[t.dataset.k];
    t.classList.toggle('has', !!t.value.trim()); save(); count();
  });
  draw();
  if (!still) requestAnimationFrame(tick);
})(typeof window !== 'undefined' ? window : globalThis);
