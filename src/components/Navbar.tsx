import { Link } from 'react-router-dom';
import { useAuth } from '@/src/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { 
  BookOpen, 
  Trophy, 
  LayoutDashboard, 
  Settings, 
  LogOut, 
  User as UserIcon,
  Menu,
  GraduationCap
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useState } from 'react';

export default function Navbar() {
  const { user, profile, logout, loginWithGoogle } = useAuth();
  const [isOpen, setIsOpen] = useState(false);

  const NavLinks = () => (
    <>
      <Link 
        to="/classes" 
        className="text-sm font-medium hover:text-primary transition-colors flex items-center gap-2"
        onClick={() => setIsOpen(false)}
      >
        <GraduationCap className="md:hidden w-5 h-5" />
        Courses
      </Link>
      <Link 
        to="/leaderboard" 
        className="text-sm font-medium hover:text-primary transition-colors flex items-center gap-2"
        onClick={() => setIsOpen(false)}
      >
        <Trophy className="w-5 h-5 md:w-4 md:h-4 text-primary" />
        Leaderboard
      </Link>
      {user && (
        <Link 
          to="/dashboard" 
          className="text-sm font-medium hover:text-primary transition-colors flex items-center gap-2"
          onClick={() => setIsOpen(false)}
        >
          <LayoutDashboard className="w-5 h-5 md:w-4 md:h-4" />
          Dashboard
        </Link>
      )}
    </>
  );

  return (
    <nav className="sticky top-0 z-50 w-full border-b bg-white/80 backdrop-blur-md">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <div className="bg-primary text-primary-foreground p-1.5 rounded-lg shadow-lg shadow-primary/20">
            <BookOpen className="w-6 h-6" />
          </div>
          <span className="font-bold text-xl tracking-tight hidden sm:inline">Open Education</span>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-8">
          <NavLinks />
        </div>

        <div className="flex items-center gap-2 md:gap-4">
          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger className="relative h-9 w-9 rounded-full px-0 cursor-pointer outline-none ring-offset-background transition-all focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2">
                <Avatar className="h-9 w-9 border-2 border-primary/20">
                  <AvatarImage src={user.photoURL || ''} alt={user.displayName || ''} />
                  <AvatarFallback>{user.displayName?.charAt(0) || 'U'}</AvatarFallback>
                </Avatar>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end">
                <div className="flex items-center justify-start gap-2 p-2">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">{user.displayName}</p>
                    <p className="text-xs leading-none text-muted-foreground">{user.email}</p>
                  </div>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem>
                  <Link to="/dashboard" className="cursor-pointer flex w-full items-center">
                    <UserIcon className="mr-2 h-4 w-4" />
                    <span>Profile</span>
                  </Link>
                </DropdownMenuItem>
                {profile?.role === 'admin' && (
                  <DropdownMenuItem>
                    <Link to="/admin" className="cursor-pointer flex w-full items-center">
                      <Settings className="mr-2 h-4 w-4" />
                      <span>Admin Panel</span>
                    </Link>
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => logout()} className="text-red-600 cursor-pointer">
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Log out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button onClick={loginWithGoogle} size="sm" className="rounded-full px-6">Sign In</Button>
          )}
          
          <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger
              render={
                <Button variant="ghost" size="icon" className="md:hidden rounded-full">
                  <Menu className="w-6 h-6" />
                </Button>
              }
            />
            <SheetContent side="right" className="w-[80%] sm:w-[385px]">
              <SheetHeader className="text-left mb-8">
                <SheetTitle className="flex items-center gap-2">
                  <div className="bg-primary text-primary-foreground p-1.5 rounded-lg">
                    <BookOpen className="w-6 h-6" />
                  </div>
                  Open Education
                </SheetTitle>
              </SheetHeader>
              <div className="flex flex-col gap-6">
                <NavLinks />
                {!user && (
                  <Button onClick={loginWithGoogle} className="rounded-full w-full">Sign In to Start</Button>
                )}
                {user && (
                  <Button variant="outline" onClick={() => logout()} className="rounded-full w-full justify-start text-red-600">
                    <LogOut className="mr-2 h-4 w-4" />
                    Log Out
                  </Button>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </nav>
  );
}
