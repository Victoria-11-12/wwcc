"use client";

import { useEffect, useRef, useState } from "react";

// 表单需要保存和更新界面状态，所以放在客户端组件中运行。
import BookSearch from "@/components/check/BookSearch";
import BookSelector from "@/components/check/BookSelector";
import ManuscriptInput, {
  type ManuscriptMode,
} from "@/components/check/ManuscriptInput";
import SubmitNotice from "@/components/check/SubmitNotice";

import styles from "./CheckForm.module.css";

// 提交提示只包含是否显示和提示文字。
interface SubmitNoticeState {
  visible: boolean;
  message: string;
}

// 表单层只保存选书、输入方式和提交提示。
interface CheckFormState {
  selectedBook: string | null; // 已选书籍；null 表示还没有选书。
  manuscriptMode: ManuscriptMode; // 当前是上传文档还是粘贴文本。
  submitNotice: SubmitNoticeState; // 提交后要显示的提示信息。
}

// 初始页面不选书，默认使用上传方式，也不显示提交提示。
const INITIAL_STATE: CheckFormState = {
  selectedBook: null, // 初始没有选择对标书籍。
  manuscriptMode: "upload", // 默认使用“上传文档”方式。
  submitNotice: {
    visible: false, // 初始不显示提示。
    message: "请先登录", // 未登录提交时使用的提示文字。
  },
};

// 提示显示 2.5 秒后自动消失，避免一直挡住页面内容。
const NOTICE_DURATION_MS = 2500;

export default function CheckForm() {
  // 子组件只负责显示，选书、搜索和提示数据都由这里统一提供。
  const [formState, setFormState] =
    useState<CheckFormState>(INITIAL_STATE);

  // 记录当前的提示定时器；再次提交时先取消旧定时器，防止提示提前消失。
  const noticeTimerRef = useRef<number | null>(null);

  // 组件卸载时清理定时器，避免离开页面后继续修改已经不存在的组件。
  useEffect(() => {
    return () => {
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current);
      }
    };
  }, []);

  function handleSubmit() {
    // 未登录时显示提示；使用函数式更新避免覆盖用户已经填写的内容。
    setFormState((current) => ({
      ...current,
      submitNotice: {
        visible: true,
        message: "请先登录",
      },
    }));

    // 连续点击时取消上一次计时，再从点击时刻重新计算提示时长。
    if (noticeTimerRef.current !== null) {
      window.clearTimeout(noticeTimerRef.current);
    }

    // 计时结束时只隐藏提示，其他表单状态保持不变。
    noticeTimerRef.current = window.setTimeout(() => {
      setFormState((current) => ({
        ...current,
        submitNotice: {
          ...current.submitNotice,
          visible: false,
        },
      }));
      noticeTimerRef.current = null; // 清理引用，表示当前没有正在运行的提示计时器。
    }, NOTICE_DURATION_MS);
  }

  function handleBookSelect(book: string) {
    // 下拉和搜索选书都汇总到这里，确保表单只保存一本书。
    setFormState((current) => ({
      ...current,
      selectedBook: book,
    }));
  }

  function handleManuscriptModeChange(mode: ManuscriptMode) {
    // 两种输入方式互斥，切换时直接替换当前模式。
    setFormState((current) => ({
      ...current,
      manuscriptMode: mode,
    }));
  }

  return (
    <section className={styles.card} aria-label="查重表单">
      {/* 初始状态下提示组件不会显示。 */}
      <SubmitNotice notice={formState.submitNotice} />

      {/* 上半区包含书籍分类和搜索框。 */}
      <div className={styles.booksSection}>
        <BookSelector
          selectedBook={formState.selectedBook}
          onBookSelect={handleBookSelect}
        />
        {/* 搜索词和建议列表由搜索组件自己管理，选书结果回写表单。 */}
        <BookSearch onBookSelect={handleBookSelect} />
      </div>

      {/* 下半区用于上传文档或粘贴文本。 */}
      <div className={styles.manuscriptSection}>
        {/* 当前模式由表单保存，点击切换后再传回组件决定显示内容。 */}
        <ManuscriptInput
          mode={formState.manuscriptMode}
          onModeChange={handleManuscriptModeChange}
        />
      </div>

      {/* TODO：待查重提交流程确定后，在登录用户点击时接入提交和报告流程。 */}
      <button
        className={styles.submitButton}
        type="button"
        onClick={handleSubmit}
      >
        提交
      </button>
    </section>
  );
}
