/* global wps, Application, GetUrlPath */
/**
 * WPS Ribbon 回调。
 * ribbon.xml 中 onLoad="OnAddinLoad"、可用按钮 onAction="OnAction"。
 * 禁用按钮不会触发 OnAction。
 */

(function () {
  'use strict';

  // 与 packages/shared/src/ribbon.ts 中可点击按钮的行为对应。
  var PANEL_MAP = {
    btnActivities: 'activities',
    btnMindmap: 'mindmap',
    btnWeb: 'web',
    btnAbout: 'about'
  };

  function getApp() {
    if (typeof wps !== 'undefined' && wps.Application) return wps.Application;
    if (typeof Application !== 'undefined') return Application;
    return null;
  }

  window.OnAddinLoad = function (ribbonUI) {
    window.__r6t5Ribbon = ribbonUI;
    // M0：加载完成。后续可在此挂载 WPS 演示事件（SlideShowBegin / ActiveSlideChange 等）。
    if (window.console) console.log('[R6T5] WPS ribbon loaded');
  };

  window.OnAction = function (control) {
    var id = control && control.Id;

    if (id === 'btnSlideshow') {
      startNativeSlideShow();
      return;
    }

    var panel = PANEL_MAP[id];
    if (panel) openTaskPane('taskpane.html?panel=' + encodeURIComponent(panel));
  };

  /**
   * 直接调用 WPS 原生放映；不实现自研播放内核。
   * 不同 WPS 版本 SlideShowSettings.Run 的可用性需在 29158+ 实测。
   */
  function startNativeSlideShow() {
    try {
      var app = getApp();
      var pres = app && app.ActivePresentation;
      if (pres && pres.SlideShowSettings && typeof pres.SlideShowSettings.Run === 'function') {
        pres.SlideShowSettings.Run();
        return;
      }
      throw new Error('SlideShowSettings.Run unavailable');
    } catch (e) {
      alert('[R6T5] 无法自动开始放映，请按 F5 使用 WPS 原生放映。\n' + (e && e.message ? e.message : ''));
    }
  }

  function resolveUrl(relativeUrl) {
    try {
      if (typeof GetUrlPath === 'function') {
        var base = GetUrlPath();
        return base.replace(/[\\/]$/, '') + '/' + relativeUrl;
      }
    } catch (_) { /* 忽略，使用相对路径 */ }
    return relativeUrl;
  }

  function openTaskPane(relativeUrl) {
    var url = resolveUrl(relativeUrl);
    try {
      var pane = null;
      if (typeof wps !== 'undefined' && typeof wps.CreateTaskPane === 'function') {
        pane = wps.CreateTaskPane(url);
      } else if (typeof Application !== 'undefined' && typeof Application.CreateTaskPane === 'function') {
        pane = Application.CreateTaskPane(url);
      }
      if (pane) {
        pane.Visible = true;
        return;
      }
      // 兜底：系统浏览器打开（非任务窗格）。
      window.open(url);
    } catch (e) {
      alert('[R6T5] 打开面板失败：' + (e && e.message ? e.message : url));
    }
  }
})();
