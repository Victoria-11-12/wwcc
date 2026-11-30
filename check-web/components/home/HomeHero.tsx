import HomeActions from "./HomeActions";
import TypingHeadline from "./TypingHeadline";
import styles from "./HomeHero.module.css";

/**
 * 首页核心内容容器。
 *
 * 负责组合主标题和底部按钮，但不处理文字动画和按钮点击逻辑。
 * 两个子组件分别维护自己的职责，页面结构更清晰。
 */
export default function HomeHero() {
  return (
    <section className={styles.hero} aria-label="网文查重首页">
      {/* 标题区域：负责展示两行打字机标题。 */}
      <div className={styles.titleArea}>
        <TypingHeadline />
      </div>

      {/* 操作区域：负责展示“前往查重”和“现有报告”。 */}
      <div className={styles.actionsArea}>
        <HomeActions />
      </div>
    </section>
  );
}
