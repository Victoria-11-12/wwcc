import HomeHero from "@/components/home/HomeHero";
import styles from "./page.module.css";

/**
 * 首页路由入口。
 *
 * 该页面本身保持为服务端组件，只负责组合页面结构；
 * 打字机动画由客户端组件 TypingHeadline 内部处理，
 * 避免把整个首页都转换成客户端组件。
 */
export default function HomePage() {
  return (
    <main className={styles.page}>
      {/* HomeHero 负责组合标题和操作按钮。 */}
      <HomeHero />
    </main>
  );
}
