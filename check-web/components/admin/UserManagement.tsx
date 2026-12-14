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

interface ToastState {
  // 递增序号作为 key，保证连续触发相同文案时也能重启动画与倒计时。
  id: number;
  message: string;
  tone: "success" | "error";
}

/**
 * 用户管理主容器：统一维护列表、筛选、分页、行内编辑、弹窗与提示状态。
 *
 * - 搜索拆成 query（输入态，驱动建议）和 appliedQuery（生效态，驱动表格），避免输入过程表格抖动；清空输入立即恢复全量列表。
 * - 建议浮层、行内编辑、新增/删除弹窗互斥，打开弹窗或进入编辑时会先关闭其余浮层。
 * - 后续接入后端时，只需替换 users 初始化以及增/改/删回调中的状态更新。
 */
export default function UserManagement() {
  const [users, setUsers] = useState<AdminUser[]>(() => [...INITIAL_USERS]);
  const [query, setQuery] = useState("");
  const [appliedQuery, setAppliedQuery] = useState("");
  const [page, setPage] = useState(1);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [suggestionsOpen, setSuggestionsOpen] = useState(false);
  const [activeSuggestion, setActiveSuggestion] = useState(-1);
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<AdminUser | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);

  const toastSequence = useRef(0);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const deleteTriggerRef = useRef<HTMLButtonElement | null>(null);

  // 先按已生效关键词过滤，再把当前页码钳制到新总页数范围内，防止越界空白页。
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

  const showToast = useCallback(
    (message: string, tone: ToastState["tone"]) => {
      toastSequence.current += 1;
      setToast({ id: toastSequence.current, message, tone });
    },
    [],
  );

  // 提示 2.6 秒后自动消失；依赖 toast 引用，连续弹出新提示时会重置定时器。
  useEffect(() => {
    if (!toast) {
      return;
    }

    const timer = window.setTimeout(() => setToast(null), 2600);

    return () => window.clearTimeout(timer);
  }, [toast]);

  const closeSuggestions = useCallback(() => {
    setSuggestionsOpen(false);
    setActiveSuggestion(-1);
  }, []);

  // 输入过程仅刷新建议；一旦清空输入则立即还原完整列表并回到第 1 页。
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

  // 点击建议、点击搜索图标、输入框按 Enter 统一走这里触发筛选。
  const applySearch = (value: string) => {
    setQuery(value);
    setAppliedQuery(value.trim());
    setPage(1);
    closeSuggestions();
  };

  const handleStartEdit = (id: number) => {
    closeSuggestions();
    setEditingId(id);
  };

  // 空用户名不覆盖原值，保留旧值并弹出失败提示。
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

  const handleOpenAddDialog = () => {
    closeSuggestions();
    setEditingId(null);
    setAddDialogOpen(true);
  };

  // 密码仅在表单内做必填校验，不落入列表状态；id 递增，注册时间取当前本地时间。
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

  const handleDeleteClick = (
    user: AdminUser,
    trigger: HTMLButtonElement,
  ) => {
    closeSuggestions();
    setEditingId(null);
    // 记录触发按钮，取消删除后把焦点还回去。
    deleteTriggerRef.current = trigger;
    setDeleteTarget(user);
  };

  // 基于当前筛选结果 filteredUsers 预估删除后的总页数，避免在搜索态删空末页时停留在空页。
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
    <section className={styles.management} aria-labelledby="admin-users-title">
      <h1
        className={styles.title}
        id="admin-users-title"
        ref={headingRef}
        tabIndex={-1}
      >
        用户管理
      </h1>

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

      {/* 条件挂载：关闭即销毁，下次打开时表单自动重置为初始值 */}
      {addDialogOpen ? (
        <UserFormDialog
          onCancel={() => setAddDialogOpen(false)}
          onSubmit={handleAddUser}
        />
      ) : null}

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
