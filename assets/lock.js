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
    '.lock-gate{max-width:560px;margin:clamp(40px,8vw,96px) auto;text-align:center}' +
    '.lock-gate .lock-title{margin:0 0 .4rem;font-size:.9rem;font-weight:600;color:var(--muted)}' +
    '.lock-gate h1{margin:0 0 .8rem;font-size:clamp(1.8rem,1.4rem + 1.6vw,2.4rem)}' +
    '.lock-gate p{margin:0 auto 2rem;max-width:30rem;color:var(--muted);line-height:1.55}' +
    '.lock-gate p a{color:inherit;font-weight:600}' +
    '.lock-field{position:relative;max-width:320px;margin:0 auto}' +
    '.lock-field svg{display:block;width:56px;height:56px;margin:0 auto -4px}' +
    '.lock-field input{width:100%;box-sizing:border-box;padding:.9rem 1rem;border:1.5px solid var(--text,#111);border-radius:10px;background:var(--card,#fff);color:inherit;font:inherit;font-size:1.4rem;text-align:center;font-variant-numeric:tabular-nums}' +
    '.lock-field input:focus{outline:3px solid var(--accent,#2563eb);outline-offset:2px}' +
    '.lock-gate button{margin-top:1.4rem;display:inline-flex;align-items:center;gap:.5rem;padding:.7rem 1.3rem;border:0;border-radius:999px;background:var(--text,#111);color:var(--bg,#fff);font:inherit;font-weight:600;cursor:pointer}' +
    '.lock-gate button[disabled]{opacity:.6;cursor:progress}' +
    '.lock-msg{min-height:1.5em;margin-top:.9rem;font-size:.9rem;color:#c2410c}' +
    '.lock-gate.shake .lock-field{animation:lockShake .35s}' +
    '@keyframes lockShake{25%{transform:translateX(-8px)}75%{transform:translateX(8px)}}' +
    '@media(prefers-reduced-motion:reduce){.lock-gate.shake .lock-field{animation:none}}';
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
