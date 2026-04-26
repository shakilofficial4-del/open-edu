import { useState, useEffect } from 'react';
import { collection, query, orderBy, onSnapshot, addDoc, deleteDoc, doc, serverTimestamp, getDocs } from 'firebase/firestore';
import { db } from '@/src/lib/firebase';
import { handleFirestoreError, OperationType } from '@/src/lib/error-handler';
import { Lesson, Subject, GradeLevel } from '@/src/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Trash2, Plus, Video, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export default function AdminLessons() {
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [grades, setGrades] = useState<GradeLevel[]>([]);
  
  const [newTitle, setNewTitle] = useState('');
  const [youtubeId, setYoutubeId] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('');
  const [order, setOrder] = useState('');
  
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    getDocs(query(collection(db, 'grades'), orderBy('order', 'asc'))).then(snap => {
      setGrades(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as GradeLevel)));
    });
    getDocs(query(collection(db, 'subjects'), orderBy('name', 'asc'))).then(snap => {
      setSubjects(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Subject)));
    });

    const q = query(collection(db, 'lessons'), orderBy('order', 'asc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setLessons(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Lesson)));
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'lessons');
    });
    return () => unsubscribe();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !youtubeId || !selectedSubject) return;
    
    setAdding(true);
    const subject = subjects.find(s => s.id === selectedSubject);
    try {
      await addDoc(collection(db, 'lessons'), {
        title: newTitle,
        youtubeId: youtubeId,
        subjectId: selectedSubject,
        gradeId: subject?.gradeId || '',
        description: `Learn about ${newTitle}`,
        order: parseInt(order) || 0,
        createdAt: serverTimestamp()
      });
      setNewTitle('');
      setYoutubeId('');
      toast.success('Lesson added');
    } catch (error) {
      toast.error('Failed to add lesson');
    } finally {
      setAdding(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-black">Manage Lessons</h1>
        <p className="text-muted-foreground font-medium">Add YouTube video links as educational content.</p>
      </div>

      <div className="bg-white p-8 rounded-[2.5rem] border shadow-sm space-y-6">
        <form onSubmit={handleAdd} className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <Input placeholder="Lesson Title" value={newTitle} onChange={e => setNewTitle(e.target.value)} className="h-12 rounded-xl" />
          <Input placeholder="YouTube ID" value={youtubeId} onChange={e => setYoutubeId(e.target.value)} className="h-12 rounded-xl" />
          <select 
            value={selectedSubject} 
            onChange={e => setSelectedSubject(e.target.value)}
            className="h-12 rounded-xl border border-input bg-background px-3 text-sm font-medium"
          >
            <option value="">Subject</option>
            {subjects.map(s => {
              const g = grades.find(g => g.id === s.gradeId)?.name;
              return <option key={s.id} value={s.id}>{s.name} ({g})</option>;
            })}
          </select>
          <Input type="number" placeholder="Order" value={order} onChange={e => setOrder(e.target.value)} className="h-12 rounded-xl" />
          <Button type="submit" disabled={adding} className="h-12 rounded-xl px-8 gap-2">
            {adding ? <Loader2 className="animate-spin w-4 h-4" /> : <Plus className="w-4 h-4" />}
            Add Lesson
          </Button>
        </form>

        <div className="rounded-2xl border overflow-hidden">
          <Table>
            <TableHeader className="bg-neutral-50 font-black">
              <TableRow>
                <TableHead className="font-black">Title</TableHead>
                <TableHead className="font-black">Subject</TableHead>
                <TableHead className="text-right font-black">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={3} className="text-center py-10">Loading...</TableCell></TableRow>
              ) : lessons.length === 0 ? (
                <TableRow><TableCell colSpan={3} className="text-center py-10">No lessons.</TableCell></TableRow>
              ) : lessons.map((lesson) => {
                const sub = subjects.find(s => s.id === lesson.subjectId)?.name || 'Unknown';
                return (
                  <TableRow key={lesson.id} className="group">
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-6 rounded bg-black flex items-center justify-center shrink-0">
                          <Video className="w-3 h-3 text-white" />
                        </div>
                        <span className="font-semibold">{lesson.title}</span>
                      </div>
                    </TableCell>
                    <TableCell className="font-medium text-muted-foreground">{sub}</TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon" onClick={() => deleteDoc(doc(db, 'lessons', lesson.id))} className="text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"><Trash2 className="w-4 h-4" /></Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}
