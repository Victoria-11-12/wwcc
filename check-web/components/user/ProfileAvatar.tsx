import { UserRound } from "lucide-react";
import styles from "./ProfileAvatar.module.css";

/**
 * 个人信息页面中的默认头像区域。
 *
 * 当前没有真实头像上传功能，因此统一显示默认用户图标。
 * “编辑头像”只还原设计稿外观，不作为可点击按钮使用。
 */
export default function ProfileAvatar() {
  return (
    <div className={styles.container}>
      {/*
       * 默认头像是一个浅蓝色圆形区域。
       * role="img" 和 aria-label 让读屏软件知道它是用户头像。
       */}
      <div className={styles.avatar} role="img" aria-label="默认用户头像">
        {/* UserRound 是 lucide-react 提供的人物轮廓图标。 */}
        <UserRound size={72} strokeWidth={1.5} />
      </div>

      {/*
       * TODO: 后续接入头像选择、上传、预览和保存。
       * 当前用 span 而不是 button，避免让用户误以为上传功能已经可用。
       */}
      <span className={styles.editButton} aria-disabled="true">
        编辑头像
      </span>
    </div>
  );
}
