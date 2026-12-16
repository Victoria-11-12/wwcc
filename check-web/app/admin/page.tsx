import type { Metadata } from "next";
import AdminSidebar from "@/components/admin/AdminSidebar";
import UserManagement from "@/components/admin/UserManagement";
import styles from "./page.module.css";

/** /admin 页面元信息：浏览器标题与描述。 */
export const metadata: Metadata = {
  title: "用户管理 | 后台管理",
  description: "后台用户管理：查看、搜索、新增、修改与删除用户。",
};

/**
 * 后台管理路由入口页面（/admin）。
 *
 * 参数：无。
 * 返回：左右两栏页面骨架（外层 <main> 内左侧为侧边导航栏，右侧为用户管理主内容区）。
 */
export default function AdminPage() {
  return (
    /* 页面结构：外层 Flex 容器（.page）内部左右排列 [AdminSidebar 侧栏 | UserManagement 主区] */
    <main className={styles.page}>
      <AdminSidebar />
      <UserManagement />
    </main>
  );
}
