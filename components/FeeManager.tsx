
import React, { useState, useMemo, useEffect } from 'react';
import { Landmark, Search, Calendar, Wallet, CreditCard, ChevronRight, History, Layers, IndianRupee, AlertCircle, CheckCircle2 } from 'lucide-react';
import { Student, FeeRecord, Batch } from '../types';

interface FeeManagerProps {
  students: Student[];
  fees: FeeRecord[];
  setFees: React.Dispatch<React.SetStateAction<FeeRecord[]>>;
  batches: Batch[];
}

const FeeManager: React.FC<FeeManagerProps> = ({ students, fees, setFees, batches }) => {
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [paymentAmount, setPaymentAmount] = useState(0);
  const [isPayingMode, setIsPayingMode] = useState(false);

  const [formData, setFormData] = useState({
    totalFee: 0,
    paidFee: 0,
    dueDate: new Date().toISOString().split('T')[0]
  });

  const getFeeData = (sid: string) => fees.find(f => f.studentId === sid);

  const calculateDefaultDueDate = (joiningDateStr?: string) => {
    if (!joiningDateStr) return new Date().toISOString().split('T')[0];
    const date = new Date(joiningDateStr);
    date.setMonth(date.getMonth() + 1);
    return date.toISOString().split('T')[0];
  };

  const calculateTargetMonthlyPayment = (student: Student, batch?: Batch) => {
    if (!batch || !student.joiningDate) return 0;
    const joinDate = new Date(student.joiningDate);
    const now = new Date();
    let monthsElapsed = (now.getFullYear() - joinDate.getFullYear()) * 12 + (now.getMonth() - joinDate.getMonth());
    monthsElapsed = Math.max(0, monthsElapsed + 1);
    const totalExpected = monthsElapsed * (batch.monthlyEmi || 0);
    return Math.min(totalExpected, batch.courseFee || 0);
  };

  useEffect(() => {
    if (selectedStudentId && !isPayingMode) {
      const student = students.find(s => s.id === selectedStudentId);
      const fee = getFeeData(selectedStudentId);
      const batch = batches.find(b => b.id === student?.batchId);

      if (fee) {
        setFormData({ 
          totalFee: fee.totalFee, 
          paidFee: fee.paidFee, 
          dueDate: fee.dueDate 
        });
      } else {
        setFormData({ 
          totalFee: batch?.courseFee || 0, 
          paidFee: 0, 
          dueDate: calculateDefaultDueDate(student?.joiningDate)
        });
      }
    }
  }, [selectedStudentId, isPayingMode]);

  const handleUpdateFee = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudentId) return;
    const existing = fees.find(f => f.studentId === selectedStudentId);
    if (existing) {
      setFees(prev => prev.map(f => f.studentId === selectedStudentId ? { ...f, ...formData } : f));
    } else {
      const newFee: FeeRecord = {
        id: crypto.randomUUID(),
        studentId: selectedStudentId,
        ...formData
      };
      setFees(prev => [...prev, newFee]);
    }
    setSelectedStudentId('');
    alert("Financial record updated.");
  };

  const handleProcessPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudentId || paymentAmount <= 0) return;
    const fee = getFeeData(selectedStudentId);
    if (!fee) return;
    const updatedPaid = fee.paidFee + paymentAmount;
    setFees(prev => prev.map(f => f.studentId === selectedStudentId ? { ...f, paidFee: updatedPaid } : f));
    setPaymentAmount(0);
    setIsPayingMode(false);
    setSelectedStudentId('');
    alert(`Payment processed.`);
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

  const activeStudent = students.find(s => s.id === selectedStudentId);
  const activeFee = selectedStudentId ? getFeeData(selectedStudentId) : null;
  const balance = activeFee ? activeFee.totalFee - activeFee.paidFee : 0;
  const activeBatch = batches.find(b => b.id === activeStudent?.batchId);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Finance & Student Accounts</h2>
          <p className="text-slate-500">Detecting monthly dues using batch-specific EMI logic</p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex items-center gap-2 bg-slate-50/30">
            <Search size={20} className="text-slate-400" />
            <input 
              type="text" 
              placeholder="Search by student name or roll..." 
              className="bg-transparent border-none focus:ring-0 text-slate-600 w-full"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="divide-y divide-slate-100">
            {/* Fix: Cast Object.entries to resolve 'unknown' type inference on batchStudents */}
            {(Object.entries(groupedStudents) as [string, Student[]][]).map(([batchId, batchStudents]) => {
              const batch = batches.find(b => b.id === batchId);
              const batchName = batch?.name || 'Unassigned Students';
              return (
                <div key={batchId}>
                  <div className="bg-slate-50 px-6 py-3 border-y border-slate-100 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Layers size={14} className="text-indigo-400" />
                      <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">{batchName}</span>
                    </div>
                  </div>
                  <div className="divide-y divide-slate-100">
                    {batchStudents.map((s) => {
                      const fee = getFeeData(s.id);
                      const isCompleted = fee && fee.paidFee >= fee.totalFee && fee.totalFee > 0;
                      const curBalance = fee ? fee.totalFee - fee.paidFee : 0;
                      const targetPaidByNow = calculateTargetMonthlyPayment(s, batch);
                      const paidByNow = fee ? fee.paidFee : 0;
                      const monthlyShortfall = Math.max(0, targetPaidByNow - paidByNow);
                      const isOverdue = fee && (new Date() > new Date(fee.dueDate)) && curBalance > 0;
                      
                      return (
                        <div key={s.id} className="p-4 hover:bg-slate-50 transition-colors flex items-center justify-between group">
                          <div className="flex items-center gap-3">
                            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-bold ${isCompleted ? 'bg-emerald-100 text-emerald-600' : isOverdue ? 'bg-rose-100 text-rose-600' : 'bg-indigo-50 text-indigo-600'}`}>
                              {isCompleted ? <CheckCircle2 size={24} /> : s.name.charAt(0)}
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <p className="font-bold text-slate-800 leading-none">{s.name}</p>
                                {isCompleted && (
                                  <span className="bg-emerald-100 text-emerald-700 text-[8px] font-black px-1.5 py-0.5 rounded uppercase tracking-tighter">Completed Full Amount</span>
                                )}
                              </div>
                              <p className="text-xs text-slate-500 mt-1">Roll: {s.roll}</p>
                              <div className="flex items-center gap-3 mt-1">
                                {fee && (
                                  <div className="flex items-center gap-1">
                                    <Calendar size={10} className={isOverdue ? 'text-rose-500' : 'text-slate-400'} />
                                    <span className={`text-[9px] font-bold ${isOverdue ? 'text-rose-600' : 'text-slate-400'}`}>DUE: {new Date(fee.dueDate).toLocaleDateString()}</span>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-8">
                            <div className="text-right hidden sm:block min-w-[140px]">
                              <p className={`text-sm font-black tracking-tight ${isCompleted ? 'text-emerald-600' : 'text-slate-800'}`}>
                                {isCompleted ? 'PAID FULL' : `₹${curBalance.toLocaleString()} PENDING`}
                              </p>
                            </div>
                            <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button onClick={() => { setSelectedStudentId(s.id); setIsPayingMode(true); }} className="bg-emerald-600 text-white px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-emerald-700 shadow-sm disabled:opacity-30" disabled={isCompleted}>Collect</button>
                              <button onClick={() => { setSelectedStudentId(s.id); setIsPayingMode(false); }} className="p-2 hover:bg-indigo-50 text-indigo-600 rounded-lg"><ChevronRight size={18} /></button>
                            </div>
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
        <div className="bg-indigo-900 text-white rounded-2xl p-6 shadow-xl flex flex-col min-h-[400px]">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-indigo-50 rounded-xl text-indigo-900"><Wallet size={24} /></div>
              <h3 className="text-xl font-bold">{isPayingMode ? 'Collect Payment' : 'Fee Config'}</h3>
            </div>
          </div>
          {selectedStudentId ? (
            <div className="space-y-6">
              <div className="bg-indigo-800/50 p-4 rounded-xl border border-indigo-700/50">
                <p className="text-[10px] uppercase font-bold text-indigo-300">Active Student</p>
                <p className="font-bold text-lg">{activeStudent?.name}</p>
                <p className="text-[10px] text-indigo-400 mt-1 italic">
                  Course: {activeBatch?.name || activeStudent?.course} | Joined: {activeStudent?.joiningDate ? new Date(activeStudent.joiningDate).toLocaleDateString() : 'N/A'}
                </p>
              </div>

              {isPayingMode ? (
                <div className="space-y-6 animate-in slide-in-from-right-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-indigo-950/50 p-3 rounded-xl border border-indigo-700">
                      <p className="text-[9px] uppercase font-bold text-indigo-400">Course Fee</p>
                      <p className="font-bold text-lg">₹{activeFee?.totalFee.toLocaleString()}</p>
                    </div>
                    <div className="bg-indigo-950/50 p-3 rounded-xl border border-indigo-700">
                      <p className="text-[9px] uppercase font-bold text-indigo-400">Total Paid</p>
                      <p className="font-bold text-lg text-emerald-400">₹{activeFee?.paidFee.toLocaleString()}</p>
                    </div>
                    <div className="bg-indigo-950/50 p-3 rounded-xl border border-indigo-700">
                      <p className="text-[9px] uppercase font-bold text-indigo-400">Balance Pending</p>
                      <p className={`font-bold text-lg ${balance === 0 ? 'text-emerald-400' : 'text-rose-400'}`}>₹{balance.toLocaleString()}</p>
                    </div>
                    <div className="bg-indigo-950/50 p-3 rounded-xl border border-indigo-700">
                      <p className="text-[9px] uppercase font-bold text-indigo-400">Next Due</p>
                      <p className="font-bold text-xs mt-1">{activeFee ? new Date(activeFee.dueDate).toLocaleDateString() : 'N/A'}</p>
                    </div>
                  </div>

                  {balance > 0 ? (
                    <form onSubmit={handleProcessPayment} className="space-y-4">
                      <div>
                        <div className="flex items-center justify-between mb-2">
                           <label className="block text-xs font-bold text-indigo-300 uppercase">Collection Amount</label>
                           {activeBatch && (
                             <button type="button" onClick={() => setPaymentAmount(activeBatch.monthlyEmi)} className="text-[9px] bg-indigo-700 px-2 py-0.5 rounded font-black hover:bg-indigo-600 transition-colors">SET EMI: ₹{activeBatch.monthlyEmi}</button>
                           )}
                        </div>
                        <div className="relative">
                          <IndianRupee size={16} className="absolute left-3 top-3 text-indigo-400" />
                          <input type="number" required max={balance} className="w-full bg-indigo-950 border border-indigo-700 rounded-xl pl-10 pr-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500 font-bold text-lg" value={paymentAmount} onChange={(e) => setPaymentAmount(Number(e.target.value))} />
                        </div>
                      </div>
                      <div className="flex gap-3">
                        <button type="button" onClick={() => setSelectedStudentId('')} className="flex-1 py-3 border border-indigo-700 rounded-xl font-bold hover:bg-indigo-800">Cancel</button>
                        <button type="submit" className="flex-1 bg-emerald-500 py-3 rounded-xl font-black shadow-lg shadow-emerald-900/40">Confirm Pay</button>
                      </div>
                    </form>
                  ) : (
                    <div className="p-6 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl text-center space-y-4">
                      <div className="w-16 h-16 bg-emerald-500 rounded-full flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/20">
                        <CheckCircle2 size={32} className="text-white" />
                      </div>
                      <p className="text-xl font-black text-emerald-400 uppercase tracking-tight">Status: Completed</p>
                      <button onClick={() => setSelectedStudentId('')} className="w-full py-3 bg-white text-indigo-900 font-bold rounded-xl mt-4">Close View</button>
                    </div>
                  )}
                </div>
              ) : (
                <form onSubmit={handleUpdateFee} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-indigo-300 uppercase mb-1">Total Fee Override</label>
                    <input type="number" className="w-full bg-indigo-950 border border-indigo-700 rounded-xl px-4 py-3 outline-none" value={formData.totalFee} onChange={(e) => setFormData({...formData, totalFee: Number(e.target.value)})} />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-indigo-300 uppercase mb-1">Due Date</label>
                    <input type="date" className="w-full bg-indigo-950 border border-indigo-700 rounded-xl px-4 py-3 outline-none" value={formData.dueDate} onChange={(e) => setFormData({...formData, dueDate: e.target.value})} />
                  </div>
                  <div className="flex gap-3 mt-6">
                    <button type="button" onClick={() => setSelectedStudentId('')} className="flex-1 py-3 border border-indigo-700 rounded-xl font-bold hover:bg-indigo-800 transition-colors">Cancel</button>
                    <button type="submit" className="flex-1 bg-white text-indigo-900 py-3 rounded-xl font-bold hover:bg-indigo-50 transition-colors">Update Record</button>
                  </div>
                </form>
              )}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-20 text-indigo-300 opacity-60 text-center">
              <Landmark size={64} className="mb-6 animate-pulse" />
              <p className="text-sm px-6 leading-relaxed">Select a student from the list to handle their finances.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FeeManager;
