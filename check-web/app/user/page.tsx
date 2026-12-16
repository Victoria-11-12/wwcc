import UserPageHeader from "@/components/user/UserPageHeader";
import ProfileCard from "@/components/user/ProfileCard";
import styles from "./page.module.css";

/* 个人信息页面入口。 */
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
