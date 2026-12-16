"use client";

import { useEffect, useId, useRef } from "react";
import { cn } from "@/lib/utils";
import type { AdminUser } from "@/components/admin/user-data";
import styles from "./UserSearch.module.css";

/**
 * 渲染搜索框右侧的放大镜图标。
 *
 * 参数：无。
 * 返回：20×20 的装饰性 <svg> 图标元素。
 */
function SearchIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.2-3.2" />
    </svg>
  );
}

/** 用户搜索组件参数。 */
interface UserSearchProps {
  /** 搜索输入框当前的实时文本。 */
  query: string;
  /** 根据当前输入匹配到的建议用户列表。 */
  suggestions: AdminUser[];
  /** 当前高亮的建议项下标；-1 表示暂无高亮项。 */
  activeIndex: number;
  /** 建议浮层是否处于打开请求状态。 */
  open: boolean;
  /** 输入框文本变化时的回调，传入最新输入值。 */
  onChange: (value: string) => void;
  /** 确认执行筛选时的回调（点击建议、点击放大镜或按 Enter 触发），传入最终筛选词。 */
  onApply: (value: string) => void;
  /** 切换建议浮层展开/收起状态的回调。 */
  onOpenChange: (open: boolean) => void;
  /** 更新当前高亮建议项下标的回调。 */
  onActiveIndexChange: (index: number) => void;
}

/**
 * 受控用户搜索框与建议浮层组件（combobox + listbox）。
 *
 * 功能：提供用户名/邮箱关键词输入、下拉建议展示、键盘方向键选择、Enter 触发筛选及点击外部收起。
 * 参数：见 UserSearchProps。
 * 返回：包含输入行与绝对定位建议列表的 <div> 容器。
 */
export default function UserSearch({
  query,
  suggestions,
  activeIndex,
  open,
  onChange,
  onApply,
  onOpenChange,
  onActiveIndexChange,
}: UserSearchProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const listId = useId();
  const hasSuggestions = suggestions.length > 0;
  const expanded = open && hasSuggestions;

  // 捕获阶段监听外部点击，避免被页面内其他区域的 stopPropagation 拦住导致浮层关不掉。
  useEffect(() => {
    if (!expanded) {
      return;
    }

    const handlePointerDown = (event: PointerEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        onOpenChange(false);
        onActiveIndexChange(-1);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown, true);

    return () =>
      document.removeEventListener("pointerdown", handlePointerDown, true);
  }, [expanded, onOpenChange, onActiveIndexChange]);

  /**
   * 处理搜索输入框键盘事件：
   * ArrowDown/ArrowUp 循环切换建议项，Enter 选高亮建议或直接按输入词筛选，Esc/Tab 收起浮层。
   * @param event 输入框键盘事件对象。
   */
  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    // 上下键循环切换建议项；浮层未展开时直接展开并落到首/尾项。
    if (event.key === "ArrowDown") {
      event.preventDefault();

      if (!expanded) {
        if (hasSuggestions) {
          onOpenChange(true);
          onActiveIndexChange(0);
        }
        return;
      }

      onActiveIndexChange((activeIndex + 1) % suggestions.length);
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();

      if (!expanded) {
        if (hasSuggestions) {
          onOpenChange(true);
          onActiveIndexChange(suggestions.length - 1);
        }
        return;
      }

      onActiveIndexChange(
        (activeIndex - 1 + suggestions.length) % suggestions.length,
      );
      return;
    }

    // 有高亮建议时优先按建议用户名筛选，否则按当前输入词筛选。
    if (event.key === "Enter") {
      event.preventDefault();

      if (expanded && activeIndex >= 0 && suggestions[activeIndex]) {
        onApply(suggestions[activeIndex].name);
        return;
      }

      onApply(query);
      return;
    }

    if (event.key === "Escape") {
      if (expanded) {
        event.preventDefault();
        onOpenChange(false);
        onActiveIndexChange(-1);
      }
      return;
    }

    if (event.key === "Tab") {
      onOpenChange(false);
      onActiveIndexChange(-1);
    }
  };

  /**
   * 处理点击某条搜索建议：以该建议的用户名立即触发筛选。
   * @param user 被选中的建议用户对象。
   */
  const handleSuggestionPick = (user: AdminUser) => {
    onApply(user.name);
  };

  return (
    /* 页面结构：外层相对定位容器（.search）= 上方输入行（.field：输入框 + 放大镜按钮）+ 下方绝对定位建议浮层（ul.suggestions） */
    <div className={styles.search} ref={containerRef}>
      {/* 上半部分：带边框的搜索输入区，左侧为文本输入框，右侧为触发搜索的放大镜按钮 */}
      <div className={styles.field}>
        <input
          aria-activedescendant={
            expanded && activeIndex >= 0
              ? `${listId}-option-${suggestions[activeIndex]?.id}`
              : undefined
          }
          aria-autocomplete="list"
          aria-controls={expanded ? listId : undefined}
          aria-expanded={expanded}
          aria-label="搜索用户名或邮箱"
          autoComplete="off"
          className={styles.input}
          onChange={(event) => onChange(event.target.value)}
          onFocus={() => {
            if (query.trim() && hasSuggestions) {
              onOpenChange(true);
            }
          }}
          onKeyDown={handleKeyDown}
          placeholder="搜索用户名 / 邮箱"
          role="combobox"
          spellCheck={false}
          type="text"
          value={query}
        />
        <button
          aria-label="搜索"
          className={styles.iconButton}
          onClick={() => {
            onApply(query);
          }}
          /* 阻止 mousedown 抢走输入框焦点，避免点击搜索图标前触发焦态抖动 */
          onMouseDown={(event) => event.preventDefault()}
          type="button"
        >
          <SearchIcon />
        </button>
      </div>

      {/* 下半部分：条件渲染的建议浮层，绝对定位覆盖在表格上方，列表项逐条展示匹配用户名 */}
      {expanded ? (
        <ul
          aria-label="用户搜索建议"
          className={styles.suggestions}
          id={listId}
          role="listbox"
        >
          {suggestions.map((user, index) => (
            <li
              aria-selected={index === activeIndex}
              className={cn(
                styles.suggestion,
                index === activeIndex && styles.suggestionActive,
              )}
              id={`${listId}-option-${user.id}`}
              key={user.id}
              onClick={() => handleSuggestionPick(user)}
              /* 阻止 mousedown 抢焦点，确保点击建议项时 click 稳定触发且输入框保持聚焦 */
              onMouseDown={(event) => event.preventDefault()}
              onMouseEnter={() => onActiveIndexChange(index)}
              role="option"
            >
              {user.name}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
