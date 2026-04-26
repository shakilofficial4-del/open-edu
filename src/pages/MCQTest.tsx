import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc, addDoc, collection, serverTimestamp, updateDoc, increment } from 'firebase/firestore';
import { db } from '@/src/lib/firebase';
import { useAuth } from '@/src/contexts/AuthContext';
import { generateMCQs } from '@/src/lib/gemini';
import { MCQQuestion, Lesson, Subject } from '@/src/types';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Trophy, ArrowRight, BrainCircuit, Loader2 } from 'lucide-react';

export default function MCQTest() {
  const { lessonId } = useParams();
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [subject, setSubject] = useState<Subject | null>(null);
  const [questions, setQuestions] = useState<MCQQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    if (!lessonId) return;

    const fetchLesson = async () => {
      const lDoc = await getDoc(doc(db, 'lessons', lessonId));
      if (lDoc.exists()) {
        const lData = { id: lDoc.id, ...lDoc.data() } as Lesson;
        setLesson(lData);
        
        const sDoc = await getDoc(doc(db, 'subjects', lData.subjectId));
        if (sDoc.exists()) {
          setSubject({ id: sDoc.id, ...sDoc.data() } as Subject);
        }
        
        // Generate MCQs using AI
        setGenerating(true);
        try {
          // Fetch grade info to get class level
          const gDoc = await getDoc(doc(db, 'grades', lData.gradeId));
          const className = gDoc.exists() ? (gDoc.data() as any).name : 'Student';
          
          const mcqs = await generateMCQs(lData.title, className, sDoc.exists() ? (sDoc.data() as any).name : 'General');
          setQuestions(mcqs);
        } catch (error) {
          toast.error("Failed to generate AI questions. Please try again.");
          navigate(-1);
        } finally {
          setGenerating(false);
          setLoading(false);
        }
      }
    };

    fetchLesson();
  }, [lessonId]);

  const handleSelect = (idx: number) => {
    if (selectedOption !== null) return;
    setSelectedOption(idx);
    if (idx === questions[currentIndex].correctAnswer) {
      setScore(prev => prev + 1);
    }
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setSelectedOption(null);
    } else {
      finishTest();
    }
  };

  const finishTest = async () => {
    setIsFinished(true);
    if (!user || !lesson) return;

    const pointsEarned = score * 10;
    
    // Save result
    await addDoc(collection(db, 'results'), {
      userId: user.uid,
      mcqSetId: 'ai-generated-' + lesson.id,
      score: score,
      total: questions.length,
      pointsEarned: pointsEarned,
      timestamp: serverTimestamp()
    });

    // Update user points
    const userRef = doc(db, 'users', user.uid);
    await updateDoc(userRef, {
      points: increment(pointsEarned),
      // Simple level up logic: every 100 points
      level: Math.floor((profile!.points + pointsEarned) / 100) + 1
    });
    
    toast.success(`You earned ${pointsEarned} points!`);
  };

  if (loading || generating) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6 text-center px-4">
        <div className="relative">
          <BrainCircuit className="w-16 h-16 text-primary animate-pulse" />
          <Loader2 className="w-16 h-16 text-primary absolute top-0 left-0 animate-spin opacity-30" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-bold">AI is preparing your test...</h2>
          <p className="text-muted-foreground">Analyzing "{lesson?.title}" to create unique questions for you.</p>
        </div>
      </div>
    );
  }

  const currentQ = questions[currentIndex];
  const progress = ((currentIndex + 1) / questions.length) * 100;

  if (isFinished) {
    return (
      <div className="container max-w-2xl mx-auto px-4 py-12">
        <motion.div
           initial={{ opacity: 0, scale: 0.9 }}
           animate={{ opacity: 1, scale: 1 }}
           className="text-center space-y-8"
        >
          <div className="bg-primary/10 w-24 h-24 rounded-full flex items-center justify-center text-primary mx-auto">
            <Trophy className="w-12 h-12" />
          </div>
          <div className="space-y-2">
            <h1 className="text-4xl font-bold">Test Completed!</h1>
            <p className="text-xl text-muted-foreground">Great job finishing the assessment.</p>
          </div>
          
          <div className="bg-white p-8 rounded-3xl border shadow-xl flex justify-around">
            <div className="space-y-1">
              <p className="text-sm uppercase tracking-wider text-muted-foreground font-bold">Score</p>
              <p className="text-5xl font-black text-primary">{score} / {questions.length}</p>
            </div>
            <div className="w-px bg-neutral-200" />
            <div className="space-y-1">
              <p className="text-sm uppercase tracking-wider text-muted-foreground font-bold">Points</p>
              <p className="text-5xl font-black text-orange-500">+{score * 10}</p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-8">
            <Button size="lg" className="rounded-full px-8" onClick={() => navigate(-1)}>
              Back to Lesson
            </Button>
            <Button size="lg" variant="outline" className="rounded-full px-8" onClick={() => navigate('/leaderboard')}>
              Check Leaderboard
            </Button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="container max-w-3xl mx-auto px-4 py-12">
      <div className="mb-10 space-y-4">
        <div className="flex justify-between items-end">
          <div>
            <p className="text-primary font-bold text-sm uppercase tracking-widest">{subject?.name}</p>
            <h1 className="text-2xl font-bold">{lesson?.title}</h1>
          </div>
          <p className="text-sm font-medium text-muted-foreground">
            Question <span className="text-neutral-900">{currentIndex + 1}</span> of {questions.length}
          </p>
        </div>
        <Progress value={progress} className="h-2" />
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={currentIndex}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          className="space-y-6"
        >
          <Card className="rounded-3xl shadow-xl border-2 overflow-hidden">
            <CardHeader className="bg-neutral-50 border-b p-8">
              <CardTitle className="text-2xl leading-relaxed">
                {currentQ.question}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-8 space-y-4">
              {currentQ.options.map((option, idx) => {
                const isSelected = selectedOption === idx;
                const isCorrect = idx === currentQ.correctAnswer;
                const showResult = selectedOption !== null;
                
                let variant = "bg-white border-2 hover:border-primary/50 transition-all";
                if (showResult) {
                  if (isCorrect) variant = "bg-green-100 border-green-500 text-green-800";
                  else if (isSelected) variant = "bg-red-100 border-red-500 text-red-800";
                  else variant = "opacity-50 border-transparent bg-neutral-100";
                } else if (isSelected) {
                  variant = "border-primary bg-primary/5 ring-2 ring-primary/20";
                }

                return (
                  <button
                    key={idx}
                    disabled={showResult}
                    onClick={() => handleSelect(idx)}
                    className={`w-full text-left p-5 rounded-2xl flex items-center gap-4 group ${variant}`}
                  >
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold shrink-0 text-lg ${
                      isSelected ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'bg-neutral-100 text-neutral-500'
                    }`}>
                      {String.fromCharCode(65 + idx)}
                    </div>
                    <span className="text-lg font-medium">{option}</span>
                  </button>
                );
              })}
            </CardContent>
            <CardFooter className="bg-neutral-50 p-8 border-t flex justify-end">
              <Button 
                size="lg" 
                disabled={selectedOption === null}
                onClick={handleNext}
                className="rounded-full px-10 gap-2 h-14 text-lg font-bold shadow-xl shadow-primary/20"
              >
                {currentIndex === questions.length - 1 ? 'Finish Test' : 'Next Question'}
                <ArrowRight className="w-5 h-5" />
              </Button>
            </CardFooter>
          </Card>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
