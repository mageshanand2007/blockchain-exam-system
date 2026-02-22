import React, { useState } from "react";
import { useExam } from "../context/ExamContext";
import ExamInterface from "./ExamInterface";

export default function StudentDashboard() {
  const {
    walletAddress,
    isVerified,
    hasAttempted,
    examActive,
    isLoading,
    errorMessage,
    score,
    txStatus,
    verifyStudent,
    startExam,
    resetExam,
    clearError,
  } = useExam();

  const [showExam, setShowExam] = useState(false);

  const handleStartExam = () => {
    startExam();
    setShowExam(true);
  };

  const handleExitExam = () => {
    setShowExam(false);
    resetExam();
  };

  // Show exam interface when active
  if (showExam && examActive) {
    return <ExamInterface onExit={handleExitExam} />;
  }

  // Show result if just completed
  if (showExam && txStatus === "success" && score) {
    return <ExamInterface onExit={handleExitExam} />;
  }

  // ── Dashboard UI ──────────────────────────────────────────────────────────────
  return (
    <div style={d.page}>
      {/* Topbar */}
      <div style={d.topbar}>
        <span style={d.logo}>EXAMCHAIN</span>
        <div style={d.walletChip}>
          <span style={d.dot} />
          <span style={d.walletText}>{walletAddress}</span>
        </div>
      </div>

      {/* Error banner */}
      {errorMessage && (
        <div style={d.errorBanner}>
          ⚠ {errorMessage}
          <button style={d.closeBtn} onClick={clearError}>✕</button>
        </div>
      )}

      <div style={d.content}>
        {/* Page title */}
        <div style={d.pageHeader}>
          <h1 style={d.pageTitle}>Student Portal</h1>
          <p style={d.pageSub}>Your blockchain-secured examination dashboard</p>
        </div>

        {/* Status cards */}
        <div style={d.cardGrid}>
          <StatusCard
            icon="👤"
            label="VERIFICATION"
            value={isVerified ? "VERIFIED" : "NOT VERIFIED"}
            valueColor={isVerified ? "#39d98a" : "#ff6b6b"}
            sub={isVerified ? "You are eligible to sit exams" : "Click below to verify"}
          />
          <StatusCard
            icon="📋"
            label="EXAM STATUS"
            value={hasAttempted ? "COMPLETED" : "NOT ATTEMPTED"}
            valueColor={hasAttempted ? "#ffc83c" : "#aaa"}
            sub={hasAttempted ? "Your result is recorded" : "No submission yet"}
          />
          <StatusCard
            icon="🏆"
            label="LAST SCORE"
            value={score ? `${Math.round((score.correct / score.total) * 100)}%` : "N/A"}
            valueColor={
              score
                ? score.correct / score.total >= 0.5
                  ? "#39d98a"
                  : "#ff6b6b"
                : "#aaa"
            }
            sub={
              score
                ? `${score.correct} of ${score.total} correct`
                : "No result yet"
            }
          />
        </div>

        {/* Exam card */}
        <div style={d.examCard}>
          <div style={d.examCardLeft}>
            <span style={d.examBadge}>📝 MOCK EXAM</span>
            <h2 style={d.examTitle}>General Knowledge Test</h2>
            <p style={d.examMeta}>5 Questions · 30 Minutes · Multiple Choice</p>
            <p style={d.examDesc}>
              This is a timed exam. Tab switching and window focus loss are
              monitored. Your answers will be submitted automatically when time
              runs out.
            </p>

            {/* Rules */}
            <ul style={d.ruleList}>
              {[
                "Do not switch tabs during the exam",
                "Do not open developer tools",
                "3 violations will lock your session",
                "Submission is final and irreversible",
              ].map((rule, i) => (
                <li key={i} style={d.ruleItem}>
                  <span style={d.ruleDot} />
                  {rule}
                </li>
              ))}
            </ul>
          </div>

          <div style={d.examCardRight}>
            {/* Step 1: Verify */}
            {!isVerified && (
              <div style={d.stepBox}>
                <p style={d.stepNum}>STEP 1</p>
                <p style={d.stepTitle}>Verify your identity</p>
                <p style={d.stepDesc}>
                  You must be verified before you can access the exam.
                </p>
                <button
                  style={d.verifyBtn}
                  onClick={verifyStudent}
                  disabled={isLoading}
                >
                  {isLoading ? "VERIFYING…" : "VERIFY NOW"}
                </button>
              </div>
            )}

            {/* Step 2: Start exam */}
            {isVerified && !hasAttempted && (
              <div style={d.stepBox}>
                <p style={d.stepNum}>STEP 2</p>
                <p style={d.stepTitle}>Start your exam</p>
                <p style={d.stepDesc}>
                  You are verified and ready. Click below when you are ready to
                  begin. The timer starts immediately.
                </p>
                <button
                  style={d.startBtn}
                  onClick={handleStartExam}
                  disabled={isLoading}
                >
                  {isLoading ? "LOADING…" : "START EXAM →"}
                </button>
              </div>
            )}

            {/* Already attempted */}
            {hasAttempted && score && (
              <div style={d.resultBox}>
                <div style={{ fontSize: 40, marginBottom: 8 }}>
                  {score.correct / score.total >= 0.5 ? "🎉" : "📚"}
                </div>
                <p
                  style={{
                    fontFamily: "monospace",
                    fontSize: 32,
                    fontWeight: 700,
                    color:
                      score.correct / score.total >= 0.5 ? "#39d98a" : "#ff6b6b",
                    margin: "0 0 4px",
                  }}
                >
                  {Math.round((score.correct / score.total) * 100)}%
                </p>
                <p style={{ color: "#aaa", fontSize: 14, marginBottom: 20 }}>
                  {score.correct} / {score.total} correct answers
                </p>
                <p
                  style={{
                    fontFamily: "monospace",
                    fontSize: 11,
                    color:
                      score.correct / score.total >= 0.5 ? "#39d98a" : "#ff6b6b",
                    letterSpacing: 2,
                    marginBottom: 20,
                  }}
                >
                  {score.correct / score.total >= 0.5 ? "✓ PASSED" : "✗ FAILED"}
                </p>
                <button style={d.resetBtn} onClick={resetExam}>
                  RESET &amp; RETRY
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Info footer */}
        <p style={d.footerNote}>
          Wallet: <span style={{ fontFamily: "monospace" }}>{walletAddress}</span>
          &nbsp;·&nbsp;Mock mode — no blockchain required
        </p>
      </div>
    </div>
  );
}

// ─── StatusCard ───────────────────────────────────────────────────────────────
function StatusCard({ icon, label, value, valueColor, sub }) {
  return (
    <div style={d.statCard}>
      <span style={{ fontSize: 24 }}>{icon}</span>
      <div>
        <p style={d.statLabel}>{label}</p>
        <p style={{ ...d.statValue, color: valueColor }}>{value}</p>
        <p style={d.statSub}>{sub}</p>
      </div>
    </div>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const BG = "#0c0f12";
const SURFACE = "#131720";
const SURFACE2 = "#1a1f2e";
const BORDER = "#1e2535";
const TEXT = "#d4dae8";
const TEXT_DIM = "#4a5568";
const CYAN = "#00c8e6";
const AMBER = "#f5a623";
const GREEN = "#39d98a";

const d = {
  page: {
    minHeight: "100vh",
    background: BG,
    color: TEXT,
    fontFamily: "'Segoe UI', 'Helvetica Neue', sans-serif",
  },
  topbar: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "0 40px",
    height: 58,
    background: SURFACE,
    borderBottom: `1px solid ${BORDER}`,
  },
  logo: {
    fontFamily: "monospace",
    fontSize: 14,
    fontWeight: 700,
    color: CYAN,
    letterSpacing: 3,
  },
  walletChip: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    padding: "5px 14px",
    background: SURFACE2,
    border: `1px solid ${BORDER}`,
    borderRadius: 4,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: "50%",
    background: GREEN,
    display: "inline-block",
  },
  walletText: {
    fontFamily: "monospace",
    fontSize: 12,
    color: TEXT_DIM,
  },
  errorBanner: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "10px 40px",
    background: "rgba(255,107,107,0.08)",
    borderBottom: "1px solid rgba(255,107,107,0.2)",
    fontFamily: "monospace",
    fontSize: 12,
    color: "#ff6b6b",
  },
  closeBtn: {
    background: "transparent",
    border: "none",
    color: "#ff6b6b",
    cursor: "pointer",
    fontSize: 14,
  },
  content: {
    padding: "40px",
    maxWidth: 1100,
    margin: "0 auto",
    display: "flex",
    flexDirection: "column",
    gap: 32,
  },
  pageHeader: { display: "flex", flexDirection: "column", gap: 4 },
  pageTitle: { fontSize: 28, fontWeight: 700, color: TEXT, margin: 0 },
  pageSub: { fontSize: 14, color: TEXT_DIM, margin: 0 },
  cardGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(3, 1fr)",
    gap: 16,
  },
  statCard: {
    display: "flex",
    alignItems: "flex-start",
    gap: 14,
    padding: "20px 22px",
    background: SURFACE,
    border: `1px solid ${BORDER}`,
    borderRadius: 8,
  },
  statLabel: {
    fontFamily: "monospace",
    fontSize: 9,
    letterSpacing: 3,
    color: TEXT_DIM,
    margin: "0 0 4px",
  },
  statValue: {
    fontFamily: "monospace",
    fontSize: 13,
    fontWeight: 700,
    letterSpacing: 1,
    margin: "0 0 3px",
  },
  statSub: { fontSize: 11, color: TEXT_DIM, margin: 0 },
  examCard: {
    display: "flex",
    gap: 0,
    background: SURFACE,
    border: `1px solid ${BORDER}`,
    borderRadius: 10,
    overflow: "hidden",
  },
  examCardLeft: {
    flex: 1,
    padding: "36px 40px",
    borderRight: `1px solid ${BORDER}`,
    display: "flex",
    flexDirection: "column",
    gap: 14,
  },
  examBadge: {
    fontFamily: "monospace",
    fontSize: 10,
    letterSpacing: 2,
    color: CYAN,
    display: "inline-block",
  },
  examTitle: { fontSize: 22, fontWeight: 700, color: TEXT, margin: 0 },
  examMeta: {
    fontFamily: "monospace",
    fontSize: 11,
    color: TEXT_DIM,
    letterSpacing: 1,
    margin: 0,
  },
  examDesc: { fontSize: 13, color: TEXT_DIM, lineHeight: 1.7, margin: 0 },
  ruleList: {
    listStyle: "none",
    padding: 0,
    margin: "4px 0 0",
    display: "flex",
    flexDirection: "column",
    gap: 8,
  },
  ruleItem: {
    display: "flex",
    alignItems: "flex-start",
    gap: 10,
    fontSize: 12,
    color: TEXT_DIM,
    lineHeight: 1.5,
  },
  ruleDot: {
    width: 4,
    height: 4,
    borderRadius: "50%",
    background: AMBER,
    flexShrink: 0,
    marginTop: 6,
    display: "inline-block",
  },
  examCardRight: {
    width: 340,
    padding: "36px 36px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  stepBox: {
    display: "flex",
    flexDirection: "column",
    gap: 10,
    width: "100%",
  },
  stepNum: {
    fontFamily: "monospace",
    fontSize: 9,
    letterSpacing: 3,
    color: CYAN,
    margin: 0,
  },
  stepTitle: { fontSize: 16, fontWeight: 600, color: TEXT, margin: 0 },
  stepDesc: { fontSize: 12, color: TEXT_DIM, lineHeight: 1.6, margin: 0 },
  verifyBtn: {
    marginTop: 8,
    fontFamily: "monospace",
    fontSize: 12,
    letterSpacing: 1,
    padding: "12px 0",
    background: "transparent",
    border: `1px solid ${CYAN}`,
    color: CYAN,
    borderRadius: 4,
    cursor: "pointer",
    fontWeight: 700,
  },
  startBtn: {
    marginTop: 8,
    fontFamily: "monospace",
    fontSize: 13,
    letterSpacing: 1,
    padding: "14px 0",
    background: AMBER,
    color: "#000",
    border: "none",
    borderRadius: 4,
    cursor: "pointer",
    fontWeight: 700,
  },
  resultBox: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    width: "100%",
  },
  resetBtn: {
    fontFamily: "monospace",
    fontSize: 11,
    letterSpacing: 1,
    padding: "10px 24px",
    background: "transparent",
    border: `1px solid ${BORDER}`,
    color: TEXT_DIM,
    borderRadius: 4,
    cursor: "pointer",
  },
  footerNote: {
    fontFamily: "monospace",
    fontSize: 11,
    color: TEXT_DIM,
    textAlign: "center",
  },
};