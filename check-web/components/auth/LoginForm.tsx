"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import CaptchaPlaceholder from "./CaptchaPlaceholder";
import styles from "./LoginForm.module.css";

/** 使用浏览器内置规则之外的基础邮箱格式校验。 */
function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

/**
 * 登录表单组件。
 *
 * 负责邮箱、密码和验证码输入，处理密码可见性以及基础表单校验。
 * 当前项目尚未接入真实后端认证接口，因此有效提交后只显示提示信息，
 * 不会伪造登录成功状态，也不会错误跳转到 /check。
 */
export default function LoginForm() {
  // 保存用户输入的邮箱地址。
  const [email, setEmail] = useState("");

  // 保存用户输入的密码。
  const [password, setPassword] = useState("");

  // 保存验证码输入内容；当前只用于界面展示，不参与真实校验。
  const [captcha, setCaptcha] = useState("");

  // 控制密码输入框显示明文还是掩码。
  const [showPassword, setShowPassword] = useState(false);

  // 保存表单校验错误；null 表示当前没有错误。
  const [error, setError] = useState<string | null>(null);

  // 保存非错误提示，例如认证接口尚未接入的说明。
  const [status, setStatus] = useState<string | null>(null);

  /** 用户提交登录表单时执行基础校验。 */
  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    // 阻止表单刷新整个页面。
    event.preventDefault();

    // 每次提交前清除上一次的错误和提示。
    setError(null);
    setStatus(null);

    // 邮箱是必填字段。
    if (!email.trim()) {
      setError("请输入邮箱");
      return;
    }

    // 检查邮箱是否符合基本的 name@example.com 格式。
    if (!isValidEmail(email)) {
      setError("请输入有效的邮箱地址");
      return;
    }

    // 密码是必填字段。
    if (!password) {
      setError("请输入密码");
      return;
    }

    /*
     * TODO: 在这里调用真实登录接口。
     * 认证成功后应保存登录态并执行 router.push("/check")；
     * 认证失败时应保留当前输入并显示后端返回的错误。
     *
     * 当前没有后端认证接口，因此不伪造登录成功。
     */
    setStatus("登录功能尚未接入后端接口，当前仅完成页面交互。");
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      {/* 邮箱输入区域。 */}
      <div className={styles.field}>
        {/* label 与输入框通过 id 关联，点击文字也能聚焦输入框。 */}
        <label className={styles.label} htmlFor="login-email">
          邮箱
        </label>

        <input
          /* 应用输入框统一边框、高度和焦点样式。 */
          className={styles.input}
          /* 使用邮箱输入类型，并在支持的浏览器中提供邮箱校验能力。 */
          type="email"
          /* id 与上方 label 的 htmlFor 对应。 */
          id="login-email"
          /* 输入框为空时显示提示文案。 */
          placeholder="请输入邮箱"
          /* 浏览器自动填充时识别为登录账号。 */
          autoComplete="username"
          /* 使用受控值，输入内容保存在 React 状态中。 */
          value={email}
          /* 输入变化时同步更新邮箱状态。 */
          onChange={(event) => setEmail(event.target.value)}
        />
      </div>

      {/* 密码输入区域。 */}
      <div className={styles.field}>
        <label className={styles.label} htmlFor="login-password">
          密码
        </label>

        <div className={styles.passwordRow}>
          <input
            /* 密码输入框复用普通输入框样式。 */
            className={styles.input}
            /*
             * 根据状态在密码和明文之间切换。
             * password 会隐藏字符，text 会显示真实内容。
             */
            type={showPassword ? "text" : "password"}
            /* id 与密码 label 关联。 */
            id="login-password"
            /* 输入框为空时显示提示文案。 */
            placeholder="请输入密码"
            /* 浏览器自动填充时识别为当前账号密码。 */
            autoComplete="current-password"
            /* 使用受控值，密码内容保存在 React 状态中。 */
            value={password}
            /* 输入变化时同步更新密码状态。 */
            onChange={(event) => setPassword(event.target.value)}
          />

          {/* 密码可见性切换按钮。 */}
          <button
            /* 应用透明背景和图标居中样式。 */
            className={styles.visibilityButton}
            /*
             * type="button" 防止点击图标时触发表单提交。
             * 只有底部“登录”按钮才应该提交表单。
             */
            type="button"
            /* 为屏幕阅读器说明按钮当前执行的操作。 */
            aria-label={showPassword ? "隐藏密码" : "显示密码"}
            /* 点击后切换密码显示状态。 */
            onClick={() => setShowPassword((visible) => !visible)}
          >
            {/* 已显示密码时使用闭眼图标，表示点击后会隐藏。 */}
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
      </div>

      {/* 验证码区域，输入框、固定数字和刷新图标由占位组件统一提供。 */}
      <div className={styles.field}>
        <span className={styles.label}>验证码</span>

        <CaptchaPlaceholder value={captcha} onChange={setCaptcha} />
      </div>

      {/* “忘记密码”当前仅展示，不提供虚假的跳转或弹窗。 */}
      <div className={styles.metaRow}>
        {/* TODO: 找回密码流程完成后，将这里改为可访问的链接或按钮。 */}
        <span className={styles.forgotPassword} aria-disabled="true">
          忘记密码?
        </span>
      </div>

      {/* 错误和提示区域使用固定位置，避免出现时导致整个表单明显跳动。 */}
      <div className={styles.messageArea}>
        {error && (
          <p className={styles.error} role="alert">
            {error}
          </p>
        )}

        {status && (
          <p className={styles.status} role="status">
            {status}
          </p>
        )}
      </div>

      {/* 登录主按钮。 */}
      <button className={styles.submitButton} type="submit">
        登录
      </button>
    </form>
  );
}
