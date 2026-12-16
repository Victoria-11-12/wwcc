import Link from "next/link";
import styles from "./AuthHeader.module.css";

/* 登录注册页顶部导航。 */
export default function AuthHeader() {
  return (
    <header className={styles.header}>
      {/* 网站品牌名称。 */}
      <span className={styles.brand}>网文查重</span>

      {/* 返回首页链接  */}
      <Link href="/" className={styles.homeLink}>
        返回首页
      </Link>
    </header>
  );
}
