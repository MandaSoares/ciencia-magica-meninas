import { useScrollToTop } from "@/hooks/useScrollToTop";
import { RichText } from "@/components/RichText";
import { useState, useRef, useEffect, useLayoutEffect } from "react";
import { toSafeYoutubeEmbed } from "@/lib/utils";
import { evaluateChallenge, type ChallengeSpec, type FieldResult } from "@/lib/challenge";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Play,
  BookOpen,
  PenTool,
  CheckCircle,
  ArrowLeft,
  ArrowRight,
  Award,
  X,
  Sparkles,
  Lightbulb,
  Heart,
  Trophy,
  Send,
} from "lucide-react";

interface LessonStep {
  type: "video" | "reading" | "practice" | "quiz" | "inspiration" | "challenge";
  title: string;
  content: string;
  videoUrl?: string;
  correctAnswer?: string;
  explanation?: string;
  challenge?: ChallengeSpec;
}

interface LessonContentProps {
  lessonTitle: string;
  lessonSteps: LessonStep[];
  onComplete: () => void;
  onBack: () => void;
}

const stepColors: Record<string, { bg: string; text: string; icon: string }> = {
  video: { bg: "bg-red-500", text: "text-red-600 dark:text-red-300", icon: "bg-red-100 dark:bg-red-500/10" },
  reading: { bg: "bg-blue-500", text: "text-blue-600 dark:text-blue-300", icon: "bg-blue-100 dark:bg-blue-500/10" },
  practice: { bg: "bg-emerald-500", text: "text-emerald-600 dark:text-emerald-300", icon: "bg-emerald-100 dark:bg-emerald-500/10" },
  quiz: { bg: "bg-purple-500", text: "text-purple-600 dark:text-purple-300", icon: "bg-purple-100 dark:bg-purple-500/10" },
  inspiration: { bg: "bg-amber-500", text: "text-amber-600 dark:text-amber-300", icon: "bg-amber-100 dark:bg-amber-500/10" },
  challenge: { bg: "bg-orange-500", text: "text-orange-600 dark:text-orange-300", icon: "bg-orange-100 dark:bg-orange-500/10" },
};

const stepLabels: Record<string, string> = {
  video: "Video",
  reading: "Leitura",
  practice: "Prática",
  quiz: "Quiz",
  inspiration: "Inspiração",
  challenge: "Desafio final",
};

export const LessonContent = ({
  lessonTitle,
  lessonSteps,
  onComplete,
  onBack,
}: LessonContentProps) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set());
  const [quizAnswer, setQuizAnswer] = useState<string | null>(null);
  const [answerSubmitted, setAnswerSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [showEncouragement, setShowEncouragement] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  useEffect(() => { cardRef.current?.scrollTo({ top: 0 }); }, [currentStep]);
  const fitRef = useRef<HTMLDivElement>(null);
  // tudo cabe numa tela: se o conteúdo passar da altura do cartão, reduz o zoom até caber (mínimo 0,62)
  useLayoutEffect(() => {
    const fit = () => {
      const card = cardRef.current;
      const inner = fitRef.current;
      if (!card || !inner) return;
      let z = 1;
      inner.style.zoom = "1";
      while (card.scrollHeight > card.clientHeight + 1 && z > 0.62) {
        z = Math.round((z - 0.04) * 100) / 100;
        inner.style.zoom = String(z);
      }
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  });
  const [challengeTexts, setChallengeTexts] = useState<string[]>([]);
  const [challengeAttempts, setChallengeAttempts] = useState(0);
  const [challengeStatus, setChallengeStatus] = useState<"idle" | "hint" | "passed" | "revealed">("idle");
  const [challengeResults, setChallengeResults] = useState<FieldResult[] | null>(null);
  // guarda a resposta de cada passo para quando a pessoa clica em "Anterior"
  const saved = useRef<Record<number, {
    quiz: string | null;
    texts: string[];
    attempts: number;
    status: "idle" | "hint" | "passed" | "revealed";
    results: FieldResult[] | null;
  }>>({});
  const goTo = (n: number) => {
    clearRetryTimer();
    saved.current[currentStep] = {
      quiz: answerSubmitted && isCorrect ? quizAnswer : null,
      texts: challengeTexts,
      attempts: challengeAttempts,
      status: challengeStatus,
      results: challengeResults,
    };
    const r = saved.current[n];
    setCurrentStep(n);
    setQuizAnswer(r?.quiz ?? null);
    setAnswerSubmitted(!!r?.quiz);
    setIsCorrect(r?.quiz ? true : null);
    setChallengeTexts(r?.texts ?? []);
    setChallengeAttempts(r?.attempts ?? 0);
    setChallengeStatus(r?.status ?? "idle");
    setChallengeResults(r?.results ?? null);
  };
  const retryTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const clearRetryTimer = () => {
    if (retryTimer.current) { clearTimeout(retryTimer.current); retryTimer.current = null; }
  };
  useEffect(() => clearRetryTimer, []);
  useScrollToTop(currentStep);

  const progress = ((completedSteps.size) / lessonSteps.length) * 100;

  const parseQuizOptions = (
    content: string
  ): { question: string; options: { letter: string; text: string }[] } => {
    const lines = content.split("\n").filter((line) => line.trim());
    const optionPattern = /^([A-D])\)\s*(.+)/;
    const options: { letter: string; text: string }[] = [];
    const questionLines: string[] = [];

    for (const line of lines) {
      const match = line.match(optionPattern);
      if (match) {
        options.push({ letter: match[1], text: match[2] });
      } else {
        questionLines.push(line);
      }
    }
    return { question: questionLines.join("\n"), options };
  };

  const handleSelectAnswer = (letter: string) => {
    if (answerSubmitted && isCorrect) return;

    const step = lessonSteps[currentStep];
    const correct = step.correctAnswer === letter;

    // cancela o "limpar resposta errada" pendente: senão ele apaga a escolha nova
    clearRetryTimer();
    setQuizAnswer(letter);
    setAnswerSubmitted(true);
    setIsCorrect(correct);

    if (correct) {
      setShowEncouragement(true);
      setTimeout(() => setShowEncouragement(false), 2000);
    } else {
      retryTimer.current = setTimeout(() => {
        setAnswerSubmitted(false);
        setQuizAnswer(null);
        setIsCorrect(null);
        retryTimer.current = null;
      }, 1800);
    }
  };

  const challengeDone = challengeStatus === "passed" || challengeStatus === "revealed";

  const submitChallenge = () => {
    const spec = lessonSteps[currentStep].challenge;
    if (!spec) return;
    const attempt = challengeAttempts + 1;
    const result = evaluateChallenge(challengeTexts, spec, attempt);
    setChallengeAttempts(attempt);
    setChallengeResults(result.fields);
    if (result.passed) {
      setChallengeStatus("passed");
      setShowEncouragement(true);
      setTimeout(() => setShowEncouragement(false), 2000);
    } else {
      setChallengeStatus("hint");
    }
  };

  const handleNextStep = () => {
    if (!isCorrect && lessonSteps[currentStep].type === "quiz") return;
    if (lessonSteps[currentStep].type === "challenge" && !challengeDone) return;

    clearRetryTimer();
    setCompletedSteps((prev) => new Set([...prev, currentStep]));

    if (currentStep < lessonSteps.length - 1) {
      goTo(currentStep + 1);
    } else {
      onComplete();
    }
  };

  const handlePreviousStep = () => {
    if (currentStep > 0) goTo(currentStep - 1);
  };

  const step = lessonSteps[currentStep];
  const colors = stepColors[step.type] || stepColors.reading;

  const getStepIcon = (type: string) => {
    switch (type) {
      case "video": return Play;
      case "reading": return BookOpen;
      case "practice": return PenTool;
      case "quiz": return Lightbulb;
      case "inspiration": return Heart;
      case "challenge": return Trophy;
      default: return BookOpen;
    }
  };

  const StepIcon = getStepIcon(step.type);
  const quizData = step.type === "quiz" ? parseQuizOptions(step.content) : null;

  return (
    <div className="bg-gradient-to-br from-purple-50 dark:from-purple-950/40 via-pink-50 dark:via-pink-950/40 to-blue-50 dark:to-blue-950/40 p-3 sm:p-5 h-[calc(100dvh-9.5rem)] sm:h-[calc(100dvh-6rem)] min-h-[28rem]">
      {/* Encouragement overlay */}
      {showEncouragement && (
        <div className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none">
          <div className="bg-green-500 text-white px-8 py-4 rounded-2xl shadow-2xl animate-pop-in flex items-center gap-3">
            <Sparkles className="w-8 h-8" />
            <span className="text-2xl font-black">Arrasou!</span>
          </div>
        </div>
      )}

      <div className="max-w-3xl mx-auto flex h-full flex-col">
        {/* Top bar */}
        <div className="flex items-center gap-3 mb-2">
          <Button variant="ghost" size="sm" onClick={onBack} className="rounded-xl">
            <X className="w-5 h-5" />
          </Button>
          <Progress value={progress} className="h-3 flex-1" />
          <span className="text-sm font-bold text-gray-500 dark:text-gray-400 min-w-[40px] text-right">
            {currentStep + 1}/{lessonSteps.length}
          </span>
        </div>

        {/* Step indicators (mobile-friendly) */}
        <div className="hidden sm:flex justify-center mb-3 gap-1.5">
          {lessonSteps.map((s, index) => {
            const sColors = stepColors[s.type] || stepColors.reading;
            return (
              <div
                key={index}
                className={`h-2 rounded-full transition-all duration-300 ${
                  completedSteps.has(index)
                    ? "bg-green-400 w-8"
                    : index === currentStep
                    ? `${sColors.bg} w-8`
                    : "bg-gray-200 dark:bg-white/10 w-4"
                }`}
              />
            );
          })}
        </div>

        {/* Step type label */}
        <div className="flex items-center gap-3 mb-2 animate-slide-up">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${colors.bg}`}>
            <StepIcon className="w-5 h-5 text-white" />
          </div>
          <div>
            <span className={`text-xs font-bold uppercase tracking-wider ${colors.text}`}>
              {stepLabels[step.type]}
            </span>
            <h2 className="text-lg sm:text-xl font-bold leading-tight text-gray-800 dark:text-gray-100">{step.title}</h2>
          </div>
        </div>

        {/* Content card */}
        <Card ref={cardRef} className="p-4 sm:p-6 mb-3 min-h-0 flex-1 overflow-y-auto animate-slide-up stagger-1">
          <div ref={fitRef}>
          {/* Video content */}
          {step.type === "video" && toSafeYoutubeEmbed(step.videoUrl) && (
            <div className="mb-3">
              <div className="aspect-video bg-gray-900 rounded-2xl overflow-hidden shadow-lg mx-auto max-h-[42dvh]">
                <iframe
                  src={toSafeYoutubeEmbed(step.videoUrl) ?? undefined}
                title={step.title}
                sandbox="allow-scripts allow-same-origin allow-presentation allow-popups"
                referrerPolicy="strict-origin-when-cross-origin"
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
              <a
                href={toSafeYoutubeEmbed(step.videoUrl)?.replace("youtube-nocookie.com/embed/", "youtube.com/watch?v=").replace("?rel=0", "")}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-block text-sm text-gray-500 underline dark:text-gray-400"
              >
                O vídeo não carregou? Abrir no YouTube
              </a>
            </div>
          )}

          {/* Reading/Practice/Inspiration content */}
          {step.type !== "quiz" && (
            <div className="prose max-w-none">
              <div className={`${
                step.type === "inspiration"
                  ? "bg-gradient-to-br from-amber-50 dark:from-amber-950/40 to-yellow-50 dark:to-yellow-950/40 border border-amber-200 dark:border-amber-400/25"
                  : "bg-gray-50 dark:bg-white/[0.06] border border-gray-100 dark:border-white/10"
              } p-3 sm:p-4 rounded-2xl`}>
                {step.type === "inspiration" && (
                  <div className="flex items-center gap-2 mb-3">
                    <Heart className="w-5 h-5 text-pink-500" />
                    <span className="text-sm font-bold text-pink-600 dark:text-pink-300">História inspiradora</span>
                  </div>
                )}
                <RichText text={step.content} className="space-y-2 text-sm leading-snug sm:text-[15px] sm:leading-relaxed" />
              </div>
            </div>
          )}

          {/* Desafio final: uma caixa para cada pergunta, com dica própria a cada tentativa */}
          {step.type === "challenge" && step.challenge && (
            <div className="mt-3 space-y-3">
              {step.challenge.fields.map((f, i) => {
                const r = challengeResults?.[i];
                const locked = challengeStatus === "passed";
                const multiline = f.example.includes("\n");
                return (
                  <div key={i}>
                    <label htmlFor={`challenge-${i}`} className="mb-1 block text-sm font-bold text-gray-700 dark:text-gray-200">
                      {i + 1}. {f.label}
                    </label>
                    <Textarea
                      id={`challenge-${i}`}
                      value={challengeTexts[i] ?? ""}
                      onChange={(e) => setChallengeTexts((prev) => { const n = [...prev]; n[i] = e.target.value; return n; })}
                      disabled={locked}
                      rows={multiline ? 3 : 2}
                      placeholder="Escreva aqui..."
                      className={`min-h-0 rounded-xl text-base ${multiline ? "font-mono" : ""} ${r?.passed ? "border-green-400" : r && !r.passed ? "border-amber-400" : ""}`}
                    />
                    {r && r.passed && (
                      <p className="mt-1 flex items-center gap-1 text-xs font-bold text-green-700 dark:text-green-300">
                        <CheckCircle className="h-3.5 w-3.5" /> Certo!
                      </p>
                    )}
                    {r && !r.passed && (
                      <p className="mt-1 animate-fade-in text-xs font-semibold text-amber-800 dark:text-amber-300">
                        Quase lá! Dica: {r.hint}
                      </p>
                    )}
                  </div>
                );
              })}
              <div className="flex flex-wrap items-center gap-3">
                <Button
                  onClick={submitChallenge}
                  disabled={challengeStatus === "passed" || challengeStatus === "revealed" || step.challenge.fields.some((_, i) => !(challengeTexts[i] ?? "").trim())}
                  className="rounded-xl bg-gradient-to-r from-orange-500 to-pink-500 px-6 text-base font-bold text-white"
                >
                  <Send className="mr-2 h-4 w-4" />
                  Enviar desafio
                </Button>
                {challengeAttempts >= 3 && !challengeDone && (
                  <Button variant="outline" onClick={() => setChallengeStatus("revealed")} className="rounded-xl">
                    Ver exemplo e continuar
                  </Button>
                )}
              </div>
              <div aria-live="polite">
                {challengeStatus === "passed" && (
                  <div className="animate-fade-in rounded-xl bg-green-100 p-3 dark:bg-green-500/10">
                    <p className="flex items-center gap-2 text-sm font-bold text-green-700 dark:text-green-300">
                      <Sparkles className="h-4 w-4 flex-shrink-0" /> Desafio concluído! Mandou muito bem.
                    </p>
                  </div>
                )}
                {challengeStatus === "revealed" && (
                  <div className="animate-fade-in rounded-xl bg-blue-100 p-3 dark:bg-blue-500/10">
                    <p className="whitespace-pre-line text-sm text-blue-800 dark:text-blue-300">
                      <span className="font-bold">Exemplo de resposta:</span> {step.challenge.example}
                    </p>
                    <p className="mt-1 text-xs text-blue-800 dark:text-blue-300">
                      Compare com as suas respostas e siga em frente. Você pode voltar e tentar de novo quando quiser.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Quiz */}
          {step.type === "quiz" && quizData && (
            <>
              <div className="bg-purple-50 dark:bg-purple-500/10 border border-purple-200 dark:border-purple-400/25 p-3 sm:p-4 rounded-2xl mb-3">
                <div className="flex items-start gap-3">
                  <Lightbulb className="w-6 h-6 text-purple-500 flex-shrink-0 mt-0.5" />
                  <p className="text-gray-800 dark:text-gray-100 whitespace-pre-line font-medium text-base sm:text-lg leading-snug">
                    {quizData.question}
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                {quizData.options.map((option) => {
                  const isSelected = quizAnswer === option.letter;
                  const showCorrectResult = answerSubmitted && isCorrect && isSelected;
                  const showIncorrect = answerSubmitted && isSelected && !isCorrect;

                  return (
                    <button
                      key={option.letter}
                      onClick={() => handleSelectAnswer(option.letter)}
                      disabled={answerSubmitted && isCorrect === true}
                      className={`w-full p-2.5 sm:p-3 text-left rounded-2xl border-2 transition-all duration-300 ${
                        showCorrectResult
                          ? "bg-green-50 dark:bg-green-500/10 border-green-400 shadow-lg shadow-green-100 scale-[1.02]"
                          : showIncorrect
                          ? "bg-red-50 dark:bg-red-500/10 border-red-400 animate-wiggle"
                          : "border-gray-200 dark:border-white/10 bg-white dark:bg-white/[0.05] hover:border-purple-300 hover:bg-purple-50 dark:hover:bg-purple-500/10 hover:shadow-md"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold text-sm flex-shrink-0 ${
                          showCorrectResult
                            ? "bg-green-500 text-white"
                            : showIncorrect
                            ? "bg-red-500 text-white"
                            : "bg-gray-100 dark:bg-white/[0.06] text-gray-600 dark:text-gray-400"
                        }`}>
                          {showCorrectResult ? (
                            <CheckCircle className="w-5 h-5" />
                          ) : showIncorrect ? (
                            <X className="w-5 h-5" />
                          ) : (
                            option.letter
                          )}
                        </div>
                        <span className={`font-medium ${
                          showCorrectResult ? "text-green-800 dark:text-green-300" :
                          showIncorrect ? "text-red-800 dark:text-red-300" :
                          "text-gray-700 dark:text-gray-200"
                        }`}>
                          {option.text}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div aria-live="polite" className="mt-2 min-h-[3rem]">
                {answerSubmitted && isCorrect && (
                  <div className="p-4 bg-green-100 dark:bg-green-500/10 rounded-2xl animate-fade-in">
                    <p className="text-green-700 dark:text-green-300 text-sm font-bold flex items-center gap-2">
                      <Sparkles className="w-4 h-4 flex-shrink-0" />
                      {step.explanation || "Perfeito! Você acertou!"}
                    </p>
                  </div>
                )}
                {answerSubmitted && !isCorrect && (
                  <div className="p-4 bg-red-100 dark:bg-red-500/10 rounded-2xl animate-fade-in">
                    <p className="text-red-700 dark:text-red-300 text-sm font-bold">Quase lá! Tente novamente.</p>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
        </Card>

        {/* Navigation */}
        <div className="flex justify-between items-center">
          <Button
            variant="outline"
            onClick={handlePreviousStep}
            disabled={currentStep === 0}
            className="rounded-xl px-5"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            <span className="hidden sm:inline">Anterior</span>
          </Button>

          <Button
            onClick={handleNextStep}
            className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 rounded-xl px-6 py-5 text-base font-bold shadow-lg shadow-purple-200"
            disabled={
              (step.type === "quiz" && !answerSubmitted) ||
              (step.type === "quiz" && !isCorrect) ||
              (step.type === "challenge" && !challengeDone)
            }
          >
            {currentStep < lessonSteps.length - 1 ? (
              <>
                Próximo
                <ArrowRight className="w-4 h-4 ml-2" />
              </>
            ) : (
              <>
                <Award className="w-5 h-5 mr-2" />
                Encerrar trilha
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
};
