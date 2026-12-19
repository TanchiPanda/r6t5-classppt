/**
 * R6T5 备课助手 Ribbon 的单一配置源。
 *
 * WPS 端的 ribbon.xml 为静态 XML，需要与本文件保持一致；
 * PowerPoint 端可在运行时读取本配置，通过 Office.ribbon.requestUpdate 控制禁用态。
 *
 * enabled = false 对应产品文档中的“括号按钮”（灰色不可点）。
 */

export type R6T5PanelId =
  | 'activities'
  | 'mindmap'
  | 'web'
  | 'about'
  | 'coming-soon';

export type R6T5ActionId = 'slideshow';

export interface R6T5Button {
  /** 与 ribbon.xml / manifest 中控件 id 一致 */
  id: string;
  label: string;
  enabled: boolean;
  /** 点击后打开的任务窗格面板 */
  panel?: R6T5PanelId;
  /** 点击后执行的宿主动作 */
  action?: R6T5ActionId;
  /** 禁用或功能说明（tooltip） */
  hint?: string;
}

export interface R6T5Group {
  id: string;
  label: string;
  buttons: R6T5Button[];
}

export const R6T5_TAB = {
  id: 'r6t5Tab',
  label: 'R6T5 备课助手',
} as const;

export const R6T5_GROUPS: R6T5Group[] = [
  {
    id: 'grpAccount',
    label: '账号与云',
    buttons: [
      { id: 'btnLogin', label: '未登录', enabled: false, hint: '登录将在 Logto 服务准备完成后接入' },
      { id: 'btnCloud', label: 'R6T5 Cloud', enabled: false, hint: '云端同步后续版本开放' },
    ],
  },
  {
    id: 'grpInsert',
    label: '插入工具',
    buttons: [
      { id: 'btnActivities', label: '课堂活动', enabled: true, panel: 'activities' },
      { id: 'btnMindmap', label: '思维导图', enabled: true, panel: 'mindmap' },
      { id: 'btnWeb', label: '插入网页', enabled: true, panel: 'web' },
    ],
  },
  {
    id: 'grpInteract',
    label: '课堂互动',
    buttons: [
      { id: 'btnQuiz', label: '随堂小测', enabled: false, panel: 'coming-soon', hint: '云端互动后续开放' },
      { id: 'btnQr', label: '二维码互动', enabled: false, panel: 'coming-soon', hint: '扫码互动后续开放' },
    ],
  },
  {
    id: 'grpTeach',
    label: '授课控制',
    buttons: [
      { id: 'btnSlideshow', label: '放映', enabled: true, action: 'slideshow' },
      { id: 'btnPresenterView', label: '演讲者视图', enabled: false, hint: '后续版本适配' },
      { id: 'btnCast', label: '传屏放映', enabled: false, hint: '后续版本适配' },
      { id: 'btnStartClass', label: '开始上课', enabled: false, hint: '未来接入上课内核，本期不开发；不影响放映工具栏' },
      { id: 'btnRehearse', label: '课堂排练', enabled: false, hint: '后续版本适配' },
    ],
  },
  {
    id: 'grpHelp',
    label: '帮助',
    buttons: [
      { id: 'btnAbout', label: '关于', enabled: true, panel: 'about' },
      { id: 'btnTutorial', label: '教程', enabled: false, hint: '教程内容完成后开放' },
    ],
  },
];

export function findButton(id: string): R6T5Button | undefined {
  for (const group of R6T5_GROUPS) {
    const hit = group.buttons.find((b) => b.id === id);
    if (hit) return hit;
  }
  return undefined;
}
