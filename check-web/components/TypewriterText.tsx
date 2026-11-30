"use client";

import Typewriter from "typewriter-effect";

/**
 * 基于 typewriter-effect 封装的打字机文字组件。
 *
 * typewriter-effect 是一个轻量级 React 打字机库，负责逐字输入、
 * 删除、暂停和光标闪烁。使用它可以避免自己维护字符索引、
 * 定时器以及多个定时器之间的同步问题。
 *
 * 本组件使用链式控制而不是 autoStart：
 * - 最后一段文字输入完成后不会删除；
 * - 支持一次传入多段文字；
 * - 多段文字之间会先删除上一段，再输入下一段。
 */
export type TypewriterTextProps = {
  /** 按顺序输入的文字列表。 */
  strings: string[];

  /** 光标字符；这里使用实心矩形 ▌。 */
  cursor?: string;

  /**
   * 删除字符之间的等待毫秒数。
   * 只有传入多段文字时才会用到；首页只有一段文字时不传。
   */
  deleteSpeed?: number;

  /** 每个字符的输入间隔，120 表示每个字符约等待 120 毫秒。 */
  delay?: number;

  /** 应用到外层容器的类名。 */
  className?: string;
};

/**
 * 打字机文字组件。
 *
 * 只负责文字动画，不处理页面布局、路由或业务逻辑。
 */
export default function TypewriterText({
  // 按顺序输入的文字数组；首页当前只传入一段文字。
  strings,

  // 打字机光标字符；默认使用实心矩形 ▌。
  cursor = "▌",

  /*
   * 删除字符时的等待毫秒数，数值越小删除越快。
   * 只有传入多段文字时才会用到；首页单段文字不会触发删除。
   */
  deleteSpeed = 30,

  // 每个字符的输入间隔，120 表示每个字符约等待 120 毫秒。
  delay = 120,

  // 外层 div 使用的 CSS Module 类名，用来控制布局和换行。
  className,
}: TypewriterTextProps) {
  return (
    <div className={className}>
      <Typewriter
        options={{
          /* 自定义光标字符，不是 CSS 样式。 */
          cursor,

          /* 多段文字切换时，控制删除上一段文字的速度。 */
          deleteSpeed,

          /* 控制逐字输入速度，数字越小输入越快。 */
          delay,
        }}
        onInit={(typewriter) => {
          /*
           * 使用链式控制逐段输入文字。
           * 不传入 autoStart 和 strings，避免库在最后一段结束后自动删除。
           */
          strings.forEach((text, index) => {
            // 输入当前这一段文字。
            typewriter.typeString(text);

            // 如果后面还有文字，先暂停再删除当前文字。
            if (index < strings.length - 1) {
              typewriter.pauseFor(1500).deleteAll();
            }
          });

          // 开始执行上面安排的输入流程。
          typewriter.start();
        }}
      />
    </div>
  );
}
