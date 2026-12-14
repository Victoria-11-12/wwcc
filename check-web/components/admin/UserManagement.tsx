"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import DeleteUserDialog from "@/components/admin/DeleteUserDialog";
import OperationToast from "@/components/admin/OperationToast";
import UserFormDialog, {
  type NewUserInput,
} from "@/components/admin/UserFormDialog";
import UserSearch from "@/components/admin/UserSearch";
import UserTable from "@/components/admin/UserTable";
import {
  INITIAL_USERS,
  PAGE_SIZE,
  SUGGESTION_LIMIT,
  formatDateTime,
  matchesKeyword,
  nextUserId,
  type AdminUser,
} from "@/components/admin/user-data";
import styles from "./UserManagement.module.css";

/** 顶部操作提示条的状态对象。 */
interface ToastState {
  /** 递增编号，作为 React key 保证连续弹出相同文案时重新计时。 */
  id: number;
  /** 提示文案内容。 */
  message: string;
  /** 提示类型：成功或失败。 */
  tone: "success" | "error";
}

/**
 * 用户管理主容器组件。
 *
 * 功能：集中维护用户列表、搜索词与筛选结果、当前页码、行内编辑态、新增/删除弹窗与顶部提示条状态，
 * 并将数据和事件回调分发给 UserSearch、UserTable、UserFormDialog、DeleteUserDialog、OperationToast。
 * 参数：无。
 * 返回：后台右侧主内容区 <section> 元素。
 */
export default function UserManagement() {
  // 核心数据状态：全量用户列表。
  const [users, setUsers] = useState<AdminUser[]>(() => [...INITIAL_USERS]);
  // 搜索状态：query 为输入框实时值（驱动建议列表），appliedQuery 为确认生效的筛选关键词（驱动表格过滤）。
  const [query, setQuery] = useState("");
  const [appliedQuery, setAppliedQuery] = useState("");
  // 分页与行内编辑状态：editingId 为当前处于改名状态的用户 id。
  const [page, setPage] = useState(1);
  const [editingId, setEditingId] = useState<number | null>(null);
  // 浮层与弹窗状态：建议浮层展开态/高亮下标、新增弹窗开关、待删除用户对象、顶部提示状态。
  const [suggestionsOpen, setSuggestionsOpen] = useState(false);
  const [activeSuggestion, setActiveSuggestion] = useState(-1);
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<AdminUser | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);

  const toastSequence = useRef(0);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const deleteTriggerRef = useRef<HTMLButtonElement | null>(null);

  // 派生列表：先按生效关键词过滤，再将当前页码限制在 [1, totalPages] 内并切出当前页数据。
  const filteredUsers = useMemo(
    () => users.filter((user) => matchesKeyword(user, appliedQuery)),
    [users, appliedQuery],
  );

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageUsers = filteredUsers.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  // 建议列表只匹配用户名并截断条数；真正筛选（matchesKeyword）同时匹配用户名和邮箱。
  const suggestions = useMemo(() => {
    const keyword = query.trim().toLowerCase();

    if (!keyword) {
      return [];
    }

    return users
      .filter((user) => user.name.toLowerCase().includes(keyword))
      .slice(0, SUGGESTION_LIMIT);
  }, [query, users]);

  /**
   * 触发顶部操作提示条。
   * @param message 提示文案。
   * @param tone 提示类型（"success" | "error"）。
   */
  const showToast = useCallback(
    (message: string, tone: ToastState["tone"]) => {
      toastSequence.current += 1;
      setToast({ id: toastSequence.current, message, tone });
    },
    [],
  );

  // 提示条 2.6 秒后自动隐藏；每次 toast 更新都会重置定时器。
  useEffect(() => {
    if (!toast) {
      return;
    }

    const timer = window.setTimeout(() => setToast(null), 2600);

    return () => window.clearTimeout(timer);
  }, [toast]);

  /** 收起搜索建议浮层并重置键盘高亮下标。 */
  const closeSuggestions = useCallback(() => {
    setSuggestionsOpen(false);
    setActiveSuggestion(-1);
  }, []);

  /**
   * 处理搜索输入变化：输入非空时仅展开建议浮层；清空输入时立即恢复全量列表并回到第 1 页。
   * @param value 输入框最新文本。
   */
  const handleQueryChange = (value: string) => {
    setQuery(value);
    setActiveSuggestion(-1);

    if (!value.trim()) {
      setAppliedQuery("");
      setPage(1);
      setSuggestionsOpen(false);
      return;
    }

    setSuggestionsOpen(true);
  };

  /**
   * 应用搜索筛选（点击建议、点击放大镜、按 Enter 共用）：更新生效关键词、重置到第 1 页并收起浮层。
   * @param value 要生效的筛选关键词。
   */
  const applySearch = (value: string) => {
    setQuery(value);
    setAppliedQuery(value.trim());
    setPage(1);
    closeSuggestions();
  };

  /**
   * 进入某一行用户名的行内编辑态（同时收起搜索建议避免浮层重叠）。
   * @param id 要编辑的用户 id。
   */
  const handleStartEdit = (id: number) => {
    closeSuggestions();
    setEditingId(id);
  };

  /**
   * 提交行内改名：去除首尾空白后为空则保留原值并提示错误，否则更新对应用户的名称。
   * @param id 被编辑的用户 id。
   * @param rawName 输入框提交的原始文本。
   */
  const handleCommitEdit = (id: number, rawName: string) => {
    const name = rawName.trim();

    setEditingId(null);

    if (!name) {
      showToast("用户名不能为空", "error");
      return;
    }

    setUsers((previous) =>
      previous.map((user) => (user.id === id ? { ...user, name } : user)),
    );
  };

  /** 打开新增用户弹窗，并先收起搜索建议、退出行内编辑。 */
  const handleOpenAddDialog = () => {
    closeSuggestions();
    setEditingId(null);
    setAddDialogOpen(true);
  };

  /**
   * 新增一条用户记录并关闭弹窗、显示“新增成功”（id 取当前最大值 + 1，密码不存入列表状态）。
   * @param input 表单校验通过后的新用户数据。
   */
  const handleAddUser = (input: NewUserInput) => {
    setUsers((previous) => {
      const newUser: AdminUser = {
        id: nextUserId(previous),
        name: input.name,
        role: input.role,
        email: input.email,
        createdAt: formatDateTime(new Date()),
      };

      return [...previous, newUser];
    });
    setAddDialogOpen(false);
    showToast("新增成功", "success");
  };

  /**
   * 点击表格行“删除”按钮：关闭其他浮层、记录触发按钮（用于取消时归还焦点）并打开删除确认弹窗。
   * @param user 待删除的用户对象。
   * @param trigger 触发本次操作的“删除”按钮 DOM 节点。
   */
  const handleDeleteClick = (
    user: AdminUser,
    trigger: HTMLButtonElement,
  ) => {
    closeSuggestions();
    setEditingId(null);
    deleteTriggerRef.current = trigger;
    setDeleteTarget(user);
  };

  /**
   * 确认删除目标用户：按当前筛选结果重新计算总页数，若当前页被删空则自动退回上一页，并弹出“删除成功”。
   */
  const handleConfirmDelete = () => {
    if (!deleteTarget) {
      return;
    }

    const target = deleteTarget;
    const remainingCount = filteredUsers.filter(
      (user) => user.id !== target.id,
    ).length;
    const remainingPages = Math.max(
      1,
      Math.ceil(remainingCount / PAGE_SIZE),
    );

    setDeleteTarget(null);
    setUsers((previous) => previous.filter((user) => user.id !== target.id));
    setPage((previous) => Math.min(previous, remainingPages));
    showToast("删除成功", "success");

    // 该行“删除”按钮已随行移除，等弹窗卸载清理完成后将焦点移至页面标题（h1 带 tabIndex=-1），避免焦点落空。
    window.setTimeout(() => headingRef.current?.focus(), 0);
  };

  return (
    /* 页面结构：外层右侧主区（<section>）= 顶部标题 <h1> + 白色内容卡片（.card）+ 条件挂载的弹窗与提示条 */
    <section className={styles.management} aria-labelledby="admin-users-title">
      <h1
        className={styles.title}
        id="admin-users-title"
        ref={headingRef}
        tabIndex={-1}
      >
        用户管理
      </h1>

      {/* 白色内容卡片：上方为工具栏（左搜索框 + 右新增按钮），下方为用户表格与分页栏 */}
      <div className={styles.card}>
        <div className={styles.toolbar}>
          <UserSearch
            query={query}
            suggestions={suggestions}
            activeIndex={activeSuggestion}
            open={suggestionsOpen}
            onChange={handleQueryChange}
            onApply={applySearch}
            onOpenChange={setSuggestionsOpen}
            onActiveIndexChange={setActiveSuggestion}
          />
          <button
            className={styles.addButton}
            type="button"
            onClick={handleOpenAddDialog}
          >
            新增用户
          </button>
        </div>

        <UserTable
          users={pageUsers}
          totalCount={filteredUsers.length}
          editingId={editingId}
          page={currentPage}
          totalPages={totalPages}
          onStartEdit={handleStartEdit}
          onCancelEdit={() => setEditingId(null)}
          onCommitEdit={handleCommitEdit}
          onDeleteClick={handleDeleteClick}
          onPageChange={(nextPage) =>
            setPage(Math.min(Math.max(nextPage, 1), totalPages))
          }
        />
      </div>

      {/* 浮层 1：新增用户表单弹窗（条件挂载，关闭即销毁，下次打开自动回到初始值） */}
      {addDialogOpen ? (
        <UserFormDialog
          onCancel={() => setAddDialogOpen(false)}
          onSubmit={handleAddUser}
        />
      ) : null}

      {/* 浮层 2：删除用户二次确认弹窗 */}
      {deleteTarget ? (
        <DeleteUserDialog
          user={deleteTarget}
          onCancel={() => {
            setDeleteTarget(null);
            // 兜底归还焦点：在弹窗卸载后确保焦点回到触发该弹窗的“删除”按钮。
            window.setTimeout(() => {
              if (deleteTriggerRef.current?.isConnected) {
                deleteTriggerRef.current.focus();
              }
            }, 0);
          }}
          onConfirm={handleConfirmDelete}
        />
      ) : null}

      {/* 浮层 3：顶部居中的成功/失败操作提示条 */}
      {toast ? (
        <OperationToast
          key={toast.id}
          message={toast.message}
          tone={toast.tone}
        />
      ) : null}
    </section>
  );
}
