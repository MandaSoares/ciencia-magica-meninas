import { useScrollToTop } from "@/hooks/useScrollToTop";
import { useState, useEffect, useRef } from "react";
import type { ActivityKind } from "@/hooks/useUserProgress";
import { toSafeYoutubeEmbed } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { 
  BookOpen, 
  Play, 
  CheckCircle, 
  Video, 
  FileText, 
  Beaker, 
  HelpCircle, 
  Award,
  ChevronLeft,
  ChevronRight,
  Code,
  Globe,
  Brain,
  Cog,
  Plane,
  Shapes,
  Shield,
  Leaf,
  Zap,
  MessageCircle,
  Lightbulb,
  X,
  Loader2,
  Trash2,
  Edit2,
  type LucideIcon
} from "lucide-react";
import { CertificateModal } from "./CertificateModal";
import { ForumSection } from "./ForumSection";
import { useModulesContent, Module, ModuleLesson } from "@/hooks/useModulesContent";
import { AddModuleInline } from "./admin/AddModuleInline";
import { EditModuleInline } from "./admin/EditModuleInline";
import { useAdminCheck } from "@/hooks/useAdminCheck";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
// Fallback to static data if database is empty
import { allModules } from "@/data/modulesData";

interface ScienceModulesProps {
  onActivity: (kind: ActivityKind, ref: string) => void;
  selectedArea: string;
  userName: string;
  onModuleComplete: (moduleId: string) => void;
  completedModuleIds?: Set<string>;
  isPathCompleted?: boolean;
}

const iconMap: Record<string, LucideIcon> = {
  Code,
  Globe,
  Brain,
  Cog,
  Plane,
  Shapes,
  Beaker,
  Shield,
  Leaf,
  Zap,
};

const contentIcons: Record<string, LucideIcon> = {
  video: Video,
  reading: FileText,
  practice: Beaker,
  quiz: HelpCircle,
  project: Award,
};

// Map area keys to category names
const areaToCategory: Record<string, string> = {
  technology: "Tecnologia",
  science: "Ciência",
  engineering: "Engenharia",
  math: "Matemática",
};

const getCategoryName = (area: string): string => {
  return areaToCategory[area] || "Ciência";
};

export const ScienceModules = ({ onActivity, selectedArea, userName, onModuleComplete, completedModuleIds = new Set(), isPathCompleted = false }: ScienceModulesProps) => {
  const [activeModule, setActiveModule] = useState<Module | null>(null);
  const [activeContentIndex, setActiveContentIndex] = useState(0);
  const [completedModules, setCompletedModules] = useState<Set<string>>(new Set());
  const [moduleProgress, setModuleProgress] = useState<Record<string, number>>({});
  const [showCertificate, setShowCertificate] = useState(false);
  const [completedModuleName, setCompletedModuleName] = useState("");
  const [showProject, setShowProject] = useState(false);
  const [showForumComments, setShowForumComments] = useState(false);
  const [showInstructorOpinion, setShowInstructorOpinion] = useState(false);
  const [quizAnswer, setQuizAnswer] = useState<string | null>(null);
  const retryTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const clearRetryTimer = () => {
    if (retryTimer.current) { clearTimeout(retryTimer.current); retryTimer.current = null; }
  };
  useEffect(() => clearRetryTimer, []);
  const [answerSubmitted, setAnswerSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [deleteModuleId, setDeleteModuleId] = useState<string | null>(null);
  const [editingModule, setEditingModule] = useState<Module | null>(null);

  const { canEditContent } = useAdminCheck();
  const queryClient = useQueryClient();

  // Fetch from database with fallback to static data
  const { data: dbModules, isLoading } = useModulesContent(selectedArea);
  const categoryName = getCategoryName(selectedArea);
  const staticModules = allModules.filter(m => m.category === categoryName);
  const modules: Module[] = (dbModules && dbModules.length > 0) ? dbModules : staticModules;

  const handleContentChange = () => {
    queryClient.invalidateQueries({ queryKey: ["modules-content"] });
  };

  const handleDeleteModule = async () => {
    if (!deleteModuleId) return;
    
    try {
      const { error } = await supabase
        .from('modules_content')
        .delete()
        .eq('id', deleteModuleId);

      if (error) throw error;

      toast({ title: "Módulo deletado com sucesso!" });
      handleContentChange();
    } catch (error: any) {
      toast({ title: "Erro ao deletar", description: error.message, variant: "destructive" });
    } finally {
      setDeleteModuleId(null);
    }
  };

  // Sync completed modules from database
  useEffect(() => {
    setCompletedModules(completedModuleIds);
  }, [completedModuleIds]);

  const startModule = (module: Module) => {
    clearRetryTimer();
    setActiveModule(module);
    setActiveContentIndex(moduleProgress[module.id] || 0);
    setShowProject(false);
    setQuizAnswer(null);
    setAnswerSubmitted(false);
    setIsCorrect(null);
    onActivity('module_start', module.id);
  };

  const previousContent = () => {
    if (activeContentIndex > 0) {
      clearRetryTimer();
      setActiveContentIndex(prev => prev - 1);
      setQuizAnswer(null);
      setAnswerSubmitted(false);
      setIsCorrect(null);
    }
  };

  const nextContent = () => {
    if (!activeModule) return;

    // Can't proceed if quiz was wrong
    if (activeModule.lessons[activeContentIndex]?.type === 'quiz' && !isCorrect) {
      return;
    }

    clearRetryTimer();
    if (activeContentIndex < activeModule.lessons.length - 1) {
      setActiveContentIndex(prev => prev + 1);
      setModuleProgress(prev => ({
        ...prev,
        [activeModule.id]: activeContentIndex + 1
      }));
      setQuizAnswer(null);
      setAnswerSubmitted(false);
      setIsCorrect(null);
      onActivity('module_step', `${activeModule.id}:${activeContentIndex}`);
    } else {
      setShowProject(true);
    }
  };

  const completeModule = () => {
    if (!activeModule) return;
    
    setCompletedModules(prev => new Set([...prev, activeModule.id]));
    setCompletedModuleName(activeModule.title);
    onModuleComplete(activeModule.id);
    setActiveModule(null);
    setActiveContentIndex(0);
    setShowProject(false);
    setShowCertificate(true);
  };

  const getModuleProgress = (moduleId: string) => {
    if (completedModules.has(moduleId)) return 100;
    const module = modules.find(m => m.id === moduleId);
    if (!module) return 0;
    const progress = moduleProgress[moduleId] || 0;
    return Math.round((progress / module.lessons.length) * 100);
  };

  // Parse quiz options from content
  const parseQuizOptions = (content: string): { question: string; options: { letter: string; text: string }[] } => {
    const lines = content.split('\n').filter(line => line.trim());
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
    
    return { question: questionLines.join('\n'), options };
  };

  const handleSelectAnswer = (letter: string) => {
    const currentContent = activeModule?.lessons[activeContentIndex];
    const correct = currentContent?.correctAnswer === letter;
    
    // cancela o "limpar resposta errada" pendente: senão ele apaga a escolha nova
    clearRetryTimer();
    setQuizAnswer(letter);
    setAnswerSubmitted(true);
    setIsCorrect(correct);

    // Se errou, permite tentar novamente
    if (!correct) {
      retryTimer.current = setTimeout(() => {
        setAnswerSubmitted(false);
        setQuizAnswer(null);
        setIsCorrect(null);
        retryTimer.current = null;
      }, 1800);
    }
  };

  const currentContent = activeModule?.lessons[activeContentIndex];
  useScrollToTop(activeContentIndex, activeModule?.id, showProject, showCertificate);

  // Vista do projeto final (Desafio)
  if (showProject && activeModule) {
    return (
      <div className="space-y-6 animate-fade-in">
        <Button 
          variant="ghost" 
          onClick={() => setShowProject(false)}
          className="mb-4"
        >
          <ChevronLeft className="w-4 h-4 mr-2" />
          Anterior
        </Button>

        <Card className="p-6 bg-white dark:bg-white/[0.05] border border-gray-200 dark:border-white/10">
          <div className="flex items-center gap-3 mb-4">
            <Award className="w-10 h-10 text-purple-500" />
            <div>
              <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Desafio Final</h2>
              <p className="text-gray-600 dark:text-gray-400">{activeModule.title}</p>
            </div>
          </div>
        </Card>

        <Card className="p-6 bg-white dark:bg-white/[0.05] border border-gray-200 dark:border-white/10">
          <h3 className="text-xl font-bold mb-2 text-gray-800 dark:text-gray-100">{activeModule.finalProject.title}</h3>
          <p className="text-gray-600 dark:text-gray-400 mb-6">{activeModule.finalProject.description}</p>

          <p className="text-gray-500 dark:text-gray-400 mb-4">
            Para entender melhor como elaborar uma solução para esse desafio, clique na <em>Opinião da Pessoa Instrutora</em>.
          </p>

          {showInstructorOpinion && (
            <div className="mb-6 p-4 bg-gray-100 dark:bg-white/[0.06] rounded-lg border border-gray-200 dark:border-white/10">
              <h4 className="text-lg font-bold mb-3 text-gray-800 dark:text-gray-100">Opinião do instrutor</h4>
              <div className="space-y-4">
                {activeModule.finalProject.steps.map((step, index) => (
                  <p key={index} className="text-gray-700 dark:text-gray-200">{step}</p>
                ))}
              </div>
            </div>
          )}

          {showForumComments && (
            <ForumSection moduleId={activeModule.id} />
          )}

          <div className="flex justify-end gap-4 mt-6">
            <Button 
              variant="outline"
              className="bg-gray-100 dark:bg-white/[0.06] border-gray-300 dark:border-white/10 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-white/10"
              onClick={() => setShowForumComments(!showForumComments)}
            >
              <MessageCircle className="w-4 h-4 mr-2" />
              DISCUTIR NO FÓRUM
            </Button>
            <Button
              className="bg-green-500 hover:bg-green-600 text-white"
              onClick={() => setShowInstructorOpinion(!showInstructorOpinion)}
            >
              <Lightbulb className="w-4 h-4 mr-2" />
              DICA
            </Button>
          </div>
        </Card>

        <div className="flex justify-end gap-4">
          <Button 
            variant="outline"
            onClick={() => {
              setActiveModule(null);
              setShowProject(false);
            }}
          >
            Terminar Depois
          </Button>
          <Button
            className="bg-gradient-to-r from-purple-500 to-pink-500"
            onClick={completeModule}
          >
            <CheckCircle className="w-4 h-4 mr-2" />
            Completei o Desafio!
          </Button>
        </div>
      </div>
    );
  }

  // Vista de uma lição
  if (activeModule && currentContent) {
    const ContentIcon = contentIcons[currentContent.type];
    const quizData = currentContent.type === 'quiz' ? parseQuizOptions(currentContent.content) : null;
    
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center justify-between">
          <Button 
            variant="ghost" 
            onClick={() => {
              setActiveModule(null);
              setActiveContentIndex(0);
              setQuizAnswer(null);
              setAnswerSubmitted(false);
              setIsCorrect(null);
            }}
          >
            <ChevronLeft className="w-4 h-4 mr-2" />
            Voltar aos Módulos
          </Button>
          <span className="text-sm text-gray-500 dark:text-gray-400">
            Lição {activeContentIndex + 1} de {activeModule.lessons.length}
          </span>
        </div>

        <Card className={`p-4 ${activeModule.color} text-white`}>
          <h2 className="text-xl font-bold">{activeModule.title}</h2>
          <Progress 
            value={(activeContentIndex / activeModule.lessons.length) * 100} 
            className="h-2 mt-2 bg-white/20 dark:bg-white/[0.05]"
          />
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-purple-100 dark:bg-purple-500/10 rounded-xl flex items-center justify-center">
              <ContentIcon className="w-6 h-6 text-purple-600 dark:text-purple-300" />
            </div>
            <div>
              <span className="text-xs text-purple-600 dark:text-purple-300 font-medium uppercase">
                {currentContent.type === 'video' ? 'Vídeo' : 
                 currentContent.type === 'reading' ? 'Leitura' :
                 currentContent.type === 'practice' ? 'Desafio' :
                 currentContent.type === 'quiz' ? 'Quiz' : 'Projeto'}
              </span>
              <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100">{currentContent.title}</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">{currentContent.duration}</p>
            </div>
          </div>

          {currentContent.type === 'video' && toSafeYoutubeEmbed(currentContent.videoUrl) && (
            <div className="aspect-video rounded-lg overflow-hidden mb-4">
              <iframe
                src={toSafeYoutubeEmbed(currentContent.videoUrl) ?? undefined}
                title={currentContent.title}
                sandbox="allow-scripts allow-same-origin allow-presentation allow-popups"
                referrerPolicy="strict-origin-when-cross-origin"
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          )}

          {currentContent.type !== 'quiz' && (
            <div className="prose max-w-none">
              <div className="text-gray-700 dark:text-gray-200 whitespace-pre-wrap leading-relaxed">
                {currentContent.content.split('\n').map((line, i) => {
                  if (line.startsWith('# ')) {
                    return <h2 key={i} className="text-2xl font-bold mt-6 mb-3">{line.slice(2)}</h2>;
                  }
                  if (line.startsWith('## ')) {
                    return <h3 key={i} className="text-xl font-semibold mt-4 mb-2">{line.slice(3)}</h3>;
                  }
                  if (line.startsWith('**') && line.endsWith('**')) {
                    return <p key={i} className="font-bold mt-2">{line.slice(2, -2)}</p>;
                  }
                  if (line.startsWith('- ')) {
                    return <p key={i} className="ml-4">• {line.slice(2)}</p>;
                  }
                  if (line.trim() === '') {
                    return <br key={i} />;
                  }
                  return <p key={i} className="mb-2">{line}</p>;
                })}
              </div>
            </div>
          )}

          {/* Quiz with feedback - fundo branco */}
          {currentContent.type === 'quiz' && quizData && (
            <>
              <div className="prose max-w-none mb-6">
                <div className="bg-white dark:bg-white/[0.05] p-6 rounded-lg border border-gray-200 dark:border-white/10">
                  <p className="text-gray-800 dark:text-gray-100 whitespace-pre-line font-medium">{quizData.question}</p>
                </div>
              </div>
              
              <div className="space-y-3 mb-3">
                {quizData.options.map((option) => {
                  const isSelected = quizAnswer === option.letter;
                  const showCorrect = answerSubmitted && isCorrect && isSelected;
                  const showIncorrect = answerSubmitted && isSelected && !isCorrect;
                  
                  return (
                    <button
                      key={option.letter}
                      onClick={() => handleSelectAnswer(option.letter)}
                      disabled={showCorrect}
                      className={`w-full p-4 text-left rounded-lg border-2 transition-all ${
                        showCorrect
                          ? 'bg-green-100 dark:bg-green-500/10 border-green-500 text-green-800 dark:text-green-300'
                          : showIncorrect
                          ? 'bg-red-100 dark:bg-red-500/10 border-red-500 text-red-800 dark:text-red-300'
                          : isSelected && !answerSubmitted
                          ? 'border-purple-500 bg-purple-50 dark:bg-purple-500/10 text-gray-800 dark:text-gray-100'
                          : 'border-gray-200 dark:border-white/10 bg-white dark:bg-white/[0.05] text-gray-800 dark:text-gray-100 hover:bg-gray-50 dark:hover:bg-white/[0.06] hover:border-gray-300'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        {showCorrect && (
                          <div className="w-8 h-8 bg-green-500 rounded flex items-center justify-center flex-shrink-0">
                            <CheckCircle className="w-5 h-5 text-white" />
                          </div>
                        )}
                        {showIncorrect && (
                          <div className="w-8 h-8 bg-red-500 rounded flex items-center justify-center flex-shrink-0">
                            <X className="w-5 h-5 text-white" />
                          </div>
                        )}
                        <span className={showCorrect || showIncorrect ? '' : 'ml-11'}>
                          <span className="font-bold mr-2">{option.letter})</span>
                          {option.text}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div aria-live="polite" className="mb-6 min-h-[3.5rem]">
                {answerSubmitted && isCorrect && (
                  <div className="p-4 bg-green-200 dark:bg-green-500/20 rounded-lg border border-green-400 animate-fade-in">
                    <p className="text-green-800 dark:text-green-300 text-sm font-medium">Correta! Parabéns, você acertou!</p>
                  </div>
                )}
                {answerSubmitted && !isCorrect && (
                  <div className="p-4 bg-red-200 dark:bg-red-500/20 rounded-lg border border-red-400 animate-fade-in">
                    <p className="text-red-800 dark:text-red-300 text-sm font-medium">Incorreta. Tente novamente!</p>
                  </div>
                )}
              </div>
            </>
          )}

          {/* Removido - Botões Forum e Instrutor aparecem apenas no Desafio Final */}
        </Card>

        <div className="flex justify-between">
          <Button
            variant="outline"
            onClick={previousContent}
            disabled={activeContentIndex === 0}
          >
            <ChevronLeft className="w-4 h-4 mr-2" />
            Anterior
          </Button>
          <Button
            className="bg-gradient-to-r from-purple-500 to-pink-500"
            onClick={nextContent}
            disabled={currentContent.type === 'quiz' && (!answerSubmitted || !isCorrect)}
          >
            {activeContentIndex < activeModule.lessons.length - 1 ? (
              <>
                Próxima Lição
                <ChevronRight className="w-4 h-4 ml-2" />
              </>
            ) : (
              <>
                Ver Desafio Final
                <Award className="w-4 h-4 ml-2" />
              </>
            )}
          </Button>
        </div>
      </div>
    );
  }

  // Vista principal - lista de módulos filtrada por área
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-purple-500" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h2 className="text-3xl font-bold text-gray-800 dark:text-gray-100 mb-2">Módulos de {categoryName}</h2>
        <p className="text-gray-600 dark:text-gray-400">
          Cursos completos com mais de 10 lições, desafio final e certificado de conclusão!
        </p>
      </div>

      {!isPathCompleted && (
        <Card className="p-6 bg-gradient-to-r from-amber-50 dark:from-amber-950/40 to-orange-50 dark:to-orange-950/40 border-amber-200 dark:border-amber-400/25">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-amber-100 dark:bg-amber-500/10 rounded-full flex items-center justify-center">
              <BookOpen className="w-6 h-6 text-amber-600 dark:text-amber-300" />
            </div>
            <div>
              <h3 className="font-bold text-amber-800 dark:text-amber-300">Módulos Bloqueados</h3>
              <p className="text-amber-700 dark:text-amber-300 text-sm">
                Complete a Trilha de {categoryName} para desbloquear os módulos avançados!
              </p>
            </div>
          </div>
        </Card>
      )}

      {modules.length === 0 ? (
        <Card className="p-8 text-center">
          <p className="text-gray-500 dark:text-gray-400">
            Ainda não há módulos disponíveis para {categoryName}. Em breve teremos novos conteúdos!
          </p>
        </Card>
      ) : !isPathCompleted ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 opacity-50 pointer-events-none">
          {modules.map((module) => {
            const ModuleIcon = iconMap[module.icon] || BookOpen;

            return (
              <Card 
                key={module.id}
                className="overflow-hidden"
              >
                <div className={`${module.color} p-4 text-white`}>
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-white/20 dark:bg-white/[0.05] rounded-xl flex items-center justify-center">
                      <ModuleIcon className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="font-bold">{module.title}</h4>
                      <p className="text-sm opacity-90">{module.estimatedTime}</p>
                    </div>
                  </div>
                </div>
                <div className="p-4">
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">{module.description}</p>
                  <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 mb-2">
                    <span>{module.totalLessons} lições + desafio</span>
                    <span>🔒</span>
                  </div>
                  <Progress value={0} className="h-2" />
                </div>
              </Card>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {modules.map((module) => {
            const ModuleIcon = iconMap[module.icon] || BookOpen;
            const completed = completedModules.has(module.id);
            const progress = getModuleProgress(module.id);

            return (
              <Card 
                key={module.id}
                className="overflow-hidden hover:shadow-lg transition-all cursor-pointer relative group"
                onClick={() => startModule(module)}
              >
                <div className={`${module.color} p-4 text-white`}>
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-white/20 dark:bg-white/[0.05] rounded-xl flex items-center justify-center">
                      {completed ? (
                        <CheckCircle className="w-6 h-6" />
                      ) : (
                        <ModuleIcon className="w-6 h-6" />
                      )}
                    </div>
                    <div>
                      <h4 className="font-bold">{module.title}</h4>
                      <p className="text-sm opacity-90">{module.estimatedTime}</p>
                    </div>
                  </div>
                </div>
                <div className="p-4">
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">{module.description}</p>
                  
                  <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 mb-2">
                    <span>{module.totalLessons} lições + desafio</span>
                    <span>{progress}%</span>
                  </div>
                  <Progress value={progress} className="h-2" />

                  {completed && (
                    <div className="mt-3 flex items-center gap-2 text-green-600 dark:text-green-300 text-sm">
                      <Award className="w-4 h-4" />
                      Certificado Conquistado!
                    </div>
                  )}
                </div>
                
                {/* Admin controls */}
                {canEditContent && module.dbId && (
                  <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-8 w-8 p-0 bg-white/80 dark:bg-white/[0.05]"
                      onClick={(e) => {
                        e.stopPropagation();
                        toast({ title: "Edição", description: "Funcionalidade de edição em desenvolvimento" });
                      }}
                    >
                      <Edit2 className="w-4 h-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      className="h-8 w-8 p-0"
                      onClick={(e) => {
                        e.stopPropagation();
                        setDeleteModuleId(module.dbId!);
                      }}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                )}
              </Card>
            );
          })}
          
          {/* Card para adicionar novo módulo - apenas admin */}
          <AddModuleInline
            selectedArea={selectedArea}
            onContentChange={handleContentChange}
            canEditContent={canEditContent}
          />
        </div>
      )}

      <CertificateModal
        isOpen={showCertificate}
        onClose={() => setShowCertificate(false)}
        userName={userName}
        moduleName={completedModuleName}
        completionDate={new Date().toLocaleDateString('pt-BR')}
      />

      <AlertDialog open={!!deleteModuleId} onOpenChange={() => setDeleteModuleId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir este módulo? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteModule} className="bg-red-500 hover:bg-red-600">
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {editingModule && (
        <EditModuleInline
          module={editingModule}
          onClose={() => setEditingModule(null)}
          onContentChange={handleContentChange}
        />
      )}
    </div>
  );
};
