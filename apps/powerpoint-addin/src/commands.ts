/// <reference types="office-js" />
// 共享 Ribbon 配置（Vite 可直接编译 TS 源码）。
import { R6T5_GROUPS, R6T5_TAB } from '../../../packages/shared/src/index';

/**
 * Office Web 加载项无法在 manifest 中静态写 enabled=false，
 * 需在 FunctionFile 加载后通过 requestUpdate 下发禁用态。
 */
async function applyDisabledState() {
  const groups = R6T5_GROUPS.map((group) => ({
    id: group.id,
    controls: group.buttons
      .filter((b) => !b.enabled)
      .map((b) => ({ id: b.id, enabled: false })),
  })).filter((g) => g.controls.length > 0);

  if (groups.length === 0) return;

  try {
    await Office.ribbon.requestUpdate({
      tabs: [
        {
          id: R6T5_TAB.id,
          groups,
        },
      ],
    });
  } catch (error) {
    console.warn('[R6T5] requestUpdate disabled state failed:', error);
  }
}

/**
 * “放映”按钮动作。
 * PowerPoint Office.js 对启动幻灯片放映的 API 支持有限，M0 需在 Office 2021 实测；
 * 若不可用，则提示教师使用 F5 原生放映，或后续由 Windows 本地助手/VSTO 增强。
 */
function startNativeSlideShow(event: Office.AddinCommands.Event) {
  console.log('[R6T5] slideshow requested; Office.js run API to be verified in M0.');
  // TODO(M0): 若宿主提供放映接口则调用；否则降级为 F5 提示。
  event.completed();
}

Office.onReady(() => {
  void applyDisabledState();
  (window as unknown as { r6t5SlideShow: typeof startNativeSlideShow }).r6t5SlideShow =
    startNativeSlideShow;
});
