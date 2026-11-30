import Link from "next/link";
import styles from "./HomeActions.module.css";

/**
 * 首页底部操作按钮组。
 *
 * “前往查重”使用 Next.js Link，点击后进入 /check。
 * “现有报告”目前只是视觉占位，没有点击行为。
 */
export default function HomeActions() {
  return (
    <div className={styles.actions}>
      {/* Link 会渲染为 a 标签，并支持客户端路由跳转。 */}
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
