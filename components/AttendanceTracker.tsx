
import React, { useState, useMemo } from 'react';
import { Check, X, Calendar, Search, UserCheck, UserX, Layers } from 'lucide-react';
import { Student, AttendanceRecord, Batch } from '../types';

interface AttendanceTrackerProps {
  students: Student[];
  attendance: AttendanceRecord[];
  setAttendance: React.Dispatch<React.SetStateAction<AttendanceRecord[]>>;
  batches: Batch[];
}

const AttendanceTracker: React.FC<AttendanceTrackerProps> = ({ students, attendance, setAttendance, batches }) => {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [searchTerm, setSearchTerm] = useState('');

  const markAttendance = (studentId: string, status: 'Present' | 'Absent') => {
    const existing = attendance.find(a => a.studentId === studentId && a.date === selectedDate);
    if (existing) {
      setAttendance(prev => prev.map(a => a.id === existing.id ? { ...a, status } : a));
    } else {
      const newRecord: AttendanceRecord = {
        id: crypto.randomUUID(),
        studentId,
        date: selectedDate,
        status
      };
      setAttendance(prev => [...prev, newRecord]);
    }
  };

  const markBatch = (batchStudents: Student[], status: 'Present' | 'Absent') => {
    const newRecords = [...attendance];
    batchStudents.forEach(s => {
      const existingIndex = newRecords.findIndex(a => a.studentId === s.id && a.date === selectedDate);
      if (existingIndex > -1) {
        newRecords[existingIndex] = { ...newRecords[existingIndex], status };
      } else {
        newRecords.push({
          id: crypto.randomUUID(),
          studentId: s.id,
          date: selectedDate,
          status
        });
      }
    });
    setAttendance(newRecords);
  };

  const markAllFiltered = (status: 'Present' | 'Absent') => {
    const filteredStudents = students.filter(s => 
      s.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      s.roll.toLowerCase().includes(searchTerm.toLowerCase())
    );
    markBatch(filteredStudents, status);
  };

  const getStatus = (studentId: string) => {
    return attendance.find(a => a.studentId === studentId && a.date === selectedDate)?.status;
  };

  const groupedStudents = useMemo(() => {
    const filtered = students.filter(s => 
      s.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      s.roll.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const groups: Record<string, Student[]> = {};
    filtered.forEach(s => {
      const bid = s.batchId || 'unassigned';
      if (!groups[bid]) groups[bid] = [];
      groups[bid].push(s);
    });
    return groups;
  }, [students, searchTerm]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Attendance Portal</h2>
          <p className="text-slate-500">Track daily student presence by batch</p>
        </div>
        <div className="flex items-center gap-2 bg-white px-3 py-2 border border-slate-300 rounded-lg shadow-sm">
          <Calendar size={18} className="text-slate-400" />
          <input 
            type="date" 
            className="border-none focus:ring-0 text-slate-700 font-medium" 
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
          />
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-50/50">
          <div className="flex items-center gap-2 flex-1">
            <Search size={20} className="text-slate-400" />
            <input 
              type="text" 
              placeholder="Search students..." 
              className="bg-transparent border-none focus:ring-0 text-slate-600 w-full"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => markAllFiltered('Present')} className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-bold hover:bg-emerald-700 transition-colors shadow-sm">
              <UserCheck size={16} /> Mark All Present
            </button>
            <button onClick={() => markAllFiltered('Absent')} className="flex items-center gap-2 px-4 py-2 bg-rose-600 text-white rounded-lg text-sm font-bold hover:bg-rose-700 transition-colors shadow-sm">
              <UserX size={16} /> Mark All Absent
            </button>
          </div>
        </div>

        <div className="p-6 space-y-12">
          {Object.keys(groupedStudents).length === 0 ? (
            <div className="py-20 text-center text-slate-400">No students found matching your criteria.</div>
          ) : (
            // Fix: Cast Object.entries to resolve 'unknown' type inference on batchStudents
            (Object.entries(groupedStudents) as [string, Student[]][]).map(([batchId, batchStudents]) => {
              const batchName = batches.find(b => b.id === batchId)?.name || 'Unassigned Students';
              return (
                <div key={batchId} className="space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-100">
                    <div className="flex items-center gap-2">
                      <Layers className="text-indigo-500" size={18} />
                      <h3 className="font-bold text-slate-700 uppercase tracking-wider text-sm">{batchName}</h3>
                      <span className="text-xs text-slate-400 font-medium">({batchStudents.length} Students)</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => markBatch(batchStudents, 'Present')}
                        className="text-[10px] font-black uppercase text-emerald-600 hover:text-emerald-700 px-2 py-1 bg-emerald-50 rounded"
                      >
                        Batch Present
                      </button>
                      <button 
                        onClick={() => markBatch(batchStudents, 'Absent')}
                        className="text-[10px] font-black uppercase text-rose-600 hover:text-rose-700 px-2 py-1 bg-rose-50 rounded"
                      >
                        Batch Absent
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {batchStudents.map((s) => {
                      const status = getStatus(s.id);
                      return (
                        <div key={s.id} className={`p-4 rounded-xl border transition-all ${status === 'Present' ? 'bg-emerald-50 border-emerald-200' : status === 'Absent' ? 'bg-rose-50 border-rose-200' : 'bg-slate-50 border-slate-200'}`}>
                          <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-3">
                              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold shadow-sm ${status === 'Present' ? 'bg-emerald-500 text-white' : status === 'Absent' ? 'bg-rose-500 text-white' : 'bg-white text-slate-500'}`}>
                                {s.name.charAt(0)}
                              </div>
                              <div>
                                <p className="font-bold text-slate-800 leading-tight">{s.name}</p>
                                <p className="text-xs text-slate-500">Roll: {s.roll}</p>
                              </div>
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <button onClick={() => markAttendance(s.id, 'Present')} className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg font-bold text-sm transition-all ${status === 'Present' ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-200' : 'bg-white border border-slate-200 text-slate-600 hover:border-emerald-300 hover:text-emerald-600'}`}>
                              <Check size={16} /> P
                            </button>
                            <button onClick={() => markAttendance(s.id, 'Absent')} className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg font-bold text-sm transition-all ${status === 'Absent' ? 'bg-rose-600 text-white shadow-lg shadow-rose-200' : 'bg-white border border-slate-200 text-slate-600 hover:border-rose-300 hover:text-rose-600'}`}>
                              <X size={16} /> A
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

export default AttendanceTracker;
