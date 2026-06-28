"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Toaster } from "@/components/ui/sonner";
import { cn } from "@/lib/utils";

const TEST_DURATION = 60;

const difficultyLevels = ["Beginner", "Mid", "Expert", "Advanced"] as const;
const practiceKeyOrder = [
  "e",
  "n",
  "i",
  "a",
  "r",
  "l",
  "t",
  "o",
  "s",
  "u",
  "d",
  "y",
  "c",
  "g",
  "h",
  "p",
  "m",
  "k",
  "b",
  "w",
  "f",
  "z",
  "v",
  "x",
  "q",
  "j",
] as const;

type Difficulty = (typeof difficultyLevels)[number];
type TypingFeedback = {
  emoji: string;
  label: string;
  tone: "correct" | "wrong";
  id: number;
};

type KeyboardKey = {
  id: string;
  label: string;
  value?: string;
  width?: string;
  tone?: "green" | "gold" | "rose" | "wide";
};

const lessonWords: Record<Difficulty, string[]> = {
  Beginner: [
    "as",
    "sad",
    "dad",
    "add",
    "lad",
    "all",
    "fall",
    "safe",
    "leaf",
    "seal",
    "sale",
    "lead",
    "deal",
    "fade",
    "dale",
    "deaf",
    "flea",
    "alas",
    "salsa",
    "laser",
    "real",
    "rear",
    "earn",
    "near",
  ],
  Mid: [
    "rear",
    "lair",
    "ran",
    "earn",
    "real",
    "area",
    "ear",
    "liar",
    "rail",
    "inner",
    "rare",
    "eerie",
    "learn",
    "stone",
    "notes",
    "tones",
    "sent",
    "nest",
    "tense",
    "store",
    "snore",
    "stern",
    "reason",
    "season",
  ],
  Expert: [
    "practice",
    "precise",
    "process",
    "pressure",
    "progress",
    "proper",
    "prepare",
    "recover",
    "correct",
    "control",
    "complex",
    "compact",
    "compare",
    "complete",
    "keyboard",
    "knowledge",
    "feedback",
    "accuracy",
    "discipline",
    "movement",
    "sentence",
    "attention",
    "confidence",
  ],
  Advanced: [
    "re-evaluate",
    "input/output",
    "state-driven",
    "60-second",
    "high-accuracy",
    "error-rate",
    "focus_shift",
    "next-level",
    "clean-code",
    "fast-feedback",
    "precision,",
    "typists",
    "ahead;",
    "keystrokes,",
    "mixed-case",
    "longer-patterns",
    "strict",
    "rhythm",
  ],
};

function buildLessonText(difficulty: Difficulty, previous?: string) {
  const words = lessonWords[difficulty];
  const lessonLength = difficulty === "Beginner" ? 20 : difficulty === "Mid" ? 24 : 18;
  const start = Math.floor(Math.random() * words.length);
  const selected = Array.from({ length: lessonLength }, (_, index) => {
    const word = words[(start + index * 3) % words.length];

    return index % 7 === 6 ? words[(start + index + 1) % words.length] : word;
  });
  const lesson = selected.join(" ");

  if (lesson === previous) {
    return [...selected.slice(1), selected[0]].join(" ");
  }

  return lesson;
}

function getNextDifficulty(difficulty: Difficulty) {
  const currentIndex = difficultyLevels.indexOf(difficulty);
  const nextIndex = Math.min(currentIndex + 1, difficultyLevels.length - 1);

  return difficultyLevels[nextIndex];
}

const keyboardRows: KeyboardKey[][] = [
  [
    { id: "`", label: "~", value: "`", tone: "green" },
    { id: "1", label: "1", value: "1", tone: "green" },
    { id: "2", label: "2", value: "2", tone: "gold" },
    { id: "3", label: "3", value: "3", tone: "gold" },
    { id: "4", label: "4", value: "4", tone: "green" },
    { id: "5", label: "5", value: "5", tone: "green" },
    { id: "6", label: "6", value: "6", tone: "rose" },
    { id: "7", label: "7", value: "7", tone: "rose" },
    { id: "8", label: "8", value: "8", tone: "gold" },
    { id: "9", label: "9", value: "9", tone: "gold" },
    { id: "0", label: "0", value: "0", tone: "green" },
    { id: "-", label: "-", value: "-", tone: "green" },
    { id: "=", label: "=", value: "=", tone: "green" },
    { id: "backspace", label: "Backspace", width: "col-span-2", tone: "wide" },
  ],
  [
    { id: "tab", label: "Tab", width: "col-span-2", tone: "wide" },
    { id: "q", label: "Q", value: "q", tone: "green" },
    { id: "w", label: "W", value: "w", tone: "gold" },
    { id: "e", label: "E", value: "e", tone: "gold" },
    { id: "r", label: "R", value: "r", tone: "green" },
    { id: "t", label: "T", value: "t", tone: "green" },
    { id: "y", label: "Y", value: "y", tone: "rose" },
    { id: "u", label: "U", value: "u", tone: "rose" },
    { id: "i", label: "I", value: "i", tone: "gold" },
    { id: "o", label: "O", value: "o", tone: "gold" },
    { id: "p", label: "P", value: "p", tone: "green" },
    { id: "[", label: "{", value: "[", tone: "green" },
    { id: "]", label: "}", value: "]", tone: "green" },
    { id: "\\", label: "\\", value: "\\", tone: "green" },
  ],
  [
    { id: "capslock", label: "Caps Lock", width: "col-span-2", tone: "wide" },
    { id: "a", label: "A", value: "a", tone: "green" },
    { id: "s", label: "S", value: "s", tone: "gold" },
    { id: "d", label: "D", value: "d", tone: "gold" },
    { id: "f", label: "F", value: "f", tone: "green" },
    { id: "g", label: "G", value: "g", tone: "green" },
    { id: "h", label: "H", value: "h", tone: "rose" },
    { id: "j", label: "J", value: "j", tone: "rose" },
    { id: "k", label: "K", value: "k", tone: "gold" },
    { id: "l", label: "L", value: "l", tone: "gold" },
    { id: ";", label: ";", value: ";", tone: "green" },
    { id: "'", label: '"', value: "'", tone: "green" },
    { id: "enter", label: "Enter", width: "col-span-2", tone: "wide" },
  ],
  [
    { id: "shift", label: "Shift", width: "col-span-2", tone: "wide" },
    { id: "z", label: "Z", value: "z", tone: "green" },
    { id: "x", label: "X", value: "x", tone: "gold" },
    { id: "c", label: "C", value: "c", tone: "gold" },
    { id: "v", label: "V", value: "v", tone: "green" },
    { id: "b", label: "B", value: "b", tone: "green" },
    { id: "n", label: "N", value: "n", tone: "rose" },
    { id: "m", label: "M", value: "m", tone: "rose" },
    { id: ",", label: "<", value: ",", tone: "gold" },
    { id: ".", label: ">", value: ".", tone: "gold" },
    { id: "/", label: "?", value: "/", tone: "green" },
    { id: "shift", label: "Shift", width: "col-span-3", tone: "wide" },
  ],
  [
    { id: "control", label: "Ctrl", width: "col-span-2", tone: "wide" },
    { id: "alt", label: "Alt", width: "col-span-2", tone: "wide" },
    { id: "space", label: "", value: " ", width: "col-span-8", tone: "rose" },
    { id: "alt", label: "Alt", width: "col-span-2", tone: "wide" },
    { id: "control", label: "Ctrl", width: "col-span-2", tone: "wide" },
  ],
];

function normalizeKeyId(key: string) {
  const lowerKey = key.toLowerCase();

  return lowerKey === " " ? "space" : lowerKey;
}

function ToolbarIcon({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex h-6 w-6 items-center justify-center rounded text-lg font-bold text-[#8a8888]">
      {children}
    </span>
  );
}

function ArrowIcon({ direction }: { direction: "left" | "right" }) {
  return (
    <svg
      aria-hidden="true"
      className={cn("h-6 w-6", direction === "right" && "-scale-x-100")}
      fill="none"
      viewBox="0 0 24 24"
    >
      <path
        d="M9 7H4v5"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
      />
      <path
        d="M4 12a8 8 0 0 1 13.7-5.7L20 8.6"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
      />
    </svg>
  );
}

function LayoutIcon() {
  return (
    <svg aria-hidden="true" className="h-6 w-6" fill="none" viewBox="0 0 24 24">
      <path
        d="M4 5h16v14H4zM8 5v14M4 10h16"
        stroke="currentColor"
        strokeWidth="2"
      />
    </svg>
  );
}

export default function Home() {
  const [difficulty, setDifficulty] = useState<Difficulty>("Beginner");
  const [targetText, setTargetText] = useState(() => buildLessonText("Beginner"));
  const [typedText, setTypedText] = useState("");
  const [timeLeft, setTimeLeft] = useState(TEST_DURATION);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isTimerEnabled, setIsTimerEnabled] = useState(true);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isActive, setIsActive] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const [typingFeedback, setTypingFeedback] = useState<TypingFeedback | null>(
    null,
  );
  const finalToastShown = useRef(false);
  const activeKeyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!isRunning || isFinished) {
      return;
    }

    const timerId = window.setInterval(() => {
      setElapsedSeconds((currentTime) => currentTime + 1);

      if (isTimerEnabled) {
        setTimeLeft((currentTime) => {
          if (currentTime <= 1) {
            window.clearInterval(timerId);
            setIsRunning(false);
            setIsFinished(true);
            return 0;
          }

          return currentTime - 1;
        });
      }
    }, 1000);

    return () => window.clearInterval(timerId);
  }, [isFinished, isRunning, isTimerEnabled]);

  useEffect(() => {
    if (isTimerEnabled) {
      setTimeLeft((currentTime) =>
        isRunning || isFinished ? currentTime : TEST_DURATION,
      );
    } else {
      setTimeLeft(TEST_DURATION);
    }
  }, [isFinished, isRunning, isTimerEnabled]);

  useEffect(() => {
    function closeSettings(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsSettingsOpen(false);
      }
    }

    window.addEventListener("keydown", closeSettings);

    return () => window.removeEventListener("keydown", closeSettings);
  }, []);

  useEffect(() => {
    return () => {
      if (activeKeyTimer.current) {
        clearTimeout(activeKeyTimer.current);
      }
    };
  }, []);

  function resetTest(nextDifficulty = difficulty) {
    setTargetText((currentText) => buildLessonText(nextDifficulty, currentText));
    setTypedText("");
    setTimeLeft(TEST_DURATION);
    setElapsedSeconds(0);
    setIsActive(false);
    setIsRunning(false);
    setIsFinished(false);
    setActiveKey(null);
    setTypingFeedback(null);
    finalToastShown.current = false;
  }

  function handleDifficultyChange(nextDifficulty: Difficulty) {
    setDifficulty(nextDifficulty);
    resetTest(nextDifficulty);
    setIsSettingsOpen(false);
    toast.info("Level changed", {
      description: `${nextDifficulty}: ${getDifficultyDescription(nextDifficulty)}`,
    });
  }

  function handleTimerChange(enabled: boolean) {
    setIsTimerEnabled(enabled);
    resetTest();
    toast.info(`Timer ${enabled ? "on" : "off"}`);
  }

  function GearIcon() {
    return (
      <svg
        aria-hidden="true"
        className="h-5 w-5"
        fill="none"
        viewBox="0 0 24 24"
      >
        <path
          d="M12 8.25a3.75 3.75 0 1 0 0 7.5 3.75 3.75 0 0 0 0-7.5Z"
          stroke="currentColor"
          strokeWidth="1.8"
        />
        <path
          d="M19.1 13.7c.1-.55.1-1.05 0-1.6l2-1.55-2-3.45-2.5 1a7.6 7.6 0 0 0-1.4-.8L14.85 4h-4l-.35 3.3c-.5.2-.95.5-1.4.8l-2.5-1-2 3.45 2 1.55c-.1.55-.1 1.05 0 1.6l-2 1.55 2 3.45 2.5-1c.45.35.9.6 1.4.8l.35 3.3h4l.35-3.3c.5-.2.95-.45 1.4-.8l2.5 1 2-3.45-2-1.55Z"
          stroke="currentColor"
          strokeLinejoin="round"
          strokeWidth="1.8"
        />
      </svg>
    );
  }

  function getDifficultyDescription(level: Difficulty) {
    switch (level) {
      case "Beginner":
        return "Easy drills";
      case "Mid":
        return "Like sample";
      case "Expert":
        return "Long words";
      case "Advanced":
        return "Symbols";
    }
  }

  const correctCharacters = useMemo(() => {
    return typedText
      .split("")
      .filter((character, index) => character === targetText[index]).length;
  }, [targetText, typedText]);

  const minutesElapsed = Math.max(elapsedSeconds / 60, 1 / 60);
  const wpm = Math.round(correctCharacters / 5 / minutesElapsed);
  const accuracy =
    typedText.length === 0
      ? 100
      : Math.round((correctCharacters / typedText.length) * 100);
  const progress = Math.round((typedText.length / targetText.length) * 100);
  const currentKey = targetText[typedText.length]?.toLowerCase() ?? "";
  const lastSpeed = typedText.length > 0 ? Math.max(1, wpm - 2) : 0;
  const topSpeed = Math.max(wpm, lastSpeed);
  const score = Math.max(0, Math.round(correctCharacters * accuracy * 0.08));
  const wrongCharacters = Math.max(typedText.length - correctCharacters, 0);
  const dailyGoalProgress = Math.min(100, Math.round((elapsedSeconds / 1800) * 100));

  useEffect(() => {
    if (isFinished && typedText.length > 0 && !finalToastShown.current) {
      finalToastShown.current = true;
      toast.success("Final result ready", {
        description: `${wpm} WPM with ${accuracy}% accuracy.`,
      });
    }
  }, [accuracy, isFinished, typedText.length, wpm]);

  function flashKey(key: string) {
    if (activeKeyTimer.current) {
      clearTimeout(activeKeyTimer.current);
    }

    setActiveKey(normalizeKeyId(key));
    activeKeyTimer.current = setTimeout(() => setActiveKey(null), 140);
  }

  function handleTyping(value: string) {
    if (isFinished) {
      return;
    }

    if (!isRunning && value.length > 0) {
      setIsRunning(true);
    }

    if (value.length > typedText.length) {
      const typedIndex = value.length - 1;
      const isCorrect = value[typedIndex] === targetText[typedIndex];

      setTypingFeedback({
        emoji: isCorrect ? "\u2705" : "\u{1F6AB}",
        label: isCorrect ? "Correct key" : "No, wrong key",
        tone: isCorrect ? "correct" : "wrong",
        id: Date.now(),
      });
    } else if (value.length === 0) {
      setTypingFeedback(null);
    }

    setTypedText(value);

    if (value.length === targetText.length) {
      setIsRunning(false);
      setIsFinished(true);
    }
  }

  function handleKeyboardInput(key: string) {
    if (isFinished) {
      return;
    }

    flashKey(key);

    if (!isActive) {
      return;
    }

    if (key === "Backspace") {
      handleTyping(typedText.slice(0, -1));
      return;
    }

    if (key.length === 1 && typedText.length < targetText.length) {
      handleTyping(`${typedText}${key}`);
    }
  }

  function handleVirtualKey(key: KeyboardKey) {
    if (!isActive) {
      setIsActive(true);
    }

    if (key.id === "backspace") {
      handleKeyboardInput("Backspace");
      return;
    }

    if (key.value) {
      handleKeyboardInput(key.value);
      return;
    }

    flashKey(key.id);
  }

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (isSettingsOpen) {
        return;
      }

      if (event.ctrlKey || event.metaKey || event.altKey) {
        return;
      }

      if (!isActive && event.key === "Enter") {
        event.preventDefault();
        setIsActive(true);
        flashKey(event.key);
        return;
      }

      if (event.key === "Backspace" || event.key.length === 1) {
        event.preventDefault();
        handleKeyboardInput(event.key);
        return;
      }

      flashKey(event.key);
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isActive, isFinished, isSettingsOpen, targetText, typedText]);

  function handleRestart() {
    if (isFinished) {
      const nextDifficulty = getNextDifficulty(difficulty);

      setDifficulty(nextDifficulty);
      resetTest(nextDifficulty);
      toast.success("Next step loaded", {
        description: `${nextDifficulty} level is ready.`,
      });
      return;
    }

    resetTest();
    toast.info("Test restarted");
  }

  return (
    <main className="min-h-screen bg-[#303030] px-4 py-6 text-[#d7d3d3] sm:px-6 lg:px-8">
      <Toaster />

      <section className="mx-auto flex min-h-[calc(100vh-3rem)] w-full max-w-6xl flex-col justify-center gap-10">
        <div className="relative mx-auto w-full max-w-5xl text-sm">
          <div className="absolute right-0 top-0 flex items-center gap-1">
            <ToolbarIcon>?</ToolbarIcon>
            <button
              type="button"
              onClick={handleRestart}
              className="text-2xl leading-none text-[#8a8888] transition hover:text-[#d7d3d3]"
              aria-label="Restart"
              title="Restart"
            >
              <ArrowIcon direction="left" />
            </button>
            <button
              type="button"
              onClick={handleRestart}
              className="text-2xl leading-none text-[#8a8888] transition hover:text-[#d7d3d3]"
              aria-label="New lesson"
              title="New lesson"
            >
              <ArrowIcon direction="right" />
            </button>
            <ToolbarIcon>
              <LayoutIcon />
            </ToolbarIcon>
            <button
              type="button"
              onClick={() => setIsSettingsOpen((current) => !current)}
              className="inline-flex h-7 w-7 items-center justify-center text-[#8a8888] transition hover:text-[#d7d3d3]"
              aria-expanded={isSettingsOpen}
              aria-label="Open settings"
              title="Settings"
            >
              <GearIcon />
            </button>

            {isSettingsOpen ? (
              <div className="fixed inset-0 z-40 overflow-y-auto bg-[#303030]/92 px-4 py-10 backdrop-blur-sm">
                <button
                  type="button"
                  onClick={() => setIsSettingsOpen(false)}
                  className="absolute inset-0 cursor-default"
                  aria-label="Close settings"
                />
                <div className="relative mx-auto w-full max-w-3xl pb-16 text-[#8f8f8f]">
                  <div className="mb-8 flex items-start justify-between gap-4">
                    <div>
                      <h2 className="text-2xl font-medium text-[#9d9d9d]">
                        Lessons
                      </h2>
                      <p className="mt-4 max-w-2xl text-xs leading-5">
                        Generate typing lessons with random words using the phonetic rules of your language. The key set expands dynamically based on your performance.
                      </p>
                    </div>
                    <Button
                      variant="outline"
                      onClick={() => setIsSettingsOpen(false)}
                      className="h-8 border-[#6b6b6b] bg-[#686464] px-5 text-[10px] uppercase text-[#d8d8d8] hover:bg-[#777]"
                    >
                      Hide explanations
                    </Button>
                  </div>

                  <div className="grid grid-cols-2 border border-[#3f3f3f] text-center text-xs sm:grid-cols-6">
                    {["Guided lessons", "Common words", "Books", "Custom text", "Source code", "Numbers"].map((tab, index) => (
                      <button
                        key={tab}
                        type="button"
                        className={cn(
                          "border-r border-[#3f3f3f] px-3 py-3 transition last:border-r-0 hover:bg-[#383838]",
                          index === 0 && "bg-[#343434] text-[#b8b8b8]",
                        )}
                      >
                        {tab}
                      </button>
                    ))}
                  </div>

                  <section className="mt-5 border border-[#424242] p-4">
                    <p className="mb-4 text-xs text-[#bdbdbd]">Lesson options</p>

                    <div className="space-y-5 text-xs leading-5">
                      <div>
                        <div className="flex items-center gap-4">
                          <span className="w-28">Target typing speed:</span>
                          <input
                            type="range"
                            min="10"
                            max="80"
                            value={Math.max(15, wpm || 35)}
                            readOnly
                            className="h-1 flex-1 accent-[#8d8d8d]"
                          />
                          <span className="w-16 font-mono">{Math.max(35, wpm)}.0wpm</span>
                        </div>
                        <p className="mt-3 text-[#737373]">
                          The target speed is used to measure confidence and control key unlocks. Higher accuracy unlocks harder letters.
                        </p>
                      </div>

                      {[
                        ["Unlock a next key only when:", "The previous keys are also above the target speed"],
                        ["Sort letters in the order of keyboard keys", "Home row keys come first, then top row and remaining letters."],
                        ["Prefer natural words", "Use dictionary-like words where possible, then fall back to short generated drills."],
                      ].map(([title, description], index) => (
                        <label key={title} className="block">
                          <span className="flex items-center gap-3">
                            <input
                              type="checkbox"
                              checked={index !== 1}
                              readOnly
                              className="h-4 w-4 accent-[#8d8d8d]"
                            />
                            <span className="text-[#bdbdbd]">{title}</span>
                          </span>
                          <span className="mt-2 block text-[#737373]">{description}</span>
                        </label>
                      ))}

                      <div className="grid gap-4 sm:grid-cols-2">
                        {[
                          ["Repeat each word:", "1"],
                          ["Add capital letters:", "0%"],
                          ["Add punctuation characters:", "0%"],
                          ["Add words to lessons:", "20"],
                        ].map(([label, value]) => (
                          <div key={label} className="flex items-center gap-3">
                            <span className="w-36">{label}</span>
                            <input
                              type="range"
                              min="0"
                              max="100"
                              value={label.includes("words") ? progress : 0}
                              readOnly
                              className="h-1 flex-1 accent-[#8d8d8d]"
                            />
                            <span className="w-10 font-mono">{value}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </section>

                  <section className="mt-5 border border-[#424242] p-4">
                    <p className="mb-3 text-xs text-[#bdbdbd]">Lesson preview</p>
                    <div className="flex flex-wrap items-center gap-1.5 text-xs">
                      <span className="mr-2">All keys:</span>
                      {practiceKeyOrder.slice(0, 18).map((key) => (
                        <span
                          key={key}
                          className={cn(
                            "inline-flex h-5 w-6 items-center justify-center border border-[#555] bg-[#4b4b4b] font-mono uppercase text-[#c7c1c1]",
                            key === currentKey && "border-[#b77d42] bg-[#9a6737] text-white",
                          )}
                        >
                          {key}
                        </span>
                      ))}
                    </div>
                    <p className="mt-5 font-mono text-2xl leading-9 text-[#aaa7a7]">
                      {targetText}
                    </p>
                  </section>

                  <section className="mt-14">
                    <h2 className="text-2xl font-medium text-[#9d9d9d]">Typing</h2>
                    <div className="mt-5 border border-[#424242] p-4 text-xs leading-5">
                      <p className="mb-4 text-[#bdbdbd]">Typing options</p>
                      {[
                        ["Stop cursor on error", "The cursor waits until the right key is pressed at the current position."],
                        ["Forgive errors", "Automatically fix some common slips so practice flow stays smooth."],
                        ["Space skips words", "Pressing space in the middle of a word skips the remaining characters."],
                      ].map(([title, description], index) => (
                        <label key={title} className="mt-4 block">
                          <span className="flex items-center gap-3">
                            <input
                              type="checkbox"
                              checked={index !== 2}
                              readOnly
                              className="h-4 w-4 accent-[#8d8d8d]"
                            />
                            <span className="text-[#bdbdbd]">{title}</span>
                          </span>
                          <span className="mt-2 block text-[#737373]">{description}</span>
                        </label>
                      ))}

                      <div className="mt-6 border-t border-[#3f3f3f] pt-4">
                        <p className="mb-3 text-[#bdbdbd]">Text appearance</p>
                        <p className="mb-4 text-center font-mono text-xl text-[#aaa7a7]">
                          Eat more apples and oranges.
                        </p>
                        <div className="grid gap-3 sm:grid-cols-2">
                          <select className="bg-[#777] px-3 py-1 text-[#222]">
                            <option>Ubuntu Mono</option>
                          </select>
                          <select className="bg-[#777] px-3 py-1 text-[#222]">
                            <option>Bullet whitespace</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  </section>

                  <section className="mt-14">
                    <h2 className="text-2xl font-medium text-[#9d9d9d]">Keyboard</h2>
                    <div className="mt-5 border border-[#424242] p-4 text-xs leading-5">
                      <div className="grid gap-4 sm:grid-cols-2">
                        <label>
                          Language
                          <select className="mt-2 w-full bg-[#777] px-3 py-1 text-[#222]">
                            <option>English</option>
                          </select>
                        </label>
                        <label>
                          Layout
                          <select className="mt-2 w-full bg-[#777] px-3 py-1 text-[#222]">
                            <option>United States</option>
                          </select>
                        </label>
                      </div>

                      <label className="mt-5 block">
                        <span className="flex items-center gap-3">
                          <input type="checkbox" checked readOnly className="h-4 w-4 accent-[#8d8d8d]" />
                          <span className="text-[#bdbdbd]">Emulate layout</span>
                        </span>
                        <span className="mt-2 block text-[#737373]">
                          Keep the selected keyboard layout visible and highlight keys as you type.
                        </span>
                      </label>

                      <div className="mx-auto mt-6 max-w-md scale-75 rounded-lg bg-[#424242] p-3 ring-1 ring-[#4b4b4b] sm:scale-90">
                        <div className="grid gap-1">
                          {keyboardRows.slice(1, 5).map((row, rowIndex) => (
                            <div
                              key={`settings-keyboard-row-${rowIndex}`}
                              className="grid grid-cols-[repeat(16,minmax(0,1fr))] gap-1"
                            >
                              {row.map((key, keyIndex) => (
                                <span
                                  key={`${key.id}-${keyIndex}`}
                                  className={cn(
                                    "flex h-7 min-w-0 items-center rounded-sm border border-[#2b2b2b] px-1 text-[10px]",
                                    key.width ?? "col-span-1",
                                    key.tone === "gold"
                                      ? "bg-[#9b842a] text-[#e8dfb1]"
                                      : key.tone === "rose"
                                        ? "bg-[#8d5b65] text-[#ead0d5]"
                                        : "bg-[#607d5b] text-[#d4dfce]",
                                  )}
                                >
                                  {key.label}
                                </span>
                              ))}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </section>

                  <section className="mt-14">
                    <h2 className="text-2xl font-medium text-[#9d9d9d]">Miscellaneous</h2>
                    <div className="mt-5 border border-[#424242] p-4 text-xs">
                      <label className="grid max-w-md gap-2">
                        Measure typing speed in:
                        <select className="bg-[#777] px-3 py-1 text-[#222]">
                          <option>Words per minute</option>
                        </select>
                      </label>
                    </div>
                  </section>
                </div>
              </div>
            ) : null}
          </div>

          <div className="space-y-3 pr-0 pt-4 md:pr-40">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <span className="text-[#efefef]">Metrics:</span>
              <span>
                Speed: <span className="font-mono text-[#a9a3a3]">{wpm.toFixed(1)}wpm</span>{" "}
                <span className="font-mono text-[#b95c5c]">(-0.2wpm)</span>
              </span>
              <span>
                Accuracy:{" "}
                <span className="font-mono text-[#a9a3a3]">
                  {accuracy.toFixed(2)}%
                </span>{" "}
                <span className="font-mono text-[#b95c5c]">
                  ({wrongCharacters > 0 ? `-${wrongCharacters}` : "+0"})
                </span>
              </span>
              <span>
                Score: <span className="font-mono text-[#a9a3a3]">{score}</span>{" "}
                <span className="font-mono text-[#b95c5c]">(-218)</span>
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-2 text-[#efefef]">All keys:</span>
              {practiceKeyOrder.map((key) => (
                <span
                  key={key}
                  className={cn(
                    "inline-flex h-5 w-6 items-center justify-center border border-[#555] bg-[#4b4b4b] font-mono text-xs uppercase text-[#c7c1c1]",
                    key === currentKey && "border-[#b77d42] bg-[#9a6737] text-white",
                  )}
                >
                  {key}
                </span>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <span className="text-[#efefef]">Current key:</span>
              <span className="inline-flex h-6 w-7 items-center justify-center bg-[#9a6737] font-mono uppercase text-white">
                {currentKey || "-"}
              </span>
              <span>
                Last speed:{" "}
                <span className="font-mono text-[#a9a3a3]">{lastSpeed.toFixed(1)}wpm</span>{" "}
                <span className="font-mono text-[#8e8a8a]">(45%)</span>
              </span>
              <span>
                Top speed:{" "}
                <span className="font-mono text-[#a9a3a3]">{topSpeed.toFixed(1)}wpm</span>{" "}
                <span className="font-mono text-[#8e8a8a]">(45%)</span>
              </span>
              <span>
                Learning rate:{" "}
                <span className="font-mono text-[#8e8a8a]">Uncertain</span>
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <span className="text-[#efefef]">Accuracy:</span>
              <span className="font-mono text-[#a9a3a3]">
                {wrongCharacters > 0 ? `${wrongCharacters} missed keys.` : "No accuracy streaks."}
              </span>
            </div>

            <div className="flex items-center gap-4">
              <span className="text-[#efefef]">Daily goal:</span>
              <span className="font-mono text-[#a9a3a3]">
                {dailyGoalProgress}%/30 minutes
              </span>
              <div className="h-2 flex-1 border border-[#555]">
                <div
                  className="h-full bg-[#6d6a6a]"
                  style={{ width: `${dailyGoalProgress}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="mx-auto w-full max-w-6xl">
          <button
            type="button"
            onClick={() => setIsActive(true)}
            className="relative block min-h-32 w-full overflow-hidden bg-transparent p-0 text-left font-mono text-2xl leading-10 text-[#aaa7a7] transition focus:outline-none sm:text-3xl sm:leading-[3rem]"
          >
            {typingFeedback ? (
              <div
                key={typingFeedback.id}
                className={cn(
                  "pointer-events-none absolute right-4 top-4 z-10 flex h-12 w-12 animate-feedback-pop items-center justify-center rounded-full text-2xl shadow-lg ring-1",
                  typingFeedback.tone === "correct"
                    ? "bg-[#143d2d] ring-[#51d08b]/40"
                    : "bg-[#4d1f1c] ring-[#ff8f80]/40",
                )}
                aria-label={typingFeedback.label}
              >
                {typingFeedback.emoji}
              </div>
            ) : null}

            {!isActive ? (
              <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#303030]/35 backdrop-blur-sm">
                <span className="rounded-sm border border-[#555] bg-[#3d3d3d] px-8 py-3 font-sans text-sm font-medium text-[#c6c0c0] shadow-lg">
                  Click or press Enter to activate...
                </span>
              </div>
            ) : null}

            <div
              className={cn(
                "break-words pr-0 transition duration-200 sm:pr-12",
                !isActive && "blur-sm",
              )}
            >
            {targetText.split("").map((character, index) => {
              const typedCharacter = typedText[index];
              const isCurrent = index === typedText.length && !isFinished;
              const isLastTyped = index === typedText.length - 1;
              const colorClass =
                typedCharacter == null
                  ? "text-[#aaa7a7]"
                  : typedCharacter === character
                    ? "bg-[#174833] text-[#8ff0bb]"
                    : "bg-[#5b2420] text-[#ff9b8f]";

              return (
                <span
                  key={`${character}-${index}`}
                  className={cn(
                    colorClass,
                    "inline-block rounded px-0.5 transition-transform duration-150",
                    isCurrent &&
                      "animate-current-key outline outline-2 outline-[#d1a037]",
                    isLastTyped &&
                      typedCharacter === character &&
                      "scale-125 shadow-[0_0_18px_rgba(143,240,187,0.35)]",
                    isLastTyped &&
                      typedCharacter !== undefined &&
                      typedCharacter !== character &&
                      "scale-90 shadow-[0_0_18px_rgba(255,155,143,0.35)]",
                  )}
                >
                  {character}
                </span>
              );
            })}
            </div>
          </button>

          <div className="relative mx-auto mt-14 max-w-3xl overflow-hidden rounded-lg bg-[#424242] p-3 shadow-inner ring-1 ring-[#4b4b4b]">
            <div className="grid gap-1.5">
              {keyboardRows.map((row, rowIndex) => (
                <div
                  key={`keyboard-row-${rowIndex}`}
                  className="grid grid-cols-[repeat(16,minmax(0,1fr))] gap-1.5"
                >
                  {row.map((key, keyIndex) => {
                    const isActive = activeKey === key.id;
                    const toneClass =
                      key.tone === "gold"
                        ? "bg-[#9b842a] text-[#e8dfb1]"
                        : key.tone === "rose"
                          ? "bg-[#8d5b65] text-[#ead0d5]"
                          : key.tone === "wide"
                            ? "bg-[#66825d] text-[#d4dfce]"
                            : "bg-[#607d5b] text-[#d4dfce]";

                    return (
                      <button
                        key={`${key.id}-${keyIndex}`}
                        type="button"
                        onClick={() => handleVirtualKey(key)}
                        className={cn(
                          "flex h-10 min-w-0 items-center rounded-sm border border-[#2b2b2b] px-2 text-left text-xs transition sm:h-12 sm:text-sm",
                          key.width ?? "col-span-1",
                          toneClass,
                          isActive &&
                            "scale-105 bg-[#d1a037] text-[#1f1b12] shadow-[0_0_18px_rgba(209,160,55,0.65)]",
                        )}
                      >
                        {key.label || <span className="sr-only">Space</span>}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>

        {isFinished ? (
          <Card className="mx-auto w-full max-w-5xl border-[#5b4c32] bg-[#3b3328] text-[#d7d3d3]">
            <CardContent>
              <p className="text-lg font-black">Final result</p>
              <p className="mt-1 text-sm font-medium text-[#5d665e]">
                You finished with {wpm} WPM and {accuracy}% accuracy. Restart
                will open the next harder level.
              </p>
            </CardContent>
          </Card>
        ) : null}
      </section>
    </main>
  );
}
