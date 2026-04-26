import { useEffect, useState } from 'react';
import { useAuth } from '@/src/contexts/AuthContext';
import { collection, query, where, orderBy, limit, getDocs } from 'firebase/firestore';
import { db } from '@/src/lib/firebase';
import { handleFirestoreError, OperationType } from '@/src/lib/error-handler';
import { TestResult, Lesson } from '@/src/types';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { buttonVariants } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { 
  Trophy, 
  BookOpen, 
  Star, 
  Gamepad2, 
  ChevronRight, 
  TrendingUp,
  Clock,
  Layout
} from 'lucide-react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const { user, profile } = useAuth();
  const [results, setResults] = useState<TestResult[]>([]);
  const [recentLessons, setRecentLessons] = useState<Lesson[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const fetchData = async () => {
      try {
        // Fetch recent test results
        const resQuery = query(
          collection(db, 'results'), 
          where('userId', '==', user.uid),
          orderBy('timestamp', 'desc'),
          limit(5)
        );
        const resSnap = await getDocs(resQuery);
        setResults(resSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as TestResult)));

        // Fetch some lessons as recommendations
        const lessonQuery = query(collection(db, 'lessons'), limit(4));
        const lessonSnap = await getDocs(lessonQuery);
        setRecentLessons(lessonSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Lesson)));
        
        setLoading(false);
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, null);
      }
    };

    fetchData();
  }, [user]);

  if (!profile) return null;

  return (
    <div className="container max-w-7xl mx-auto px-4 py-8 space-y-8 animate-fade-in relative">
      {/* Decorative Blur Elements */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-primary/10 rounded-full blur-[100px] -z-10 animate-pulse" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-[100px] -z-10" />

      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 glass-card p-8 rounded-[2.5rem] relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
          <Gamepad2 className="w-32 h-32 rotate-12" />
        </div>
        <div className="flex items-center gap-6 relative z-10">
          <motion.div 
            whileHover={{ scale: 1.05 }}
            className="w-24 h-24 rounded-3xl bg-primary flex items-center justify-center text-primary-foreground text-4xl font-black shadow-xl shadow-primary/20 relative"
          >
            {profile.displayName?.charAt(0)}
            <div className="absolute -bottom-2 -right-2 bg-yellow-400 text-neutral-900 text-xs font-black px-2 py-1 rounded-full border-2 border-white">
              LVL {profile.level}
            </div>
          </motion.div>
          <div>
            <h1 className="text-3xl font-black mb-1">Hello, {profile.displayName}!</h1>
            <p className="text-muted-foreground font-medium">Ready to continue your learning journey?</p>
          </div>
        </div>
        
        <div className="flex gap-4">
          <div className="bg-orange-50 p-4 rounded-2xl border border-orange-100 flex items-center gap-3">
            <div className="bg-orange-500 text-white p-2 rounded-xl">
              <Star className="w-5 h-5 fill-current" />
            </div>
            <div>
              <p className="text-2xl font-black text-orange-600 leading-none">{profile.points}</p>
              <p className="text-xs font-bold text-orange-400 uppercase tracking-widest mt-1">Total Points</p>
            </div>
          </div>
          <div className="bg-primary/5 p-4 rounded-2xl border border-primary/10 flex items-center gap-3">
            <div className="bg-primary text-white p-2 rounded-xl">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <p className="text-2xl font-black text-primary leading-none">#{results.length > 0 ? '42' : '--'}</p>
              <p className="text-xs font-bold text-primary/60 uppercase tracking-widest mt-1">Global Rank</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Progress & Stats */}
        <div className="lg:col-span-2 space-y-8">
          {/* Level Progress */}
          <Card className="rounded-[2rem] border shadow-sm overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-primary" />
                <CardTitle className="text-xl">Learning Progress</CardTitle>
              </div>
              <span className="text-sm font-bold text-muted-foreground">Next Level: {profile.level + 1}</span>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <div className="flex justify-between text-sm font-bold">
                  <span>Level {profile.level}</span>
                  <span>{profile.points % 100} / 100 XP</span>
                </div>
                <Progress value={profile.points % 100} className="h-4 rounded-full" />
              </div>
              
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4">
                {[
                  { label: 'Tests Taken', value: results.length, color: 'bg-blue-500' },
                  { label: 'Badges Won', value: profile.badges.length, color: 'bg-purple-500' },
                  { label: 'Avg Score', value: results.length > 0 ? '85%' : '0%', color: 'bg-green-500' },
                  { label: 'Current Streak', value: '3 Days', color: 'bg-orange-500' }
                ].map((stat, i) => (
                  <div key={i} className="text-center p-4 rounded-2xl bg-neutral-50 border space-y-1">
                    <p className="text-2xl font-black">{stat.value}</p>
                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">{stat.label}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Recommended Lessons */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-black flex items-center gap-2">
                <BookOpen className="w-6 h-6 text-primary" />
                Next Up
              </h2>
              <Link to="/classes" className={buttonVariants({ variant: "ghost" }) + " font-bold flex items-center gap-1 uppercase tracking-widest text-xs"}>
                See All Lessons <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {recentLessons.map((lesson, idx) => (
                <Link key={lesson.id} to={`/lessons/${lesson.id}`}>
                  <div className="group bg-white p-4 rounded-[1.5rem] border shadow-sm hover:border-primary/50 transition-all flex items-center gap-4">
                    <div className="w-20 aspect-video rounded-xl bg-neutral-100 overflow-hidden shrink-0 border relative">
                       <img src={`https://img.youtube.com/vi/${lesson.youtubeId}/hqdefault.jpg`} alt="" className="w-full h-full object-cover group-hover:scale-110 transition-transform" />
                       <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 bg-black/40 transition-opacity">
                         <div className="w-8 h-8 rounded-full bg-white text-primary flex items-center justify-center shadow-lg">
                           <Layout className="w-4 h-4 fill-current" />
                         </div>
                       </div>
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-bold truncate">{lesson.title}</h3>
                      <p className="text-xs text-muted-foreground mt-1">15 mins • New Content</p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Recent Activity & Badges */}
        <div className="space-y-8">
          {/* Recent Test Results */}
          <Card className="rounded-[2.5rem] shadow-xl border-none glass-card h-full">
            <CardHeader>
              <CardTitle className="text-xl flex items-center gap-2">
                <Clock className="w-5 h-5 text-primary" />
                Recent Results
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {results.length > 0 ? (
                results.map((res, i) => (
                  <motion.div 
                    key={res.id} 
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="p-4 rounded-2xl bg-white/50 border border-white flex justify-between items-center shadow-sm hover:shadow-md transition-shadow"
                  >
                    <div>
                      <p className="font-bold text-sm">MCQ Test</p>
                      <p className="text-xs text-muted-foreground">{res.timestamp ? new Date(res.timestamp.toDate()).toLocaleDateString() : 'Just now'}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-black text-primary text-lg leading-none">{Math.round((res.score / res.total) * 100)}%</p>
                      <p className="text-[10px] font-black text-muted-foreground uppercase mt-1">{res.score}/{res.total} pts</p>
                    </div>
                  </motion.div>
                ))
              ) : (
                <div className="text-center py-10 opacity-50 flex flex-col items-center gap-2">
                  <Gamepad2 className="w-8 h-8" />
                  <p className="text-sm font-medium">No tests taken yet</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
