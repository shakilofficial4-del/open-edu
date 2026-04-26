import { useEffect, useState } from 'react';
import { collection, query, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { db } from '@/src/lib/firebase';
import { handleFirestoreError, OperationType } from '@/src/lib/error-handler';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Trophy, Medal, Crown, Star } from 'lucide-react';
import { motion } from 'motion/react';
import { Skeleton } from '@/components/ui/skeleton';

interface LeaderboardUser {
  uid: string;
  displayName: string | null;
  photoURL: string | null;
  points: number;
  level: number;
}

export default function Leaderboard() {
  const [topUsers, setTopUsers] = useState<LeaderboardUser[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'users'), orderBy('points', 'desc'), limit(50));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ uid: doc.id, ...doc.data() } as LeaderboardUser));
      setTopUsers(data);
      setLoading(false);
    }, (error) => {
      if (error.code === 'permission-denied') {
        console.warn('Leaderboard access restricted to signed-in users');
        setLoading(false);
        return;
      }
      handleFirestoreError(error, OperationType.LIST, 'users');
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="container max-w-4xl mx-auto px-4 py-12">
        <Skeleton className="h-12 w-64 mb-8" />
        <div className="space-y-4">
          {[...Array(10)].map((_, i) => (
            <Skeleton key={i} className="h-20 w-full rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  const topThree = topUsers.slice(0, 3);
  const rest = topUsers.slice(3);

  return (
    <div className="container max-w-4xl mx-auto px-4 py-12">
      <div className="text-center mb-16 space-y-4">
        <motion.div
           initial={{ scale: 0.8, opacity: 0 }}
           animate={{ scale: 1, opacity: 1 }}
           className="bg-primary/10 w-20 h-20 rounded-full flex items-center justify-center mx-auto text-primary mb-6"
        >
          <Trophy className="w-10 h-10" />
        </motion.div>
        <h1 className="text-4xl font-extrabold tracking-tight">Wall of Fame</h1>
        <p className="text-xl text-muted-foreground">Celebrating our top achievers and lifelong learners.</p>
      </div>

      {/* Podium */}
      <div className="flex flex-col md:flex-row items-center md:items-end justify-center gap-8 md:gap-4 mb-20 px-4">
        {/* Silver */}
        {topThree[1] && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="flex flex-col items-center flex-1 w-full max-w-[200px] order-2 md:order-1"
          >
            <Avatar className="w-20 h-20 border-4 border-neutral-300 shadow-xl mb-4">
              <AvatarImage src={topThree[1].photoURL || ''} />
              <AvatarFallback>{topThree[1].displayName?.charAt(0)}</AvatarFallback>
            </Avatar>
            <div className="bg-white p-6 rounded-t-3xl shadow-xl border-t border-x w-full text-center h-48 flex flex-col justify-between">
              <Medal className="w-8 h-8 text-neutral-400 mx-auto" />
              <div>
                <p className="font-bold truncate px-2">{topThree[1].displayName}</p>
                <p className="text-2xl font-black text-primary">{topThree[1].points}</p>
                <p className="text-xs text-muted-foreground uppercase font-bold tracking-widest mt-1">Silver</p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Gold */}
        {topThree[0] && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center flex-1 w-full max-w-[240px] z-10 order-1 md:order-2"
          >
            <div className="relative mb-4 group">
              <div className="absolute inset-0 bg-yellow-400/30 rounded-full blur-2xl group-hover:bg-yellow-400/50 transition-colors" />
              <Crown className="w-10 h-10 text-yellow-500 absolute -top-8 left-1/2 -translate-x-1/2 drop-shadow-md z-10 animate-bounce" />
              <Avatar className="w-28 h-28 border-4 border-yellow-400 shadow-2xl relative z-1">
                <AvatarImage src={topThree[0].photoURL || ''} />
                <AvatarFallback>{topThree[0].displayName?.charAt(0)}</AvatarFallback>
              </Avatar>
            </div>
            <div className="bg-primary text-primary-foreground p-8 rounded-t-3xl shadow-2xl w-full text-center h-64 flex flex-col justify-between neon-glow">
              <Star className="w-10 h-10 text-yellow-300 fill-yellow-300 mx-auto" />
              <div>
                <p className="font-black truncate text-lg px-2">{topThree[0].displayName}</p>
                <p className="text-4xl font-black">{topThree[0].points}</p>
                <p className="text-xs text-primary-foreground/80 uppercase font-bold tracking-widest mt-1">Champion</p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Bronze */}
        {topThree[2] && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex flex-col items-center flex-1 w-full max-w-[200px] order-3"
          >
            <Avatar className="w-20 h-20 border-4 border-orange-400 shadow-xl mb-4">
              <AvatarImage src={topThree[2].photoURL || ''} />
              <AvatarFallback>{topThree[2].displayName?.charAt(0)}</AvatarFallback>
            </Avatar>
            <div className="bg-white p-6 rounded-t-3xl shadow-xl border-t border-x w-full text-center h-36 flex flex-col justify-between">
              <Medal className="w-8 h-8 text-orange-400 mx-auto" />
              <div>
                <p className="font-bold truncate px-2">{topThree[2].displayName}</p>
                <p className="text-2xl font-black text-primary">{topThree[2].points}</p>
                <p className="text-xs text-muted-foreground uppercase font-bold tracking-widest mt-1">Bronze</p>
              </div>
            </div>
          </motion.div>
        )}
      </div>

      {/* List */}
      <Card className="rounded-3xl shadow-xl border overflow-hidden">
        <CardContent className="p-0">
          <div className="divide-y">
            {rest.map((user, idx) => (
              <motion.div
                key={user.uid}
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                className="flex items-center gap-4 p-4 hover:bg-neutral-50 transition-colors"
              >
                <div className="w-10 text-center font-black text-muted-foreground">
                  {idx + 4}
                </div>
                <Avatar className="w-12 h-12 border">
                  <AvatarImage src={user.photoURL || ''} />
                  <AvatarFallback>{user.displayName?.charAt(0)}</AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="font-bold truncate">{user.displayName}</p>
                  <p className="text-sm text-muted-foreground">Level {user.level || 1}</p>
                </div>
                <div className="text-right">
                  <p className="text-xl font-black text-primary">{user.points}</p>
                  <p className="text-xs text-muted-foreground uppercase tracking-widest font-bold">Points</p>
                </div>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
