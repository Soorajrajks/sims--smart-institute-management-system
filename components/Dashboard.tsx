
import React from 'react';
import { 
  Users, 
  BookOpen, 
  TrendingUp, 
  Clock, 
  SearchCode,
  ShieldAlert,
  ArrowRight
} from 'lucide-react';
import { Student, AttendanceRecord, FeeRecord } from '../types';

interface DashboardProps {
  students: Student[];
  attendance: AttendanceRecord[];
  fees: FeeRecord[];
  onNavigateToAnalysis?: () => void; // Added navigation callback
}

const Dashboard: React.FC<DashboardProps> = ({ students, attendance, fees, onNavigateToAnalysis }) => {
  const totalStudents = students.length;
  const overdueFees = fees.filter(f => {
    const due = new Date(f.dueDate);
    const today = new Date();
    return f.totalFee > f.paidFee && today > due;
  }).length;

  const getAttendanceRate = (sid: string) => {
    const records = attendance.filter(a => a.studentId === sid);
    if (records.length === 0) return 100;
    const presentCount = records.filter(r => r.status === 'Present').length;
    return (presentCount / records.length) * 100;
  };

  const lowAttendanceCount = students.filter(s => getAttendanceRate(s.id) < 75).length;

  // Smart Analysis Logic for counts
  const criticalStudents = students.filter(s => {
    const rate = getAttendanceRate(s.id);
    const fee = fees.find(f => f.studentId === s.id);
    const isOverdue = fee && (fee.totalFee > fee.paidFee) && (new Date() > new Date(fee.dueDate));
    return rate < 75 && isOverdue;
  });

  const stats = [
    { label: 'Total Students', value: totalStudents, icon: Users, color: 'bg-indigo-500', trend: '+2 this month' },
    { label: 'Courses', value: Array.from(new Set(students.map(s => s.course))).length, icon: BookOpen, color: 'bg-emerald-500', trend: 'Stable' },
    { label: 'Overdue Fees', value: overdueFees, icon: TrendingUp, color: 'bg-rose-500', trend: `${overdueFees > 0 ? 'Action required' : 'All clear'}` },
    { label: 'Low Attendance', value: lowAttendanceCount, icon: Clock, color: 'bg-amber-500', trend: 'Critical (< 75%)' },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className={`${stat.color} p-3 rounded-lg text-white`}>
                <stat.icon size={24} />
              </div>
              <span className={`text-xs font-medium px-2 py-1 rounded-full ${stat.trend.includes('+') || stat.trend.includes('clear') ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                {stat.trend}
              </span>
            </div>
            <div>
              <p className="text-slate-500 text-sm font-medium">{stat.label}</p>
              <h3 className="text-3xl font-bold text-slate-800 mt-1">{stat.value}</h3>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Smart Analysis Summary */}
        <div className="bg-slate-900 text-white p-8 rounded-2xl shadow-xl relative overflow-hidden group">
          <SearchCode size={120} className="absolute -right-8 -bottom-8 opacity-10 text-indigo-400 rotate-12 group-hover:rotate-0 transition-transform duration-700" />
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-indigo-500 rounded-lg">
                <SearchCode size={20} className="text-white" />
              </div>
              <h3 className="text-xl font-bold">Smart Analysis Insight</h3>
            </div>
            <p className="text-indigo-200 mb-8 max-w-md">Our intelligence system has identified students who face multiple critical issues simultaneously.</p>
            
            <div className="flex items-end gap-4 mb-8">
              <div className="text-5xl font-black text-white">{criticalStudents.length}</div>
              <div className="mb-1 text-indigo-300 font-bold uppercase tracking-widest text-xs">Students At High Risk</div>
            </div>
            
            <button 
              onClick={onNavigateToAnalysis}
              className="flex items-center gap-2 bg-white text-slate-900 px-5 py-2.5 rounded-xl font-bold hover:bg-indigo-50 transition-colors shadow-lg shadow-indigo-500/10"
            >
              Launch System Analysis
              <ArrowRight size={18} />
            </button>

            <div className="mt-8 flex items-center gap-2 text-indigo-400 text-sm font-semibold opacity-60">
              <ShieldAlert size={16} />
              <span>Real-time Pattern Recognition Active</span>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <h3 className="text-lg font-bold text-slate-800 mb-6">Recent Activity</h3>
          <div className="space-y-4">
            {students.length === 0 ? (
              <div className="text-center py-10 text-slate-400">
                <Users size={32} className="mx-auto mb-2 opacity-20" />
                <p>No student data available</p>
              </div>
            ) : (
              students.slice(-5).reverse().map((s, i) => (
                <div key={i} className="flex items-start gap-4 p-3 rounded-lg hover:bg-slate-50 transition-colors">
                  <div className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600 font-bold shrink-0">
                    {s.name.charAt(0)}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-800">{s.name} <span className="text-slate-500 font-normal">registered</span></p>
                    <p className="text-xs text-slate-500 mt-0.5">Course: {s.course}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
