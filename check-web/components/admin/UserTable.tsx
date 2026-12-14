"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import type { AdminUser } from "@/components/admin/user-data";
import styles from "./UserTable.module.css";

/**
 * 渲染分页“上一页/下一页”按钮使用的左右箭头图标。
 *
 * @param props.direction 箭头方向："left" 向左（上一页），"right" 向右（下一页）。
 * @returns 16×16 的装饰性 <svg> 图标元素。
 */
function Chevron({ direction }: { direction: "left" | "right" }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d={direction === "left" ? "m14 6-6 6 6 6" : "m10 6 6 6-6 6"} />
    </svg>
  );
}

/** 行内用户名输入框组件参数。 */
interface EditableUsernameProps {
  /** 进入编辑状态时的原用户名初始值。 */
  initialValue: string;
  /** 保存编辑时的回调，传入当前输入框内的文本。 */
  onCommit: (value: string) => void;
  /** 取消编辑（按 Esc）时的回调。 */
  onCancel: () => void;
}

/**
 * 表格行内用户名编辑器组件。
 *
 * 功能：挂载时自动聚焦并将光标移至文本末尾；支持按 Enter 或失焦保存、按 Esc 取消。
 * 参数：见 EditableUsernameProps（initialValue、onCommit、onCancel）。
 * 返回：无边框透明背景的行内 <input> 输入框元素。
 */
function EditableUsername({
  initialValue,
  onCommit,
  onCancel,
}: EditableUsernameProps) {
  const [value, setValue] = useState(initialValue);
  const inputRef = useRef<HTMLInputElement>(null);
  // Enter/Esc 会卸载输入框并触发 blur，加锁保证一次编辑只回调一次。
  const finishedRef = useRef(false);

  useEffect(() => {
    const input = inputRef.current;

    if (!input) {
      return;
    }

    input.focus({ preventScroll: true });
    input.setSelectionRange(input.value.length, input.value.length);
  }, []);

  /**
   * 结束本次行内编辑（单次生效，防重复触发）。
   * @param commit true 表示提交保存，false 表示放弃修改并取消。
   */
  const finish = (commit: boolean) => {
    if (finishedRef.current) {
      return;
    }

    finishedRef.current = true;

    if (commit) {
      onCommit(value);
    } else {
      onCancel();
    }
  };

  return (
    <input
      aria-label="修改用户名"
      className={styles.nameInput}
      maxLength={32}
      onBlur={() => finish(true)}
      onChange={(event) => setValue(event.target.value)}
      onKeyDown={(event) => {
        if (event.key === "Enter") {
          event.preventDefault();
          finish(true);
        } else if (event.key === "Escape") {
          event.preventDefault();
          finish(false);
        }
      }}
      ref={inputRef}
      spellCheck={false}
      type="text"
      value={value}
    />
  );
}

/** 用户列表表格组件参数。 */
interface UserTableProps {
  /** 当前页需要展示的用户列表。 */
  users: AdminUser[];
  /** 筛选后的用户总数，用于控制是否渲染底部分页栏。 */
  totalCount: number;
  /** 正在进行行内改名的用户 id；无行处于编辑态时为 null。 */
  editingId: number | null;
  /** 当前页码（从 1 开始）。 */
  page: number;
  /** 总页数（至少为 1）。 */
  totalPages: number;
  /** 点击某行“编辑”按钮时触发，传入该用户 id。 */
  onStartEdit: (id: number) => void;
  /** 行内编辑按 Esc 取消时触发。 */
  onCancelEdit: () => void;
  /** 行内编辑保存时触发，传入用户 id 与新用户名文本。 */
  onCommitEdit: (id: number, name: string) => void;
  /** 点击某行“删除”按钮时触发，传入用户对象与触发按钮节点（用于取消弹窗时归还焦点）。 */
  onDeleteClick: (user: AdminUser, trigger: HTMLButtonElement) => void;
  /** 点击上一页、页码或下一页时触发，传入目标页码。 */
  onPageChange: (page: number) => void;
}

/**
 * 用户列表表格与分页栏组件。
 *
 * 功能：按 7 列固定宽度渲染当前页用户数据，支持无匹配结果时的空状态、单行用户名行内编辑及分页切换。
 * 参数：见 UserTableProps。
 * 返回：外层纵向 Flex 容器，上方为数据表格 <table>，底部右侧为分页导航 <nav>。
 */
export default function UserTable({
  users,
  totalCount,
  editingId,
  page,
  totalPages,
  onStartEdit,
  onCancelEdit,
  onCommitEdit,
  onDeleteClick,
  onPageChange,
}: UserTableProps) {
  const pages = Array.from({ length: totalPages }, (_, index) => index + 1);

  return (
    /* 页面结构：外层纵向容器（.tableArea）= 上方 7 列用户表（<table>）+ 底部右侧分页栏（<nav>） */
    <div className={styles.tableArea}>
      {/* 上半部分：数据表格，7 列依次为 [装饰方框 | 序号 | 用户信息(头像+名称) | 角色 | 邮箱 | 注册时间 | 操作] */}
      <table className={styles.table} aria-label="用户列表">
        <colgroup>
          <col className={styles.colCheck} />
          <col className={styles.colIndex} />
          <col className={styles.colInfo} />
          <col className={styles.colRole} />
          <col className={styles.colEmail} />
          <col className={styles.colDate} />
          <col className={styles.colAction} />
        </colgroup>

        <thead>
          <tr className={styles.headRow}>
            {/* 仅作视觉占位，非复选框，不参与选择或键盘聚焦 */}
            <th className={styles.checkHead} scope="col">
              <span
                className={styles.decorCheckbox}
                aria-hidden="true"
                role="presentation"
              />
            </th>
            <th aria-label="序号" className={styles.headCell} scope="col" />
            <th className={styles.headCell} scope="col">
              用户信息
            </th>
            <th className={styles.headCell} scope="col">
              角色
            </th>
            <th className={styles.headCell} scope="col">
              邮箱
            </th>
            <th className={styles.headCell} scope="col">
              注册时间
            </th>
            <th className={cn(styles.headCell, styles.actionHead)} scope="col">
              操作
            </th>
          </tr>
        </thead>

        {/* 表体：无数据时渲染跨 7 列空状态提示；有数据时逐行渲染用户数据与编辑/删除操作按钮 */}
        <tbody>
          {users.length === 0 ? (
            <tr>
              <td className={styles.emptyCell} colSpan={7}>
                <div className={styles.emptyState}>
                  <p className={styles.emptyTitle}>未找到匹配的用户</p>
                  <p className={styles.emptyHint}>
                    请尝试其他用户名或邮箱关键词
                  </p>
                </div>
              </td>
            </tr>
          ) : (
            users.map((user) => (
              // 序号与头像数字直接绑定 user.id，删除行后其余行不重新编号
              <tr className={styles.row} key={user.id}>
                <td className={styles.checkCell}>
                  <span
                    className={styles.decorCheckbox}
                    aria-hidden="true"
                    role="presentation"
                  />
                </td>
                <td className={styles.indexCell}>{user.id}</td>
                <td className={styles.infoCell}>
                  <span className={styles.avatar} aria-hidden="true">
                    {user.id}
                  </span>
                  {editingId === user.id ? (
                    <EditableUsername
                      initialValue={user.name}
                      onCancel={onCancelEdit}
                      onCommit={(value) => onCommitEdit(user.id, value)}
                    />
                  ) : (
                    <span className={styles.userName}>{user.name}</span>
                  )}
                </td>
                <td className={styles.cell}>{user.role}</td>
                <td className={styles.cell}>{user.email}</td>
                <td className={styles.cell}>{user.createdAt}</td>
                <td className={styles.actionCell}>
                  <div className={styles.actions}>
                    <button
                      className={styles.rowButton}
                      onClick={() => onStartEdit(user.id)}
                      type="button"
                    >
                      编辑
                    </button>
                    <button
                      className={styles.rowButton}
                      onClick={(event) =>
                        onDeleteClick(user, event.currentTarget)
                      }
                      type="button"
                    >
                      删除
                    </button>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      {/* 下半部分：有数据时显示分页栏，依次为 [上一页按钮] + [页码按钮列表] + [下一页按钮] */}
      {totalCount > 0 ? (
        <nav className={styles.pagination} aria-label="用户列表分页">
          <button
            aria-label="上一页"
            className={styles.pageButton}
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
            type="button"
          >
            <Chevron direction="left" />
          </button>

          {pages.map((pageNumber) => (
            <button
              aria-current={pageNumber === page ? "page" : undefined}
              aria-label={`第 ${pageNumber} 页`}
              className={cn(
                styles.pageButton,
                pageNumber === page && styles.pageButtonActive,
              )}
              key={pageNumber}
              onClick={() => onPageChange(pageNumber)}
              type="button"
            >
              {pageNumber}
            </button>
          ))}

          <button
            aria-label="下一页"
            className={styles.pageButton}
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
            type="button"
          >
            <Chevron direction="right" />
          </button>
        </nav>
      ) : null}
    </div>
  );
}
