import React, { useState, useEffect, useRef, useCallback } from "react";
import { useExam } from "../context/ExamContext";

function formatTime(seconds) {
  if (seconds <= 0) return "00:00:00";
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return [h, m, s].map((n) => String(n).padStart(2, "0")).join(":");
}

export default function ExamInterface({ onExit }) {
  const {
    questions,
    examEndTime,
    txStatus,
    errorMessage,
    isLoading,
    score,
    submitAnswers,
  } = useExam();

  const [answers, setAnswers] = useState({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [violations, setViolations] = useState(0);
  const [violationMsg, setViolationMsg] = useState(null);
  const [locked, setLocked] = useState(false);

  const hasAutoSubmitted = useRef(false);
  const timerRef = useRef(null);

  // ── Countdown timer ──────────────────────────────────────────────────────────
  useEffect(() => {
    if (!examEndTime) return;

    const tick = () => {
      const now = Math.floor(Date.now() / 1000);
      const remaining = examEndTime - now;
      setSecondsLeft(Math.max(0, remaining));

      if (remaining <= 0 && !hasAutoSubmitted.current) {
        hasAutoSubmitted.current = true;
        const orderedAnswers = {};
        questions.forEach((q) => {
          orderedAnswers[q.id] = answers[q.id] ?? -1;
        });
        submitAnswers(orderedAnswers);
      }
    };

    tick();
    timerRef.current = setInterval(tick, 1000);
    return () => clearInterval(timerRef.current);
  }, [examEndTime, questions, answers, submitAnswers]);

  // ── Anti-cheat monitoring ────────────────────────────────────────────────────
  useEffect(() => {
    const MAX_VIOLATIONS = 3;

    const warn = (reason) => {
      setViolations((prev) => {
        const next = prev + 1;
        setViolationMsg(`⚠ Violation ${next}/${MAX_VIOLATIONS}: ${reason}`);
        if (next >= MAX_VIOLATIONS) {
          setLocked(true);
          clearInterval(timerRef.current);
        }
        return next;
      });
    };

    const onBlur = () => warn("Window lost focus");
    const onVisible = () => {
      if (document.visibilityState === "hidden") warn("Tab switched or minimized");
    };
    const onContext = (e) => e.preventDefault();
    const onKey = (e) => {
      if (
        e.key === "F12" ||
        (e.ctrlKey && e.shiftKey && e.key === "I") ||
        (e.ctrlKey && e.key === "u") ||
        e.key === "PrintScreen"
      ) {
        e.preventDefault();
        warn(`Blocked key: ${e.key}`);
      }
    };

    window.addEventListener("blur", onBlur);
    document.addEventListener("visibilitychange", onVisible);
    document.addEventListener("contextmenu", onContext);
    document.addEventListener("keydown", onKey);

    return () => {
      window.removeEventListener("blur", onBlur);
      document.removeEventListener("visibilitychange", onVisible);
      document.removeEventListener("contextmenu", onContext);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  // ── Dismiss violation message after 3s ───────────────────────────────────────
  useEffect(() => {
    if (!violationMsg) return;
    const t = setTimeout(() => setViolationMsg(null), 3000);
    return () => clearTimeout(t);
  }, [violationMsg]);

  const selectAnswer = (questionId, optionIndex) => {
    if (txStatus === "pending" || locked) return;
    setAnswers((prev) => ({ ...prev, [questionId]: optionIndex }));
  };

  const handleSubmit = useCallback(() => {
    if (hasAutoSubmitted.current) return;
    hasAutoSubmitted.current = true;
    const orderedAnswers = {};
    questions.forEach((q) => {
      orderedAnswers[q.id] = answers[q.id] ?? -1;
    });
    submitAnswers(orderedAnswers);
  }, [questions, answers, submitAnswers]);

  const currentQ = questions[currentIndex];
  const answeredCount = Object.keys(answers).length;
  const timerCritical = secondsLeft > 0 && secondsLeft < 300;
  const isPending = txStatus === "pending";
  const isSuccess = txStatus === "success";

  // ── Locked screen ─────────────────────────────────────────────────────────────
  if (locked) {
    return (
      <div style={s.fullCenter}>
        <div style={s.lockedCard}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>🔒</div>
          <h2 style={{ color: "#ff4d4d", fontFamily: "monospace", letterSpacing: 2 }}>
            EXAM SUSPENDED
          </h2>
          <p style={{ color: "#aaa", marginTop: 8 }}>
            Too many integrity violations were detected.
          </p>
          <button style={s.outlineBtn} onClick={onExit}>
            EXIT
          </button>
        </div>
      </div>
    );
  }

  // ── Success screen ────────────────────────────────────────────────────────────
  if (isSuccess && score) {
    const pct = Math.round((score.correct / score.total) * 100);
    return (
      <div style={s.fullCenter}>
        <div style={s.successCard}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>✅</div>
          <h2 style={{ color: "#39d98a", fontFamily: "monospace", letterSpacing: 2 }}>
            SUBMITTED
          </h2>
          <p style={{ fontSize: 36, fontWeight: 700, margin: "16px 0 4px", color: "#fff" }}>
            {pct}%
          </p>
          <p style={{ color: "#aaa", fontSize: 14 }}>
            {score.correct} / {score.total} correct
          </p>
          <button style={s.solidBtn} onClick={onExit}>
            BACK TO DASHBOARD
          </button>
        </div>
      </div>
    );
  }

  // ── Loading ───────────────────────────────────────────────────────────────────
  if (isLoading || questions.length === 0) {
    return (
      <div style={s.fullCenter}>
        <div style={{ color: "#aaa", fontFamily: "monospace" }}>
          Loading exam questions…
        </div>
      </div>
    );
  }

  // ── Main exam UI ──────────────────────────────────────────────────────────────
  return (
    <div style={s.wrapper}>
      {/* Header */}
      <div style={s.header}>
        <span style={s.brand}>EXAMCHAIN</span>
        <div
          style={{
            ...s.timer,
            ...(timerCritical ? s.timerRed : {}),
          }}
        >
          {formatTime(secondsLeft)}
        </div>
        <span style={s.progress}>
          {answeredCount}/{questions.length} answered
        </span>
      </div>

      {/* Progress bar */}
      <div style={s.progressTrack}>
        <div
          style={{
            ...s.progressFill,
            width: `${(answeredCount / questions.length) * 100}%`,
          }}
        />
      </div>

      {/* Violation banner */}
      {violationMsg && (
        <div style={s.violationBanner}>{violationMsg}</div>
      )}

      {/* Error banner */}
      {errorMessage && (
        <div style={s.violationBanner}>⚠ {errorMessage}</div>
      )}

      {/* Body */}
      <div style={s.body}>
        {/* Sidebar */}
        <div style={s.sidebar}>
          <p style={s.sideLabel}>QUESTIONS</p>
          <div style={s.qGrid}>
            {questions.map((q, i) => (
              <button
                key={q.id}
                style={{
                  ...s.qBtn,
                  ...(i === currentIndex ? s.qBtnActive : {}),
                  ...(answers[q.id] !== undefined ? s.qBtnAnswered : {}),
                }}
                onClick={() => setCurrentIndex(i)}
              >
                {i + 1}
              </button>
            ))}
          </div>

          {/* Violation indicator */}
          <div style={{ marginTop: "auto" }}>
            <p style={{ ...s.sideLabel, marginBottom: 8 }}>INTEGRITY</p>
            {[0, 1, 2].map((v) => (
              <div
                key={v}
                style={{
                  height: 6,
                  borderRadius: 3,
                  marginBottom: 6,
                  background: violations > v ? "#ff4d4d" : "#2a2a2a",
                  border: `1px solid ${violations > v ? "#ff4d4d" : "#333"}`,
                  transition: "all 0.3s",
                }}
              />
            ))}
          </div>
        </div>

        {/* Question panel */}
        <div style={s.panel}>
          {currentQ && (
            <>
              <div style={s.qNumRow}>
                <span style={s.qNum}>Q{currentIndex + 1}</span>
                <span style={s.qOf}>of {questions.length}</span>
              </div>

              <p style={s.qText}>{currentQ.text}</p>

              <div style={s.optionList}>
                {currentQ.options.map((opt, idx) => {
                  const selected = answers[currentQ.id] === idx;
                  return (
                    <button
                      key={idx}
                      style={{
                        ...s.optBtn,
                        ...(selected ? s.optSelected : {}),
                      }}
                      onClick={() => selectAnswer(currentQ.id, idx)}
                      disabled={isPending}
                    >
                      <span style={s.optLetter}>
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span style={{ flex: 1, textAlign: "left" }}>{opt}</span>
                      {selected && <span style={{ color: "#f5a623" }}>✓</span>}
                    </button>
                  );
                })}
              </div>

              {/* Navigation */}
              <div style={s.navRow}>
                <button
                  style={s.navBtn}
                  onClick={() => setCurrentIndex((p) => Math.max(0, p - 1))}
                  disabled={currentIndex === 0}
                >
                  ← PREV
                </button>
                <button
                  style={s.navBtn}
                  onClick={() =>
                    setCurrentIndex((p) =>
                      Math.min(questions.length - 1, p + 1)
                    )
                  }
                  disabled={currentIndex === questions.length - 1}
                >
                  NEXT →
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Footer */}
      <div style={s.footer}>
        <span style={s.footerNote}>
          Submitting is final and cannot be undone.
        </span>
        <button
          style={{
            ...s.submitBtn,
            ...(isPending ? s.submitDisabled : {}),
          }}
          onClick={handleSubmit}
          disabled={isPending || hasAutoSubmitted.current}
        >
          {isPending ? "SUBMITTING…" : "SUBMIT EXAM"}
        </button>
      </div>
    </div>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const AMBER = "#f5a623";
const BG = "#0a0a0a";
const SURFACE = "#111";
const SURFACE2 = "#1a1a1a";
const BORDER = "#2a2a2a";
const TEXT = "#e0e0e0";
const TEXT_DIM = "#666";

const s = {
  wrapper: {
    display: "flex",
    flexDirection: "column",
    height: "100vh",
    background: BG,
    color: TEXT,
    fontFamily: "'Segoe UI', sans-serif",
    overflow: "hidden",
    userSelect: "none",
  },
  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "0 28px",
    height: 56,
    background: SURFACE,
    borderBottom: `1px solid ${BORDER}`,
    flexShrink: 0,
  },
  brand: {
    fontFamily: "monospace",
    fontSize: 14,
    fontWeight: 700,
    color: AMBER,
    letterSpacing: 3,
  },
  timer: {
    fontFamily: "monospace",
    fontSize: 22,
    fontWeight: 700,
    color: TEXT,
    padding: "4px 18px",
    border: `1px solid ${BORDER}`,
    borderRadius: 4,
    transition: "all 0.3s",
  },
  timerRed: {
    color: "#ff4d4d",
    border: "1px solid #ff4d4d",
    background: "rgba(255,77,77,0.06)",
  },
  progress: {
    fontFamily: "monospace",
    fontSize: 12,
    color: TEXT_DIM,
  },
  progressTrack: {
    height: 3,
    background: BORDER,
    flexShrink: 0,
  },
  progressFill: {
    height: "100%",
    background: AMBER,
    transition: "width 0.4s ease",
  },
  violationBanner: {
    padding: "10px 28px",
    background: "rgba(255,77,77,0.1)",
    borderBottom: "1px solid rgba(255,77,77,0.3)",
    fontFamily: "monospace",
    fontSize: 13,
    color: "#ff4d4d",
    flexShrink: 0,
  },
  body: {
    display: "flex",
    flex: 1,
    overflow: "hidden",
  },
  sidebar: {
    width: 180,
    background: SURFACE,
    borderRight: `1px solid ${BORDER}`,
    padding: 20,
    display: "flex",
    flexDirection: "column",
    gap: 12,
    flexShrink: 0,
    overflowY: "auto",
  },
  sideLabel: {
    fontFamily: "monospace",
    fontSize: 9,
    letterSpacing: 3,
    color: TEXT_DIM,
    margin: 0,
  },
  qGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(4, 1fr)",
    gap: 6,
  },
  qBtn: {
    fontFamily: "monospace",
    fontSize: 12,
    padding: "6px 0",
    background: SURFACE2,
    border: `1px solid ${BORDER}`,
    color: TEXT_DIM,
    borderRadius: 3,
    cursor: "pointer",
  },
  qBtnActive: {
    border: `1px solid ${AMBER}`,
    color: AMBER,
    background: "rgba(245,166,35,0.06)",
  },
  qBtnAnswered: {
    background: "rgba(57,217,138,0.08)",
    border: "1px solid rgba(57,217,138,0.3)",
    color: "#39d98a",
  },
  panel: {
    flex: 1,
    padding: "40px 56px",
    overflowY: "auto",
    display: "flex",
    flexDirection: "column",
    gap: 28,
  },
  qNumRow: {
    display: "flex",
    alignItems: "baseline",
    gap: 8,
  },
  qNum: {
    fontFamily: "monospace",
    fontSize: 32,
    fontWeight: 700,
    color: AMBER,
    lineHeight: 1,
  },
  qOf: {
    fontFamily: "monospace",
    fontSize: 13,
    color: TEXT_DIM,
  },
  qText: {
    fontSize: 18,
    lineHeight: 1.7,
    color: TEXT,
    margin: 0,
    maxWidth: 680,
  },
  optionList: {
    display: "flex",
    flexDirection: "column",
    gap: 10,
    maxWidth: 680,
  },
  optBtn: {
    display: "flex",
    alignItems: "center",
    gap: 14,
    padding: "14px 18px",
    background: SURFACE,
    border: `1px solid ${BORDER}`,
    borderRadius: 6,
    color: TEXT,
    cursor: "pointer",
    fontSize: 15,
    fontFamily: "'Segoe UI', sans-serif",
    transition: "all 0.15s",
  },
  optSelected: {
    border: `1px solid ${AMBER}`,
    background: "rgba(245,166,35,0.07)",
  },
  optLetter: {
    fontFamily: "monospace",
    fontSize: 13,
    color: AMBER,
    fontWeight: 700,
    minWidth: 18,
  },
  navRow: {
    display: "flex",
    gap: 10,
    maxWidth: 680,
  },
  navBtn: {
    fontFamily: "monospace",
    fontSize: 12,
    letterSpacing: 1,
    padding: "9px 22px",
    background: "transparent",
    border: `1px solid ${BORDER}`,
    color: TEXT_DIM,
    borderRadius: 4,
    cursor: "pointer",
  },
  footer: {
    display: "flex",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: 20,
    padding: "14px 40px",
    borderTop: `1px solid ${BORDER}`,
    background: SURFACE,
    flexShrink: 0,
  },
  footerNote: {
    fontFamily: "monospace",
    fontSize: 11,
    color: TEXT_DIM,
  },
  submitBtn: {
    fontFamily: "monospace",
    fontSize: 13,
    letterSpacing: 1,
    padding: "12px 28px",
    background: AMBER,
    color: "#000",
    border: "none",
    borderRadius: 4,
    cursor: "pointer",
    fontWeight: 700,
  },
  submitDisabled: {
    background: "#c07d10",
    cursor: "not-allowed",
  },
  fullCenter: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    height: "100vh",
    background: BG,
    fontFamily: "'Segoe UI', sans-serif",
  },
  lockedCard: {
    textAlign: "center",
    padding: "48px 56px",
    background: SURFACE,
    border: "1px solid #2a2a2a",
    borderRadius: 8,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 12,
  },
  successCard: {
    textAlign: "center",
    padding: "48px 56px",
    background: SURFACE,
    border: "1px solid rgba(57,217,138,0.3)",
    borderRadius: 8,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 8,
  },
  solidBtn: {
    marginTop: 16,
    fontFamily: "monospace",
    fontSize: 13,
    letterSpacing: 1,
    padding: "12px 28px",
    background: AMBER,
    color: "#000",
    border: "none",
    borderRadius: 4,
    cursor: "pointer",
    fontWeight: 700,
  },
  outlineBtn: {
    marginTop: 16,
    fontFamily: "monospace",
    fontSize: 12,
    letterSpacing: 1,
    padding: "10px 24px",
    background: "transparent",
    border: "1px solid #ff4d4d",
    color: "#ff4d4d",
    borderRadius: 4,
    cursor: "pointer",
  },
};