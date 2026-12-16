import CheckForm from "@/components/check/CheckForm";
import CheckHeader, {
  type CheckUser,
} from "@/components/check/CheckHeader";

import styles from "./page.module.css";

// 当前未接入真实登录数据；有用户信息时由页头显示已登录状态。
const currentUser: CheckUser | null = null;

export default function CheckPage() {
  return (
    <main className={styles.page}>
      {/* 页面标题供读屏使用，视觉上保持设计稿的空白顶部。 */}
      <h1 className={styles.visuallyHidden}>查重提交</h1>
      {/* 用户状态只用于页头展示。 */}
      <CheckHeader user={currentUser} />
      {/* 页头下方铺背景图，并在中间放置表单卡片。 */}
      <div className={styles.workspace}>
        <CheckForm />
      </div>
    </main>
  );
}
