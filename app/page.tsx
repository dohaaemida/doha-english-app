import React, { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  CheckCircle2,
  XCircle,
  Trophy,
  Star,
  RotateCcw,
  Zap,
  CalendarDays,
  BookOpen,
  Home,
  Lock,
} from "lucide-react";

const STORAGE_KEY = "doha-english-app-v1";
const TOTAL_DAYS = 30;

const dayThemes = [
  "Daily Life & Feelings",
  "School & Learning",
  "Home & Family",
  "Actions & Movement",
  "Food & Choices",
  "Animals & Nature",
  "Travel & Places",
  "Friends & Emotions",
  "Time & Routines",
  "Questions & Answers",
  "Colors & Shapes",
  "Sports & Play",
  "Weather & Seasons",
  "Health & Body",
  "Jobs & Dreams",
  "Stories & Adventures",
  "Problem Solving",
  "Describing People",
  "Describing Things",
  "Helping Others",
  "Music & Art",
  "Books & Imagination",
  "Shopping & Money",
  "Rules & Manners",
  "Science & Curiosity",
  "Around Town",
  "Big Feelings",
  "Think & Explain",
  "Review Challenge",
  "Final Hero Day",
];

const day1Vocab = [
  {
    word: "excited",
    meaning: "신나는, 들뜬",
    sentences: [
      "I am excited for the trip.",
      "She feels excited today.",
      "The dog looks excited.",
    ],
  },
  {
    word: "tired",
    meaning: "피곤한",
    sentences: [
      "I am tired after school.",
      "He feels tired at night.",
      "The boy looks tired.",
    ],
  },
  {
    word: "quickly",
    meaning: "빠르게",
    sentences: [
      "She runs quickly.",
      "Finish your homework quickly.",
      "The cat moves quickly.",
    ],
  },
  {
    word: "slowly",
    meaning: "천천히",
    sentences: [
      "Walk slowly, please.",
      "He speaks slowly.",
      "The turtle moves slowly.",
    ],
  },
  {
    word: "carry",
    meaning: "나르다, 들고 가다",
    sentences: [
      "I carry my bag.",
      "She carries a box.",
      "He carries books.",
    ],
  },
  {
    word: "choose",
    meaning: "고르다, 선택하다",
    sentences: [
      "Choose a color.",
      "I choose red.",
      "She chooses a toy.",
    ],
  },
  {
    word: "problem",
    meaning: "문제",
    sentences: [
      "This is a problem.",
      "I have a math problem.",
      "The problem is hard.",
    ],
  },
  {
    word: "answer",
    meaning: "대답, 정답",
    sentences: [
      "I know the answer.",
      "She gives an answer.",
      "What is the answer?",
    ],
  },
];

const day1Questions = [
  {
    type: "meaning",
    prompt: '“피곤한”에 맞는 단어를 골라요!',
    answer: "tired",
    options: ["excited", "tired", "carry", "answer"],
    points: 10,
  },
  {
    type: "meaning",
    prompt: '“고르다”에 맞는 단어를 골라요!',
    answer: "choose",
    options: ["slowly", "choose", "problem", "quickly"],
    points: 10,
  },
  {
    type: "fill",
    prompt: "I am ___ after running.",
    answer: "tired",
    options: ["tired", "excited", "answer", "carry"],
    points: 15,
  },
  {
    type: "fill",
    prompt: "She runs ___.",
    answer: "quickly",
    options: ["quickly", "problem", "answer", "tired"],
    points: 15,
  },
  {
    type: "fill",
    prompt: "Walk ___, please.",
    answer: "slowly",
    options: ["slowly", "excited", "carry", "choose"],
    points: 15,
  },
  {
    type: "meaning",
    prompt: '“문제”에 맞는 단어를 골라요!',
    answer: "problem",
    options: ["problem", "answer", "carry", "excited"],
    points: 10,
  },
  {
    type: "meaning",
    prompt: '“대답/정답”에 맞는 단어를 골라요!',
    answer: "answer",
    options: ["choose", "answer", "slowly", "tired"],
    points: 10,
  },
  {
    type: "fill",
    prompt: "I ___ my bag to school.",
    answer: "carry",
    options: ["carry", "answer", "excited", "slowly"],
    points: 15,
  },
];

const speakingPrompts = [
  "I am excited today.",
  "I know the answer.",
  "I carry my bag.",
];

// ===== Day별 데이터 생성 =====
const baseWordSets = [
  ["teacher","student","study","learn","question","write","read","think"],
  ["family","mother","father","brother","sister","home","room","together"],
  ["run","jump","move","stop","turn","push","pull","climb"],
  ["food","hungry","eat","drink","choose","taste","sweet","healthy"],
  ["animal","bird","fish","fly","swim","forest","wild","pet"],
  ["travel","trip","map","visit","place","city","far","near"],
  ["friend","happy","sad","kind","help","share","play","laugh"],
  ["time","morning","night","early","late","today","tomorrow","wait"],
  ["color","shape","round","square","bright","dark","draw","paint"],
  ["weather","rain","sunny","cloud","wind","cold","hot","season"],
];

function createVocab(words) {
  return words.map((w) => ({
    word: w,
    meaning: "",
    sentences: [
      `I see a ${w}.`,
      `This is a ${w}.`,
      `I like ${w}.`,
    ],
  }));
}

function createQuestions(words) {
  return words.slice(0,6).map((w,i)=>( {
    type: "fill",
    prompt: `I like ___ (${i+1})`,
    answer: w,
    options: shuffle(words).slice(0,4),
    points: 10
  }));
}

const days = Array.from({ length: TOTAL_DAYS }, (_, index) => {
  const dayNumber = index + 1;

  if(dayNumber===1){
    return {
      id: dayNumber,
      title: `Day ${dayNumber}`,
      theme: dayThemes[index],
      vocab: day1Vocab,
      questions: day1Questions,
      speakingPrompts,
      isPreview: true,
    };
  }

  const wordSet = baseWordSets[(dayNumber-2)%baseWordSets.length];

  return {
    id: dayNumber,
    title: `Day ${dayNumber}`,
    theme: dayThemes[index] || `Theme ${dayNumber}`,
    vocab: createVocab(wordSet),
    questions: createQuestions(wordSet),
    speakingPrompts: [
      `I like ${wordSet[0]}.`,
      `I see a ${wordSet[1]}.`,
      `This is ${wordSet[2]}.`,
    ],
    isPreview: false,
  };
});

function shuffle(arr) {
  return [...arr].sort(() => Math.random() - 0.5);
}

function getReward(score) {
  if (score >= 100) {
    return { title: "👑 English Hero", desc: "오늘의 영어 왕! 특별 보상 획득!" };
  }
  if (score >= 75) {
    return { title: "⭐ Great Job", desc: "아주 잘했어! 스티커 1개 획득!" };
  }
  return { title: "👍 Good Try", desc: "좋았어! 한 번 더 도전하면 더 잘할 수 있어!" };
}

function createInitialProgress() {
  return Array.from({ length: TOTAL_DAYS }, (_, index) => ({
    day: index + 1,
    unlocked: index === 0,
    completed: false,
    bestScore: 0,
    stars: 0,
    plays: 0,
  }));
}

function getStars(score) {
  if (score >= 100) return 3;
  if (score >= 75) return 2;
  if (score >= 40) return 1;
  return 0;
}

function loadSavedState() {
  if (typeof window === "undefined") {
    return {
      activeDay: 1,
      progressByDay: createInitialProgress(),
      totalStars: 0,
      totalScore: 0,
      completedDays: 0,
      lastPlayedDay: 1,
    };
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        activeDay: 1,
        progressByDay: createInitialProgress(),
        totalStars: 0,
        totalScore: 0,
        completedDays: 0,
        lastPlayedDay: 1,
      };
    }
    const parsed = JSON.parse(raw);
    return {
      activeDay: parsed.activeDay || 1,
      progressByDay: Array.isArray(parsed.progressByDay) ? parsed.progressByDay : createInitialProgress(),
      totalStars: parsed.totalStars || 0,
      totalScore: parsed.totalScore || 0,
      completedDays: parsed.completedDays || 0,
      lastPlayedDay: parsed.lastPlayedDay || 1,
    };
  } catch {
    return {
      activeDay: 1,
      progressByDay: createInitialProgress(),
      totalStars: 0,
      totalScore: 0,
      completedDays: 0,
      lastPlayedDay: 1,
    };
  }
}

function saveState(state) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export default function DohaEnglishQuizApp() {
  const persisted = useMemo(() => loadSavedState(), []);

  const [screen, setScreen] = useState("home");
  const [activeDay, setActiveDay] = useState(persisted.activeDay);
  const [progressByDay, setProgressByDay] = useState(persisted.progressByDay);
  const [totalStars, setTotalStars] = useState(persisted.totalStars);
  const [totalScore, setTotalScore] = useState(persisted.totalScore);
  const [completedDays, setCompletedDays] = useState(persisted.completedDays);
  const [lastPlayedDay, setLastPlayedDay] = useState(persisted.lastPlayedDay);

  const activeDayData = useMemo(
    () => days.find((day) => day.id === activeDay) || days[0],
    [activeDay]
  );

  const [studyIndex, setStudyIndex] = useState(0);
  const [questions, setQuestions] = useState(shuffle(activeDayData.questions));
  const [current, setCurrent] = useState(0);
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState(null);
  const [streak, setStreak] = useState(0);
  const [speakText, setSpeakText] = useState("");
  const [speakDone, setSpeakDone] = useState(false);

  useEffect(() => {
    saveState({
      activeDay,
      progressByDay,
      totalStars,
      totalScore,
      completedDays,
      lastPlayedDay,
    });
  }, [activeDay, progressByDay, totalStars, totalScore, completedDays, lastPlayedDay]);

  useEffect(() => {
    setQuestions(shuffle(activeDayData.questions));
    setStudyIndex(0);
    setCurrent(0);
    setScore(0);
    setSelected(null);
    setStreak(0);
    setSpeakText("");
    setSpeakDone(false);
  }, [activeDayData]);

  const totalQuestions = questions.length;
  const progress = screen === "quiz" ? ((current + 1) / totalQuestions) * 100 : 0;
  const reward = useMemo(() => getReward(score), [score]);
  const activeDayProgress = progressByDay.find((item) => item.day === activeDay) || progressByDay[0];

  const resetRoundState = () => {
    setQuestions(shuffle(activeDayData.questions));
    setCurrent(0);
    setScore(0);
    setSelected(null);
    setStreak(0);
    setSpeakText("");
    setSpeakDone(false);
    setStudyIndex(0);
  };

  const resetAllProgress = () => {
    const initial = createInitialProgress();
    setProgressByDay(initial);
    setTotalStars(0);
    setTotalScore(0);
    setCompletedDays(0);
    setLastPlayedDay(1);
    setActiveDay(1);
    resetRoundState();
    setScreen("home");
  };

  const selectDay = (dayId) => {
    const dayInfo = progressByDay.find((item) => item.day === dayId);
    if (!dayInfo?.unlocked) return;
    setActiveDay(dayId);
    setScreen("home");
  };

  const startQuiz = () => {
    resetRoundState();
    setLastPlayedDay(activeDay);
    setScreen("quiz");
  };

  const currentQuestion = questions[current];

  const handleAnswer = (option) => {
    if (selected) return;
    setSelected(option);
    const correct = option === currentQuestion.answer;
    if (correct) {
      setScore((prev) => prev + currentQuestion.points + (streak >= 1 ? 5 : 0));
      setStreak((prev) => prev + 1);
    } else {
      setStreak(0);
    }
  };

  const nextQuestion = () => {
    if (current === totalQuestions - 1) {
      setScreen("speaking");
      setSelected(null);
      return;
    }
    setCurrent((prev) => prev + 1);
    setSelected(null);
  };

  const finalizeDayProgress = (finalScore) => {
    const previous = progressByDay.find((item) => item.day === activeDay) || {
      day: activeDay,
      unlocked: true,
      completed: false,
      bestScore: 0,
      stars: 0,
      plays: 0,
    };

    const newStars = getStars(finalScore);
    const nextProgress = progressByDay.map((item) => {
      if (item.day === activeDay) {
        return {
          ...item,
          completed: true,
          bestScore: Math.max(item.bestScore, finalScore),
          stars: Math.max(item.stars, newStars),
          plays: item.plays + 1,
        };
      }
      if (item.day === activeDay + 1) {
        return {
          ...item,
          unlocked: true,
        };
      }
      return item;
    });

    const prevBest = previous.bestScore || 0;
    const prevStars = previous.stars || 0;
    const improvedScore = Math.max(0, finalScore - prevBest);
    const improvedStars = Math.max(0, newStars - prevStars);
    const wasCompleted = previous.completed;

    setProgressByDay(nextProgress);
    setTotalScore((prev) => prev + improvedScore);
    setTotalStars((prev) => prev + improvedStars);
    if (!wasCompleted) {
      setCompletedDays((prev) => prev + 1);
    }
  };

  const completeSpeaking = () => {
    if (!speakText.trim()) return;
    const finalScore = score + (speakDone ? 0 : 20);
    if (!speakDone) {
      setScore(finalScore);
      setSpeakDone(true);
    }
    finalizeDayProgress(finalScore);
    setScreen("reward");
  };

  const skipSpeaking = () => {
    finalizeDayProgress(score);
    setScreen("reward");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50 p-4 md:p-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl md:text-4xl font-black tracking-tight text-slate-900">
              도하 영어 웹앱
            </h1>
            <p className="mt-2 text-sm md:text-base text-slate-600">
              Vercel 배포용 구조 · 30일 학습 흐름 · 점수 저장 지원
            </p>
          </div>
          <div className="flex gap-2 flex-wrap">
            <Badge className="rounded-full px-4 py-2 text-sm">{activeDayData.title}</Badge>
            <Badge variant="secondary" className="rounded-full px-4 py-2 text-sm">
              {activeDayData.theme}
            </Badge>
          </div>
        </div>

        <div className="mb-6 grid gap-4 md:grid-cols-4">
          <Card className="rounded-3xl border-0 bg-white/90 shadow-lg">
            <CardContent className="p-5">
              <p className="text-sm text-slate-500">누적 별</p>
              <p className="mt-2 text-3xl font-black text-slate-900">{totalStars}</p>
            </CardContent>
          </Card>
          <Card className="rounded-3xl border-0 bg-white/90 shadow-lg">
            <CardContent className="p-5">
              <p className="text-sm text-slate-500">완료한 Day</p>
              <p className="mt-2 text-3xl font-black text-slate-900">{completedDays} / {TOTAL_DAYS}</p>
            </CardContent>
          </Card>
          <Card className="rounded-3xl border-0 bg-white/90 shadow-lg">
            <CardContent className="p-5">
              <p className="text-sm text-slate-500">누적 최고 점수</p>
              <p className="mt-2 text-3xl font-black text-slate-900">{totalScore}</p>
            </CardContent>
          </Card>
          <Card className="rounded-3xl border-0 bg-slate-900 text-white shadow-lg">
            <CardContent className="p-5">
              <p className="text-sm text-slate-300">최근 학습</p>
              <p className="mt-2 text-3xl font-black">Day {lastPlayedDay}</p>
            </CardContent>
          </Card>
        </div>

        <AnimatePresence mode="wait">
          {screen === "home" && (
            <motion.div
              key="home"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
              className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]"
            >
              <Card className="rounded-3xl shadow-xl border-0 bg-white/90">
                <CardHeader>
                  <CardTitle className="text-2xl font-bold">오늘의 학습</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Button className="h-16 rounded-2xl text-lg font-bold" onClick={() => setScreen("study")}>
                      <BookOpen className="mr-2 h-5 w-5" /> 단어 먼저 보기
                    </Button>
                    <Button
                      variant="secondary"
                      className="h-16 rounded-2xl text-lg font-bold"
                      onClick={startQuiz}
                    >
                      <Zap className="mr-2 h-5 w-5" /> 바로 퀴즈 시작
                    </Button>
                  </div>

                  <div className="rounded-2xl bg-slate-50 p-5">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <h3 className="text-lg font-bold text-slate-900">진행 현황</h3>
                        <p className="mt-1 text-sm text-slate-600">
                          현재 Day 최고 점수: {activeDayProgress?.bestScore || 0}점
                        </p>
                      </div>
                      <div className="flex gap-1">
                        {Array.from({ length: 3 }, (_, idx) => (
                          <Star
                            key={idx}
                            className={`h-5 w-5 ${idx < (activeDayProgress?.stars || 0) ? "fill-amber-400 text-amber-400" : "text-slate-300"}`}
                          />
                        ))}
                      </div>
                    </div>

                    <div className="mt-4 grid gap-3 md:grid-cols-4">
                      <div className="rounded-2xl bg-white p-4 shadow-sm">
                        <p className="text-xs text-slate-500">STEP 1</p>
                        <p className="mt-1 font-semibold">단어 학습</p>
                      </div>
                      <div className="rounded-2xl bg-white p-4 shadow-sm">
                        <p className="text-xs text-slate-500">STEP 2</p>
                        <p className="mt-1 font-semibold">게임 퀴즈</p>
                      </div>
                      <div className="rounded-2xl bg-white p-4 shadow-sm">
                        <p className="text-xs text-slate-500">STEP 3</p>
                        <p className="mt-1 font-semibold">말하기</p>
                      </div>
                      <div className="rounded-2xl bg-white p-4 shadow-sm">
                        <p className="text-xs text-slate-500">STEP 4</p>
                        <p className="mt-1 font-semibold">보상 획득</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="rounded-3xl shadow-xl border-0 bg-slate-900 text-white">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-2xl font-bold">
                    <CalendarDays className="h-6 w-6" /> 30일 커리큘럼
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {days.map((day) => {
                      const dayProgress = progressByDay.find((item) => item.day === day.id);
                      const unlocked = dayProgress?.unlocked;
                      const completed = dayProgress?.completed;
                      const isActive = day.id === activeDay;

                      return (
                        <button
                          key={day.id}
                          onClick={() => selectDay(day.id)}
                          disabled={!unlocked}
                          className={`rounded-2xl p-3 text-left transition-all ${
                            isActive
                              ? "bg-amber-300 text-slate-900"
                              : unlocked
                              ? "bg-white/10 hover:bg-white/20"
                              : "bg-white/5 text-slate-400"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold">Day {day.id}</span>
                            {!unlocked ? (
                              <Lock className="h-4 w-4" />
                            ) : completed ? (
                              <CheckCircle2 className="h-4 w-4" />
                            ) : null}
                          </div>
                          <p className={`mt-1 text-xs ${isActive ? "text-slate-700" : unlocked ? "text-slate-200" : "text-slate-500"}`}>
                            {day.theme}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {screen === "study" && (
            <motion.div
              key="study"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
            >
              <Card className="rounded-3xl shadow-xl border-0 bg-white/95">
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle className="text-2xl font-bold">{activeDayData.title} 단어 카드</CardTitle>
                    <p className="mt-2 text-slate-600">단어를 보고 예문 3개를 읽어봐요.</p>
                  </div>
                  <Badge className="rounded-full px-4 py-2 text-base">
                    {studyIndex + 1} / {activeDayData.vocab.length}
                  </Badge>
                </CardHeader>
                <CardContent>
                  <div className="rounded-3xl bg-gradient-to-br from-blue-50 to-indigo-50 p-6 md:p-8">
                    <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
                      <div>
                        <h2 className="text-4xl md:text-5xl font-black text-slate-900">{activeDayData.vocab[studyIndex].word}</h2>
                        <p className="mt-2 text-xl text-slate-700">{activeDayData.vocab[studyIndex].meaning}</p>
                      </div>
                      <Badge variant="secondary" className="w-fit rounded-full px-4 py-2 text-sm">
                        {activeDayData.theme}
                      </Badge>
                    </div>

                    <div className="mt-6 grid gap-3">
                      {activeDayData.vocab[studyIndex].sentences.map((sentence, idx) => (
                        <div key={idx} className="rounded-2xl bg-white p-4 shadow-sm">
                          <p className="text-base md:text-lg font-medium text-slate-800">{sentence}</p>
                        </div>
                      ))}
                    </div>

                    <div className="mt-6 flex flex-wrap gap-3">
                      <Button
                        variant="secondary"
                        className="rounded-2xl px-6"
                        onClick={() => setStudyIndex((prev) => Math.max(0, prev - 1))}
                        disabled={studyIndex === 0}
                      >
                        이전
                      </Button>
                      {studyIndex < activeDayData.vocab.length - 1 ? (
                        <Button className="rounded-2xl px-6" onClick={() => setStudyIndex((prev) => prev + 1)}>
                          다음 단어
                        </Button>
                      ) : (
                        <Button className="rounded-2xl px-6" onClick={startQuiz}>
                          퀴즈 시작
                        </Button>
                      )}
                      <Button variant="ghost" className="rounded-2xl px-6" onClick={() => setScreen("home")}>
                        <Home className="mr-2 h-4 w-4" /> 홈으로
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {screen === "quiz" && currentQuestion && (
            <motion.div
              key={`quiz-${activeDay}-${current}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
              className="grid gap-6 lg:grid-cols-[1fr_320px]"
            >
              <Card className="rounded-3xl shadow-xl border-0 bg-white/95">
                <CardHeader>
                  <div className="flex items-center justify-between gap-3">
                    <CardTitle className="text-2xl font-bold">{activeDayData.title} 게임 퀴즈</CardTitle>
                    <Badge variant="secondary" className="rounded-full px-4 py-2 text-sm">
                      문제 {current + 1} / {totalQuestions}
                    </Badge>
                  </div>
                  <Progress value={progress} className="mt-3 h-3" />
                </CardHeader>
                <CardContent>
                  <div className="rounded-3xl bg-slate-50 p-6 md:p-8">
                    <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">
                      {currentQuestion.type === "fill" ? "Sentence Fill" : "Meaning Match"}
                    </p>
                    <h2 className="mt-3 text-2xl md:text-3xl font-black leading-snug text-slate-900">
                      {currentQuestion.prompt}
                    </h2>

                    <div className="mt-8 grid gap-3">
                      {currentQuestion.options.map((option) => {
                        const isCorrect = option === currentQuestion.answer;
                        const isSelected = selected === option;
                        const showCorrect = selected && isCorrect;
                        const showWrong = isSelected && !isCorrect;

                        return (
                          <button
                            key={option}
                            onClick={() => handleAnswer(option)}
                            className={`rounded-2xl border-2 p-4 text-left text-lg font-semibold transition-all ${
                              showCorrect
                                ? "border-emerald-500 bg-emerald-50"
                                : showWrong
                                ? "border-rose-500 bg-rose-50"
                                : "border-slate-200 bg-white hover:border-blue-400 hover:bg-blue-50"
                            }`}
                          >
                            <div className="flex items-center justify-between gap-3">
                              <span>{option}</span>
                              {showCorrect && <CheckCircle2 className="h-6 w-6 text-emerald-600" />}
                              {showWrong && <XCircle className="h-6 w-6 text-rose-600" />}
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    {selected && (
                      <div className="mt-6 rounded-2xl bg-white p-5 shadow-sm">
                        {selected === currentQuestion.answer ? (
                          <p className="text-lg font-bold text-emerald-700">정답! 점수를 얻었어요 🎉</p>
                        ) : (
                          <p className="text-lg font-bold text-rose-700">
                            아쉬워! 정답은 <span className="underline">{currentQuestion.answer}</span>
                          </p>
                        )}
                        <Button className="mt-4 rounded-2xl px-6" onClick={nextQuestion}>
                          다음 문제
                        </Button>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              <div className="space-y-6">
                <Card className="rounded-3xl shadow-xl border-0 bg-slate-900 text-white">
                  <CardHeader>
                    <CardTitle className="text-xl font-bold">현재 점수</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-5xl font-black">{score}</div>
                    <div className="mt-3 flex items-center gap-2 text-slate-200">
                      <Zap className="h-4 w-4" />
                      <span>연속 정답: {streak}</span>
                    </div>
                  </CardContent>
                </Card>

                <Card className="rounded-3xl shadow-xl border-0 bg-white/95">
                  <CardHeader>
                    <CardTitle className="text-xl font-bold">오늘의 단어</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-2">
                      {activeDayData.vocab.map((item) => (
                        <Badge key={item.word} variant="secondary" className="rounded-full px-3 py-1.5 text-sm">
                          {item.word}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </motion.div>
          )}

          {screen === "speaking" && (
            <motion.div
              key="speaking"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
            >
              <Card className="rounded-3xl shadow-xl border-0 bg-white/95">
                <CardHeader>
                  <CardTitle className="text-2xl font-bold">말하기 챌린지</CardTitle>
                  <p className="text-slate-600">아래 문장 중 하나를 따라 말하고, 말한 문장을 적어보세요.</p>
                </CardHeader>
                <CardContent className="space-y-5">
                  <div className="grid gap-3 md:grid-cols-3">
                    {activeDayData.speakingPrompts.map((prompt) => (
                      <div key={prompt} className="rounded-2xl bg-blue-50 p-4 text-lg font-semibold">
                        {prompt}
                      </div>
                    ))}
                  </div>

                  <div className="rounded-2xl bg-slate-50 p-5">
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      말한 문장 적기
                    </label>
                    <Input
                      value={speakText}
                      onChange={(e) => setSpeakText(e.target.value)}
                      placeholder="예: I know the answer."
                      className="h-12 rounded-2xl text-base"
                    />
                    <p className="mt-2 text-sm text-slate-500">
                      정확히 똑같지 않아도 괜찮아요. 말하기에 도전하면 성공!
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-3">
                    <Button className="rounded-2xl px-6" onClick={completeSpeaking}>
                      말하기 완료하고 보상 받기
                    </Button>
                    <Button variant="ghost" className="rounded-2xl px-6" onClick={skipSpeaking}>
                      건너뛰기
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {screen === "reward" && (
            <motion.div
              key="reward"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
              className="grid gap-6 lg:grid-cols-[1fr_360px]"
            >
              <Card className="rounded-3xl shadow-xl border-0 bg-gradient-to-br from-amber-50 via-white to-yellow-50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-3 text-3xl font-black text-slate-900">
                    <Trophy className="h-8 w-8 text-amber-500" />
                    보상 결과
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-5">
                  <div className="rounded-3xl bg-white p-6 shadow-sm">
                    <p className="text-sm font-semibold uppercase tracking-wider text-slate-500">Final Score</p>
                    <p className="mt-2 text-6xl font-black text-slate-900">{score}</p>
                  </div>

                  <div className="rounded-3xl bg-slate-900 p-6 text-white">
                    <p className="text-2xl font-black">{reward.title}</p>
                    <p className="mt-2 text-slate-200">{reward.desc}</p>
                  </div>

                  <div className="grid gap-3 md:grid-cols-3">
                    <div className="rounded-2xl bg-white p-4 shadow-sm">
                      <p className="text-sm text-slate-500">추천 보상 1</p>
                      <p className="mt-1 font-bold">스티커 1개</p>
                    </div>
                    <div className="rounded-2xl bg-white p-4 shadow-sm">
                      <p className="text-sm text-slate-500">추천 보상 2</p>
                      <p className="mt-1 font-bold">간식 선택권</p>
                    </div>
                    <div className="rounded-2xl bg-white p-4 shadow-sm">
                      <p className="text-sm text-slate-500">추천 보상 3</p>
                      <p className="mt-1 font-bold">내일 문제 출제권</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="rounded-3xl shadow-xl border-0 bg-white/95">
                <CardHeader>
                  <CardTitle className="text-2xl font-bold">다음 액션</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="rounded-2xl bg-slate-50 p-4">
                    <p className="font-semibold">현재 Day 진행</p>
                    <p className="mt-1 text-sm text-slate-600">
                      {activeDayData.title} 완료 · 다음 Day는 자동으로 열립니다.
                    </p>
                  </div>
                  <div className="rounded-2xl bg-slate-50 p-4">
                    <p className="font-semibold">저장 방식</p>
                    <p className="mt-1 text-sm text-slate-600">
                      점수와 별, 완료 기록은 이 기기 브라우저에 자동 저장됩니다.
                    </p>
                  </div>
                  <div className="flex flex-col gap-3">
                    <Button className="rounded-2xl h-12" onClick={startQuiz}>
                      다시 도전
                    </Button>
                    <Button variant="secondary" className="rounded-2xl h-12" onClick={() => setScreen("study")}>
                      단어 다시 보기
                    </Button>
                    <Button variant="ghost" className="rounded-2xl h-12" onClick={() => setScreen("home")}>
                      <Home className="mr-2 h-4 w-4" /> 홈으로
                    </Button>
                    <Button variant="ghost" className="rounded-2xl h-12 text-rose-600" onClick={resetAllProgress}>
                      <RotateCcw className="mr-2 h-4 w-4" /> 전체 기록 초기화
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-8 rounded-3xl border border-slate-200 bg-white/80 p-5 text-sm text-slate-600">
          <p className="font-semibold text-slate-900">Vercel 배포 팁</p>
          <p className="mt-2">
            이 파일은 단일 React 컴포넌트라서 Vercel + Next.js 프로젝트에 바로 넣기 좋습니다.
            다음 단계에서는 데이터를 /data 로 분리하고, Day별 파일로 나누면 운영이 훨씬 쉬워집니다.
          </p>
        </div>
      </div>
    </div>
  );
}
