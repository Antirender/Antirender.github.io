/* Password gate for case studies.
   The page ships its content encrypted (AES-GCM, key from PBKDF2-SHA256 over a 4-digit code).
   The right code decrypts it in the browser; the code is never stored in the page.
   Ten thousand codes can still be tried by script, so this keeps casual visitors out, nothing more.
   Markup: #lockGate (form), #lockedContent (hidden), <script type="application/json" id="lockData">. */
(function () {
  var data = document.getElementById('lockData');
  var gate = document.getElementById('lockGate');
  var box = document.getElementById('lockedContent');
  if (!data || !gate || !box) return;
  var cfg = JSON.parse(data.textContent);
  var form = gate.querySelector('form');
  var input = gate.querySelector('input');
  var KEY = 'unlock:' + location.pathname;

  var css = document.createElement('style');
  css.textContent =
    '.lock-gate .eyebrow{display:block}' +
    '.lock-form{margin:1.6rem 0 0;max-width:24rem}' +
    '.lock-label{display:flex;align-items:center;gap:.4rem;font-size:.8rem;font-weight:700;color:var(--muted);margin-bottom:.45rem}' +
    '.lock-row{display:flex;gap:.5rem}' +
    '.lock-row input{flex:1;min-width:0;padding:.6rem .8rem;border:1px solid var(--border);border-radius:8px;background:var(--card);color:var(--ink);font:inherit;font-size:1.05rem;font-variant-numeric:tabular-nums}' +
    '.lock-row input::placeholder{color:var(--muted);opacity:.6}' +
    '.lock-row input:focus{outline:none;border-color:var(--accent);box-shadow:0 0 0 3px color-mix(in srgb,var(--accent) 22%,transparent)}' +
    '.lock-btn{padding:.6rem 1.1rem;border:1px solid var(--ink);border-radius:8px;background:var(--ink);color:var(--bg);font:inherit;font-weight:700;font-size:.9rem;cursor:pointer}' +
    '.lock-btn:hover{background:var(--accent);border-color:var(--accent);color:#fff}' +
    '.lock-btn[disabled]{opacity:.6;cursor:progress}' +
    '.lock-msg{margin:.6rem 0 0;font-size:.86rem;color:#dc2626}' +
    '.lock-gate.shake .lock-row{animation:lockShake .3s}' +
    '@keyframes lockShake{25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}' +
    '@media(prefers-reduced-motion:reduce){.lock-gate.shake .lock-row{animation:none}}';
  document.head.appendChild(css);

  function bytes(s) { var b = atob(s), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }

  function unlock(code) {
    var enc = new TextEncoder();
    return crypto.subtle.importKey('raw', enc.encode(code), 'PBKDF2', false, ['deriveKey'])
      .then(function (base) {
        return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: bytes(cfg.salt), iterations: cfg.iter, hash: 'SHA-256' },
          base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
      })
      .then(function (key) { return crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes(cfg.iv) }, key, bytes(cfg.ct)); })
      .then(function (plain) {
        box.innerHTML = new TextDecoder().decode(plain);
        /* scripts inserted as HTML do not run: recreate them */
        box.querySelectorAll('script').forEach(function (old) {
          var s = document.createElement('script');
          if (old.src) s.src = old.src; else s.textContent = old.textContent;
          old.replaceWith(s);
        });
        gate.hidden = true;
        var ask = document.getElementById('lockAsk'); if (ask) ask.hidden = true;
        box.hidden = false;
        try { sessionStorage.setItem(KEY, code); } catch (_) {}
        var sel = document.querySelector('.lang-sel');
        if (typeof window.applyLang === 'function' && sel) window.applyLang(sel.value);
        (cfg.scripts || []).forEach(function (src) { var s = document.createElement('script'); s.src = src; document.body.appendChild(s); });
        document.dispatchEvent(new CustomEvent('content-unlocked'));
      });
  }

  function wrong() {
    gate.classList.remove('shake'); void gate.offsetWidth; gate.classList.add('shake');
    gate.querySelector('.lock-msg').hidden = false;
    input.select();
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var code = input.value.trim();
    if (!/^\d{4}$/.test(code)) { wrong(); return; }
    var btn = form.querySelector('button');
    btn.disabled = true;
    unlock(code).catch(wrong).then(function () { btn.disabled = false; });
  });
  input.addEventListener('input', function () {
    input.value = input.value.replace(/\D/g, '').slice(0, 4);
    gate.querySelector('.lock-msg').hidden = true;
    if (input.value.length === 4) form.requestSubmit ? form.requestSubmit() : form.dispatchEvent(new Event('submit'));
  });

  if (!window.crypto || !crypto.subtle) {
    gate.querySelector('.lock-msg').hidden = false;
    return;
  }
  var saved = null;
  try { saved = sessionStorage.getItem(KEY); } catch (_) {}
  if (saved) unlock(saved).catch(function () { try { sessionStorage.removeItem(KEY); } catch (_) {} });
})();
