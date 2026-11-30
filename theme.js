// Light and dark mode. Follows the system setting until the visitor picks one with the toggle.
(function () {
  var root = document.documentElement;
  var media = window.matchMedia('(prefers-color-scheme: dark)');

  function stored() {
    try { return localStorage.getItem('theme'); } catch (e) { return null; }
  }

  function apply(theme) {
    root.dataset.theme = theme;
    var button = document.querySelector('.theme-toggle');
    if (button) {
      button.setAttribute('aria-label', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
      button.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
    }
    window.dispatchEvent(new Event('themechange'));
  }

  apply(root.dataset.theme || (media.matches ? 'dark' : 'light'));

  var onSystemChange = function (e) { if (!stored()) apply(e.matches ? 'dark' : 'light'); };
  if (media.addEventListener) media.addEventListener('change', onSystemChange);
  else if (media.addListener) media.addListener(onSystemChange);

  document.addEventListener('click', function (e) {
    var button = e.target.closest && e.target.closest('.theme-toggle');
    if (!button) return;
    var next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('theme', next); } catch (err) {}
    apply(next);
  });
})();
