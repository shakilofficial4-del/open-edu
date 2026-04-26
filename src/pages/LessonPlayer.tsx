import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { collection, query, where, onSnapshot, doc, getDoc, orderBy } from 'firebase/firestore';
import { db } from '@/src/lib/firebase';
import { handleFirestoreError, OperationType } from '@/src/lib/error-handler';
import { Lesson, Subject } from '@/src/types';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { PlayCircle, CheckCircle, ChevronRight, FileText, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import { Skeleton } from '@/components/ui/skeleton';
import { ScrollArea } from '@/components/ui/scroll-area';

export default function LessonPlayer() {
  const { subjectId, lessonId } = useParams();
  const [subject, setSubject] = useState<Subject | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [currentLesson, setCurrentLesson] = useState<Lesson | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!subjectId && !lessonId) return;

    const fetchSubjectData = async (sId: string) => {
      const sDoc = await getDoc(doc(db, 'subjects', sId));
      if (sDoc.exists()) {
        setSubject({ id: sDoc.id, ...sDoc.data() } as Subject);
      }
    };

    if (lessonId) {
      // Fetch specific lesson first to get subjectId
      getDoc(doc(db, 'lessons', lessonId)).then(lDoc => {
        if (lDoc.exists()) {
          const lessonData = { id: lDoc.id, ...lDoc.data() } as Lesson;
          setCurrentLesson(lessonData);
          fetchSubjectData(lessonData.subjectId);
          fetchLessons(lessonData.subjectId, lessonData.id);
        }
      });
    } else if (subjectId) {
      fetchSubjectData(subjectId);
      fetchLessons(subjectId);
    }
  }, [subjectId, lessonId]);

  const fetchLessons = (sId: string, currentId?: string) => {
    const q = query(collection(db, 'lessons'), where('subjectId', '==', sId), orderBy('order', 'asc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Lesson));
      setLessons(data);
      if (!currentId && data.length > 0) {
        setCurrentLesson(data[0]);
      } else if (currentId) {
        const found = data.find(l => l.id === currentId);
        if (found) setCurrentLesson(found);
      }
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'lessons');
    });
    return unsubscribe;
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          <Skeleton className="aspect-video w-full rounded-2xl" />
          <Skeleton className="h-10 w-3/4" />
          <Skeleton className="h-20 w-full" />
        </div>
        <div className="space-y-4">
          <Skeleton className="h-8 w-1/2" />
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </div>
      </div>
    );
  }

  if (!currentLesson) {
    return <div className="text-center py-20">Lesson not found</div>;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
        <Link to="/classes" className="hover:text-primary">Classes</Link>
        <ChevronRight className="w-4 h-4" />
        <Link to={`/classes/${subject?.gradeId}`} className="hover:text-primary">Subjects</Link>
        <ChevronRight className="w-4 h-4" />
        <span>{subject?.name}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          <div className="relative aspect-video rounded-3xl overflow-hidden bg-black shadow-2xl border">
            <iframe
              className="absolute inset-0 w-full h-full"
              src={`https://www.youtube.com/embed/${currentLesson.youtubeId}?autoplay=1`}
              title={currentLesson.title}
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            ></iframe>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <h1 className="text-3xl font-bold">{currentLesson.title}</h1>
              <Link to={`/mcq/${currentLesson.id}`} className={buttonVariants({ size: "lg" }) + " rounded-full gap-2 shadow-lg shadow-primary/20"}>
                <Sparkles className="w-4 h-4" />
                Take MCQ Test
              </Link>
            </div>
            
            <p className="text-muted-foreground text-lg leading-relaxed">
              {currentLesson.description}
            </p>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <Card className="rounded-3xl shadow-sm border-none bg-neutral-100">
            <CardContent className="p-6">
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                <PlayCircle className="w-5 h-5 text-primary" />
                Lesson Path
              </h2>
              <ScrollArea className="h-[500px] pr-4">
                <div className="space-y-3">
                  {lessons.map((lesson, idx) => {
                    const isActive = lesson.id === currentLesson.id;
                    return (
                      <Link 
                        key={lesson.id} 
                        to={`/lessons/${lesson.id}`}
                        onClick={() => setCurrentLesson(lesson)}
                      >
                        <div className={`p-4 rounded-2xl flex items-center gap-4 transition-all border ${
                          isActive 
                            ? 'bg-primary text-primary-foreground border-primary shadow-md' 
                            : 'bg-white hover:border-primary/30 text-neutral-700'
                        }`}>
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold shrink-0 ${
                            isActive ? 'bg-white/20' : 'bg-neutral-100'
                          }`}>
                            {idx + 1}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold truncate">{lesson.title}</p>
                            <p className={`text-xs ${isActive ? 'text-white/80' : 'text-muted-foreground'}`}>
                              {lesson.duration || '10:00'}
                            </p>
                          </div>
                          {/* Placeholder for completion check */}
                          {idx < 2 && (
                             <CheckCircle className={`w-5 h-5 ${isActive ? 'text-white' : 'text-green-500'}`} />
                          )}
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
