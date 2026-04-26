import { useState, useEffect } from 'react';
import { collection, query, orderBy, onSnapshot, addDoc, deleteDoc, doc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/src/lib/firebase';
import { handleFirestoreError, OperationType } from '@/src/lib/error-handler';
import { GradeLevel } from '@/src/types';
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
import { Trash2, Plus, GraduationCap, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export default function AdminClasses() {
  const [grades, setGrades] = useState<GradeLevel[]>([]);
  const [newName, setNewName] = useState('');
  const [newOrder, setNewOrder] = useState('');
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    const q = query(collection(db, 'grades'), orderBy('order', 'asc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setGrades(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as GradeLevel)));
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'grades');
    });
    return () => unsubscribe();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newOrder) return;
    
    setAdding(true);
    try {
      await addDoc(collection(db, 'grades'), {
        name: newName,
        order: parseInt(newOrder),
        createdAt: serverTimestamp()
      });
      setNewName('');
      setNewOrder('');
      toast.success('Class added successfully');
    } catch (error) {
      toast.error('Failed to add class');
    } finally {
      setAdding(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this class? All subjects and lessons will be affected.')) {
      await deleteDoc(doc(db, 'grades', id));
      toast.success('Class deleted');
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-black">Manage Classes</h1>
          <p className="text-muted-foreground font-medium">Add or remove grade levels from the platform.</p>
        </div>
      </div>

      <div className="bg-white p-8 rounded-[2.5rem] border shadow-sm space-y-6">
        <form onSubmit={handleAdd} className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <Input 
              placeholder="e.g. Class 10" 
              value={newName} 
              onChange={e => setNewName(e.target.value)}
              className="h-12 rounded-xl"
            />
          </div>
          <div className="w-full md:w-32">
            <Input 
              type="number" 
              placeholder="Order" 
              value={newOrder} 
              onChange={e => setNewOrder(e.target.value)}
              className="h-12 rounded-xl"
            />
          </div>
          <Button type="submit" disabled={adding} className="h-12 rounded-xl px-8 gap-2">
            {adding ? <Loader2 className="animate-spin w-4 h-4" /> : <Plus className="w-4 h-4" />}
            Add class
          </Button>
        </form>

        <div className="rounded-2xl border overflow-hidden">
          <Table>
            <TableHeader className="bg-neutral-50 font-black">
              <TableRow>
                <TableHead className="w-20 font-black">Order</TableHead>
                <TableHead className="font-black">Class Name</TableHead>
                <TableHead className="text-right font-black">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={3} className="text-center py-10">Loading...</TableCell>
                </TableRow>
              ) : grades.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={3} className="text-center py-10 text-muted-foreground">No classes found.</TableCell>
                </TableRow>
              ) : grades.map((grade) => (
                <TableRow key={grade.id} className="group">
                  <TableCell className="font-bold">{grade.order}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                        <GraduationCap className="w-4 h-4" />
                      </div>
                      <span className="font-semibold">{grade.name}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      onClick={() => handleDelete(grade.id)}
                      className="text-red-500 hover:text-red-600 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}
