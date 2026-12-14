"use client";

import { useEffect, useRef, type RefObject } from "react";

/** 匹配弹窗内所有可通过键盘聚焦的原生交互元素及自定义 tabindex 元素的选择器。 */
const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
].join(",");

/**
 * 模态弹窗焦点与背景滚动管理 Hook。
 *
 * 功能：挂载时记录原聚焦元素、将焦点移入弹窗并锁定 body 滚动；监听键盘事件实现 Tab 焦点在弹窗内循环、
 * 将 Esc 交给调用方处理；卸载时解除监听、恢复滚动并将焦点归还原触发元素。
 *
 * @param containerRef 弹窗外层容器 ref，用于限定 Tab 焦点循环范围。
 * @param initialFocusRef 弹窗打开时优先聚焦的子元素 ref；传 null 时聚焦容器本身。
 * @param onEscape 按下 Esc 键时触发的回调。
 * @returns 无返回值（通过 React 副作用生效）。
 */
export function useDialogFocus(
  containerRef: RefObject<HTMLElement | null>,
  initialFocusRef: RefObject<HTMLElement | null> | null,
  onEscape: () => void,
) {
  // 用 ref 持有最新 onEscape，避免调用方内联函数变动导致主 effect 重跑并重置焦点。
  const onEscapeRef = useRef(onEscape);

  useEffect(() => {
    onEscapeRef.current = onEscape;
  }, [onEscape]);

  useEffect(() => {
    const container = containerRef.current;

    if (!container) {
      return;
    }

    // 记录打开前的聚焦元素，弹窗卸载时归还焦点。
    const previouslyFocused =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    const initialTarget = initialFocusRef?.current ?? container;

    initialTarget.focus({ preventScroll: true });

    // 锁定背景滚动，卸载时恢复原 overflow。
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    /**
     * 查询当前弹窗内所有可见且可聚焦的子元素。
     * 参数：无；返回：按 DOM 顺序排列的 HTMLElement 数组。
     */
    const getFocusableElements = () =>
      Array.from(
        container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
      ).filter(
        (element) =>
          element.getAttribute("aria-hidden") !== "true" &&
          element.offsetParent !== null,
      );

    /**
     * 全局键盘捕获回调：拦截 Esc 转交 onEscape，拦截 Tab/Shift+Tab 实现焦点在弹窗内首尾循环。
     * @param event 原生键盘事件对象。
     */
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        onEscapeRef.current();
        return;
      }

      if (event.key !== "Tab") {
        return;
      }

      const focusableElements = getFocusableElements();

      if (focusableElements.length === 0) {
        event.preventDefault();
        container.focus();
        return;
      }

      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];
      const activeElement =
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null;

      // 刚打开时焦点在弹窗容器上（不在子控件列表里），首次 Tab/Shift+Tab 切到首/尾控件。
      if (!activeElement || !focusableElements.includes(activeElement)) {
        event.preventDefault();
        (event.shiftKey ? lastElement : firstElement).focus();
        return;
      }

      // 首尾循环，防止 Tab 逃出弹窗。
      if (event.shiftKey && activeElement === firstElement) {
        event.preventDefault();
        lastElement.focus();
      } else if (!event.shiftKey && activeElement === lastElement) {
        event.preventDefault();
        firstElement.focus();
      }
    };

    // 捕获阶段监听，确保 Esc/Tab 拦截优先于弹窗内部子控件。
    document.addEventListener("keydown", handleKeyDown, true);

    return () => {
      document.removeEventListener("keydown", handleKeyDown, true);
      document.body.style.overflow = previousOverflow;

      // 归还前检查 isConnected，防止触发按钮已随删除行一起被移除。
      if (previouslyFocused?.isConnected) {
        previouslyFocused.focus({ preventScroll: true });
      }
    };
  }, [containerRef, initialFocusRef]);
}
