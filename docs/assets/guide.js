(function () {
  var root = document.documentElement;
  var T = {
    copy: root.dataset.tCopy || 'Copy',
    copied: root.dataset.tCopied || 'Copied',
    fail: root.dataset.tFail || 'Select the text and copy it',
    agreed: root.dataset.tAgreed || 'Agreed',
    agree: root.dataset.tAgree || 'I agree'
  };
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function put(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  put('guide-lang', root.lang === 'ar' ? 'ar' : 'en');

  /* Claude / ChatGPT path */
  function setPath(p) {
    document.body.dataset.path = p;
    document.querySelectorAll('.switch button').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.set === p));
    });
    put('guide-path', p);
  }
  var q = new URLSearchParams(location.search).get('path');
  setPath(q === 'chatgpt' || q === 'claude' ? q : (get('guide-path') === 'chatgpt' ? 'chatgpt' : 'claude'));
  document.querySelectorAll('.switch button').forEach(function (b) {
    b.addEventListener('click', function () { setPath(b.dataset.set); });
  });

  /* this page's address, for the "ask your AI" prompt */
  var here = location.origin + location.pathname;
  document.querySelectorAll('[data-url]').forEach(function (n) { n.textContent = here; });

  /* the agreement */
  var sign = document.querySelector('.agree .sign button');
  if (sign) {
    var on = get('guide-agreed') === '1';
    var paint = function () { sign.setAttribute('aria-pressed', String(on)); sign.textContent = on ? '✓ ' + T.agreed : T.agree; };
    paint();
    sign.addEventListener('click', function () { on = !on; put('guide-agreed', on ? '1' : '0'); paint(); });
  }

  /* copy buttons: copy only the text for the chosen app */
  function legacyCopy(t) {
    var ta = document.createElement('textarea');
    ta.value = t; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    var ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    ta.remove(); return ok;
  }
  document.querySelectorAll('.prompt').forEach(function (card) {
    var btn = card.querySelector('.copy'); if (!btn) return;
    btn.textContent = T.copy;
    btn.addEventListener('click', function () {
      var pre = card.querySelector('pre').cloneNode(true);
      var other = document.body.dataset.path === 'claude' ? '.chatgpt' : '.claude';
      pre.querySelectorAll(other).forEach(function (n) { n.remove(); });
      var text = pre.textContent;
      function show(ok) {
        btn.textContent = ok ? T.copied : T.fail;
        btn.classList.toggle('fail', !ok);
        setTimeout(function () { btn.textContent = T.copy; btn.classList.remove('fail'); }, ok ? 1400 : 3000);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { show(true); }, function () { show(legacyCopy(text)); });
      } else show(legacyCopy(text));
    });
  });
})();
