
import React, { useState, useMemo } from 'react';
import { Plus, Search, Edit2, Trash2, X, Save, UserPlus, Layers, Filter, Calendar, Phone, UserCircle } from 'lucide-react';
import { Student, Batch, AttendanceRecord, FeeRecord } from '../types';

interface StudentManagerProps {
  students: Student[];
  setStudents: React.Dispatch<React.SetStateAction<Student[]>>;
  batches: Batch[];
  attendance?: AttendanceRecord[];
  fees?: FeeRecord[];
}

const StudentManager: React.FC<StudentManagerProps> = ({ students, setStudents, batches, attendance = [], fees = [] }) => {
  const [showModal, setShowModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);

  const [filterCourse, setFilterCourse] = useState('All');
  const [filterBatch, setFilterBatch] = useState('All');
  const [filterStatus, setFilterStatus] = useState('All');

  const [formData, setFormData] = useState({
    name: '',
    roll: '',
    course: '',
    batchId: '',
    joiningDate: new Date().toISOString().split('T')[0],
    parentName: '',
    parentContact: ''
  });

  const uniqueCourses = useMemo(() => {
    const courses = students.map(s => s.course).filter(Boolean);
    return ['All', ...Array.from(new Set(courses))];
  }, [students]);

  const handleOpenModal = (student?: Student) => {
    if (student) {
      setEditingStudent(student);
      setFormData({
        name: student.name,
        roll: student.roll,
        course: student.course,
        batchId: student.batchId || '',
        joiningDate: student.joiningDate || new Date().toISOString().split('T')[0],
        parentName: student.parentName,
        parentContact: student.parentContact
      });
    } else {
      setEditingStudent(null);
      setFormData({ 
        name: '', 
        roll: '', 
        course: '', 
        batchId: '', 
        joiningDate: new Date().toISOString().split('T')[0],
        parentName: '', 
        parentContact: '' 
      });
    }
    setShowModal(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.roll) return;

    if (editingStudent) {
      setStudents(prev => prev.map(s => s.id === editingStudent.id ? { ...s, ...formData } : s));
    } else {
      if (students.find(s => s.roll === formData.roll)) {
        alert("Roll number already exists!");
        return;
      }
      const newStudent: Student = {
        id: crypto.randomUUID(),
        ...formData
      };
      setStudents(prev => [...prev, newStudent]);
    }
    setShowModal(false);
  };

  const deleteStudent = (id: string) => {
    if (confirm("Are you sure you want to remove this student?")) {
      setStudents(prev => prev.filter(s => s.id !== id));
    }
  };

  const getStudentStatus = (studentId: string) => {
    const records = attendance.filter(a => a.studentId === studentId);
    if (records.length === 0) return 'Normal';
    const presentCount = records.filter(r => r.status === 'Present').length;
    const rate = (presentCount / records.length) * 100;
    
    const fee = fees.find(f => f.studentId === studentId);
    const isOverdue = fee && (fee.totalFee > fee.paidFee) && (new Date() > new Date(fee.dueDate));

    if (rate < 75 || isOverdue) return 'At Risk';
    return 'Normal';
  };

  const filtered = useMemo(() => {
    return students.filter(s => {
      const matchesSearch = s.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                           s.roll.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCourse = filterCourse === 'All' || s.course === filterCourse;
      const matchesBatch = filterBatch === 'All' || s.batchId === filterBatch;
      
      let matchesStatus = true;
      if (filterStatus !== 'All') {
        const status = getStudentStatus(s.id);
        matchesStatus = status === filterStatus;
      }

      return matchesSearch && matchesCourse && matchesBatch && matchesStatus;
    });
  }, [students, searchTerm, filterCourse, filterBatch, filterStatus, attendance, fees]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Student Directory</h2>
          <p className="text-slate-500">Manage registrations and student profiles</p>
        </div>
        <button 
          onClick={() => handleOpenModal()}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-lg font-semibold transition-all shadow-sm"
        >
          <UserPlus size={18} />
          Add Student
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 bg-slate-50/50 space-y-4">
          <div className="flex items-center gap-2">
            <Search size={20} className="text-slate-400" />
            <input 
              type="text" 
              placeholder="Search by name or roll number..." 
              className="bg-transparent border-none focus:ring-0 text-slate-600 w-full"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <div className="flex flex-wrap items-center gap-4 text-sm">
            <div className="flex items-center gap-2">
              <Filter size={14} className="text-slate-400" />
              <span className="font-semibold text-slate-500">Filter By:</span>
            </div>
            
            <div className="flex items-center gap-2">
              <label className="text-slate-500 font-medium">Course:</label>
              <select 
                className="bg-white border border-slate-200 rounded-md px-2 py-1 outline-none focus:ring-1 focus:ring-indigo-500"
                value={filterCourse}
                onChange={(e) => setFilterCourse(e.target.value)}
              >
                {uniqueCourses.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <label className="text-slate-500 font-medium">Batch:</label>
              <select 
                className="bg-white border border-slate-200 rounded-md px-2 py-1 outline-none focus:ring-1 focus:ring-indigo-500"
                value={filterBatch}
                onChange={(e) => setFilterBatch(e.target.value)}
              >
                <option value="All">All Batches</option>
                {batches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <label className="text-slate-500 font-medium">Status:</label>
              <select 
                className="bg-white border border-slate-200 rounded-md px-2 py-1 outline-none focus:ring-1 focus:ring-indigo-500"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
              >
                <option value="All">All Status</option>
                <option value="Normal">Normal</option>
                <option value="At Risk">At Risk</option>
              </select>
            </div>
            
            <button 
              onClick={() => {
                setFilterCourse('All');
                setFilterBatch('All');
                setFilterStatus('All');
                setSearchTerm('');
              }}
              className="text-indigo-600 hover:text-indigo-800 text-xs font-bold uppercase"
            >
              Reset Filters
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-xs font-bold uppercase tracking-wider">
                <th className="px-6 py-4">Student</th>
                <th className="px-6 py-4">Roll No</th>
                <th className="px-6 py-4 text-nowrap">Parent Info</th>
                <th className="px-6 py-4">Batch/Course</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600 font-bold text-sm">
                        {s.name.charAt(0)}
                      </div>
                      <span className="font-semibold text-slate-700">{s.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-slate-600 font-medium">{s.roll}</td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col text-xs text-slate-500">
                      <span className="font-medium text-slate-700">{s.parentName || 'N/A'}</span>
                      <span>{s.parentContact || 'N/A'}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col gap-1">
                      <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 text-[10px] font-black uppercase w-fit">
                        {s.course}
                      </span>
                      {s.batchId && (
                        <span className="flex items-center gap-1 text-[10px] text-indigo-500 font-bold">
                          <Layers size={10} />
                          {batches.find(b => b.id === s.batchId)?.name}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button 
                        onClick={() => handleOpenModal(s)}
                        className="p-1.5 hover:bg-indigo-50 text-indigo-600 rounded-md transition-colors"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button 
                        onClick={() => deleteStudent(s.id)}
                        className="p-1.5 hover:bg-rose-50 text-rose-600 rounded-md transition-colors"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <h3 className="text-xl font-bold text-slate-800">
                {editingStudent ? 'Edit Student' : 'New Registration'}
              </h3>
              <button onClick={() => setShowModal(false)} className="p-2 hover:bg-slate-200 rounded-full transition-colors">
                <X size={20} className="text-slate-500" />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Full Name</label>
                  <input required type="text" className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Roll Number</label>
                  <input required type="text" className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500" value={formData.roll} onChange={(e) => setFormData({...formData, roll: e.target.value})} />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Course</label>
                  <input required type="text" className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500" value={formData.course} onChange={(e) => setFormData({...formData, course: e.target.value})} />
                </div>
                
                {/* Academic/Joining Info */}
                <div className="col-span-2 grid grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Joining Date</label>
                    <input required type="date" className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500" value={formData.joiningDate} onChange={(e) => setFormData({...formData, joiningDate: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Assigned Batch</label>
                    <select className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500" value={formData.batchId} onChange={(e) => setFormData({...formData, batchId: e.target.value})}>
                      <option value="">Unassigned</option>
                      {batches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                    </select>
                  </div>
                </div>

                {/* Parent Info Section */}
                <div className="col-span-2 grid grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                  <div className="col-span-2 mb-1">
                    <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">Parent/Guardian Information</span>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Parent Name</label>
                    <div className="relative">
                      <UserCircle className="absolute left-3 top-2.5 text-slate-400" size={16} />
                      <input 
                        type="text" 
                        placeholder="Father/Mother Name"
                        className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500" 
                        value={formData.parentName} 
                        onChange={(e) => setFormData({...formData, parentName: e.target.value})} 
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Contact Number</label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-2.5 text-slate-400" size={16} />
                      <input 
                        type="tel" 
                        placeholder="+91 XXXXX XXXXX"
                        className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500" 
                        value={formData.parentContact} 
                        onChange={(e) => setFormData({...formData, parentContact: e.target.value})} 
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-6 flex gap-3">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 px-4 py-2 border border-slate-300 text-slate-700 rounded-lg font-semibold hover:bg-slate-50 transition-colors">Cancel</button>
                <button type="submit" className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-semibold transition-all flex items-center justify-center gap-2"><Save size={18} />Save Profile</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentManager;
