import { useState, useEffect } from 'react';
import { collection, query, orderBy, onSnapshot, addDoc, deleteDoc, doc, serverTimestamp, getDocs } from 'firebase/firestore';
import { db } from '@/src/lib/firebase';
import { handleFirestoreError, OperationType } from '@/src/lib/error-handler';
import { Subject, GradeLevel } from '@/src/types';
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
import { Trash2, Plus, Book, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export default function AdminSubjects() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [grades, setGrades] = useState<GradeLevel[]>([]);
  const [newName, setNewName] = useState('');
  const [selectedGrade, setSelectedGrade] = useState('');
  const [icon, setIcon] = useState('science');
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    // Fetch grades for the dropdown
    getDocs(query(collection(db, 'grades'), orderBy('order', 'asc'))).then(snap => {
      setGrades(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as GradeLevel)));
    });

    const q = query(collection(db, 'subjects'), orderBy('name', 'asc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setSubjects(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Subject)));
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'subjects');
    });
    return () => unsubscribe();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !selectedGrade) return;
    
    setAdding(true);
    try {
      await addDoc(collection(db, 'subjects'), {
        name: newName,
        gradeId: selectedGrade,
        icon: icon,
        description: `Lessons for ${newName}`,
        createdAt: serverTimestamp()
      });
      setNewName('');
      toast.success('Subject added');
    } catch (error) {
      toast.error('Failed to add subject');
    } finally {
      setAdding(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Delete this subject?')) {
      await deleteDoc(doc(db, 'subjects', id));
      toast.success('Subject deleted');
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-black">Manage Subjects</h1>
        <p className="text-muted-foreground font-medium">Link subjects to specific grade levels.</p>
      </div>

      <div className="bg-white p-8 rounded-[2.5rem] border shadow-sm space-y-6">
        <form onSubmit={handleAdd} className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Input 
            placeholder="Subject Name" 
            value={newName} 
            onChange={e => setNewName(e.target.value)}
            className="h-12 rounded-xl"
          />
          <select 
            value={selectedGrade} 
            onChange={e => setSelectedGrade(e.target.value)}
            className="h-12 rounded-xl border border-input bg-background px-3 text-sm font-medium"
          >
            <option value="">Select Grade</option>
            {grades.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
          </select>
          <select 
            value={icon} 
            onChange={e => setIcon(e.target.value)}
            className="h-12 rounded-xl border border-input bg-background px-3 text-sm font-medium"
          >
            <option value="science">Science Icon</option>
            <option value="math">Math Icon</option>
            <option value="english">English Icon</option>
            <option value="ict">ICT Icon</option>
            <option value="coding">Coding Icon</option>
          </select>
          <Button type="submit" disabled={adding} className="h-12 rounded-xl px-8 gap-2">
            {adding ? <Loader2 className="animate-spin w-4 h-4" /> : <Plus className="w-4 h-4" />}
            Add Subject
          </Button>
        </form>

        <div className="rounded-2xl border overflow-hidden">
          <Table>
            <TableHeader className="bg-neutral-50 font-black">
              <TableRow>
                <TableHead className="font-black">Subject Name</TableHead>
                <TableHead className="font-black">Grade</TableHead>
                <TableHead className="text-right font-black">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={3} className="text-center py-10">Loading...</TableCell></TableRow>
              ) : subjects.length === 0 ? (
                <TableRow><TableCell colSpan={3} className="text-center py-10">No subjects.</TableCell></TableRow>
              ) : subjects.map((sub) => {
                const gradeName = grades.find(g => g.id === sub.gradeId)?.name || 'Unknown';
                return (
                  <TableRow key={sub.id} className="group">
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600">
                          <Book className="w-4 h-4" />
                        </div>
                        <span className="font-semibold">{sub.name}</span>
                      </div>
                    </TableCell>
                    <TableCell className="font-medium text-muted-foreground">{gradeName}</TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(sub.id)} className="text-red-500 opacity-0 group-hover:opacity-100"><Trash2 className="w-4 h-4" /></Button>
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
