
import React, { useMemo } from 'react';
import { AlertCircle, Send, ShieldAlert, CheckCircle, FileText, Landmark } from 'lucide-react';
import { Student, AttendanceRecord, FeeRecord, Notification } from '../types';

interface ReportsProps {
  students: Student[];
  attendance: AttendanceRecord[];
  fees: FeeRecord[];
  notifications: Notification[];
  setNotifications: React.Dispatch<React.SetStateAction<Notification[]>>;
}

const Reports: React.FC<ReportsProps> = ({ students, attendance, fees, notifications, setNotifications }) => {
  const lowAttendanceReports = useMemo(() => {
    return students.map(s => {
      const records = attendance.filter(a => a.studentId === s.id);
      const presentCount = records.filter(r => r.status === 'Present').length;
      const rate = records.length > 0 ? (presentCount / records.length) * 100 : 100;
      return { ...s, rate, total: records.length };
    }).filter(r => r.rate < 75 && r.total > 0);
  }, [students, attendance]);

  const overdueFeeReports = useMemo(() => {
    const today = new Date();
    return fees.map(f => {
      const student = students.find(s => s.id === f.studentId);
      const dueAmount = f.totalFee - f.paidFee;
      const isOverdue = dueAmount > 0 && today > new Date(f.dueDate);
      return { ...f, student, dueAmount, isOverdue };
    }).filter(r => r.isOverdue && r.student);
  }, [students, fees]);

  const sendAlerts = () => {
    const newAlerts: Notification[] = [];
    const now = new Date().toLocaleString();
    overdueFeeReports.forEach(r => {
      newAlerts.push({
        id: crypto.randomUUID(),
        studentName: r.student!.name,
        date: now,
        message: `ALERT TO PARENT (${r.student!.parentContact})\nStudent: ${r.student!.name}\nFee Due: ₹${r.dueAmount}\nPlease pay immediately.`
      });
    });
    if (newAlerts.length > 0) {
      setNotifications(prev => [...prev, ...newAlerts]);
      alert(`${newAlerts.length} alerts generated.`);
    } else {
      alert("No overdue fees found.");
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div><h2 className="text-2xl font-bold text-slate-800">Alert Center</h2><p className="text-slate-500">Monitor critical flags</p></div>
        <button onClick={sendAlerts} className="bg-rose-600 hover:bg-rose-700 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 transition-all shadow-lg shadow-rose-200"><Send size={18} /> Send Fee Alerts</button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white rounded-2xl border overflow-hidden flex flex-col">
          <div className="p-6 border-b flex items-center gap-3 bg-amber-50"><AlertCircle className="text-amber-600" size={24} /><h3 className="text-lg font-bold text-slate-800">Critical Attendance</h3></div>
          <div className="flex-1 p-6 space-y-4">
            {lowAttendanceReports.length === 0 ? <div className="text-center py-10"><CheckCircle size={40} className="text-emerald-500 mx-auto mb-2" /><p className="text-slate-500">All optimal</p></div> : lowAttendanceReports.map(r => (
              <div key={r.id} className="flex items-center justify-between p-4 rounded-xl border border-amber-200 bg-amber-50/50"><div><p className="font-bold text-slate-800">{r.name}</p><p className="text-xs text-slate-500">Roll: {r.roll}</p></div><div className="text-right"><p className="text-xl font-black text-rose-600">{r.rate.toFixed(1)}%</p></div></div>
            ))}
          </div>
        </div>
        <div className="bg-white rounded-2xl border overflow-hidden flex flex-col">
          <div className="p-6 border-b flex items-center gap-3 bg-rose-50"><ShieldAlert className="text-rose-600" size={24} /><h3 className="text-lg font-bold text-slate-800">Overdue Fees</h3></div>
          <div className="flex-1 p-6 space-y-4">
            {overdueFeeReports.length === 0 ? <div className="text-center py-10"><Landmark size={40} className="text-emerald-500 mx-auto mb-2 opacity-20" /><p className="text-slate-500">No overdue fees</p></div> : overdueFeeReports.map(r => (
              <div key={r.id} className="flex items-center justify-between p-4 rounded-xl border border-rose-200 bg-rose-50/50"><div><p className="font-bold text-slate-800">{r.student!.name}</p><p className="text-xs text-slate-500">Due: {new Date(r.dueDate).toLocaleDateString()}</p></div><div className="text-right"><p className="text-xl font-black text-rose-600">₹{r.dueAmount.toLocaleString()}</p></div></div>
            ))}
          </div>
        </div>
      </div>
      <div className="bg-slate-900 text-white rounded-2xl p-8 shadow-xl flex items-center justify-between">
        <div className="flex items-center gap-4"><FileText size={32} className="text-indigo-400" /><h3 className="text-xl font-bold">Automatic Notification Engine</h3></div>
        <div className="bg-slate-800 p-6 rounded-xl border border-slate-700"><p className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-2">Total Alerts Logged</p><p className="text-4xl font-bold">{notifications.length}</p></div>
      </div>
    </div>
  );
};

export default Reports;
