"use client";

import { useRef } from "react";
import { useDialogFocus } from "@/components/admin/useDialogFocus";
import type { AdminUser } from "@/components/admin/user-data";
import styles from "./DeleteUserDialog.module.css";

/** 删除确认弹窗组件参数。 */
interface DeleteUserDialogProps {
  /** 待删除的目标用户对象，用于在正文中展示用户名。 */
  user: AdminUser;
  /** 取消删除回调：点击“取消”、点击遮罩或按 Esc 时触发。 */
  onCancel: () => void;
  /** 确认删除回调：点击“确认删除”按钮时触发。 */
  onConfirm: () => void;
}

/**
 * 删除用户二次确认弹窗组件（使用 alertdialog 语义）。
 *
 * 功能：展示待删除用户名与移除提示，并管理弹窗打开时的焦点循环与 Esc 关闭。
 * 参数：见 DeleteUserDialogProps（user、onCancel、onConfirm）。
 * 返回：全屏半透明遮罩与居中确认弹窗 JSX。
 */
export default function DeleteUserDialog({
  user,
  onCancel,
  onConfirm,
}: DeleteUserDialogProps) {
  const dialogRef = useRef<HTMLDivElement>(null);

  // 打开后聚焦弹窗容器而非“确认删除”按钮，防止误按 Enter 直接删除。
  useDialogFocus(dialogRef, null, onCancel);

  return (
    /* 页面结构：外层全屏遮罩（.overlay）包裹居中白色弹窗（.dialog） */
    <div
      className={styles.overlay}
      /* 仅点击遮罩本身时取消，点击弹窗内容不关闭 */
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onCancel();
        }
      }}
    >
      {/* 弹窗主体：自上而下依次为 [标题] -> [确认删除正文] -> [辅助说明] -> [底部按钮区] */}
      <div
        aria-describedby="delete-user-message delete-user-description"
        aria-labelledby="delete-user-title"
        aria-modal="true"
        className={styles.dialog}
        ref={dialogRef}
        role="alertdialog"
        tabIndex={-1}
      >
        <h2 className={styles.title} id="delete-user-title">
          删除用户
        </h2>
        <p className={styles.body} id="delete-user-message">
          是否确认删除「{user.name}」？
        </p>
        <p className={styles.hint} id="delete-user-description">
          删除后，该用户将从当前列表移除。
        </p>

        {/* 底部操作区：右对齐的“取消”和“确认删除”两个按钮 */}
        <div className={styles.footer}>
          <button
            className={styles.cancelButton}
            onClick={onCancel}
            type="button"
          >
            取消
          </button>
          <button
            className={styles.confirmButton}
            onClick={onConfirm}
            type="button"
          >
            确认删除
          </button>
        </div>
      </div>
    </div>
  );
}
