"use client";

import { useEffect, useState } from "react";
import TypewriterText from "@/components/TypewriterText";
import styles from "./TypingHeadline.module.css";

/**
 * 首页固定标题。
 *
 * 使用 `\n` 明确分成两行，确保换行位置不随浏览器宽度变化。
 * 标题不会循环播放，完整显示后保留在页面上。
 */
const HEADLINE = "我没有抄\n只是在致敬";

/**
 * 首页主标题组件。
 *
 * 普通情况下使用打字机组件逐字显示标题。
 * 如果用户开启了系统的“减少动态效果”，则直接显示完整标题。
 */
export default function TypingHeadline() {
  /*
   * 保存用户是否启用了“减少动态效果”。
   * 初始值为 false，组件挂载后再读取浏览器和操作系统的真实设置。
   */
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    /*
     * matchMedia 用来查询系统偏好。
     * reduce 表示用户希望减少动画，例如部分用户会有晕动症。
     */
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    // 读取当前系统设置，并同步到 React 状态。
    const updatePreference = () => {
      setPrefersReducedMotion(mediaQuery.matches);
    };

    // 组件首次挂载时立即执行一次，避免使用过期的默认值。
    updatePreference();

    /*
     * 监听系统设置变化。
     * 用户在使用过程中切换“减少动态效果”时，页面也能实时响应。
     */
    mediaQuery.addEventListener("change", updatePreference);

    // 组件卸载时移除监听，避免遗留事件和内存泄漏。
    return () => {
      mediaQuery.removeEventListener("change", updatePreference);
    };
  }, []);

  return (
    <div
      className={styles.headline}
      /* 使用 ARIA 将普通 div 标记为一级标题。 */
      role="heading"
      aria-level={1}
      /* 屏幕阅读器直接朗读完整标题，不朗读逐字变化的动画内容。 */
      aria-label="我没有抄，只是在致敬"
    >
      {/*
       * 动画文本会不断变化，如果让读屏软件读取会产生大量重复内容。
       * 因此将内部文字隐藏，由外层 aria-label 提供完整信息。
       */}
      <div aria-hidden="true">
        {prefersReducedMotion ? (
          /* 减少动态效果时直接展示完整标题。 */
          <span className={styles.staticText}>
            我没有抄
            <br />
            只是在致敬
            <span className={styles.staticCursor}>▌</span>
          </span>
        ) : (
          <TypewriterText
            /* 控制外层容器的显示方式和换行行为。 */
            className={styles.typewriter}
            /* 只传入一个完整字符串，两个句子之间用换行符分隔。 */
            strings={[HEADLINE]}
            /* 使用实心矩形作为打字机光标。 */
            cursor="▌"
            /* 本项目不会循环删除文字，但保留参数用于统一组件配置。 */
            deleteSpeed={30}
            /* 每个字符间隔约 120 毫秒，接近设计稿要求的阅读速度。 */
            delay={120}
          />
        )}
      </div>
    </div>
  );
}
