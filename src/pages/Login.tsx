import { useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '@/src/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { BookOpen, GraduationCap, ArrowRight, ShieldCheck } from 'lucide-react';
import { motion } from 'motion/react';

export default function Login() {
  const { user, loginWithGoogle, loading } = useAuth();
  const navigate = useNavigate();

  if (loading) return null;
  if (user) return <Navigate to="/dashboard" />;

  const handleLogin = async () => {
    try {
      await loginWithGoogle();
      navigate('/dashboard');
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-4 bg-neutral-50">
      <div className="max-w-6xl w-full grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        {/* Left Side: Illustration & Text */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="hidden lg:block space-y-8"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-white shadow-sm border text-primary">
            <GraduationCap className="w-5 h-5" />
            <span className="font-bold">Future of Learning</span>
          </div>
          <h1 className="text-6xl font-black text-neutral-900 leading-[1.1]">
            Elevate your <br />
            <span className="text-primary italic">knowledge</span> today.
          </h1>
          <p className="text-xl text-muted-foreground leading-relaxed max-w-md">
            Join thousands of students who are already learning faster with AI-augmented lessons and gamified tests.
          </p>
          <div className="flex gap-4">
            <div className="flex -space-x-3">
              {[...Array(4)].map((_, i) => (
                <div key={i} className={`w-12 h-12 rounded-full border-4 border-white overflow-hidden bg-neutral-200 z-${4-i}0`}>
                  <img src={`https://i.pravatar.cc/150?u=${i}`} alt="Avatar" className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
            <div className="flex flex-col justify-center">
              <p className="font-bold text-neutral-900">10k+ Students</p>
              <p className="text-sm text-muted-foreground">Joined worldwide</p>
            </div>
          </div>
        </motion.div>

        {/* Right Side: Login Card */}
        <motion.div
           initial={{ opacity: 0, x: 20 }}
           animate={{ opacity: 1, x: 0 }}
        >
          <Card className="rounded-[2.5rem] shadow-2xl border-none p-4 md:p-8">
            <CardHeader className="text-center space-y-4">
              <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center mx-auto text-primary-foreground shadow-lg shadow-primary/30">
                <BookOpen className="w-8 h-8" />
              </div>
              <div>
                <CardTitle className="text-3xl font-black">Welcome Back</CardTitle>
                <CardDescription className="text-lg">Access your dashboard and continue learning</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="space-y-6 pt-6">
              <Button 
                onClick={handleLogin}
                className="w-full h-16 rounded-2xl text-lg font-bold flex items-center justify-center gap-3 bg-white border-2 text-neutral-900 hover:bg-neutral-50 transition-all shadow-sm"
              >
                <img src="https://www.google.com/favicon.ico" className="w-6 h-6" alt="Google" />
                Continue with Google
              </Button>
              
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-neutral-200" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-white px-2 text-muted-foreground font-bold tracking-widest">or</span>
                </div>
              </div>

              <div className="space-y-4 opacity-50 cursor-not-allowed">
                <Button variant="outline" className="w-full h-14 rounded-2xl border-2 pointer-events-none">
                  Email & Password Coming Soon
                </Button>
              </div>
            </CardContent>
            <CardFooter className="flex flex-col gap-6 pt-6">
              <div className="flex items-center gap-2 text-sm text-muted-foreground bg-neutral-100 px-4 py-2 rounded-xl">
                <ShieldCheck className="w-4 h-4 text-green-600" />
                <span>Secure, encrypted authentication</span>
              </div>
              <p className="text-sm text-center text-muted-foreground">
                By signing in, you agree to our Terms of Service and Privacy Policy.
              </p>
            </CardFooter>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
