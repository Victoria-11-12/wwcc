import Link from "next/link";
import styles from "./HomeActions.module.css";

/* 首页底部操作按钮组。 */
export default function HomeActions() {
  return (
    <div className={styles.actions}>
      {/* 前往查重 */}
      <Link href="/check" className={`${styles.action} ${styles.primary}`}>
        前往查重
      </Link>

      {/*
       * TODO: 报告列表页完成后，把这里改成指向报告页的 Link，
       * 并接入登录状态、报告权限和真实报告数据。
       */}
      <span
        className={`${styles.action} ${styles.secondary}`}
        aria-disabled="true"
      >
        现有报告
      </span>
    </div>
  );
}
