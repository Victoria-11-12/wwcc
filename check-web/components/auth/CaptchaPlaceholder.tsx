"use client";

import { RefreshCw } from "lucide-react";
import styles from "./CaptchaPlaceholder.module.css";

/** 验证码组件接收的属性。 */
type CaptchaPlaceholderProps = {
  /** 当前输入的验证码内容。 */
  value: string;

  /** 用户修改验证码输入框时执行的更新函数。 */
  onChange: (value: string) => void;
};

/**
 * 登录和注册页面共用的验证码视觉占位组件。
 *
 * 当前只展示输入框、固定数字和刷新图标，不生成真实验证码，
 * 也不参与登录或注册的真实校验。
 *
 * TODO: 后续接入验证码验证库，替换固定数字、刷新动作和提交校验。
 */
export default function CaptchaPlaceholder({
  value,
  onChange,
}: CaptchaPlaceholderProps) {
  return (
    <div className={styles.row}>
      <input
        /* 应用输入框的宽高、边框、圆角和焦点样式。 */
        className={styles.input}
        /*
         * 使用普通文本输入类型。
         * 验证码可能包含前导零，因此不使用 number 类型，
         * 否则浏览器可能把它转换成数字并丢失前导零。
         */
        type="text"
        /*
         * 提示移动端浏览器使用数字键盘。
         * 该属性只改变键盘类型，不会强制限制输入内容，
         * 也不会自动进行验证码校验。
         */
        inputMode="numeric"
        /* 输入框为空时显示的提示文字。 */
        placeholder="请输入验证码"
        /*
         * 为屏幕阅读器提供可读名称。
         * 页面上没有可见的 label 与此输入框显式关联时尤为重要。
         */
        aria-label="验证码"
        /* 使用 React 受控值，输入框内容由父组件状态决定。 */
        value={value}
        /* 用户每次输入或删除字符时，把最新字符串交给父组件。 */
        onChange={(event) => onChange(event.target.value)}
      />

      {/*
       * 固定四位数字只是设计稿中的视觉占位。
       * aria-hidden 避免屏幕阅读器把虚假验证码当作真实信息朗读。
       */}
      <div className={styles.codeBox} aria-hidden="true">
        4827
      </div>

      {/*
       * 刷新图标当前没有点击事件，不能让用户误以为刷新功能已经可用。
       * aria-hidden 表示该纯装饰图标不需要被读屏软件重复朗读。
       */}
      <span className={styles.refreshIcon} aria-hidden="true">
        {/* size 控制图标的宽高，此处设置为 18px。 */}
        <RefreshCw size={18} />
      </span>
    </div>
  );
}
