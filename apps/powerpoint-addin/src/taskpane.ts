/// <reference types="office-js" />

const PANELS: Record<string, { title: string; tag: string; desc: string }> = {
  activities: {
    title: '课堂活动',
    tag: '单机 · 无需网络',
    desc: '随机点名、计时器、转盘、分组、抢答计时与本地计分等组件将在 M1 实现。',
  },
  mindmap: {
    title: '思维导图',
    tag: '离线编辑',
    desc: '离线思维导图编辑器将在此接入，支持本地保存、导出图片与回写幻灯片。',
  },
  web: {
    title: '插入网页',
    tag: '需要联网',
    desc: '后续在此输入网址并通过内嵌 WebView 打开教学网页。',
  },
  about: {
    title: '关于 R6T5',
    tag: 'v0.1.0 (M0)',
    desc: 'R6T5 备课授课助手 · PowerPoint Web 加载项骨架，目标 Office 2021（16.0）。',
  },
  'coming-soon': {
    title: '即将推出',
    tag: '暂未开放',
    desc: '该功能将在后续版本提供。',
  },
};

function render() {
  const panelId = new URLSearchParams(window.location.search).get('panel') ?? 'activities';
  const panel = PANELS[panelId] ?? PANELS['coming-soon'];

  document.getElementById('panelTitle')!.textContent = panel.title;
  document.getElementById('panelId')!.textContent = panelId;
  document.getElementById('panelBody')!.innerHTML = `
    <div class="r6t5-card">
      <span class="r6t5-tag">${panel.tag}</span>
      <h2>${panel.title}</h2>
      <p>${panel.desc}</p>
    </div>
    <div class="r6t5-card">
      <h2>M0 验证清单</h2>
      <p>1. 清单可通过 office-addin-manifest 校验并侧载；<br/>
      2. Ribbon 禁用态由 FunctionFile 成功下发；<br/>
      3. 原生放映启动方式与放映事件能力确认。</p>
    </div>`;
}

Office.onReady(() => {
  render();
});
