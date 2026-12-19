/* 课堂活动：随机点名 + 倒计时（纯本地，无网络、无学生端）。 */
(function (global) {
  'use strict';

  function splitNames(text) {
    return String(text || '')
      .split(/[\n,，、;；]+/)
      .map(function (s) { return s.trim(); })
      .filter(Boolean);
  }

  function mount(root) {
    var destroyFns = [];
    var mode = 'pick';

    root.innerHTML =
      '<div class="seg" style="margin-bottom:12px">' +
        '<button id="segPick" class="on">随机点名</button>' +
        '<button id="segTimer">倒计时</button>' +
      '</div>' +
      '<div id="actBody"></div>';

    var body = root.querySelector('#actBody');
    var segPick = root.querySelector('#segPick');
    var segTimer = root.querySelector('#segTimer');

    function switchMode(next) {
      mode = next;
      segPick.className = next === 'pick' ? 'on' : '';
      segTimer.className = next === 'timer' ? 'on' : '';
      destroyFns.forEach(function (fn) { try { fn(); } catch (e) {} });
      destroyFns = [];
      body.innerHTML = '';
      if (next === 'pick') destroyFns.push(renderPick(body));
      else destroyFns.push(renderTimer(body));
    }

    segPick.onclick = function () { switchMode('pick'); };
    segTimer.onclick = function () { switchMode('timer'); };
    switchMode('pick');

    return {
      destroy: function () {
        destroyFns.forEach(function (fn) { try { fn(); } catch (e) {} });
      }
    };
  }

  function renderPick(el) {
    var saved = global.R6Store.get('rollcall', { names: '', picked: [], noRepeat: true });
    var timer = null;
    var rolling = false;
    var current = '';

    el.innerHTML =
      '<div class="name-stage">' +
        '<div class="name-display" id="rcDisplay">准备就绪</div>' +
        '<div class="name-meta" id="rcMeta">请先在下方填写名单</div>' +
      '</div>' +
      '<div class="row" style="justify-content:center;margin-bottom:12px">' +
        '<button class="btn primary" id="rcStart">开始</button>' +
        '<button class="btn" id="rcReset">重置抽取记录</button>' +
      '</div>' +
      '<div class="card">' +
        '<h2>名单（换行 / 逗号 / 顿号分隔）</h2>' +
        '<textarea id="rcNames" placeholder="张三&#10;李四&#10;王五">' + escapeHtml(saved.names || '') + '</textarea>' +
        '<div class="row">' +
          '<label class="row" style="gap:6px;margin:0"><input type="checkbox" id="rcNoRepeat" ' + (saved.noRepeat !== false ? 'checked' : '') + ' style="width:auto" /> 不重复抽取</label>' +
          '<span class="hint" id="rcCount"></span>' +
        '</div>' +
      '</div>' +
      '<div class="card">' +
        '<h2>已抽中</h2>' +
        '<div class="chips" id="rcPicked"></div>' +
        '<div class="history" id="rcHistory" style="margin-top:8px"></div>' +
      '</div>';

    var display = el.querySelector('#rcDisplay');
    var meta = el.querySelector('#rcMeta');
    var startBtn = el.querySelector('#rcStart');
    var resetBtn = el.querySelector('#rcReset');
    var namesInput = el.querySelector('#rcNames');
    var noRepeat = el.querySelector('#rcNoRepeat');
    var count = el.querySelector('#rcCount');
    var pickedBox = el.querySelector('#rcPicked');
    var historyBox = el.querySelector('#rcHistory');

    var picked = Array.isArray(saved.picked) ? saved.picked : [];

    function persist() {
      global.R6Store.set('rollcall', {
        names: namesInput.value,
        picked: picked,
        noRepeat: noRepeat.checked
      });
    }

    function availableNames() {
      var all = splitNames(namesInput.value);
      if (!noRepeat.checked) return all;
      return all.filter(function (n) { return picked.indexOf(n) === -1; });
    }

    function renderPicked() {
      pickedBox.innerHTML = picked.length
        ? picked.map(function (n, i) {
            return '<span class="chip done">' + (i + 1) + '. ' + escapeHtml(n) + '</span>';
          }).join('')
        : '<span class="hint">暂无记录</span>';
      historyBox.innerHTML = picked.length
        ? '最近：<b>' + escapeHtml(picked[picked.length - 1]) + '</b>'
        : '';
      var all = splitNames(namesInput.value);
      count.textContent = '共 ' + all.length + ' 人，剩余 ' + availableNames().length + ' 人';
    }

    function stopRoll() {
      if (timer) { clearInterval(timer); timer = null; }
      rolling = false;
      startBtn.textContent = '开始';
      if (current) {
        if (picked.indexOf(current) === -1) picked.push(current);
        display.textContent = current;
        persist();
        renderPicked();
      }
    }

    startBtn.onclick = function () {
      var pool = availableNames();
      if (!rolling) {
        if (!pool.length) {
          meta.textContent = noRepeat.checked ? '所有人都已抽过，可重置记录。' : '名单为空，请先填写。';
          return;
        }
        rolling = true;
        startBtn.textContent = '停止';
        meta.textContent = '抽取中…再次点击停止';
        timer = setInterval(function () {
          var p = availableNames();
          if (!p.length) { stopRoll(); return; }
          current = p[Math.floor(Math.random() * p.length)];
          display.textContent = current;
        }, 70);
      } else {
        stopRoll();
      }
    };

    resetBtn.onclick = function () {
      if (rolling) stopRoll();
      picked = [];
      current = '';
      display.textContent = '准备就绪';
      meta.textContent = '记录已重置';
      persist();
      renderPicked();
    };

    namesInput.addEventListener('input', function () {
      persist();
      renderPicked();
    });
    noRepeat.onchange = function () { persist(); renderPicked(); };

    renderPicked();

    return function () { if (timer) clearInterval(timer); };
  }

  function renderTimer(el) {
    var total = 300, remain = 300, timer = null, running = false;

    el.innerHTML =
      '<div class="card">' +
        '<div class="timer-display" id="tmDisplay">05:00</div>' +
        '<div class="timer-inputs">' +
          '<input type="number" id="tmMin" min="0" max="180" value="5" aria-label="分钟" /> 分' +
          '<input type="number" id="tmSec" min="0" max="59" value="0" aria-label="秒" /> 秒' +
        '</div>' +
        '<div class="row" style="justify-content:center;margin-top:12px">' +
          '<button class="btn primary" id="tmStart">开始</button>' +
          '<button class="btn" id="tmReset">重置</button>' +
        '</div>' +
        '<p class="hint" style="text-align:center">结束时播放提示音（需先点击过开始以获得浏览器音频权限）。</p>' +
      '</div>';

    var display = el.querySelector('#tmDisplay');
    var minInput = el.querySelector('#tmMin');
    var secInput = el.querySelector('#tmSec');
    var startBtn = el.querySelector('#tmStart');
    var resetBtn = el.querySelector('#tmReset');

    function fmt(s) {
      var m = Math.floor(s / 60), r = s % 60;
      return (m < 10 ? '0' : '') + m + ':' + (r < 10 ? '0' : '') + r;
    }
    function syncInputsToTotal() {
      var m = parseInt(minInput.value, 10) || 0;
      var s = parseInt(secInput.value, 10) || 0;
      total = Math.max(0, m * 60 + s);
      remain = total;
      display.textContent = fmt(remain);
    }
    function beep() {
      try {
        var Ctx = global.AudioContext || global.webkitAudioContext;
        if (!Ctx) return;
        var ctx = new Ctx();
        var osc = ctx.createOscillator();
        var gain = ctx.createGain();
        osc.connect(gain); gain.connect(ctx.destination);
        osc.frequency.value = 880; gain.gain.value = 0.2;
        osc.start();
        setTimeout(function () { osc.stop(); ctx.close(); }, 800);
      } catch (e) {}
    }
    function tick() {
      remain -= 1;
      if (remain <= 0) {
        remain = 0;
        display.textContent = '00:00';
        clearInterval(timer); timer = null; running = false;
        startBtn.textContent = '开始';
        beep();
        return;
      }
      display.textContent = fmt(remain);
    }

    startBtn.onclick = function () {
      if (running) {
        clearInterval(timer); timer = null; running = false;
        startBtn.textContent = '继续';
        return;
      }
      if (!timer && remain <= 0) syncInputsToTotal();
      if (remain <= 0) return;
      running = true;
      startBtn.textContent = '暂停';
      timer = setInterval(tick, 1000);
    };
    resetBtn.onclick = function () {
      if (timer) clearInterval(timer);
      timer = null; running = false;
      startBtn.textContent = '开始';
      syncInputsToTotal();
    };
    [minInput, secInput].forEach(function (i) {
      i.addEventListener('change', function () {
        if (!running) syncInputsToTotal();
      });
    });
    display.textContent = fmt(remain);

    return function () { if (timer) clearInterval(timer); };
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  global.R6Activities = { mount: mount };
})(window);
