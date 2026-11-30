import Link from "next/link";
import styles from "./AuthHeader.module.css";

/**
 * 登录注册页顶部导航。
 *
 * 左侧显示网站名称，右侧提供返回首页的链接。
 * 该组件只负责页头布局，不处理登录注册表单状态。
 */
export default function AuthHeader() {
  return (
    <header className={styles.header}>
      {/* 网站品牌名称，使用较粗的深色文字。 */}
      <span className={styles.brand}>网文查重</span>

      {/* Next.js Link 会在客户端完成路由跳转，返回首页 /。 */}
      <Link href="/" className={styles.homeLink}>
        返回首页
      </Link>
    </header>
  );
}
