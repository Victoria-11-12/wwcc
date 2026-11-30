import Link from "next/link";
import styles from "./UserPageHeader.module.css";

/**
 * 个人信息页面顶部导航。
 *
 * 左侧展示网站名称，右侧提供返回首页入口。
 * 该组件只负责页头结构，不处理用户资料数据和编辑状态。
 */
export default function UserPageHeader() {
  return (
    <header className={styles.header}>
      {/* 网站品牌名称。 */}
      <span className={styles.brand}>网文查重</span>

      {/* 点击后通过 Next.js 客户端路由返回首页。 */}
      <Link href="/" className={styles.homeLink}>
        返回首页
      </Link>
    </header>
  );
}
