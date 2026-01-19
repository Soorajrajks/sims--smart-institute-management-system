
import React, { useState, useMemo } from 'react';
import { Search, Plus, BarChart3, ClipboardList, GraduationCap, Layers, Calendar } from 'lucide-react';
import { Student, AcademicRecord, Batch } from '../types';

interface MonthlyReportsProps {
  students: Student[];
  academicRecords: AcademicRecord[];
  setAcademicRecords: React.Dispatch<React.SetStateAction<AcademicRecord[]>>;
  batches: Batch[];
}

const MonthlyReports: React.FC<MonthlyReportsProps> = ({ students, academicRecords, setAcademicRecords, batches }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [selectedMonth, setSelectedMonth] = useState('January');

  const [formData, setFormData] = useState<Omit<AcademicRecord, 'id' | 'studentId'>>({
    month: 'January',
    assignmentCompletion: 0,
    projectStatus: 'In Progress',
    examScore: 0,
    examName: '',
    examDate: new Date().toISOString().split('T')[0]
  });

  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  const getRecord = (sid: string, month: string) => academicRecords.find(r => r.studentId === sid && r.month === month);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudentId) return;
    const existing = academicRecords.find(r => r.studentId === selectedStudentId && r.month === selectedMonth);
    if (existing) {
      setAcademicRecords(prev => prev.map(r => r.id === existing.id ? { ...r, ...formData, month: selectedMonth } : r));
    } else {
      setAcademicRecords(prev => [...prev, { id: crypto.randomUUID(), studentId: selectedStudentId, month: selectedMonth, ...formData }]);
    }
    setSelectedStudentId('');
    alert("Report updated.");
  };

  const groupedStudents = useMemo(() => {
    const filtered = students.filter(s => s.name.toLowerCase().includes(searchTerm.toLowerCase()) || s.roll.toLowerCase().includes(searchTerm.toLowerCase()));
    const groups: Record<string, Student[]> = {};
    filtered.forEach(s => {
      const bid = s.batchId || 'unassigned';
      if (!groups[bid]) groups[bid] = [];
      groups[bid].push(s);
    });
    return groups;
  }, [students, searchTerm]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-slate-800">Monthly Intelligence</h2>
          <select className="bg-white border rounded-lg px-4 py-2 font-bold" value={selectedMonth} onChange={(e) => setSelectedMonth(e.target.value)}>
            {months.map(m => <option key={m} value={m}>{m}</option>)}
          </select>
        </div>
        <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
          <div className="p-4 border-b flex items-center gap-2"><Search size={20} className="text-slate-400"/><input type="text" placeholder="Search..." className="w-full outline-none" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}/></div>
          <div className="p-4 space-y-6">
            {/* Fix: Cast Object.entries to resolve 'unknown' type inference on batchStudents */}
            {(Object.entries(groupedStudents) as [string, Student[]][]).map(([batchId, batchStudents]) => {
              const batchName = batches.find(b => b.id === batchId)?.name || 'Unassigned Students';
              return (
                <div key={batchId}>
                  <div className="flex items-center gap-2 mb-3"><Layers className="text-indigo-500" size={16}/><span className="text-xs font-black uppercase text-slate-500 tracking-wider">{batchName}</span></div>
                  <div className="divide-y divide-slate-100 border rounded-lg">
                    {batchStudents.map(s => {
                      const record = getRecord(s.id, selectedMonth);
                      return (
                        <div key={s.id} className="p-4 flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-slate-900 text-white flex items-center justify-center font-bold">{s.name.charAt(0)}</div>
                            <div><p className="font-bold text-slate-800 text-sm">{s.name}</p><p className="text-[10px] text-slate-400">Roll: {s.roll}</p></div>
                          </div>
                          <div className="flex items-center gap-4">
                            {record ? <span className="text-xs font-bold text-indigo-600">Score: {record.examScore}%</span> : <span className="text-[10px] italic text-slate-400">Pending</span>}
                            <button onClick={() => { setSelectedStudentId(s.id); if (record) setFormData(record); else setFormData({ month: selectedMonth, assignmentCompletion: 0, projectStatus: 'In Progress', examScore: 0, examName: '', examDate: new Date().toISOString().split('T')[0] }); }} className="p-1 hover:bg-slate-100 rounded text-slate-500"><Plus size={18}/></button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
      <div className="space-y-6">
        <div className="bg-white rounded-2xl p-6 border shadow-xl">
          <h3 className="text-lg font-bold mb-6 flex items-center gap-2"><ClipboardList className="text-indigo-600"/> Entry: {selectedMonth}</h3>
          {selectedStudentId ? (
            <form onSubmit={handleSave} className="space-y-4">
              <div className="p-3 bg-slate-50 rounded-lg"><p className="text-[10px] uppercase font-bold text-slate-400">Student</p><p className="font-bold">{students.find(s => s.id === selectedStudentId)?.name}</p></div>
              <div><label className="block text-xs font-bold text-slate-500 uppercase">Exam Name</label><input required type="text" className="w-full border rounded-lg px-3 py-2" value={formData.examName} onChange={(e) => setFormData({...formData, examName: e.target.value})}/></div>
              <div className="grid grid-cols-2 gap-2">
                <div><label className="block text-xs font-bold text-slate-500 uppercase">Score (%)</label><input required type="number" className="w-full border rounded-lg px-3 py-2" value={formData.examScore} onChange={(e) => setFormData({...formData, examScore: Number(e.target.value)})}/></div>
                <div><label className="block text-xs font-bold text-slate-500 uppercase">Date</label><input required type="date" className="w-full border rounded-lg px-3 py-2 text-xs" value={formData.examDate} onChange={(e) => setFormData({...formData, examDate: e.target.value})}/></div>
              </div>
              <div><label className="block text-xs font-bold text-slate-500 uppercase">Assignment %</label><input type="range" className="w-full" value={formData.assignmentCompletion} onChange={(e) => setFormData({...formData, assignmentCompletion: Number(e.target.value)})}/></div>
              <div className="flex gap-2">
                <button type="button" onClick={() => setSelectedStudentId('')} className="flex-1 py-2 border rounded-lg font-bold">Cancel</button>
                <button type="submit" className="flex-1 bg-indigo-600 text-white py-2 rounded-lg font-bold">Save</button>
              </div>
            </form>
          ) : <div className="py-20 text-center text-slate-400"><BarChart3 size={48} className="mx-auto mb-2 opacity-20"/><p className="text-xs">Select a student</p></div>}
        </div>
      </div>
    </div>
  );
};

export default MonthlyReports;
