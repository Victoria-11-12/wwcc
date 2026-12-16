import Link from "next/link";
import styles from "./AdminSidebar.module.css";

/**
 * 渲染侧边栏导航项使用的“首页/房屋”轮廓图标。
 *
 * 参数：无。
 * 返回：18×18 的纯装饰性 <svg> 图标元素。
 */
function HomeIcon() {
  return (
    <svg
      className={styles.navIcon}
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="m3 10.4 9-7.1 9 7.1" />
      <path d="M5.2 9.3V20a1 1 0 0 0 1 1h3.9v-5.8h3.8V21h3.9a1 1 0 0 0 1-1V9.3" />
    </svg>
  );
}

/**
 * 后台左侧导航栏组件。
 *
 * 功能：展示当前登录管理员信息以及后台菜单导航（当前选中“用户管理”）。
 * 参数：无。
 * 返回：固定宽度的深色 <aside> 侧边栏元素。
 */
export default function AdminSidebar() {
  return (
    /* 页面结构：外层 <aside> 侧边栏容器，自上而下分为 [管理员信息区 .profile] 与 [导航菜单区 <nav>] */
    <aside className={styles.sidebar} aria-label="后台侧边栏">
      {/* 上半部分：管理员信息区，左侧圆形数字头像，右侧上下排列用户名与角色 */}
      <div className={styles.profile}>
        <span className={styles.avatar} aria-hidden="true">
          1
        </span>
        <div className={styles.profileText}>
          <p className={styles.name}>用户名1</p>
          <p className={styles.role}>管理员</p>
        </div>
      </div>

      {/* 下半部分：导航菜单区，当前包含“用户管理”链接项（图标 + 文字） */}
      <nav className={styles.nav} aria-label="后台导航">
        <Link
          className={styles.navLink}
          href="/admin"
          aria-current="page"
        >
          <HomeIcon />
          <span>用户管理</span>
        </Link>
      </nav>
    </aside>
  );
}
