/* global URLSearchParams */
(function () {
  'use strict';

  var PANELS = {
    activities: {
      title: '课堂活动',
      tag: '单机 · 无需网络',
      desc: '随机点名、计时器、转盘、分组、抢答计时与本地计分等组件将在 M1 实现。'
    },
    mindmap: {
      title: '思维导图',
      tag: '离线编辑',
      desc: '离线思维导图编辑器将在此接入，支持本地保存、导出图片与回写幻灯片。'
    },
    web: {
      title: '插入网页',
      tag: '需要联网',
      desc: '后续在此输入网址并通过内嵌 WebView 打开教学网页；无网络时显示离线提示。'
    },
    about: {
      title: '关于 R6T5',
      tag: 'v0.1.0 (M0)',
      desc: 'R6T5 备课授课助手 · WPS 演示加载项骨架。兼容 WPS 构建号 29158+。'
    },
    'coming-soon': {
      title: '即将推出',
      tag: '暂未开放',
      desc: '该功能将在后续版本提供。'
    }
  };

  var params = new URLSearchParams(window.location.search);
  var panelId = params.get('panel') || 'activities';
  var panel = PANELS[panelId] || PANELS['coming-soon'];

  document.getElementById('panelTitle').textContent = panel.title;
  document.getElementById('panelId').textContent = panelId;
  document.getElementById('panelBody').innerHTML =
    '<div class="r6t5-card">' +
      '<span class="r6t5-tag">' + panel.tag + '</span>' +
      '<h2>' + panel.title + '</h2>' +
      '<p>' + panel.desc + '</p>' +
    '</div>' +
    '<div class="r6t5-card">' +
      '<h2>M0 验证清单</h2>' +
      '<p>1. 任务窗格能由 Ribbon 按钮打开；<br/>' +
      '2. 翻页与放映事件可被监听；<br/>' +
      '3. 放映态悬浮工具条方案可落地。</p>' +
    '</div>';
})();
