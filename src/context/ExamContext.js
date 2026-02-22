import React, { createContext, useContext, useState, useCallback } from "react";

const ExamContext = createContext(null);

export function useExam() {
  const ctx = useContext(ExamContext);
  if (!ctx) throw new Error("useExam must be used inside ExamProvider");
  return ctx;
}

/* ================= TECH GK QUESTIONS ================= */

const MOCK_QUESTIONS = [
  {
    id: 1,
    text: "Who is the founder of Microsoft?",
    options: ["Steve Jobs", "Bill Gates", "Elon Musk", "Mark Zuckerberg"],
  },
  {
    id: 2,
    text: "What does CPU stand for?",
    options: [
      "Central Processing Unit",
      "Computer Power Unit",
      "Central Program Unit",
      "Control Processing Unit",
    ],
  },
  {
    id: 3,
    text: "Which company owns Android?",
    options: ["Apple", "Microsoft", "Google", "Amazon"],
  },
  {
    id: 4,
    text: "What does HTML stand for?",
    options: [
      "High Text Machine Language",
      "Hyper Text Markup Language",
      "Hyper Tool Mark Language",
      "High Transfer Markup Language",
    ],
  },
  {
    id: 5,
    text: "Which language is mainly used for web development?",
    options: ["Python", "Java", "JavaScript", "C++"],
  },
  {
    id: 6,
    text: "Who is the CEO of Tesla?",
    options: ["Jeff Bezos", "Elon Musk", "Sundar Pichai", "Tim Cook"],
  },
  {
    id: 7,
    text: "What does RAM stand for?",
    options: [
      "Random Access Memory",
      "Read Access Memory",
      "Run Access Memory",
      "Rapid Action Memory",
    ],
  },
  {
    id: 8,
    text: "Which company developed Windows OS?",
    options: ["Apple", "Google", "Microsoft", "IBM"],
  },
  {
    id: 9,
    text: "Which protocol is used for secure websites?",
    options: ["HTTP", "FTP", "HTTPS", "SMTP"],
  },
  {
    id: 10,
    text: "What is GitHub mainly used for?",
    options: [
      "Video streaming",
      "Code hosting and collaboration",
      "Online shopping",
      "Social networking",
    ],
  },
];

/* =============== CORRECT ANSWERS ================= */

const CORRECT_ANSWERS = {
  1: 1, // Bill Gates
  2: 0, // CPU
  3: 2, // Google
  4: 1, // HTML
  5: 2, // JavaScript
  6: 1, // Elon Musk
  7: 0, // RAM
  8: 2, // Microsoft
  9: 2, // HTTPS
  10: 1, // GitHub
};

/* ================= CONTEXT ================= */

export function ExamProvider({ children }) {
  const [walletAddress] = useState("0xMock...1234");
  const [isVerified, setIsVerified] = useState(false);
  const [hasAttempted, setHasAttempted] = useState(false);
  const [questions, setQuestions] = useState([]);
  const [examActive, setExamActive] = useState(false);
  const [examEndTime, setExamEndTime] = useState(null);
  const [txStatus, setTxStatus] = useState("idle");
  const [errorMessage, setErrorMessage] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [score, setScore] = useState(null);

  /* Verify Student */
  const verifyStudent = useCallback(() => {
    setIsLoading(true);
    setErrorMessage(null);

    setTimeout(() => {
      setIsVerified(true);
      setIsLoading(false);
    }, 1000);
  }, []);

  /* Fetch Exam */
  const fetchExamData = useCallback(() => {
    setIsLoading(true);
    setErrorMessage(null);

    setTimeout(() => {
      setQuestions(MOCK_QUESTIONS);
      const end = Math.floor(Date.now() / 1000) + 30 * 60;
      setExamEndTime(end);
      setIsLoading(false);
    }, 800);
  }, []);

  /* Start Exam */
  const startExam = useCallback(() => {
    fetchExamData();
    setExamActive(true);
    setTxStatus("idle");
    setErrorMessage(null);
    setScore(null);
  }, [fetchExamData]);

  /* Submit */
  const submitAnswers = useCallback(
    (answers) => {
      setTxStatus("pending");
      setErrorMessage(null);

      setTimeout(() => {
        try {
          let correct = 0;

          questions.forEach((q) => {
            if (answers[q.id] === CORRECT_ANSWERS[q.id]) {
              correct++;
            }
          });

          setScore({ correct, total: questions.length });
          setTxStatus("success");
          setHasAttempted(true);
          setExamActive(false);
        } catch {
          setTxStatus("failed");
          setErrorMessage("Submission failed. Try again.");
        }
      }, 1500);
    },
    [questions]
  );

  /* Reset */
  const resetExam = useCallback(() => {
    setExamActive(false);
    setTxStatus("idle");
    setErrorMessage(null);
    setScore(null);
    setHasAttempted(false);
    setQuestions([]);
    setExamEndTime(null);
  }, []);

  const clearError = useCallback(() => {
    setErrorMessage(null);
  }, []);

  const value = {
    walletAddress,
    isVerified,
    hasAttempted,
    questions,
    examActive,
    examEndTime,
    txStatus,
    errorMessage,
    isLoading,
    score,
    verifyStudent,
    startExam,
    submitAnswers,
    resetExam,
    clearError,
  };

  return (
    <ExamContext.Provider value={value}>
      {children}
    </ExamContext.Provider>
  );
}