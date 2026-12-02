(function () {
  var standalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  if (standalone) return;
  var ua = navigator.userAgent || '';
  var isIOS = /iPhone|iPad|iPod/i.test(ua);
  var deferred = null;
  var bar = null;
  var msg, btn;

  function build() {
    if (bar || sessionStorage.getItem('installBarClosed') === '1') return;
    bar = document.createElement('div');
    bar.setAttribute('dir', 'rtl');
    bar.style.cssText = 'position:fixed;left:12px;right:12px;bottom:12px;z-index:99999;display:flex;align-items:center;gap:10px;padding:12px 14px;border-radius:16px;background:#1e293b;color:#fff;border:1px solid #6366f1;box-shadow:0 8px 28px rgba(0,0,0,.5);font-family:inherit;font-size:15px;';
    msg = document.createElement('div');
    msg.style.cssText = 'flex:1;line-height:1.5;';
    btn = document.createElement('button');
    btn.type = 'button';
    btn.style.cssText = 'border:0;border-radius:12px;padding:12px 18px;background:#6366f1;color:#fff;font-size:16px;font-weight:700;font-family:inherit;cursor:pointer;';
    var x = document.createElement('button');
    x.type = 'button';
    x.textContent = '\u00d7';
    x.setAttribute('aria-label', 'close');
    x.style.cssText = 'border:0;background:transparent;color:#94a3b8;font-size:24px;line-height:1;padding:0 4px;cursor:pointer;';
    x.onclick = function () { sessionStorage.setItem('installBarClosed', '1'); bar.remove(); };
    if (isIOS) {
      msg.textContent = '\u062b\u0628\u0651\u062a \u0627\u0644\u0644\u0639\u0628\u0629: \u0627\u0636\u063a\u0637 \u0645\u0634\u0627\u0631\u0643\u0629 (Share) \u062b\u0645 Add to Home Screen \u0641\u064a Safari';
      bar.appendChild(msg);
    } else {
      msg.textContent = '\u062b\u0628\u0651\u062a \u0627\u0644\u0644\u0639\u0628\u0629 \u0639\u0644\u0649 \u0645\u0648\u0628\u0627\u064a\u0644\u0643';
      btn.textContent = '\u062a\u062b\u0628\u064a\u062a \u0627\u0644\u062a\u0637\u0628\u064a\u0642 Install';
      btn.onclick = function () {
        if (deferred) {
          deferred.prompt();
          deferred.userChoice.then(function () { deferred = null; if (bar) bar.remove(); });
        } else {
          msg.textContent = '\u0627\u0636\u063a\u0637 \u0627\u0644\u0646\u0642\u0637 \u0627\u0644\u062a\u0644\u0627\u062a\u0629 \u22ee \u0641\u0648\u0642 \u062b\u0645 Add to Home screen / Install app';
        }
      };
      bar.appendChild(msg);
      bar.appendChild(btn);
    }
    bar.appendChild(x);
    document.body.appendChild(bar);
  }

  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferred = e;
    build();
  });
  window.addEventListener('appinstalled', function () { if (bar) bar.remove(); bar = null; });
  window.addEventListener('load', function () { setTimeout(build, 1200); });
})();
