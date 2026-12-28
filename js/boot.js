(function () {
  var r = document.documentElement;
  if (window.top !== window.self) r.style.display = 'none';
  r.classList.add('js');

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
  if (t === 'night' || t === 'evening') r.setAttribute('data-theme', 'dark');

})();
