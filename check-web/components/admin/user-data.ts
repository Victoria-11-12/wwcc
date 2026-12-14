/** 后台用户可选角色类型。 */
export type UserRole = "用户" | "管理员";

/** 单条用户记录的数据结构。 */
export interface AdminUser {
  /** 唯一用户序号，同时用于表格序号列与头像数字；删除行后不重新编号。 */
  id: number;
  /** 用户名。 */
  name: string;
  /** 用户角色（“用户”或“管理员”）。 */
  role: UserRole;
  /** 用户邮箱地址。 */
  email: string;
  /** 注册时间字符串，格式为 YYYY-MM-DD HH:mm。 */
  createdAt: string;
}

/** 新增用户表单中可选的角色列表，顺序与下拉选项一致。 */
export const ROLES: UserRole[] = ["用户", "管理员"];

/** 列表每页展示的用户条数。 */
export const PAGE_SIZE = 6;

/** 搜索建议浮层最多展示的条数上限。 */
export const SUGGESTION_LIMIT = 6;

/** 初始用户列表使用的注册时间种子数组。 */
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

/** 默认初始化的 11 条本地用户数据（第 1 条为管理员，其余为普通用户）。 */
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

/**
 * 将 Date 对象格式化为列表展示用的时间字符串。
 *
 * @param date 待格式化的日期时间对象。
 * @returns 形如 "YYYY-MM-DD HH:mm" 的本地时间字符串。
 */
export function formatDateTime(date: Date): string {
  /** 将不足两位的数字左侧补零为两位字符串。 */
  const pad = (value: number) => String(value).padStart(2, "0");

  return [
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`,
    `${pad(date.getHours())}:${pad(date.getMinutes())}`,
  ].join(" ");
}

/**
 * 计算新增用户的下一个唯一序号（当前列表最大 id + 1），避免复用已删除的序号。
 *
 * @param users 当前用户列表。
 * @returns 新的自增用户 id（列表为空时返回 1）。
 */
export function nextUserId(users: AdminUser[]): number {
  return users.reduce((maxId, user) => Math.max(maxId, user.id), 0) + 1;
}

/**
 * 判断单条用户记录是否匹配搜索关键词（用户名或邮箱包含关键词即命中，忽略大小写）。
 *
 * @param user 待检查的用户对象。
 * @param keyword 用户输入的搜索关键词；为空白字符串时返回 true。
 * @returns 命中返回 true，否则返回 false。
 */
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
