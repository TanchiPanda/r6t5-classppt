/* 本地持久化：所有数据仅存于当前加载项 WebView，不上传。 */
(function (global) {
  'use strict';
  var PREFIX = 'r6t5:';

  global.R6Store = {
    get: function (key, fallback) {
      try {
        var raw = global.localStorage.getItem(PREFIX + key);
        if (raw === null || raw === undefined) return fallback;
        return JSON.parse(raw);
      } catch (e) {
        return fallback;
      }
    },
    set: function (key, value) {
      try {
        global.localStorage.setItem(PREFIX + key, JSON.stringify(value));
      } catch (e) { /* 存储满或被策略禁用时忽略 */ }
    }
  };
})(window);
