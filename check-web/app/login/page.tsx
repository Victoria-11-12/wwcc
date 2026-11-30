import AuthHeader from "@/components/auth/AuthHeader";
import AuthPanel from "@/components/auth/AuthPanel";
import styles from "./page.module.css";

/**
 * 登录注册页面入口。
 *
 * 页面结构由顶部导航和认证卡片组成：
 * - AuthHeader：显示网站名称和返回首页入口；
 * - AuthPanel：负责登录和注册表单之间的切换。
 *
 * 页面本身保持为服务端组件，交互逻辑由客户端子组件处理。
 */
export default function LoginPage() {
  return (
    <main className={styles.page}>
      {/* 顶部白色导航栏。 */}
      <AuthHeader />

      {/* 导航栏下方的认证内容区域，背景图由 CSS 负责。 */}
      <div className={styles.content}>
        <AuthPanel />
      </div>
    </main>
  );
}
