"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { ROLES, type UserRole } from "@/components/admin/user-data";
import { useDialogFocus } from "@/components/admin/useDialogFocus";
import styles from "./UserFormDialog.module.css";

/** 基础邮箱格式校验正则（非空白字符@非空白字符.非空白字符）。 */
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** 需要做文本校验的表单字段名。 */
type TextField = "name" | "email" | "password";

/** 各文本字段的校验报错文案映射表。 */
type FieldErrors = Partial<Record<TextField, string>>;

/** 新增用户表单提交的数据结构。 */
export interface NewUserInput {
  /** 用户名（提交时已去除首尾空白）。 */
  name: string;
  /** 选中的用户角色（默认“用户”）。 */
  role: UserRole;
  /** 邮箱地址（提交时已去除首尾空白）。 */
  email: string;
  /** 登录密码（表单必填项）。 */
  password: string;
}

/** 新增用户弹窗组件参数。 */
interface UserFormDialogProps {
  /** 关闭弹窗回调：点击“取消”、点击遮罩或按 Esc 时触发。 */
  onCancel: () => void;
  /** 校验通过后的提交回调，传入整理后的新用户表单数据。 */
  onSubmit: (input: NewUserInput) => void;
}

/**
 * 新增用户表单弹窗组件。
 *
 * 功能：提供用户名、自定义角色下拉、邮箱、密码四个字段的输入与提交前本地校验（必填项与邮箱格式），
 * 校验失败时展示字段错误并聚焦首个报错项，校验通过后调用 onSubmit 并防重复提交。
 * 参数：见 UserFormDialogProps（onCancel、onSubmit）。
 * 返回：全屏半透明遮罩与居中表单弹窗 JSX。
 */
export default function UserFormDialog({
  onCancel,
  onSubmit,
}: UserFormDialogProps) {
  const [form, setForm] = useState<NewUserInput>({
    name: "",
    role: "用户",
    email: "",
    password: "",
  });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [roleOpen, setRoleOpen] = useState(false);
  const [activeRole, setActiveRole] = useState(-1);

  const dialogRef = useRef<HTMLDivElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const emailInputRef = useRef<HTMLInputElement>(null);
  const passwordInputRef = useRef<HTMLInputElement>(null);
  const roleButtonRef = useRef<HTMLButtonElement>(null);
  const roleWrapRef = useRef<HTMLDivElement>(null);
  // 提交后加锁，防止连点“确认”或连按 Enter 触发重复新增。
  const submittedRef = useRef(false);

  // 打开后聚焦弹窗容器（null）而非首个输入框；按 Esc 时优先收起角色下拉，再关闭弹窗。
  useDialogFocus(dialogRef, null, () => {
    if (roleOpen) {
      setRoleOpen(false);
      setActiveRole(-1);
      roleButtonRef.current?.focus();
      return;
    }

    onCancel();
  });

  // 点击下拉区域外收起角色选项。
  useEffect(() => {
    if (!roleOpen) {
      return;
    }

    const handlePointerDown = (event: MouseEvent) => {
      if (
        roleWrapRef.current &&
        !roleWrapRef.current.contains(event.target as Node)
      ) {
        setRoleOpen(false);
        setActiveRole(-1);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);

    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, [roleOpen]);

  /**
   * 更新指定文本字段的值，并清除该字段已有的校验错误。
   * @param field 字段名（"name" | "email" | "password"）。
   * @param value 最新的输入值。
   */
  const updateTextField = (field: TextField, value: string) => {
    setForm((previous) => ({ ...previous, [field]: value }));
    setErrors((previous) => ({ ...previous, [field]: undefined }));
  };

  /**
   * 选中某个角色选项：写入表单状态、收起下拉层并将焦点归还给角色按钮。
   * @param role 被选中的角色值。
   */
  const chooseRole = (role: UserRole) => {
    setForm((previous) => ({ ...previous, role }));
    setRoleOpen(false);
    setActiveRole(-1);
    roleButtonRef.current?.focus();
  };

  /**
   * 处理角色自定义下拉按钮的键盘事件：
   * 上下键展开并循环切换选项，Enter/Space 展开或确认，Esc 收起，Tab 收起并放行焦点。
   * @param event 按钮键盘事件对象。
   */
  const handleRoleKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
  ) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const direction = event.key === "ArrowDown" ? 1 : -1;

      if (!roleOpen) {
        setRoleOpen(true);
        setActiveRole(ROLES.indexOf(form.role));
        return;
      }

      const base =
        activeRole < 0 ? ROLES.indexOf(form.role) : activeRole;
      setActiveRole(
        (base + direction + ROLES.length) % ROLES.length,
      );
      return;
    }

    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();

      if (roleOpen) {
        chooseRole(ROLES[activeRole] ?? form.role);
        return;
      }

      setRoleOpen(true);
      setActiveRole(ROLES.indexOf(form.role));
      return;
    }

    if (event.key === "Escape" && roleOpen) {
      event.preventDefault();
      setRoleOpen(false);
      setActiveRole(-1);
      return;
    }

    if (event.key === "Tab") {
      setRoleOpen(false);
      setActiveRole(-1);
    }
  };

  /**
   * 处理表单提交：依次校验用户名、邮箱（必填+格式）、密码；
   * 校验失败则展示错误并聚焦第一个出错字段，校验通过则加锁并回调 onSubmit。
   * @param event 表单提交事件对象。
   */
  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (submittedRef.current) {
      return;
    }

    const name = form.name.trim();
    const email = form.email.trim();
    const nextErrors: FieldErrors = {};

    if (!name) {
      nextErrors.name = "请输入用户名";
    }

    if (!email) {
      nextErrors.email = "请输入邮箱";
    } else if (!EMAIL_PATTERN.test(email)) {
      nextErrors.email = "请输入有效的邮箱地址";
    }

    if (!form.password) {
      nextErrors.password = "请输入密码";
    }

    setErrors(nextErrors);

    if (nextErrors.name) {
      nameInputRef.current?.focus();
      return;
    }

    if (nextErrors.email) {
      emailInputRef.current?.focus();
      return;
    }

    if (nextErrors.password) {
      passwordInputRef.current?.focus();
      return;
    }

    submittedRef.current = true;
    onSubmit({ name, role: form.role, email, password: form.password });
  };

  return (
    /* 页面结构：外层全屏遮罩（.overlay）包裹居中白色弹窗（.dialog） */
    <div
      className={styles.overlay}
      /* 仅点击遮罩本身时关闭，点击弹窗内部不触发 */
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onCancel();
        }
      }}
    >
      {/* 弹窗主体：顶部标题与副标题 + 中部表单（用户名/角色下拉/邮箱/密码）+ 底部取消与确认按钮 */}
      <div
        aria-describedby="add-user-description"
        aria-labelledby="add-user-title"
        aria-modal="true"
        className={styles.dialog}
        ref={dialogRef}
        role="dialog"
        tabIndex={-1}
      >
        <h2 className={styles.title} id="add-user-title">
          新增用户
        </h2>
        <p className={styles.description} id="add-user-description">
          请填写新用户信息
        </p>

        {/* 表单区：禁用浏览器原生校验气泡，改由 handleSubmit 统一在字段下方渲染错误提示 */}
        <form className={styles.form} noValidate onSubmit={handleSubmit}>
          {/* 字段 1：用户名输入框 + 条件渲染的错误提示 */}
          <div className={styles.field}>
            <label className={styles.label} htmlFor="new-user-name">
              用户名
            </label>
            <input
              aria-describedby={errors.name ? "new-user-name-error" : undefined}
              aria-invalid={Boolean(errors.name)}
              autoComplete="off"
              className={cn(styles.input, errors.name && styles.inputError)}
              id="new-user-name"
              maxLength={32}
              onChange={(event) => updateTextField("name", event.target.value)}
              placeholder="请输入用户名"
              ref={nameInputRef}
              spellCheck={false}
              type="text"
              value={form.name}
            />
            {errors.name ? (
              <p className={styles.error} id="new-user-name-error" role="alert">
                {errors.name}
              </p>
            ) : null}
          </div>

          {/* 字段 2：角色自定义下拉（触发按钮 + 绝对定位浮层选项，展开时不撑高弹窗） */}
          <div className={styles.field}>
            <span className={styles.label} id="new-user-role-label">
              角色
            </span>
            <div className={styles.selectWrap} ref={roleWrapRef}>
              <button
                aria-activedescendant={
                  roleOpen && activeRole >= 0
                    ? `new-user-role-option-${activeRole}`
                    : undefined
                }
                aria-controls={
                  roleOpen ? "new-user-role-options" : undefined
                }
                aria-expanded={roleOpen}
                aria-haspopup="listbox"
                aria-labelledby="new-user-role-label"
                className={styles.selectButton}
                onClick={() => {
                  setRoleOpen((open) => {
                    if (open) {
                      setActiveRole(-1);
                    }
                    return !open;
                  });
                }}
                onKeyDown={handleRoleKeyDown}
                ref={roleButtonRef}
                type="button"
              >
                <span>{form.role}</span>
                <span className={styles.caret} aria-hidden="true" />
              </button>

              {roleOpen ? (
                <ul
                  aria-label="角色选项"
                  className={styles.roleOptions}
                  id="new-user-role-options"
                  role="listbox"
                >
                  {ROLES.map((role, index) => (
                    <li
                      aria-selected={form.role === role}
                      className={cn(
                        styles.roleOption,
                        index === activeRole && styles.roleOptionActive,
                      )}
                      id={`new-user-role-option-${index}`}
                      key={role}
                      onClick={() => chooseRole(role)}
                      /* 阻止 mousedown 抢焦点，避免选择后焦点丢失 */
                      onMouseDown={(event) => event.preventDefault()}
                      onMouseEnter={() => setActiveRole(index)}
                      role="option"
                    >
                      {role}
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          </div>

          {/* 字段 3：邮箱输入框 + 条件渲染的错误提示 */}
          <div className={styles.field}>
            <label className={styles.label} htmlFor="new-user-email">
              邮箱
            </label>
            <input
              aria-describedby={
                errors.email ? "new-user-email-error" : undefined
              }
              aria-invalid={Boolean(errors.email)}
              autoComplete="off"
              className={cn(styles.input, errors.email && styles.inputError)}
              id="new-user-email"
              maxLength={100}
              onChange={(event) => updateTextField("email", event.target.value)}
              placeholder="请输入邮箱"
              ref={emailInputRef}
              spellCheck={false}
              type="email"
              value={form.email}
            />
            {errors.email ? (
              <p className={styles.error} id="new-user-email-error" role="alert">
                {errors.email}
              </p>
            ) : null}
          </div>

          {/* 字段 4：密码输入框 + 条件渲染的错误提示 */}
          <div className={styles.field}>
            <label className={styles.label} htmlFor="new-user-password">
              密码
            </label>
            <input
              aria-describedby={
                errors.password ? "new-user-password-error" : undefined
              }
              aria-invalid={Boolean(errors.password)}
              autoComplete="new-password"
              className={cn(
                styles.input,
                errors.password && styles.inputError,
              )}
              id="new-user-password"
              maxLength={64}
              onChange={(event) =>
                updateTextField("password", event.target.value)
              }
              placeholder="••••••••"
              ref={passwordInputRef}
              type="password"
              value={form.password}
            />
            {errors.password ? (
              <p
                className={styles.error}
                id="new-user-password-error"
                role="alert"
              >
                {errors.password}
              </p>
            ) : null}
          </div>

          {/* 底部按钮区：右对齐的“取消”和“确认”提交按钮 */}
          <div className={styles.footer}>
            <button
              className={styles.cancelButton}
              onClick={onCancel}
              type="button"
            >
              取消
            </button>
            <button className={styles.confirmButton} type="submit">
              确认
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
