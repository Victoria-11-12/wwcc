"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import CaptchaPlaceholder from "./CaptchaPlaceholder";
import styles from "./RegisterForm.module.css";

/** 使用基础正则检查邮箱是否符合 name@example.com 格式。 */
function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

/**
 * 注册表单组件。
 *
 * 负责邮箱、密码、确认密码和验证码输入，处理密码可见性以及表单校验。
 * 当前后端注册接口尚未接入，因此有效提交后只显示提示信息，
 * 不会伪造注册成功，也不会自动切换到登录视图。
 */
export default function RegisterForm() {
  // 保存用户输入的注册邮箱。
  const [email, setEmail] = useState("");

  // 保存用户第一次输入的密码。
  const [password, setPassword] = useState("");

  // 保存用户再次输入的确认密码。
  const [confirmPassword, setConfirmPassword] = useState("");

  // 保存验证码输入内容；当前只用于界面展示。
  const [captcha, setCaptcha] = useState("");

  // 控制第一个密码输入框是否显示明文。
  const [showPassword, setShowPassword] = useState(false);

  // 控制确认密码输入框是否显示明文。
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // 保存表单校验错误；null 表示没有错误。
  const [error, setError] = useState<string | null>(null);

  // 保存普通提示信息，与红色错误信息区分。
  const [status, setStatus] = useState<string | null>(null);

  /** 用户提交注册表单时执行基础校验。 */
  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    // 阻止表单提交后刷新整个页面。
    event.preventDefault();

    // 每次重新提交前清除上一次的提示状态。
    setError(null);
    setStatus(null);

    // 邮箱不能为空。
    if (!email.trim()) {
      setError("请输入邮箱");
      return;
    }

    // 检查邮箱格式。
    if (!isValidEmail(email)) {
      setError("请输入有效的邮箱地址");
      return;
    }

    // 第一次密码不能为空。
    if (!password) {
      setError("请输入密码");
      return;
    }

    // 确认密码不能为空。
    if (!confirmPassword) {
      setError("请再次输入密码");
      return;
    }

    // 两次输入的密码必须完全一致。
    if (password !== confirmPassword) {
      setError("两次输入的密码不一致");
      return;
    }

    /*
     * TODO: 在这里调用真实注册接口。
     * 注册成功后应通知 AuthPanel 切换回登录视图；
     * 注册失败时应保留当前输入并显示后端返回的错误。
     *
     * 当前没有后端注册接口，因此不伪造注册成功。
     */
    setStatus("注册功能尚未接入后端接口，当前仅完成页面交互。");
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      {/* 邮箱输入区域。 */}
      <div className={styles.field}>
        <label className={styles.label} htmlFor="register-email">
          邮箱
        </label>

        <input
          /* 应用统一的输入框样式。 */
          className={styles.input}
          /* 使用邮箱类型，方便移动端显示邮箱键盘。 */
          type="email"
          /* 与上方 label 关联。 */
          id="register-email"
          /* 空输入时显示提示文字。 */
          placeholder="请输入邮箱"
          /* 浏览器自动填充时识别为新注册账号。 */
          autoComplete="email"
          /* 输入框内容由 React 状态控制。 */
          value={email}
          /* 输入变化时更新邮箱状态。 */
          onChange={(event) => setEmail(event.target.value)}
        />
      </div>

      {/* 第一次密码输入区域。 */}
      <div className={styles.field}>
        <label className={styles.label} htmlFor="register-password">
          密码
        </label>

        <div className={styles.passwordRow}>
          <input
            /* 应用输入框基础样式。 */
            className={styles.input}
            /* 根据状态在密码和明文之间切换。 */
            type={showPassword ? "text" : "password"}
            /* 与密码 label 关联。 */
            id="register-password"
            /* 空输入时显示提示文字。 */
            placeholder="请输入密码"
            /* 浏览器自动填充时识别为新密码。 */
            autoComplete="new-password"
            /* 输入框内容由 React 状态控制。 */
            value={password}
            /* 输入变化时同步更新第一次密码。 */
            onChange={(event) => setPassword(event.target.value)}
          />

          {/* 控制第一个密码框是否显示明文。 */}
          <button
            className={styles.visibilityButton}
            type="button"
            aria-label={showPassword ? "隐藏密码" : "显示密码"}
            onClick={() => setShowPassword((visible) => !visible)}
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
      </div>

      {/* 确认密码输入区域。 */}
      <div className={styles.field}>
        <label className={styles.label} htmlFor="register-confirm-password">
          确认密码
        </label>

        <div className={styles.passwordRow}>
          <input
            /* 应用输入框基础样式。 */
            className={styles.input}
            /* 确认密码同样支持显示和隐藏。 */
            type={showConfirmPassword ? "text" : "password"}
            /* 与确认密码 label 关联。 */
            id="register-confirm-password"
            /* 空输入时提示再次输入密码。 */
            placeholder="请再次输入密码"
            /* 浏览器自动填充时识别为新密码。 */
            autoComplete="new-password"
            /* 输入框内容由确认密码状态控制。 */
            value={confirmPassword}
            /* 输入变化时同步更新确认密码。 */
            onChange={(event) => setConfirmPassword(event.target.value)}
          />

          {/* 控制确认密码框是否显示明文。 */}
          <button
            className={styles.visibilityButton}
            type="button"
            aria-label={showConfirmPassword ? "隐藏确认密码" : "显示确认密码"}
            onClick={() => setShowConfirmPassword((visible) => !visible)}
          >
            {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
      </div>

      {/* 验证码区域，由共用占位组件提供输入框和视觉数字。 */}
      <div className={styles.field}>
        <span className={styles.label}>验证码</span>

        <CaptchaPlaceholder value={captcha} onChange={setCaptcha} />
      </div>

      {/* 错误和状态提示区域。 */}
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

      {/* 注册主按钮。 */}
      <button className={styles.submitButton} type="submit">
        注册
      </button>
    </form>
  );
}
