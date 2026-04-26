import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { collection, query, where, onSnapshot, doc, getDoc } from 'firebase/firestore';
import { db } from '@/src/lib/firebase';
import { handleFirestoreError, OperationType } from '@/src/lib/error-handler';
import { Subject, GradeLevel } from '@/src/types';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Book, ChevronRight, Calculator, FlaskConical, Languages, Laptop, Binary } from 'lucide-react';
import { motion } from 'motion/react';
import { Skeleton } from '@/components/ui/skeleton';

const iconMap: Record<string, any> = {
  science: FlaskConical,
  math: Calculator,
  english: Languages,
  ict: Laptop,
  coding: Binary,
  default: Book
};

export default function Subjects() {
  const { gradeId } = useParams();
  const [grade, setGrade] = useState<GradeLevel | null>(null);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!gradeId) return;

    // Fetch grade info
    getDoc(doc(db, 'grades', gradeId)).then(docSnap => {
      if (docSnap.exists()) {
        setGrade({ id: docSnap.id, ...docSnap.data() } as GradeLevel);
      }
    });

    const q = query(collection(db, 'subjects'), where('gradeId', '==', gradeId));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Subject));
      setSubjects(data);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'subjects');
    });

    return () => unsubscribe();
  }, [gradeId]);

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-12">
        <Skeleton className="h-10 w-48 mb-4" />
        <Skeleton className="h-6 w-72 mb-8" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-40 rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 rounded-full blur-[100px] -z-10" />
      
      <div className="mb-12">
        <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-muted-foreground mb-4">
          <Link to="/classes" className="hover:text-primary transition-colors">Classes</Link>
          <ChevronRight className="w-4 h-4" />
          <span className="text-primary">{grade?.name}</span>
        </div>
        <h1 className="text-4xl md:text-5xl font-black tracking-tighter">Academic <span className="text-primary italic">Subjects</span></h1>
        <p className="text-xl text-muted-foreground mt-4 max-w-xl">Dive deep into your curriculum with focused materials for every topic in {grade?.name}.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {subjects.map((subject, idx) => {
          const Icon = iconMap[subject.icon?.toLowerCase()] || iconMap.default;
          return (
            <motion.div
              key={subject.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
            >
              <Link to={`/subjects/${subject.id}`}>
                <Card className="hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 cursor-pointer border-2 bg-white/50 backdrop-blur-sm group rounded-[2rem] overflow-hidden">
                  <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:scale-125 transition-transform">
                    <Icon className="w-24 h-24" />
                  </div>
                  <CardHeader className="flex flex-row items-center gap-6 p-8 relative z-10">
                    <div className="bg-primary/10 p-4 rounded-2xl text-primary group-hover:bg-primary group-hover:text-white transition-all shadow-lg shadow-primary/5">
                      <Icon className="w-8 h-8" />
                    </div>
                    <div className="flex flex-col gap-1">
                      <CardTitle className="text-2xl font-black">{subject.name}</CardTitle>
                      <CardDescription className="line-clamp-1 font-medium">{subject.description}</CardDescription>
                    </div>
                  </CardHeader>
                </Card>
              </Link>
            </motion.div>
          );
        })}
      </div>

      {subjects.length === 0 && (
        <div className="text-center py-20 bg-neutral-50 rounded-3xl border-2 border-dashed">
          <Book className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h2 className="text-xl font-medium">No subjects found</h2>
          <p className="text-muted-foreground">Admin hasn't added any subjects for this class yet.</p>
        </div>
      )}
    </div>
  );
}
