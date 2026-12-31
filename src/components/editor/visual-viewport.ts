export type ViewportMetrics = {
  layoutHeight: number;
  visualHeight: number;
  offsetTop: number;
  keyboardOpenPreviously: boolean;
};

export function computeKeyboardInset(metrics: ViewportMetrics): number {
  const raw = metrics.layoutHeight - metrics.visualHeight - metrics.offsetTop;
  if (raw < 0) {
    return 0;
  }
  // Safari iOS puede dejar un offsetTop residual al cerrar el teclado.
  if (!metrics.keyboardOpenPreviously && metrics.offsetTop > 0 && raw < 24) {
    return 0;
  }
  if (metrics.offsetTop > 0 && metrics.visualHeight + metrics.offsetTop >= metrics.layoutHeight - 2) {
    return 0;
  }
  return Math.max(0, Math.round(raw));
}

export function readViewportMetrics(
  win: Pick<Window, "innerHeight" | "visualViewport">,
  keyboardOpenPreviously: boolean,
): ViewportMetrics {
  const visual = win.visualViewport;
  return {
    layoutHeight: win.innerHeight,
    visualHeight: visual?.height ?? win.innerHeight,
    offsetTop: visual?.offsetTop ?? 0,
    keyboardOpenPreviously,
  };
}
