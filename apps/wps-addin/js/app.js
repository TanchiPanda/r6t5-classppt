/* 面板路由：根据 Ribbon 传入的 ?panel= 与顶部 Tab 切换。 */
(function (global) {
  'use strict';

  var view = document.getElementById('view');
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.tab'));
  var destroyCurrent = null;

  var MOUNTS = {
    activities: function (el) { return global.R6Activities.mount(el); },
    mindmap: function (el) { return global.R6Mindmap.mount(el); },
    web: function (el) { return global.R6Webframe.mount(el); }
  };

  function setActive(name) {
    tabs.forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-panel') === name);
    });
  }

  function renderAbout(el) {
    el.classList.remove('fill');
    el.innerHTML =
      '<div class="card about">' +
        '<h2>关于 R6T5 备课助手</h2>' +
        '<p>版本：<code>v0.0.1</code>（ppt/extra · M1 离线工具）</p>' +
        '<p>兼容基线：WPS 演示构建号 29158+ / PowerPoint 2021。</p>' +
        '<p>当前可用：随机点名、倒计时、离线思维导图、网页嵌入。数据仅保存在本机。</p>' +
        '<p>登录、R6T5 Cloud、随堂小测、二维码互动、演讲者视图、传屏、开始上课、课堂排练、教程将在后续开放。</p>' +
      '</div>';
  }

  function show(name) {
    if (destroyCurrent) {
      try { destroyCurrent(); } catch (e) {}
      destroyCurrent = null;
    }
    elClear();
    setActive(name);

    if (name === 'about') {
      renderAbout(view);
      return;
    }
    var mountFn = MOUNTS[name] || MOUNTS.activities;
    var api = mountFn(view);
    if (api && typeof api.destroy === 'function') destroyCurrent = api.destroy;
  }

  function elClear() {
    view.classList.remove('fill');
    view.innerHTML = '';
  }

  tabs.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var name = btn.getAttribute('data-panel');
      try { global.history.replaceState(null, '', '?panel=' + name); } catch (e) {}
      show(name);
    });
  });

  var initial = 'activities';
  try {
    initial = new URLSearchParams(global.location.search).get('panel') || 'activities';
  } catch (e) {}
  show(initial);
})(window);
