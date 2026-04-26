import { Link } from 'react-router-dom';
import { Button, buttonVariants } from '@/components/ui/button';
import { BookOpen, GraduationCap, Trophy, Sparkles, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';

export default function Home() {
  return (
    <div className="flex flex-col gap-16 py-10 overflow-hidden">
      {/* Hero Section */}
      <section className="container mx-auto px-4 text-center relative">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-primary/5 rounded-full blur-3xl -z-10" />
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="max-w-4xl mx-auto space-y-8"
        >
          <div className="absolute -top-24 -left-24 w-64 h-64 bg-primary/20 rounded-full blur-[100px] animate-pulse" />
          <div className="absolute top-48 -right-24 w-72 h-72 bg-indigo-500/10 rounded-full blur-[100px]" />
          
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-bold border border-primary/20 backdrop-blur-sm"
          >
            <Sparkles className="w-4 h-4 animate-pulse" />
            <span>Smart Learning for Modern Students</span>
          </motion.div>
          <h1 className="text-5xl md:text-8xl font-black tracking-tighter text-neutral-900 leading-[1.1]">
            Unlock Your <span className="text-primary relative inline-block">
              Potential
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: "100%" }}
                transition={{ delay: 1, duration: 1 }}
                className="absolute -bottom-2 left-0 h-2 bg-primary/20 rounded-full" 
              />
            </span>
          </h1>
          <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto font-medium leading-relaxed">
            The all-in-one educational platform for Class 3-12. Interactive lessons, AI-powered tests, and rewards for every step.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Link to="/classes" className={buttonVariants({ size: "lg" }) + " rounded-full px-10 h-14 text-lg shadow-xl shadow-primary/20 hover:scale-105 transition-transform"}>
              Start Learning Now
            </Link>
            <Link to="/leaderboard" className={buttonVariants({ size: "lg", variant: "outline" }) + " rounded-full px-10 h-14 text-lg border-2"}>
              View Leaderboard
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Features Section */}
      <section className="relative py-24 overflow-hidden">
        <div className="absolute inset-0 bg-neutral-50/50 -skew-y-3 origin-center scale-110 -z-10" />
        <div className="container mx-auto px-4">
          <div className="text-center mb-16 space-y-4">
            <h2 className="text-3xl md:text-5xl font-black">Why Choose Us?</h2>
            <p className="text-muted-foreground text-lg max-w-xl mx-auto">Everything you need to excel in your studies, balanced with a fun and competitive environment.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            {[
              {
                icon: BookOpen,
                title: "Curated Content",
                desc: "High-quality video lessons mapped directly to your school curriculum.",
                color: "bg-blue-500"
              },
              {
                icon: Sparkles,
                title: "AI Interactive Quizzes",
                desc: "Instantly generated MCQs based on what you've just learned.",
                color: "bg-purple-500"
              },
              {
                icon: Trophy,
                title: "Gamified Learning",
                desc: "Earn XP, collect rare badges, and compete with friends globally.",
                color: "bg-orange-500"
              }
            ].map((feature, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className="group relative bg-white p-10 rounded-[2.5rem] shadow-sm border hover:shadow-2xl hover:-translate-y-2 transition-all duration-300"
              >
                <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/2 w-32 h-32 bg-primary/5 rounded-full blur-2xl opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className={`${feature.color} w-16 h-16 rounded-2xl flex items-center justify-center text-white mb-8 shadow-lg shadow-${feature.color.split('-')[1]}-200 group-hover:rotate-6 transition-transform`}>
                  <feature.icon className="w-8 h-8" />
                </div>
                <h3 className="text-2xl font-bold mb-4">{feature.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Class Selection CTA */}
      <section className="container mx-auto px-4 pb-24">
        <div className="bg-primary rounded-[3rem] p-12 text-center md:text-left md:p-20 text-primary-foreground relative overflow-hidden shadow-2xl">
          <div className="relative z-10 max-w-2xl">
            <h2 className="text-3xl md:text-6xl font-black mb-6 leading-tight">Ready to boost your grades?</h2>
            <p className="text-primary-foreground/80 text-xl mb-10 font-medium">
              Join thousands of students and start your journey to academic excellence today.
            </p>
            <Link to="/classes" className={buttonVariants({ size: "lg", variant: "secondary" }) + " rounded-full px-10 h-16 text-lg font-bold shadow-xl flex items-center gap-2 group w-fit mx-auto md:mx-0"}>
              Find Your Class
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
          <GraduationCap className="absolute -bottom-12 -right-12 w-96 h-96 text-white/5 rotate-12 pointer-events-none" />
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
        </div>
      </section>
    </div>
  );
}
