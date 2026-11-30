import UserPageHeader from "@/components/user/UserPageHeader";
import ProfileCard from "@/components/user/ProfileCard";
import styles from "./page.module.css";

/**
 * 个人信息页面入口。
 *
 * 页面由两部分组成：
 * - UserPageHeader：网站名称和返回首页入口；
 * - ProfileCard：用户头像、资料展示和用户名修改。
 *
 * 页面本身保持为服务端组件，编辑状态由客户端组件 ProfileCard 管理。
 */
export default function UserPage() {
  return (
    <main className={styles.page}>
      {/* 页面顶部白色导航栏。 */}
      <UserPageHeader />

      {/* 导航栏下方的内容和背景区域。 */}
      <div className={styles.content}>
        <ProfileCard />
      </div>
    </main>
  );
}
