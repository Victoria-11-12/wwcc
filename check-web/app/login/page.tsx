import AuthHeader from "@/components/auth/AuthHeader";
import AuthPanel from "@/components/auth/AuthPanel";
import styles from "./page.module.css";

/* 登录注册页面入口。 */
export default function LoginPage() {
  return (
    <main className={styles.page}>
      {/* 顶部白色导航栏。 */}
      <AuthHeader />

      {/* 登录注册内容区域。 */}
      <div className={styles.content}>
        <AuthPanel />
      </div>
    </main>
  );
}
