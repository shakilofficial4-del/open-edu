import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore';
import { db } from '@/src/lib/firebase';
import { handleFirestoreError, OperationType } from '@/src/lib/error-handler';
import { GradeLevel } from '@/src/types';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { GraduationCap, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import { Skeleton } from '@/components/ui/skeleton';

export default function Classes() {
  const [grades, setGrades] = useState<GradeLevel[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'grades'), orderBy('order', 'asc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as GradeLevel));
      setGrades(data);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'grades');
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-12">
        <h1 className="text-3xl font-bold mb-8">Select Your Class</h1>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
            <Skeleton key={i} className="h-48 rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 rounded-full blur-[100px] -z-10" />
      
      <div className="mb-12 text-center md:text-left space-y-2">
        <h1 className="text-4xl md:text-5xl font-black tracking-tighter">Choose Your <span className="text-primary italic">Class</span></h1>
        <p className="text-xl text-muted-foreground max-w-xl">Every student's journey is unique. Select your current grade to begin personalized learning.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
        {grades.map((grade, idx) => (
          <motion.div
            key={grade.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
          >
            <Link to={`/classes/${grade.id}`}>
              <Card className="hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 cursor-pointer overflow-hidden border-2 bg-white/50 backdrop-blur-sm group rounded-[2rem]">
                <CardHeader className="bg-gradient-to-br from-primary/10 to-transparent pb-6 pt-8 px-8">
                  <div className="bg-white p-3 rounded-2xl w-fit shadow-lg shadow-primary/10 mb-6 group-hover:scale-110 group-hover:rotate-6 transition-transform">
                    <GraduationCap className="w-10 h-10 text-primary" />
                  </div>
                  <CardTitle className="text-3xl font-black">{grade.name}</CardTitle>
                </CardHeader>
                <CardContent className="p-8 flex justify-between items-center bg-white">
                  <span className="text-sm font-black uppercase tracking-widest text-primary">Explore Now</span>
                  <div className="bg-primary/10 p-2 rounded-full group-hover:bg-primary group-hover:text-white transition-colors">
                    <ArrowRight className="w-5 h-5" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          </motion.div>
        ))}
      </div>
      
      {grades.length === 0 && (
        <div className="text-center py-20 bg-neutral-50 rounded-3xl border-2 border-dashed">
          <GraduationCap className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h2 className="text-xl font-medium">No classes found</h2>
          <p className="text-muted-foreground">Admin hasn't added any grade levels yet.</p>
        </div>
      )}
    </div>
  );
}
