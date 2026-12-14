// 后台用户模块的共享类型、前端示例数据与纯工具函数（暂未接后端）。
export type UserRole = "用户" | "管理员";

export interface AdminUser {
  /** 用户序号，同时作为列表序号与头像数字；删除后不重排，新增按当前最大值递增。 */
  id: number;
  name: string;
  role: UserRole;
  email: string;
  /** 展示用注册时间（YYYY-MM-DD HH:mm）。 */
  createdAt: string;
}

export const ROLES: UserRole[] = ["用户", "管理员"];

// 每页 6 条；总页数由数据量动态计算，不写死两页。
export const PAGE_SIZE = 6;

// 搜索建议最多展示 6 条，避免浮层过长遮挡表格；实际筛选仍覆盖全量数据。
export const SUGGESTION_LIMIT = 6;

const SEED_CREATED_AT = [
  "2026-10-30 09:32",
  "2026-10-28 14:15",
  "2026-10-21 11:06",
  "2026-10-16 16:48",
  "2026-10-09 08:24",
  "2026-10-02 13:57",
  "2026-09-25 10:12",
  "2026-09-18 15:40",
  "2026-09-11 09:05",
  "2026-09-03 17:22",
  "2026-08-27 13:48",
];

// 11 条示例数据按每页 6 条刚好还原设计稿的 1/2 两页。
// 注：设计稿图 08 删除“用户名1”后为 5 行，这里保持真实动态分页，因此删除后首页会补齐为 6 行。
export const INITIAL_USERS: AdminUser[] = SEED_CREATED_AT.map(
  (createdAt, index) => {
    const id = index + 1;

    return {
      id,
      name: `用户名${id}`,
      role: id === 1 ? "管理员" : "用户",
      email: `user${id}@example.com`,
      createdAt,
    };
  },
);

/** 格式化为列表展示用的 YYYY-MM-DD HH:mm。 */
export function formatDateTime(date: Date): string {
  const pad = (value: number) => String(value).padStart(2, "0");

  return [
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`,
    `${pad(date.getHours())}:${pad(date.getMinutes())}`,
  ].join(" ");
}

/** 取当前最大 id + 1，避免删除用户后新增时复用旧序号。 */
export function nextUserId(users: AdminUser[]): number {
  return users.reduce((maxId, user) => Math.max(maxId, user.id), 0) + 1;
}

/** 用户名或邮箱包含关键词即命中（忽略大小写）；空关键词不过滤。 */
export function matchesKeyword(user: AdminUser, keyword: string): boolean {
  const normalized = keyword.trim().toLowerCase();

  if (!normalized) {
    return true;
  }

  return (
    user.name.toLowerCase().includes(normalized) ||
    user.email.toLowerCase().includes(normalized)
  );
}
