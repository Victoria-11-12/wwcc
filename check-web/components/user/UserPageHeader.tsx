import Link from "next/link";
import styles from "./UserPageHeader.module.css";

/* 个人信息页面顶部导航。*/
export default function UserPageHeader() {
  return (
    <header className={styles.header}>
      {/* 网站品牌名称。 */}
      <span className={styles.brand}>网文查重</span>

      {/* 返回首页。 */}
      <Link href="/" className={styles.homeLink}>
        返回首页
      </Link>
    </header>
  );
}
