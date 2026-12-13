"use client";

import Typewriter from "typewriter-effect";
import styles from "./TypingHeadline.module.css";

/** 首页固定标题，使用换行符固定为两行。 */
const HEADLINE = "我没有抄\n只是在致敬";

/** 首页主标题，使用打字机效果逐字显示两行文字。 */
export default function TypingHeadline() {
  return (
    <div className={styles.headline}>
      <Typewriter
        options={{
          /* 使用实心矩形作为文字末尾的光标。 */
          cursor: "▌",

          /* 每个字符之间等待约 120 毫秒。 */
          delay: 120,
        }}
        onInit={(typewriter) => {
          // 不设置 autoStart，避免库在输入完成后自动删除文字。
          typewriter.typeString(HEADLINE).start();
        }}
      />
    </div>
  );
}
