/* 离线思维导图：Markdown 缩进大纲 -> 自动布局 SVG；localStorage 持久化与 SVG 导出。 */
(function (global) {
  'use strict';

  var DEFAULT_TEXT =
    '# 课堂主题\n' +
    '- 重点一\n' +
    '  - 子要点\n' +
    '  - 子要点\n' +
    '- 重点二\n' +
    '  - 例子\n' +
    '- 重点三';

  function parseOutline(text) {
    var root = { label: '中心主题', children: [] };
    var stack = [{ node: root, indent: -1 }];
    var lines = String(text || '').split(/\r?\n/);

    lines.forEach(function (raw) {
      var expanded = raw.replace(/\t/g, '  ');
      var indent = expanded.match(/^ */)[0].length;
      var label = expanded.trim().replace(/^#{1,6}\s*/, '').replace(/^[-*+]\s+/, '').trim();
      if (!label) return;

      while (stack.length > 1 && indent <= stack[stack.length - 1].indent) stack.pop();
      var parent = stack[stack.length - 1].node;
      var node = { label: label, children: [] };
      parent.children.push(node);
      stack.push({ node: node, indent: indent });
    });
    return root;
  }

  function textWidth(label) {
    var w = 0;
    for (var i = 0; i < label.length; i++) {
      w += label.charCodeAt(i) > 255 ? 14 : 8;
    }
    return Math.min(Math.max(w + 22, 60), 210);
  }

  function measure(node, depth) {
    node.depth = depth;
    node.w = textWidth(node.label);
    node.h = 32;
    if (node.children.length) {
      var total = 0;
      node.children.forEach(function (c, i) {
        measure(c, depth + 1);
        total += c.subtreeH;
        if (i) total += 10;
      });
      node.subtreeH = Math.max(node.h, total);
    } else {
      node.subtreeH = node.h;
    }
  }

  function assign(node, yTop) {
    node.y = yTop + node.subtreeH / 2;
    node.x = 12 + node.depth * 220;
    if (node.children.length) {
      var total = node.children.reduce(function (sum, c, i) {
        return sum + c.subtreeH + (i ? 10 : 0);
      }, 0);
      var cursor = yTop + (node.subtreeH - total) / 2;
      node.children.forEach(function (c) {
        assign(c, cursor);
        cursor += c.subtreeH + 10;
      });
    }
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function renderSvg(root) {
    measure(root, 0);
    assign(root, 0);
    var maxDepth = 0, maxY = 0;
    (function walk(n) {
      maxDepth = Math.max(maxDepth, n.depth);
      maxY = Math.max(maxY, n.y + n.h / 2);
      n.children.forEach(walk);
    })(root);
    var width = 12 + (maxDepth + 1) * 220;
    var height = maxY + 16;

    var links = [];
    var nodes = [];
    (function draw(n) {
      n.children.forEach(function (c) {
        var x1 = n.x + n.w, y1 = n.y;
        var x2 = c.x, y2 = c.y;
        var mx = (x1 + x2) / 2;
        links.push('<path class="mm-link" d="M' + x1 + ',' + y1 + ' C' + mx + ',' + y1 + ' ' + mx + ',' + y2 + ' ' + x2 + ',' + y2 + '"/>');
        draw(c);
      });
      nodes.push(
        '<g>' +
          '<rect class="mm-node-rect" x="' + n.x + '" y="' + (n.y - n.h / 2) + '" width="' + n.w + '" height="' + n.h + '" rx="8"/>' +
          '<text class="mm-node-text" x="' + (n.x + 10) + '" y="' + (n.y + 4.5) + '">' + esc(truncate(n.label, n.w)) + '</text>' +
        '</g>'
      );
    })(root);

    return '<svg xmlns="http://www.w3.org/2000/svg" width="' + width + '" height="' + height + '" viewBox="0 0 ' + width + ' ' + height + '">' +
      links.join('') + nodes.join('') + '</svg>';
  }

  function truncate(label, w) {
    var maxChars = Math.floor((w - 20) / 13);
    if (label.length <= maxChars) return label;
    return label.slice(0, Math.max(1, maxChars - 1)) + '…';
  }

  function mount(root) {
    var saved = global.R6Store.get('mindmap', { text: DEFAULT_TEXT });
    var text = saved.text || DEFAULT_TEXT;

    root.innerHTML =
      '<div class="card">' +
        '<div class="mm-toolbar">' +
          '<button class="btn primary sm" id="mmSave">保存</button>' +
          '<button class="btn sm" id="mmSvg">导出 SVG</button>' +
          '<button class="btn sm" id="mmCopy">复制大纲</button>' +
          '<button class="btn sm danger" id="mmReset">恢复示例</button>' +
        '</div>' +
        '<div class="mm-grid">' +
          '<div>' +
            '<label class="field">大纲（用缩进表示层级，支持 - 列表或 # 标题）</label>' +
            '<textarea class="mm-outline" id="mmInput"></textarea>' +
          '</div>' +
          '<div>' +
            '<label class="field">预览</label>' +
            '<div class="mm-preview" id="mmPreview"></div>' +
          '</div>' +
        '</div>' +
        '<p class="hint">内容自动保存在本机；导出的 SVG 可插入课件或打印。</p>' +
      '</div>';

    var input = root.querySelector('#mmInput');
    var preview = root.querySelector('#mmPreview');
    input.value = text;
    var saveTimer = null;

    function refresh() {
      preview.innerHTML = renderSvg(parseOutline(input.value));
    }
    function persist() {
      global.R6Store.set('mindmap', { text: input.value });
    }

    input.addEventListener('input', function () {
      refresh();
      if (saveTimer) clearTimeout(saveTimer);
      saveTimer = setTimeout(persist, 400);
    });

    root.querySelector('#mmSave').onclick = function () {
      persist();
      flash(root.querySelector('#mmSave'), '已保存');
    };
    root.querySelector('#mmReset').onclick = function () {
      input.value = DEFAULT_TEXT;
      persist(); refresh();
    };
    root.querySelector('#mmCopy').onclick = function () {
      copyText(input.value, root.querySelector('#mmCopy'));
    };
    root.querySelector('#mmSvg').onclick = function () {
      var svg = preview.querySelector('svg');
      if (!svg) return;
      var clone = svg.cloneNode(true);
      clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
      var blob = new Blob(['<?xml version="1.0" encoding="UTF-8"?>\n' + new XMLSerializer().serializeToString(clone)],
        { type: 'image/svg+xml;charset=utf-8' });
      downloadBlob(blob, 'r6t5-mindmap.svg');
    };

    refresh();
    return function () { if (saveTimer) clearTimeout(saveTimer); };
  }

  function flash(btn, text) {
    var old = btn.textContent;
    btn.textContent = text;
    setTimeout(function () { btn.textContent = old; }, 1200);
  }

  function copyText(text, btn) {
    function ok() { flash(btn, '已复制'); }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(ok, function () { fallback(); });
    } else fallback();
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text; document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); ok(); } catch (e) {}
      document.body.removeChild(ta);
    }
  }

  function downloadBlob(blob, filename) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  global.R6Mindmap = { mount: mount };
})(window);
