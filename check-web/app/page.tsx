import HomeHero from "@/components/home/HomeHero";
import styles from "./page.module.css";

export default function HomePage() {
  return (
    <main className={styles.page}>
      {/* HomeHero 负责组合标题和操作按钮。 */}
      <HomeHero />
    </main>
  );
}
