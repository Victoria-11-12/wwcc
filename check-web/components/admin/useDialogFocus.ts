"use client";

import { useEffect, useRef, type RefObject } from "react";

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
].join(",");

/**
 * 模态弹窗焦点与滚动管理：
 * 打开时移入焦点并锁定 body 滚动，限制 Tab 在弹窗内循环，Esc 交给调用方处理，卸载时恢复滚动和原焦点。
 *
 * @param containerRef 弹窗容器，焦点循环边界
 * @param initialFocusRef 打开时优先聚焦的控件；传 null 时聚焦弹窗容器本身
 * @param onEscape 按下 Esc 时的回调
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

    // 按 Tab 时动态查询可见可聚焦控件，兼容弹窗内条件渲染的下拉或报错节点。
    const getFocusableElements = () =>
      Array.from(
        container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
      ).filter(
        (element) =>
          element.getAttribute("aria-hidden") !== "true" &&
          element.offsetParent !== null,
      );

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
