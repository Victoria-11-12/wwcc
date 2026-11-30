import type { RefObject } from "react";
import styles from "./ProfileFields.module.css";

/** ProfileFields 组件接收的属性。 */
export type ProfileFieldsProps = {
  /** 当前已经保存的用户名。 */
  username: string;

  /** 编辑状态下正在输入、尚未保存的用户名。 */
  draftUsername: string;

  /** 用户邮箱，当前始终只读。 */
  email: string;

  /** 用户身份文案，例如“普通用户”。 */
  roleLabel: string;

  /** 当前是否处于用户名修改状态。 */
  isEditing: boolean;

  /** 用户名输入框内容变化时执行的回调。 */
  onUsernameChange: (value: string) => void;

  /** 用于让父组件在进入编辑状态后聚焦用户名输入框。 */
  usernameInputRef: RefObject<HTMLInputElement | null>;
};

/**
 * 个人信息表单字段。
 *
 * 用户名在编辑状态下可以修改；邮箱始终只读；
 * 身份使用标签展示，不提供切换功能。
 */
export default function ProfileFields({
  // 当前已经保存、用于展示的用户名。
  username,

  // 编辑状态下正在输入、尚未保存的用户名。
  draftUsername,

  // 当前用户的邮箱地址，始终只读。
  email,

  // 当前用户身份文案，例如“普通用户”。
  roleLabel,

  // 是否处于用户名修改状态。
  isEditing,

  // 用户名草稿发生变化时通知父组件更新状态。
  onUsernameChange,

  // 绑定用户名输入框，便于进入编辑状态后自动聚焦。
  usernameInputRef,
}: ProfileFieldsProps) {
  return (
    <div className={styles.fields}>
      {/* 用户名资料行。 */}
      <div className={styles.row}>
        {/* 左侧字段标题。 */}
        <span className={styles.label}>用户名</span>

        <input
          /*
           * 绑定父组件传入的 ref。
           * 进入编辑状态后可以调用 focus() 让输入框获得焦点。
           */
          ref={usernameInputRef}
          /* 应用统一的资料输入框样式。 */
          className={styles.input}
          /* 用户名使用普通文本输入类型。 */
          type="text"
          /*
           * 非编辑状态展示已保存的用户名；
           * 编辑状态展示正在修改的草稿。
           */
          value={isEditing ? draftUsername : username}
          /*
           * 非编辑状态下禁止修改。
           * 只有点击“修改”进入编辑状态后才可以输入。
           */
          readOnly={!isEditing}
          /*
           * 用户输入时更新父组件中的草稿值。
           * 非编辑状态下不会触发实际修改。
           */
          onChange={(event) => {
            if (isEditing) {
              onUsernameChange(event.target.value);
            }
          }}
          /* 浏览器自动填充时识别为用户名字段。 */
          autoComplete="username"
          /* 为屏幕阅读器提供明确的字段名称。 */
          aria-label="用户名"
        />
      </div>

      {/* 邮箱资料行。 */}
      <div className={styles.row}>
        {/* 左侧字段标题。 */}
        <span className={styles.label}>邮箱</span>

        <input
          /* 邮箱输入框与用户名输入框使用相同外观。 */
          className={styles.input}
          /* 使用邮箱输入类型。 */
          type="email"
          /* 展示当前用户资料中的邮箱地址。 */
          value={email}
          /*
           * 邮箱始终只读。
           * 即使用户进入编辑状态，也只能修改用户名。
           */
          readOnly
          /* 向辅助技术明确说明该字段不可编辑。 */
          aria-readonly="true"
          /* 浏览器自动填充时识别为邮箱字段。 */
          autoComplete="email"
          /* 为屏幕阅读器提供明确的字段名称。 */
          aria-label="邮箱"
        />
      </div>

      {/* 身份资料行。 */}
      <div className={styles.row}>
        {/* 左侧字段标题。 */}
        <span className={styles.label}>身份</span>

        {/* 使用浅蓝色标签展示身份，当前不提供切换能力。 */}
        <span className={styles.roleBadge}>{roleLabel}</span>
      </div>
    </div>
  );
}
