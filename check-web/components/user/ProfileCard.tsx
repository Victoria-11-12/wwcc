"use client";

import { useEffect, useRef, useState } from "react";
import ProfileAvatar from "./ProfileAvatar";
import ProfileFields from "./ProfileFields";
import styles from "./ProfileCard.module.css";

/** 个人信息页面使用的基础用户资料。 */
export type UserProfile = {
  /** 当前用户名。 */
  username: string;

  /** 当前用户邮箱。 */
  email: string;

  /** 当前用户身份文案。 */
  roleLabel: string;
};

/** ProfileCard 组件接收的属性。 */
type ProfileCardProps = {
  /** 可选的初始用户资料；后端接入后由页面传入真实数据。 */
  initialProfile?: UserProfile;
};

/*
 * 当前后端尚未提供用户资料接口，因此使用与设计稿一致的示例数据。
 * TODO: 接入用户资料接口后删除这份示例数据，改为从接口加载。
 */
const FALLBACK_PROFILE: UserProfile = {
  username: "用户名1",
  email: "user1@example.com",
  roleLabel: "普通用户",
};

/**
 * 个人信息卡片。
 *
 * 负责保存已确认的用户资料、编辑草稿和编辑状态，
 * 并组合头像与资料字段。邮箱和身份始终不可修改。
 */
export default function ProfileCard({
  initialProfile = FALLBACK_PROFILE,
}: ProfileCardProps) {
  // 保存当前已经确认并展示的用户资料。
  const [profile, setProfile] = useState<UserProfile>(initialProfile);

  // 保存编辑中的用户名草稿；在点击保存前不会覆盖正式用户名。
  const [draftUsername, setDraftUsername] = useState(initialProfile.username);

  // 控制当前是否处于用户名编辑状态。
  const [isEditing, setIsEditing] = useState(false);

  // 保存用户名校验错误；null 表示当前没有错误。
  const [error, setError] = useState<string | null>(null);

  // 指向用户名输入框，用于进入编辑状态后自动聚焦。
  const usernameInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // 非编辑状态不需要处理输入框焦点。
    if (!isEditing) return;

    /*
     * 等浏览器完成本轮渲染后再操作输入框。
     * 这样可以确保输入框已经切换为可编辑状态。
     */
    const frameId = requestAnimationFrame(() => {
      const input = usernameInputRef.current;
      if (!input) return;

      // 让用户名输入框获得键盘焦点。
      input.focus();

      /*
       * 将光标移动到已有用户名的末尾，
       * 避免用户输入时还要手动移动光标。
       */
      input.setSelectionRange(input.value.length, input.value.length);
    });

    // 组件退出编辑状态或卸载时取消尚未执行的动画帧。
    return () => cancelAnimationFrame(frameId);
  }, [isEditing]);

  /** 点击“修改”按钮时进入用户名编辑状态。 */
  const handleStartEditing = () => {
    // 每次开始编辑时都从已保存的用户名创建新草稿。
    setDraftUsername(profile.username);

    // 清除上一次可能残留的错误提示。
    setError(null);

    // 切换到编辑状态。
    setIsEditing(true);
  };

  /** 点击“保存修改”时校验并保存用户名。 */
  const handleSave = () => {
    // 去掉用户名首尾空格后再判断是否为空。
    const nextUsername = draftUsername.trim();

    // 用户名不能只包含空格，也不能为空。
    if (!nextUsername) {
      setError("用户名不能为空");
      return;
    }

    /*
     * 当前没有用户资料更新接口，因此只更新页面状态。
     * TODO: 接入真实保存接口；请求失败时保留编辑状态和输入内容，
     * 并展示后端返回的可读错误信息。
     */
    setProfile((currentProfile) => ({
      ...currentProfile,
      username: nextUsername,
    }));

    // 保存成功后同步草稿，保证再次进入编辑时内容一致。
    setDraftUsername(nextUsername);

    // 清除错误并退出编辑状态。
    setError(null);
    setIsEditing(false);
  };

  return (
    <section className={styles.card} aria-label="个人信息">
      {/* 卡片标题。 */}
      <h1 className={styles.title}>个人信息</h1>

      {/* 默认头像区域。 */}
      <div className={styles.avatarArea}>
        <ProfileAvatar />
      </div>

      {/* 用户名、邮箱和身份字段。 */}
      <div className={styles.fieldsArea}>
        <ProfileFields
          /* 已保存的正式用户名。 */
          username={profile.username}
          /* 编辑过程中使用的用户名草稿。 */
          draftUsername={draftUsername}
          /* 邮箱始终只读。 */
          email={profile.email}
          /* 身份标签文案。 */
          roleLabel={profile.roleLabel}
          /* 将编辑状态传给字段组件。 */
          isEditing={isEditing}
          /* 输入变化时更新草稿，不直接修改正式资料。 */
          onUsernameChange={setDraftUsername}
          /* 将输入框引用传给字段组件。 */
          usernameInputRef={usernameInputRef}
        />
      </div>

      {/* 错误提示区域，无论是否有错误都保留固定高度。 */}
      <div className={styles.messageArea}>
        {error && (
          <p className={styles.error} role="alert">
            {error}
          </p>
        )}
      </div>

      {/* 根据编辑状态切换底部按钮文案与行为。 */}
      <button
        className={styles.submitButton}
        /*
         * 使用 button 类型，避免未来把卡片包进 form 时
         * 发生意外的默认提交行为。
         */
        type="button"
        onClick={isEditing ? handleSave : handleStartEditing}
      >
        {isEditing ? "保存修改" : "修改"}
      </button>
    </section>
  );
}
