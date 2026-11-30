"use client";

import { useState } from "react";
import LoginForm from "./LoginForm";
import RegisterForm from "./RegisterForm";
import styles from "./AuthPanel.module.css";

/** 当前认证视图只允许登录或注册两种状态。 */
type AuthMode = "login" | "register";

/**
 * 登录注册切换面板。
 *
 * 负责保存当前显示的是登录表单还是注册表单。
 * 具体字段、校验和提交逻辑分别由 LoginForm 与 RegisterForm 管理。
 */
export default function AuthPanel() {
  // 默认进入登录视图，符合设计稿首次打开页面的状态。
  const [mode, setMode] = useState<AuthMode>("login");

  return (
    <section className={styles.panel} aria-label="登录与注册">
      {/* 标签栏用于在登录和注册表单之间切换。 */}
      <div className={styles.tabs} role="tablist" aria-label="登录或注册">
        <button
          /* 应用标签按钮的基础尺寸和字体样式。 */
          className={`${styles.tab} ${mode === "login" ? styles.activeTab : ""}`}
          /*
           * type="button" 防止标签按钮触发表单提交。
           * 标签只负责切换视图，不承担提交行为。
           */
          type="button"
          /* 让辅助技术知道这是一个标签。 */
          role="tab"
          /* 告诉辅助技术当前登录标签是否被选中。 */
          aria-selected={mode === "login"}
          /* 将标签与对应的登录表单区域关联。 */
          aria-controls="login-tab-panel"
          /* 标签自身的唯一标识，供表单区域反向引用。 */
          id="login-tab"
          /* 点击后切换到登录表单。 */
          onClick={() => setMode("login")}
        >
          登录
        </button>

        <button
          /* 注册标签与登录标签共用样式，选中时叠加激活样式。 */
          className={`${styles.tab} ${mode === "register" ? styles.activeTab : ""}`}
          /* 防止点击标签时触发表单提交。 */
          type="button"
          /* 标记当前元素为可访问的 tab。 */
          role="tab"
          /* 告诉辅助技术当前注册标签是否被选中。 */
          aria-selected={mode === "register"}
          /* 将标签与注册表单区域关联。 */
          aria-controls="register-tab-panel"
          /* 为注册标签设置唯一标识。 */
          id="register-tab"
          /* 点击后切换到注册表单。 */
          onClick={() => setMode("register")}
        >
          注册
        </button>
      </div>

      {/* 表单内容区域会根据当前标签切换。 */}
      <div className={styles.content}>
        {mode === "login" ? (
          <div
            /* 登录视图的语义角色是 tabpanel。 */
            role="tabpanel"
            /* 与上方登录标签关联。 */
            id="login-tab-panel"
            aria-labelledby="login-tab"
          >
            <LoginForm />
          </div>
        ) : (
          <div
            /* 注册视图同样作为 tabpanel 呈现。 */
            role="tabpanel"
            /* 与上方注册标签关联。 */
            id="register-tab-panel"
            aria-labelledby="register-tab"
          >
            <RegisterForm />
          </div>
        )}
      </div>
    </section>
  );
}
