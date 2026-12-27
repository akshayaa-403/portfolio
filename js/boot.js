(function () {
  var r = document.documentElement;
  if (window.top !== window.self) r.style.display = 'none';
  r.classList.add('js');

  var desk = r.getAttribute('data-mode') === 'desk';

  window.periodOf = function (h) {
    if (h >= 5 && h < 10) return 'morning';
    if (h >= 10 && h < 17) return 'day';
    if (h >= 17 && h < 20) return 'evening';
    return 'night';
  };

  var t = window.periodOf(new Date().getHours());
  try {
    var o = sessionStorage.getItem('themeOverride');
    if (o === 'morning' || o === 'day' || o === 'evening' || o === 'night') t = o;
  } catch (e) { }
  r.setAttribute('data-time', t);
  if (t === 'night' || (t === 'evening' && !desk)) r.setAttribute('data-theme', 'dark');

  var V = { outage: 'Bungee', terminal: 'Bitcount+Grid+Double+Ink', synth: 'Monoton', gold: 'Mrs+Saint+Delafield' };
  window.vibeDark = function (v) { return v === 'terminal' || v === 'synth'; };
  window.vibeFont = function (v) {
    if (!V.hasOwnProperty(v) || document.getElementById('vibe-font-' + v)) return;
    var l = document.createElement('link');
    l.rel = 'stylesheet';
    l.id = 'vibe-font-' + v;
    l.href = 'https://fonts.googleapis.com/css2?family=' + V[v] + '&text=' + encodeURIComponent('Akshayaa Kashyap') + '&display=swap';
    document.head.appendChild(l);
  };
  try {
    var v = sessionStorage.getItem('vibe');
    if (V.hasOwnProperty(v)) {
      r.setAttribute('data-vibe', v);
      if (window.vibeDark(v)) r.setAttribute('data-theme', 'dark');
      else r.removeAttribute('data-theme');
      window.vibeFont(v);
    }
  } catch (e) { }
})();
