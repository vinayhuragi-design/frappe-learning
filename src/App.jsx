import { useState, useEffect, useRef, useCallback } from "react";

// ─── YouTube helpers ───────────────────────────────────────────────────────────

function extractYouTubeId(url) {
  if (!url) return null;
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
    /^([a-zA-Z0-9_-]{11})$/, // bare ID
  ];
  for (const re of patterns) {
    const m = url.match(re);
    if (m) return m[1];
  }
  return null;
}

function ytThumb(videoId) {
  return `https://img.youtube.com/vi/${videoId}/mqdefault.jpg`;
}

// Load the YouTube IFrame API once
let ytApiLoaded = false;
let ytApiReadyCallbacks = [];

function loadYTApi(cb) {
  if (window.YT && window.YT.Player) { cb(); return; }
  ytApiReadyCallbacks.push(cb);
  if (!ytApiLoaded) {
    ytApiLoaded = true;
    window.onYouTubeIframeAPIReady = () => {
      ytApiReadyCallbacks.forEach(f => f());
      ytApiReadyCallbacks = [];
    };
    const s = document.createElement("script");
    s.src = "https://www.youtube.com/iframe_api";
    document.head.appendChild(s);
  }
}

// ─── Data ─────────────────────────────────────────────────────────────────────

const COURSES = [
  {
    id: 1,
    title: "Python for Beginners",
    instructor: "Anand Chitipothu",
    avatar: "AC",
    color: "#6366f1",
    category: "Programming",
    level: "Beginner",
    duration: "4 hours",
    enrolled: 1240,
    rating: 4.8,
    description: "Learn Python from scratch. Cover variables, loops, functions, and build real projects.",
    tags: ["Python", "Programming", "Beginner"],
    chapters: [
      {
        id: 1, title: "Getting Started",
        lessons: [
          { id: 1, title: "What is Python?", type: "article", duration: "5 min", done: false },
          { id: 2, title: "Installing Python", type: "video", duration: "8 min", done: false, videoUrl: "https://www.youtube.com/watch?v=Y8Tko2YC5hA" },
          { id: 3, title: "Your first program", type: "article", duration: "10 min", done: false },
        ]
      },
      {
        id: 2, title: "Variables & Data Types",
        lessons: [
          { id: 4, title: "Numbers and Strings", type: "article", duration: "12 min", done: false },
          { id: 5, title: "Lists and Dictionaries", type: "video", duration: "15 min", done: false, videoUrl: "https://www.youtube.com/watch?v=W8KRzm-HUcc" },
          { id: 6, title: "Quiz: Data Types", type: "quiz", duration: "5 min", done: false },
        ]
      },
      {
        id: 3, title: "Control Flow",
        lessons: [
          { id: 7, title: "If/Else Statements", type: "article", duration: "10 min", done: false },
          { id: 8, title: "Loops in Python", type: "video", duration: "12 min", done: false, videoUrl: "https://www.youtube.com/watch?v=6iF8Xb7Z3wQ" },
        ]
      }
    ]
  },
  {
    id: 2,
    title: "ERPNext Fundamentals",
    instructor: "Rushabh Mehta",
    avatar: "RM",
    color: "#0ea5e9",
    category: "ERP",
    level: "Intermediate",
    duration: "6 hours",
    enrolled: 890,
    rating: 4.6,
    description: "Master ERPNext from setup to advanced configuration. Ideal for consultants and business owners.",
    tags: ["ERPNext", "ERP", "Business"],
    chapters: [
      {
        id: 1, title: "Introduction to ERPNext",
        lessons: [
          { id: 1, title: "What is ERPNext?", type: "article", duration: "8 min", done: false },
          { id: 2, title: "Setting up your instance", type: "video", duration: "20 min", done: false, videoUrl: "https://www.youtube.com/watch?v=eCAMPcl7NKc" },
        ]
      },
      {
        id: 2, title: "Accounting Module",
        lessons: [
          { id: 3, title: "Chart of Accounts", type: "article", duration: "15 min", done: false },
          { id: 4, title: "Creating Invoices", type: "video", duration: "10 min", done: false, videoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ" },
          { id: 5, title: "Quiz: Accounting Basics", type: "quiz", duration: "5 min", done: false },
        ]
      }
    ]
  },
  {
    id: 3,
    title: "Frappe Framework Deep Dive",
    instructor: "Jannat Patel",
    avatar: "JP",
    color: "#10b981",
    category: "Development",
    level: "Advanced",
    duration: "8 hours",
    enrolled: 640,
    rating: 4.9,
    description: "Build full-stack web applications with the Frappe framework. From DocTypes to custom apps.",
    tags: ["Frappe", "Python", "JavaScript"],
    chapters: [
      {
        id: 1, title: "Frappe Basics",
        lessons: [
          { id: 1, title: "Framework Overview", type: "article", duration: "10 min", done: false },
          { id: 2, title: "DocTypes & Forms", type: "video", duration: "18 min", done: false, videoUrl: "https://www.youtube.com/watch?v=eCAMPcl7NKc" },
        ]
      },
      {
        id: 2, title: "Building Custom Apps",
        lessons: [
          { id: 3, title: "App scaffolding", type: "article", duration: "12 min", done: false },
          { id: 4, title: "Server-side scripting", type: "video", duration: "20 min", done: false, videoUrl: "https://www.youtube.com/watch?v=Y8Tko2YC5hA" },
          { id: 5, title: "Client-side scripting", type: "article", duration: "15 min", done: false },
          { id: 6, title: "Quiz: Custom Apps", type: "quiz", duration: "8 min", done: false },
        ]
      }
    ]
  },
  {
    id: 4,
    title: "Web Design with HTML & CSS",
    instructor: "Priya Sharma",
    avatar: "PS",
    color: "#f59e0b",
    category: "Design",
    level: "Beginner",
    duration: "3 hours",
    enrolled: 1560,
    rating: 4.7,
    description: "Build beautiful websites from scratch using HTML5 and modern CSS techniques.",
    tags: ["HTML", "CSS", "Design"],
    chapters: [
      {
        id: 1, title: "HTML Foundations",
        lessons: [
          { id: 1, title: "HTML Structure", type: "article", duration: "8 min", done: false },
          { id: 2, title: "Common Tags", type: "video", duration: "12 min", done: false, videoUrl: "https://www.youtube.com/watch?v=it1rTvBcfRg" },
        ]
      },
      {
        id: 2, title: "Styling with CSS",
        lessons: [
          { id: 3, title: "Selectors & Properties", type: "article", duration: "10 min", done: false },
          { id: 4, title: "Flexbox Layout", type: "video", duration: "15 min", done: false, videoUrl: "https://www.youtube.com/watch?v=K74l26pE4YA" },
          { id: 5, title: "Quiz: CSS Basics", type: "quiz", duration: "5 min", done: false },
        ]
      }
    ]
  },
  {
    id: 5,
    title: "Data Analysis with Pandas",
    instructor: "Kiran Bhat",
    avatar: "KB",
    color: "#8b5cf6",
    category: "Data Science",
    level: "Intermediate",
    duration: "5 hours",
    enrolled: 720,
    rating: 4.5,
    description: "Analyze and visualize data with Python's Pandas and Matplotlib libraries.",
    tags: ["Python", "Pandas", "Data Science"],
    chapters: [
      {
        id: 1, title: "Getting Started with Pandas",
        lessons: [
          { id: 1, title: "DataFrames & Series", type: "article", duration: "15 min", done: false },
          { id: 2, title: "Loading Data", type: "video", duration: "10 min", done: false, videoUrl: "https://www.youtube.com/watch?v=vmEHCJofslg" },
        ]
      },
      {
        id: 2, title: "Data Cleaning",
        lessons: [
          { id: 3, title: "Handling missing values", type: "article", duration: "12 min", done: false },
          { id: 4, title: "Quiz: Data Cleaning", type: "quiz", duration: "5 min", done: false },
        ]
      }
    ]
  },
  {
    id: 6,
    title: "JavaScript Essentials",
    instructor: "Rohan Verma",
    avatar: "RV",
    color: "#ef4444",
    category: "Programming",
    level: "Beginner",
    duration: "4 hours",
    enrolled: 1980,
    rating: 4.8,
    description: "Master JavaScript fundamentals and build interactive web pages with modern ES6+ syntax.",
    tags: ["JavaScript", "Web", "Programming"],
    chapters: [
      {
        id: 1, title: "JS Basics",
        lessons: [
          { id: 1, title: "Variables & Types", type: "article", duration: "8 min", done: false },
          { id: 2, title: "Functions", type: "video", duration: "12 min", done: false, videoUrl: "https://www.youtube.com/watch?v=PkZNo7MFNFg" },
        ]
      },
      {
        id: 2, title: "DOM Manipulation",
        lessons: [
          { id: 3, title: "Selecting Elements", type: "article", duration: "10 min", done: false },
          { id: 4, title: "Events", type: "video", duration: "15 min", done: false, videoUrl: "https://www.youtube.com/watch?v=XF1_MlZ5l6M" },
          { id: 5, title: "Quiz: DOM", type: "quiz", duration: "5 min", done: false },
        ]
      }
    ]
  }
];

const QUIZ_QUESTIONS = {
  "1-6": [
    { q: "Which of these is a valid Python data type?", options: ["int", "real", "char", "byte"], answer: 0 },
    { q: "What does len() return for [1, 2, 3]?", options: ["2", "3", "4", "1"], answer: 1 },
    { q: "Which is used to create a dictionary in Python?", options: ["[]", "()", "{}", "<>"], answer: 2 },
  ],
  "2-5": [
    { q: "Which account type tracks money owed to your business?", options: ["Payable", "Receivable", "Equity", "Expense"], answer: 1 },
    { q: "What is a Journal Entry used for?", options: ["Recording product sales", "Manual accounting entries", "Setting up users", "Creating customers"], answer: 1 },
  ],
  default: [
    { q: "What is the primary benefit of open-source software?", options: ["It's always free", "Source code is accessible", "No bugs ever", "Faster than proprietary"], answer: 1 },
    { q: "Which term describes a collection of related lessons in a course?", options: ["Module", "Chapter", "Section", "Unit"], answer: 1 },
  ]
};

const ARTICLE_CONTENT = `## Overview

This lesson covers the foundational concepts you need to get started. Take your time reading through each section — understanding the basics well will make the rest of the course much easier.

### Key Concepts

Learning any new skill requires building a strong mental model first. Before diving into the technical details, let's establish what we're trying to accomplish and why it matters.

The approach here is practical: every concept is paired with a real example so you can see how it applies in the real world.

### How to get the most out of this lesson

Read through once without taking notes — just to get the big picture. Then read again and highlight anything unfamiliar. Try the examples in your own environment, and come back to the discussion section if you have questions.

### Summary

By the end of this lesson you should have a clear understanding of the core ideas. The next lesson builds directly on these concepts, so make sure you're comfortable before moving on.`;

// ─── Shared UI ────────────────────────────────────────────────────────────────

function Stars({ rating }) {
  return (
    <span style={{ color: "#f59e0b", fontSize: 13 }}>
      {"★".repeat(Math.floor(rating))}{"☆".repeat(5 - Math.floor(rating))}
      <span style={{ color: "var(--color-text-secondary)", marginLeft: 4 }}>{rating}</span>
    </span>
  );
}

function Badge({ label }) {
  const colors = {
    Beginner: { bg: "#dcfce7", text: "#166534" },
    Intermediate: { bg: "#fef9c3", text: "#854d0e" },
    Advanced: { bg: "#fee2e2", text: "#991b1b" },
    Programming: { bg: "#ede9fe", text: "#4c1d95" },
    ERP: { bg: "#dbeafe", text: "#1e40af" },
    Development: { bg: "#d1fae5", text: "#065f46" },
    Design: { bg: "#fef3c7", text: "#92400e" },
    "Data Science": { bg: "#f3e8ff", text: "#581c87" },
  };
  const c = colors[label] || { bg: "#f1f5f9", text: "#475569" };
  return (
    <span style={{ background: c.bg, color: c.text, fontSize: 11, fontWeight: 500, padding: "2px 8px", borderRadius: 20, display: "inline-block" }}>
      {label}
    </span>
  );
}

function Avatar({ initials, color, size = 36 }) {
  return (
    <div style={{
      width: size, height: size, borderRadius: "50%",
      background: color + "22", color,
      display: "flex", alignItems: "center", justifyContent: "center",
      fontWeight: 600, fontSize: size * 0.35, flexShrink: 0
    }}>{initials}</div>
  );
}

function ProgressBar({ value, total, color = "#6366f1" }) {
  const pct = total ? Math.round((value / total) * 100) : 0;
  return (
    <div style={{ width: "100%" }}>
      <div style={{ height: 6, background: "var(--color-background-tertiary)", borderRadius: 99, overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${pct}%`, background: color, borderRadius: 99, transition: "width 0.4s ease" }} />
      </div>
      <div style={{ fontSize: 11, color: "var(--color-text-secondary)", marginTop: 4 }}>{pct}% complete</div>
    </div>
  );
}

function LessonIcon({ type }) {
  return <span style={{ fontSize: 13 }}>{ type === "video" ? "▶" : type === "quiz" ? "?" : "≡" }</span>;
}

// ─── YouTube Player Component ─────────────────────────────────────────────────

function YouTubePlayer({ videoId, onProgress, onComplete, accentColor }) {
  const containerRef = useRef(null);
  const playerRef = useRef(null);
  const intervalRef = useRef(null);
  const completedRef = useRef(false);
  const [playerReady, setPlayerReady] = useState(false);
  const [watchedPct, setWatchedPct] = useState(0);
  const [playerState, setPlayerState] = useState(null); // -1 unstarted, 1 playing, 2 paused, 0 ended
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);

  const playerId = `yt-player-${videoId}`;

  useEffect(() => {
    completedRef.current = false;
    setWatchedPct(0);
    setPlayerState(null);

    loadYTApi(() => {
      if (playerRef.current) {
        playerRef.current.destroy();
        playerRef.current = null;
      }
      if (!containerRef.current) return;

      playerRef.current = new window.YT.Player(playerId, {
        videoId,
        playerVars: {
          rel: 0,
          modestbranding: 1,
          origin: window.location.origin,
        },
        events: {
          onReady: (e) => {
            setPlayerReady(true);
            setDuration(e.target.getDuration());
          },
          onStateChange: (e) => {
            setPlayerState(e.data);
            if (e.data === window.YT.PlayerState.ENDED) {
              clearInterval(intervalRef.current);
              setWatchedPct(100);
              if (!completedRef.current) {
                completedRef.current = true;
                onComplete && onComplete();
              }
            }
            if (e.data === window.YT.PlayerState.PLAYING) {
              intervalRef.current = setInterval(() => {
                const p = playerRef.current;
                if (!p) return;
                const cur = p.getCurrentTime();
                const dur = p.getDuration();
                setCurrentTime(cur);
                if (dur > 0) {
                  const pct = Math.round((cur / dur) * 100);
                  setWatchedPct(pct);
                  onProgress && onProgress(pct);
                  // auto-complete at 90%
                  if (pct >= 90 && !completedRef.current) {
                    completedRef.current = true;
                    onComplete && onComplete();
                  }
                }
              }, 1000);
            } else {
              clearInterval(intervalRef.current);
            }
          }
        }
      });
    });

    return () => {
      clearInterval(intervalRef.current);
      if (playerRef.current) {
        try { playerRef.current.destroy(); } catch (_) {}
        playerRef.current = null;
      }
    };
  }, [videoId]);

  function fmt(sec) {
    const s = Math.floor(sec);
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  }

  return (
    <div>
      {/* Player */}
      <div style={{ position: "relative", width: "100%", aspectRatio: "16/9", background: "#0f0f0f", borderRadius: 10, overflow: "hidden", marginBottom: 12 }}>
        <div id={playerId} ref={containerRef} style={{ width: "100%", height: "100%" }} />
        {!playerReady && (
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", background: "#111" }}>
            <div style={{ color: "#a5b4fc", fontSize: 13 }}>Loading player…</div>
          </div>
        )}
      </div>

      {/* Progress bar + time */}
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
        <span style={{ fontSize: 12, color: "var(--color-text-secondary)", minWidth: 36 }}>{fmt(currentTime)}</span>
        <div style={{ flex: 1, height: 4, background: "var(--color-background-tertiary)", borderRadius: 99, overflow: "hidden" }}>
          <div style={{ height: "100%", width: `${watchedPct}%`, background: accentColor || "#6366f1", borderRadius: 99, transition: "width 0.8s linear" }} />
        </div>
        <span style={{ fontSize: 12, color: "var(--color-text-secondary)", minWidth: 36, textAlign: "right" }}>{fmt(duration)}</span>
      </div>

      {/* Status indicator */}
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <div style={{
          display: "inline-flex", alignItems: "center", gap: 6,
          fontSize: 12, padding: "3px 10px", borderRadius: 20,
          background: watchedPct >= 90 ? "#dcfce7" : watchedPct > 0 ? "#ede9fe" : "var(--color-background-secondary)",
          color: watchedPct >= 90 ? "#166534" : watchedPct > 0 ? "#4c1d95" : "var(--color-text-secondary)"
        }}>
          {watchedPct >= 90 ? "✓ Watched" : watchedPct > 0 ? `${watchedPct}% watched` : playerState === 1 ? "▶ Playing" : "Not started"}
        </div>
        {watchedPct >= 90 && (
          <span style={{ fontSize: 12, color: "var(--color-text-secondary)" }}>Lesson will be marked complete automatically</span>
        )}
      </div>
    </div>
  );
}

// ─── Video lesson with thumbnail + inline player ───────────────────────────────

function VideoLesson({ lesson, accentColor, onComplete }) {
  const [playing, setPlaying] = useState(false);
  const videoId = extractYouTubeId(lesson.videoUrl);

  if (!videoId) {
    return (
      <div style={{ background: "#1e1b4b", borderRadius: 10, aspectRatio: "16/9", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ color: "#a5b4fc", fontSize: 13 }}>No video URL set for this lesson</div>
      </div>
    );
  }

  if (!playing) {
    return (
      <div style={{ position: "relative", borderRadius: 10, overflow: "hidden", cursor: "pointer", aspectRatio: "16/9", background: "#000" }}
        onClick={() => setPlaying(true)}>
        <img
          src={ytThumb(videoId)}
          alt={lesson.title}
          style={{ width: "100%", height: "100%", objectFit: "cover", display: "block", opacity: 0.85 }}
        />
        {/* Play button overlay */}
        <div style={{
          position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center",
          background: "rgba(0,0,0,0.25)"
        }}>
          <div style={{
            width: 64, height: 64, borderRadius: "50%", background: "rgba(255,255,255,0.92)",
            display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: "0 4px 24px rgba(0,0,0,0.3)", transition: "transform 0.15s"
          }}>
            <span style={{ fontSize: 22, color: "#1e1b4b", marginLeft: 4 }}>▶</span>
          </div>
        </div>
        {/* Duration badge */}
        <div style={{
          position: "absolute", bottom: 10, right: 12,
          background: "rgba(0,0,0,0.75)", color: "#fff", fontSize: 11,
          padding: "2px 7px", borderRadius: 4
        }}>{lesson.duration}</div>
        {/* YouTube badge */}
        <div style={{
          position: "absolute", bottom: 10, left: 12,
          background: "#ff0000", color: "#fff", fontSize: 10,
          padding: "2px 7px", borderRadius: 4, fontWeight: 600, letterSpacing: 0.3
        }}>YouTube</div>
      </div>
    );
  }

  return (
    <YouTubePlayer
      videoId={videoId}
      accentColor={accentColor}
      onProgress={() => {}}
      onComplete={onComplete}
    />
  );
}

// ─── Lesson Viewer ────────────────────────────────────────────────────────────

function QuizView({ questions, onComplete, onBack }) {
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [finished, setFinished] = useState(false);

  const q = questions[current];

  function handleNext() {
    const newAnswers = [...answers, selected];
    setAnswers(newAnswers);
    if (current + 1 >= questions.length) setFinished(true);
    else { setCurrent(current + 1); setSelected(null); }
  }

  const score = answers.filter((a, i) => a === questions[i].answer).length;

  if (finished) {
    const pct = Math.round((score / questions.length) * 100);
    return (
      <div style={{ textAlign: "center", padding: "40px 20px" }}>
        <div style={{ fontSize: 48, marginBottom: 16 }}>{pct >= 70 ? "🎉" : "📚"}</div>
        <div style={{ fontWeight: 600, fontSize: 22, marginBottom: 8 }}>{pct >= 70 ? "Great work!" : "Keep studying!"}</div>
        <div style={{ fontSize: 15, color: "var(--color-text-secondary)", marginBottom: 24 }}>
          You scored {score} out of {questions.length} ({pct}%)
        </div>
        <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
          <button onClick={onBack} style={{ padding: "10px 24px", borderRadius: 8, border: "0.5px solid var(--color-border-secondary)", background: "transparent", cursor: "pointer", fontSize: 14 }}>Back</button>
          <button onClick={onComplete} style={{ padding: "10px 24px", borderRadius: 8, background: "#6366f1", color: "#fff", border: "none", cursor: "pointer", fontSize: 14, fontWeight: 500 }}>
            {pct >= 70 ? "Mark complete ✓" : "Try again"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 540, margin: "0 auto", padding: "20px 0" }}>
      <div style={{ fontSize: 12, color: "var(--color-text-secondary)", marginBottom: 8 }}>Question {current + 1} of {questions.length}</div>
      <div style={{ height: 4, background: "var(--color-background-tertiary)", borderRadius: 99, marginBottom: 24 }}>
        <div style={{ height: "100%", width: `${(current / questions.length) * 100}%`, background: "#6366f1", borderRadius: 99, transition: "width 0.3s" }} />
      </div>
      <div style={{ fontWeight: 500, fontSize: 17, marginBottom: 24, lineHeight: 1.5 }}>{q.q}</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 24 }}>
        {q.options.map((opt, i) => {
          let bg = "var(--color-background-primary)", border = "var(--color-border-secondary)", color = "var(--color-text-primary)";
          if (selected !== null) {
            if (i === q.answer) { bg = "#dcfce7"; border = "#166534"; color = "#166534"; }
            else if (i === selected) { bg = "#fee2e2"; border = "#991b1b"; color = "#991b1b"; }
          } else if (selected === i) { bg = "#ede9fe"; border = "#6366f1"; color = "#4c1d95"; }
          return (
            <div key={i} onClick={() => selected === null && setSelected(i)} style={{
              padding: "12px 16px", borderRadius: 8, border: `0.5px solid ${border}`,
              background: bg, color, cursor: selected === null ? "pointer" : "default", fontSize: 14, transition: "all 0.15s"
            }}>{opt}</div>
          );
        })}
      </div>
      <button onClick={handleNext} disabled={selected === null} style={{
        padding: "10px 28px", background: selected !== null ? "#6366f1" : "var(--color-background-tertiary)",
        color: selected !== null ? "#fff" : "var(--color-text-tertiary)", border: "none",
        borderRadius: 8, fontSize: 14, fontWeight: 500, cursor: selected !== null ? "pointer" : "default"
      }}>
        {current + 1 === questions.length ? "Finish quiz" : "Next question"}
      </button>
    </div>
  );
}

function LessonViewer({ courseId, chapterIdx, lessonIdx, progress, onComplete, onBack, onNav, courseColor }) {
  const course = progress[courseId];
  const chapter = course.chapters[chapterIdx];
  const lesson = chapter.lessons[lessonIdx];
  const allLessons = course.chapters.flatMap((c, ci) => c.lessons.map((l, li) => ({ lesson: l, ci, li, cTitle: c.title })));
  const currentFlat = allLessons.findIndex(x => x.ci === chapterIdx && x.li === lessonIdx);
  const hasPrev = currentFlat > 0;
  const hasNext = currentFlat < allLessons.length - 1;
  const quizKey = `${chapterIdx + 1}-${lessonIdx + 1}`;
  const questions = QUIZ_QUESTIONS[quizKey] || QUIZ_QUESTIONS.default;

  // Reset state when lesson changes
  const [autoCompleted, setAutoCompleted] = useState(false);
  useEffect(() => { setAutoCompleted(false); }, [chapterIdx, lessonIdx]);

  function handleVideoComplete() {
    if (!autoCompleted) {
      setAutoCompleted(true);
      onComplete(chapterIdx, lessonIdx);
    }
  }

  return (
    <div style={{ display: "grid", gridTemplateColumns: "220px 1fr", gap: 24, minHeight: 500 }}>
      {/* Sidebar */}
      <div style={{ borderRight: "0.5px solid var(--color-border-tertiary)", paddingRight: 16 }}>
        <button onClick={onBack} style={{ background: "none", border: "none", color: "var(--color-text-secondary)", cursor: "pointer", fontSize: 12, padding: "0 0 16px", display: "flex", alignItems: "center", gap: 4 }}>
          ← Course overview
        </button>
        <div style={{ fontWeight: 500, fontSize: 13, marginBottom: 12 }}>{course.title}</div>
        {course.chapters.map((ch, ci) => (
          <div key={ch.id} style={{ marginBottom: 10 }}>
            <div style={{ fontSize: 11, fontWeight: 500, color: "var(--color-text-secondary)", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 4 }}>{ch.title}</div>
            {ch.lessons.map((l, li) => {
              const isActive = ci === chapterIdx && li === lessonIdx;
              const isVideo = l.type === "video";
              return (
                <div key={l.id} onClick={() => onNav(ci, li)} style={{
                  display: "flex", alignItems: "center", gap: 8, padding: "6px 8px",
                  borderRadius: 6, cursor: "pointer", fontSize: 12,
                  background: isActive ? "#ede9fe" : "transparent",
                  color: isActive ? "#4c1d95" : "var(--color-text-primary)",
                  fontWeight: isActive ? 500 : 400,
                }}>
                  <span style={{ fontSize: 11, minWidth: 14, textAlign: "center" }}>
                    {l.done ? "✅" : isVideo ? "▶" : l.type === "quiz" ? "?" : "≡"}
                  </span>
                  <span style={{ lineHeight: 1.3, flex: 1 }}>{l.title}</span>
                  {isVideo && extractYouTubeId(l.videoUrl) && (
                    <span style={{ fontSize: 9, background: "#ff0000", color: "#fff", padding: "1px 4px", borderRadius: 2, fontWeight: 600 }}>YT</span>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>

      {/* Main */}
      <div>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
          <Badge label={chapter.title} />
          <span style={{ fontSize: 12, color: "var(--color-text-secondary)" }}>· {lesson.duration}</span>
          {lesson.type === "video" && (
            <span style={{ fontSize: 11, background: "#fee2e2", color: "#991b1b", padding: "1px 7px", borderRadius: 20, fontWeight: 500 }}>Video</span>
          )}
        </div>
        <div style={{ fontWeight: 600, fontSize: 20, marginBottom: 20, letterSpacing: -0.3 }}>{lesson.title}</div>

        {lesson.type === "quiz" ? (
          <QuizView questions={questions} onComplete={() => onComplete(chapterIdx, lessonIdx)} onBack={onBack} />
        ) : lesson.type === "video" ? (
          <div style={{ marginBottom: 24 }}>
            <VideoLesson lesson={lesson} accentColor={courseColor} onComplete={handleVideoComplete} />

            {/* Tip below player */}
            <div style={{ marginTop: 16, padding: "10px 14px", background: "var(--color-background-secondary)", borderRadius: 8, fontSize: 13, color: "var(--color-text-secondary)", display: "flex", gap: 8, alignItems: "flex-start" }}>
              <span>💡</span>
              <span>The lesson is marked complete automatically once you've watched 90% of the video. You can also mark it complete manually below.</span>
            </div>

            {/* Chapter video list */}
            {(() => {
              const chapterVideos = chapter.lessons.filter(l => l.type === "video" && extractYouTubeId(l.videoUrl));
              if (chapterVideos.length <= 1) return null;
              return (
                <div style={{ marginTop: 20 }}>
                  <div style={{ fontWeight: 500, fontSize: 13, marginBottom: 10, color: "var(--color-text-secondary)" }}>Other videos in this chapter</div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))", gap: 10 }}>
                    {chapterVideos.filter(l => l.id !== lesson.id).map((vl, idx) => {
                      const vid = extractYouTubeId(vl.videoUrl);
                      const vli = chapter.lessons.findIndex(x => x.id === vl.id);
                      return (
                        <div key={vl.id} onClick={() => onNav(chapterIdx, vli)} style={{ cursor: "pointer", borderRadius: 8, overflow: "hidden", border: "0.5px solid var(--color-border-tertiary)" }}>
                          <div style={{ position: "relative", aspectRatio: "16/9", background: "#000" }}>
                            <img src={ytThumb(vid)} alt={vl.title} style={{ width: "100%", height: "100%", objectFit: "cover", opacity: 0.85 }} />
                            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
                              <div style={{ width: 28, height: 28, borderRadius: "50%", background: "rgba(255,255,255,0.9)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10 }}>▶</div>
                            </div>
                          </div>
                          <div style={{ padding: "6px 8px", fontSize: 11, fontWeight: 400, lineHeight: 1.3 }}>{vl.title}</div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })()}
          </div>
        ) : (
          <div style={{ fontSize: 14, lineHeight: 1.8 }}>
            {ARTICLE_CONTENT.trim().split("\n").map((line, i) => {
              if (line.startsWith("## ")) return <h2 key={i} style={{ fontWeight: 500, fontSize: 18, margin: "20px 0 8px" }}>{line.slice(3)}</h2>;
              if (line.startsWith("### ")) return <h3 key={i} style={{ fontWeight: 500, fontSize: 15, margin: "16px 0 6px" }}>{line.slice(4)}</h3>;
              if (line.trim() === "") return <div key={i} style={{ height: 8 }} />;
              return <p key={i} style={{ margin: "0 0 8px" }}>{line}</p>;
            })}
          </div>
        )}

        {lesson.type !== "quiz" && (
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 32, paddingTop: 16, borderTop: "0.5px solid var(--color-border-tertiary)" }}>
            <button onClick={() => hasPrev && onNav(allLessons[currentFlat - 1].ci, allLessons[currentFlat - 1].li)} disabled={!hasPrev}
              style={{ padding: "8px 16px", borderRadius: 8, border: "0.5px solid var(--color-border-secondary)", background: "transparent", cursor: hasPrev ? "pointer" : "default", opacity: hasPrev ? 1 : 0.4, fontSize: 13 }}>
              ← Previous
            </button>
            <button onClick={() => onComplete(chapterIdx, lessonIdx)}
              style={{ padding: "8px 20px", background: lesson.done ? "#dcfce7" : "#6366f1", color: lesson.done ? "#166534" : "#fff", border: "none", borderRadius: 8, cursor: "pointer", fontSize: 13, fontWeight: 500 }}>
              {lesson.done ? "✓ Completed" : "Mark as complete"}
            </button>
            <button onClick={() => hasNext && onNav(allLessons[currentFlat + 1].ci, allLessons[currentFlat + 1].li)} disabled={!hasNext}
              style={{ padding: "8px 16px", borderRadius: 8, border: "0.5px solid var(--color-border-secondary)", background: "transparent", cursor: hasNext ? "pointer" : "default", opacity: hasNext ? 1 : 0.4, fontSize: 13 }}>
              Next →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Course Card ──────────────────────────────────────────────────────────────

function CourseCard({ course, onEnroll, onOpen, enrolled }) {
  const totalLessons = course.chapters.reduce((s, c) => s + c.lessons.length, 0);
  const doneLessons = enrolled ? enrolled.chapters.reduce((s, c) => s + c.lessons.filter(l => l.done).length, 0) : 0;
  const videoCount = course.chapters.reduce((s, c) => s + c.lessons.filter(l => l.type === "video").length, 0);

  return (
    <div onClick={() => onOpen(course.id)} style={{
      background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)",
      borderRadius: 12, overflow: "hidden", cursor: "pointer", display: "flex", flexDirection: "column",
      transition: "box-shadow 0.15s, border-color 0.15s"
    }}
      onMouseEnter={e => { e.currentTarget.style.borderColor = "var(--color-border-secondary)"; e.currentTarget.style.boxShadow = "0 2px 12px rgba(0,0,0,0.06)"; }}
      onMouseLeave={e => { e.currentTarget.style.borderColor = "var(--color-border-tertiary)"; e.currentTarget.style.boxShadow = "none"; }}
    >
      <div style={{ height: 8, background: course.color }} />
      <div style={{ padding: "16px 18px", flex: 1 }}>
        <div style={{ display: "flex", gap: 6, marginBottom: 10 }}>
          <Badge label={course.category} /><Badge label={course.level} />
        </div>
        <div style={{ fontWeight: 500, fontSize: 15, marginBottom: 6, lineHeight: 1.4 }}>{course.title}</div>
        <div style={{ fontSize: 13, color: "var(--color-text-secondary)", marginBottom: 12, lineHeight: 1.5 }}>{course.description.slice(0, 90)}…</div>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
          <Avatar initials={course.avatar} color={course.color} size={24} />
          <span style={{ fontSize: 12, color: "var(--color-text-secondary)" }}>{course.instructor}</span>
        </div>
        <div style={{ display: "flex", gap: 12, fontSize: 12, color: "var(--color-text-secondary)", marginBottom: 12, flexWrap: "wrap" }}>
          <span>🕐 {course.duration}</span>
          <span>📚 {totalLessons} lessons</span>
          {videoCount > 0 && <span style={{ color: "#dc2626" }}>▶ {videoCount} videos</span>}
        </div>
        <Stars rating={course.rating} />
        {enrolled && <div style={{ marginTop: 12 }}><ProgressBar value={doneLessons} total={totalLessons} color={course.color} /></div>}
      </div>
      <div style={{ padding: "12px 18px", borderTop: "0.5px solid var(--color-border-tertiary)" }}>
        {enrolled
          ? <button onClick={e => { e.stopPropagation(); onOpen(course.id); }} style={{ width: "100%", padding: "8px 0", background: course.color, color: "#fff", border: "none", borderRadius: 8, fontSize: 13, fontWeight: 500, cursor: "pointer" }}>
              {doneLessons === totalLessons ? "Review Course" : "Continue Learning"}
            </button>
          : <button onClick={e => { e.stopPropagation(); onEnroll(course.id); }} style={{ width: "100%", padding: "8px 0", background: "transparent", color: course.color, border: `1.5px solid ${course.color}`, borderRadius: 8, fontSize: 13, fontWeight: 500, cursor: "pointer" }}>
              Enroll for free
            </button>
        }
      </div>
    </div>
  );
}

// ─── Catalog ──────────────────────────────────────────────────────────────────

function CourseCatalog({ courses, enrolledIds, progress, onEnroll, onOpen }) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [levelFilter, setLevelFilter] = useState("All");
  const categories = ["All", ...new Set(courses.map(c => c.category))];
  const levels = ["All", "Beginner", "Intermediate", "Advanced"];
  const filtered = courses.filter(c => {
    const s = search.toLowerCase();
    return (c.title.toLowerCase().includes(s) || c.instructor.toLowerCase().includes(s) || c.tags.some(t => t.toLowerCase().includes(s)))
      && (filter === "All" || c.category === filter)
      && (levelFilter === "All" || c.level === levelFilter);
  });

  return (
    <div>
      <div style={{ padding: "40px 0 32px", textAlign: "center" }}>
        <div style={{ fontSize: 28, fontWeight: 600, marginBottom: 8, letterSpacing: -0.5 }}>Learn Something New Today</div>
        <div style={{ fontSize: 15, color: "var(--color-text-secondary)", marginBottom: 24 }}>Free, open-source courses taught by experts</div>
        <div style={{ maxWidth: 460, margin: "0 auto", position: "relative" }}>
          <span style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "var(--color-text-tertiary)" }}>🔍</span>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search courses, instructors, topics…"
            style={{ width: "100%", padding: "10px 14px 10px 40px", fontSize: 14, borderRadius: 8, border: "0.5px solid var(--color-border-secondary)", background: "var(--color-background-primary)", color: "var(--color-text-primary)", boxSizing: "border-box" }} />
        </div>
      </div>

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12, alignItems: "center" }}>
        <span style={{ fontSize: 12, color: "var(--color-text-secondary)", marginRight: 4 }}>Category:</span>
        {categories.map(cat => (
          <button key={cat} onClick={() => setFilter(cat)} style={{ padding: "4px 12px", borderRadius: 20, fontSize: 12, cursor: "pointer", border: "0.5px solid", fontWeight: filter === cat ? 500 : 400, borderColor: filter === cat ? "#6366f1" : "var(--color-border-tertiary)", background: filter === cat ? "#ede9fe" : "transparent", color: filter === cat ? "#4c1d95" : "var(--color-text-secondary)" }}>{cat}</button>
        ))}
      </div>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 24, alignItems: "center" }}>
        <span style={{ fontSize: 12, color: "var(--color-text-secondary)", marginRight: 4 }}>Level:</span>
        {levels.map(lv => (
          <button key={lv} onClick={() => setLevelFilter(lv)} style={{ padding: "4px 12px", borderRadius: 20, fontSize: 12, cursor: "pointer", border: "0.5px solid", fontWeight: levelFilter === lv ? 500 : 400, borderColor: levelFilter === lv ? "#6366f1" : "var(--color-border-tertiary)", background: levelFilter === lv ? "#ede9fe" : "transparent", color: levelFilter === lv ? "#4c1d95" : "var(--color-text-secondary)" }}>{lv}</button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div style={{ textAlign: "center", padding: "60px 0", color: "var(--color-text-secondary)" }}>
          <div style={{ fontSize: 32, marginBottom: 8 }}>🔎</div>
          <div style={{ fontWeight: 500 }}>No courses found</div>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 16 }}>
          {filtered.map(course => (
            <CourseCard key={course.id} course={course} onEnroll={onEnroll} onOpen={onOpen} enrolled={enrolledIds.includes(course.id) ? (progress[course.id] || course) : null} />
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Course Detail ────────────────────────────────────────────────────────────

function CourseDetail({ course, enrolled, onEnroll, onBack, onStartLesson }) {
  const totalLessons = course.chapters.reduce((s, c) => s + c.lessons.length, 0);
  const doneLessons = enrolled ? enrolled.chapters.reduce((s, c) => s + c.lessons.filter(l => l.done).length, 0) : 0;
  const nextLesson = enrolled ? (() => {
    for (const ch of enrolled.chapters) for (const l of ch.lessons) if (!l.done) return { lesson: l, chapter: ch };
    return null;
  })() : null;

  return (
    <div>
      <button onClick={onBack} style={{ background: "none", border: "none", color: "var(--color-text-secondary)", cursor: "pointer", fontSize: 13, padding: 0, marginBottom: 20 }}>← Back to courses</button>
      <div style={{ borderLeft: `4px solid ${course.color}`, paddingLeft: 16, marginBottom: 24 }}>
        <div style={{ display: "flex", gap: 8, marginBottom: 8 }}><Badge label={course.category} /><Badge label={course.level} /></div>
        <div style={{ fontSize: 24, fontWeight: 600, letterSpacing: -0.3, marginBottom: 6 }}>{course.title}</div>
        <div style={{ fontSize: 14, color: "var(--color-text-secondary)", marginBottom: 12 }}>{course.description}</div>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <Avatar initials={course.avatar} color={course.color} size={32} />
          <div>
            <div style={{ fontSize: 13, fontWeight: 500 }}>{course.instructor}</div>
            <div style={{ fontSize: 12, color: "var(--color-text-secondary)" }}>Instructor</div>
          </div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 280px", gap: 24 }}>
        <div>
          <div style={{ fontWeight: 500, fontSize: 16, marginBottom: 16 }}>Curriculum</div>
          {(enrolled || course).chapters.map((ch, ci) => (
            <div key={ch.id} style={{ marginBottom: 12 }}>
              <div style={{ fontWeight: 500, fontSize: 14, padding: "8px 12px", background: "var(--color-background-secondary)", borderRadius: 8, marginBottom: 4, display: "flex", justifyContent: "space-between" }}>
                <span>{ch.title}</span>
                <span style={{ fontSize: 12, color: "var(--color-text-secondary)" }}>{ch.lessons.length} lessons</span>
              </div>
              {ch.lessons.map((lesson, li) => {
                const ytId = lesson.type === "video" ? extractYouTubeId(lesson.videoUrl) : null;
                return (
                  <div key={lesson.id} onClick={() => enrolled && onStartLesson(course.id, ci, li)}
                    style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 12px", borderBottom: "0.5px solid var(--color-border-tertiary)", cursor: enrolled ? "pointer" : "default", borderRadius: 6, background: lesson.done ? "#f0fdf4" : "transparent" }}
                    onMouseEnter={e => enrolled && (e.currentTarget.style.background = lesson.done ? "#dcfce7" : "var(--color-background-secondary)")}
                    onMouseLeave={e => e.currentTarget.style.background = lesson.done ? "#f0fdf4" : "transparent"}
                  >
                    {/* Thumbnail for video lessons */}
                    {ytId ? (
                      <div style={{ width: 56, height: 32, borderRadius: 4, overflow: "hidden", flexShrink: 0, position: "relative", background: "#000" }}>
                        <img src={ytThumb(ytId)} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", opacity: lesson.done ? 0.5 : 0.85 }} />
                        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
                          <span style={{ fontSize: 10, color: "#fff" }}>▶</span>
                        </div>
                      </div>
                    ) : (
                      <span style={{ fontSize: 16 }}>{lesson.done ? "✅" : <LessonIcon type={lesson.type} />}</span>
                    )}
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 13 }}>{lesson.title}</div>
                      <div style={{ fontSize: 11, color: "var(--color-text-secondary)", display: "flex", alignItems: "center", gap: 6 }}>
                        <span>{lesson.type} · {lesson.duration}</span>
                        {ytId && <span style={{ background: "#ff0000", color: "#fff", fontSize: 9, padding: "1px 4px", borderRadius: 2, fontWeight: 600 }}>YT</span>}
                      </div>
                    </div>
                    {enrolled && !lesson.done && <span style={{ fontSize: 11, color: course.color }}>Start →</span>}
                  </div>
                );
              })}
            </div>
          ))}
        </div>

        <div style={{ position: "sticky", top: 20, alignSelf: "start" }}>
          <div style={{ background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: 12, padding: 20 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
              {[["⏱", course.duration, "Duration"], ["📚", `${totalLessons}`, "Lessons"], ["👤", course.enrolled.toLocaleString(), "Students"], ["⭐", course.rating, "Rating"]].map(([icon, val, label]) => (
                <div key={label} style={{ textAlign: "center", background: "var(--color-background-secondary)", borderRadius: 8, padding: "10px 4px" }}>
                  <div style={{ fontSize: 16 }}>{icon}</div>
                  <div style={{ fontWeight: 500, fontSize: 14 }}>{val}</div>
                  <div style={{ fontSize: 11, color: "var(--color-text-secondary)" }}>{label}</div>
                </div>
              ))}
            </div>
            {enrolled ? (
              <>
                <ProgressBar value={doneLessons} total={totalLessons} color={course.color} />
                <div style={{ marginTop: 12 }}>
                  {nextLesson ? (
                    <button onClick={() => { const ci = enrolled.chapters.findIndex(c => c.id === nextLesson.chapter.id); const li = nextLesson.chapter.lessons.findIndex(l => l.id === nextLesson.lesson.id); onStartLesson(course.id, ci, li); }}
                      style={{ width: "100%", padding: "10px 0", background: course.color, color: "#fff", border: "none", borderRadius: 8, fontSize: 14, fontWeight: 500, cursor: "pointer" }}>
                      Continue: {nextLesson.lesson.title}
                    </button>
                  ) : (
                    <div style={{ textAlign: "center", color: "#166534", fontWeight: 500, padding: "10px 0", background: "#dcfce7", borderRadius: 8 }}>🎉 Course completed!</div>
                  )}
                </div>
              </>
            ) : (
              <button onClick={() => onEnroll(course.id)} style={{ width: "100%", padding: "10px 0", background: course.color, color: "#fff", border: "none", borderRadius: 8, fontSize: 14, fontWeight: 500, cursor: "pointer" }}>
                Enroll for free
              </button>
            )}
            <div style={{ marginTop: 12, display: "flex", flexWrap: "wrap", gap: 6 }}>
              {course.tags.map(t => <span key={t} style={{ fontSize: 11, padding: "2px 8px", borderRadius: 20, background: "var(--color-background-tertiary)", color: "var(--color-text-secondary)" }}>{t}</span>)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── My Learning ──────────────────────────────────────────────────────────────

function MyLearning({ courses, enrolledIds, progress, onOpen }) {
  if (!enrolledIds.length) return (
    <div style={{ textAlign: "center", padding: "80px 20px", color: "var(--color-text-secondary)" }}>
      <div style={{ fontSize: 48, marginBottom: 12 }}>📚</div>
      <div style={{ fontWeight: 500, fontSize: 16, marginBottom: 6 }}>No courses yet</div>
      <div style={{ fontSize: 13 }}>Enroll in a course from the catalog to get started</div>
    </div>
  );
  return (
    <div>
      <div style={{ fontWeight: 600, fontSize: 20, marginBottom: 20, letterSpacing: -0.3 }}>My learning</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 16 }}>
        {courses.filter(c => enrolledIds.includes(c.id)).map(course => {
          const prog = progress[course.id] || course;
          const total = prog.chapters.reduce((s, c) => s + c.lessons.length, 0);
          const done = prog.chapters.reduce((s, c) => s + c.lessons.filter(l => l.done).length, 0);
          return (
            <div key={course.id} onClick={() => onOpen(course.id)} style={{ background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: 12, padding: 18, cursor: "pointer" }}>
              <div style={{ height: 4, background: course.color, borderRadius: 4, marginBottom: 12 }} />
              <div style={{ fontWeight: 500, fontSize: 14, marginBottom: 4 }}>{course.title}</div>
              <div style={{ fontSize: 12, color: "var(--color-text-secondary)", marginBottom: 12 }}>{course.instructor}</div>
              <ProgressBar value={done} total={total} color={course.color} />
              <div style={{ fontSize: 12, color: "var(--color-text-secondary)", marginTop: 6 }}>{done}/{total} lessons</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── App ──────────────────────────────────────────────────────────────────────

export default function App() {
  const [view, setView] = useState("catalog");
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [lessonCoords, setLessonCoords] = useState({ ci: 0, li: 0 });
  const [enrolledIds, setEnrolledIds] = useState([]);
  const [progress, setProgress] = useState({});

  function handleEnroll(courseId) {
    if (enrolledIds.includes(courseId)) return;
    const course = COURSES.find(c => c.id === courseId);
    setEnrolledIds(prev => [...prev, courseId]);
    setProgress(prev => ({ ...prev, [courseId]: JSON.parse(JSON.stringify(course)) }));
  }

  function handleOpenCourse(courseId) { setSelectedCourse(courseId); setView("detail"); }

  function handleStartLesson(courseId, ci, li) { setSelectedCourse(courseId); setLessonCoords({ ci, li }); setView("lesson"); }

  function handleComplete(ci, li) {
    setProgress(prev => {
      const updated = JSON.parse(JSON.stringify(prev));
      updated[selectedCourse].chapters[ci].lessons[li].done = true;
      return updated;
    });
    const course = progress[selectedCourse] || COURSES.find(c => c.id === selectedCourse);
    const allLessons = course.chapters.flatMap((c, cidx) => c.lessons.map((_, lidx) => ({ ci: cidx, li: lidx })));
    const flat = allLessons.findIndex(x => x.ci === ci && x.li === li);
    if (flat < allLessons.length - 1) setLessonCoords(allLessons[flat + 1]);
  }

  const course = selectedCourse ? COURSES.find(c => c.id === selectedCourse) : null;

  return (
    <div style={{ fontFamily: "var(--font-sans, system-ui, sans-serif)", maxWidth: 960, margin: "0 auto", padding: "0 16px 60px" }}>
      <h2 className="sr-only">Frappe Learning — Open Source LMS</h2>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 0", borderBottom: "0.5px solid var(--color-border-tertiary)", marginBottom: 24 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }} onClick={() => setView("catalog")}>
          <div style={{ width: 28, height: 28, background: "#6366f1", borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 14, fontWeight: 700 }}>L</div>
          <span style={{ fontWeight: 600, fontSize: 16 }}>Learning</span>
        </div>
        <div style={{ display: "flex", gap: 4 }}>
          {[["catalog", "Courses"], ["my-learning", `My Learning${enrolledIds.length ? ` (${enrolledIds.length})` : ""}`]].map(([v, label]) => (
            <button key={v} onClick={() => setView(v)} style={{ padding: "6px 14px", borderRadius: 8, fontSize: 13, cursor: "pointer", border: "0.5px solid", fontWeight: view === v ? 500 : 400, borderColor: view === v ? "#6366f1" : "transparent", background: view === v ? "#ede9fe" : "transparent", color: view === v ? "#4c1d95" : "var(--color-text-secondary)" }}>{label}</button>
          ))}
        </div>
      </div>

      {view === "catalog" && <CourseCatalog courses={COURSES} enrolledIds={enrolledIds} progress={progress} onEnroll={handleEnroll} onOpen={handleOpenCourse} />}
      {view === "detail" && course && <CourseDetail course={course} enrolled={progress[course.id] || null} onEnroll={handleEnroll} onBack={() => setView("catalog")} onStartLesson={handleStartLesson} />}
      {view === "lesson" && course && (
        <LessonViewer
          courseId={selectedCourse}
          chapterIdx={lessonCoords.ci}
          lessonIdx={lessonCoords.li}
          progress={progress}
          onComplete={handleComplete}
          onBack={() => setView("detail")}
          onNav={(ci, li) => setLessonCoords({ ci, li })}
          courseColor={course.color}
        />
      )}
      {view === "my-learning" && <MyLearning courses={COURSES} enrolledIds={enrolledIds} progress={progress} onOpen={handleOpenCourse} />}
    </div>
  );
}
