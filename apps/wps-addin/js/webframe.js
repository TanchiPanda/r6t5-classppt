/* 插入网页：任务窗格内嵌浏览器；记住快捷网址；支持外部浏览器打开。 */
(function (global) {
  'use strict';

  var SHORTCUTS = [
    { name: '国家中小学智慧教育平台', url: 'https://www.smartedu.cn/' },
    { name: '百度', url: 'https://www.baidu.com/' },
    { name: 'Bing', url: 'https://www.bing.com/' }
  ];

  function normalizeUrl(raw) {
    var u = String(raw || '').trim();
    if (!u) return '';
    if (!/^https?:\/\//i.test(u)) u = 'https://' + u;
    return u;
  }

  function mount(root) {
    var saved = global.R6Store.get('webframe', { url: '', shortcuts: SHORTCUTS });
    var shortcuts = Array.isArray(saved.shortcuts) && saved.shortcuts.length
      ? saved.shortcuts : SHORTCUTS;

    root.classList.add('fill');
    root.innerHTML =
      '<div class="web-bar">' +
        '<div class="row">' +
          '<input type="text" id="wfUrl" placeholder="输入网址，如 https://www.smartedu.cn/" value="' + escapeAttr(saved.url || '') + '" />' +
          '<button class="btn primary" id="wfGo">打开</button>' +
          '<button class="btn" id="wfExternal" title="用系统浏览器打开">外部打开</button>' +
        '</div>' +
        '<div class="web-shortcuts" id="wfShortcuts"></div>' +
      '</div>' +
      '<div class="web-warn">若页面空白或提示“拒绝连接”，是该网站禁止被嵌入（X-Frame-Options），请点“外部打开”。</div>' +
      '<div class="web-frame-wrap">' +
        '<iframe id="wfFrame" title="嵌入网页" referrerpolicy="no-referrer" ' +
          'sandbox="allow-scripts allow-forms allow-same-origin allow-popups allow-downloads"></iframe>' +
      '</div>';

    var input = root.querySelector('#wfUrl');
    var frame = root.querySelector('#wfFrame');
    var shortcutsBox = root.querySelector('#wfShortcuts');
    var currentUrl = '';

    function persist(url) {
      global.R6Store.set('webframe', { url: url, shortcuts: shortcuts });
    }
    function load(url) {
      var finalUrl = normalizeUrl(url);
      if (!finalUrl) return;
      currentUrl = finalUrl;
      input.value = finalUrl;
      frame.src = finalUrl;
      persist(finalUrl);
    }

    shortcutsBox.innerHTML = shortcuts.map(function (s, i) {
      return '<button class="btn sm" data-i="' + i + '">' + escapeHtml(s.name) + '</button>';
    }).join('');

    shortcutsBox.addEventListener('click', function (e) {
      var btn = e.target.closest('button[data-i]');
      if (!btn) return;
      load(shortcuts[Number(btn.getAttribute('data-i'))].url);
    });

    root.querySelector('#wfGo').onclick = function () { load(input.value); };
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') load(input.value);
    });
    root.querySelector('#wfExternal').onclick = function () {
      if (currentUrl) global.open(currentUrl, '_blank');
      else load(input.value);
    });

    if (saved.url) load(saved.url);

    return function () {
      try { frame.src = 'about:blank'; } catch (e) {}
      root.classList.remove('fill');
    };
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function escapeAttr(s) { return escapeHtml(s); }

  global.R6Webframe = { mount: mount };
})(window);
