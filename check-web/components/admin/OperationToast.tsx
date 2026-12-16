"use client";

import { cn } from "@/lib/utils";
import styles from "./OperationToast.module.css";

/** 操作结果提示条组件参数。 */
interface OperationToastProps {
  /** 要展示的提示文案。 */
  message: string;
  /** 提示类型："success" 显示绿色成功样式，"error" 显示红色失败样式。 */
  tone: "success" | "error";
}

/**
 * 渲染成功提示左侧的对勾图标。
 *
 * 参数：无。
 * 返回：18×18 的装饰性 <svg> 图标元素。
 */
function SuccessIcon() {
  return (
    <svg
      className={styles.icon}
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="m4.5 12.5 5 5 10-11" />
    </svg>
  );
}

/**
 * 渲染失败提示左侧的感叹号圆圈图标。
 *
 * 参数：无。
 * 返回：18×18 的装饰性 <svg> 图标元素。
 */
function ErrorIcon() {
  return (
    <svg
      className={styles.icon}
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7.5v5.5" />
      <path d="M12 16.5h.01" />
    </svg>
  );
}

/**
 * 页面顶部居中的操作结果提示条组件。
 *
 * 功能：根据 tone 展示成功或失败提示；成功使用 role="status" 与 aria-live="polite"，
 * 失败使用 role="alert" 与 aria-live="assertive"。
 * 参数：见 OperationToastProps（message、tone）。
 * 返回：固定定位的提示条 <div>，内部水平排列 [状态图标] + [提示文本]。
 */
export default function OperationToast({
  message,
  tone,
}: OperationToastProps) {
  const isError = tone === "error";

  return (
    /* 页面结构：外层固定定位条（.toast），内部左右排列图标与文案 */
    <div
      aria-atomic="true"
      aria-live={isError ? "assertive" : "polite"}
      className={cn(styles.toast, isError && styles.error)}
      role={isError ? "alert" : "status"}
    >
      {isError ? <ErrorIcon /> : <SuccessIcon />}
      <span>{message}</span>
    </div>
  );
}
