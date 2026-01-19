
import React, { useState, useEffect } from 'react';
import { 
  SearchCode, 
  AlertTriangle, 
  ArrowRight, 
  ShieldAlert, 
  BadgeInfo, 
  TrendingDown, 
  DollarSign,
  Cpu,
  Zap,
  CheckCircle2
} from 'lucide-react';
import { Student, AttendanceRecord, FeeRecord } from '../types';

interface SmartAnalysisProps {
  students: Student[];
  attendance: AttendanceRecord[];
  fees: FeeRecord[];
}

const SmartAnalysis: React.FC<SmartAnalysisProps> = ({ students, attendance, fees }) => {
  const [analysisState, setAnalysisState] = useState<'entry' | 'scanning' | 'results'>('entry');
  const [scanProgress, setScanProgress] = useState(0);
  const [scanLog, setScanLog] = useState<string[]>([]);

  const logs = [
    "Establishing link to database...",
    "Querying attendance matrices...",
    "Correlating financial transaction history...",
    "Identifying behavioral patterns...",
    "Calculating composite risk factors...",
    "Generating report..."
  ];

  const getAttendanceRate = (sid: string) => {
    const records = attendance.filter(a => a.studentId === sid);
    if (records.length === 0) return 100;
    const presentCount = records.filter(r => r.status === 'Present').length;
    return (presentCount / records.length) * 100;
  };

  const criticalStudents = students.filter(s => {
    const rate = getAttendanceRate(s.id);
    const fee = fees.find(f => f.studentId === s.id);
    const isOverdue = fee && (fee.totalFee > fee.paidFee) && (new Date() > new Date(fee.dueDate));
    return rate < 75 && isOverdue;
  }).map(s => ({
    ...s,
    attendanceRate: getAttendanceRate(s.id),
    fee: fees.find(f => f.studentId === s.id)
  }));

  const initiateScan = () => {
    setAnalysisState('scanning');
    setScanProgress(0);
    setScanLog([]);
    let progress = 0;
    const interval = setInterval(() => {
      progress += Math.floor(Math.random() * 15) + 5;
      if (progress >= 100) {
        progress = 100;
        setScanProgress(100);
        clearInterval(interval);
        setTimeout(() => setAnalysisState('results'), 800);
      } else {
        setScanProgress(progress);
        const logIndex = Math.min(Math.floor((progress / 100) * logs.length), logs.length - 1);
        setScanLog(prev => {
          if (!prev.includes(logs[logIndex])) return [...prev, logs[logIndex]];
          return prev;
        });
      }
    }, 400);
  };

  if (analysisState === 'entry') {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center">
        <div className="max-w-xl w-full bg-slate-900 rounded-[3rem] p-12 shadow-2xl border border-indigo-500/20 relative overflow-hidden">
          <div className="relative z-10 space-y-8">
            <div className="inline-flex p-5 rounded-3xl bg-indigo-600/10 border border-indigo-500/20 shadow-inner">
              <Cpu size={64} className="text-indigo-400 animate-pulse" />
            </div>
            <div className="space-y-4">
              <h2 className="text-3xl font-black text-white tracking-tight">Smart Analysis Mode</h2>
              <p className="text-indigo-200/70 text-lg leading-relaxed">Cross-reference behavioral patterns with financial history to identify critical risks.</p>
            </div>
            <button onClick={initiateScan} className="group relative w-full py-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl font-black text-lg uppercase tracking-widest transition-all shadow-xl active:scale-95">
              <span className="relative z-10 flex items-center justify-center gap-3">Initiate Smart Analysis<ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" /></span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (analysisState === 'scanning') {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-6">
        <div className="max-w-lg w-full space-y-12">
          <div className="relative h-2 bg-slate-200 rounded-full overflow-hidden shadow-inner">
            <div className="absolute top-0 left-0 h-full bg-indigo-600 transition-all duration-300" style={{ width: `${scanProgress}%` }}></div>
          </div>
          <div className="text-center space-y-4">
            <h3 className="text-4xl font-black text-slate-900">{scanProgress}%</h3>
            <p className="text-slate-500 font-bold uppercase tracking-[0.3em] text-sm animate-pulse">Running Analysis</p>
          </div>
          <div className="bg-slate-950 rounded-3xl p-8 font-mono text-sm border border-slate-800 shadow-2xl h-48 overflow-hidden">
            {scanLog.map((log, i) => (
              <div key={i} className="flex items-center gap-3 text-emerald-500/80 mb-2"><CheckCircle2 size={14} /><span>{log}</span></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-700">
      <div className="flex items-center justify-between gap-4">
        <div><h2 className="text-2xl font-bold text-slate-800">Smart Analysis Results</h2><p className="text-slate-500">Verified critical student profiles</p></div>
        <button onClick={() => setAnalysisState('entry')} className="flex items-center gap-3 px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-xl font-bold transition-colors"><Zap size={18} className="text-indigo-600" /><span>Rerun</span></button>
      </div>
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden p-8">
        {criticalStudents.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-slate-400">
            <BadgeInfo size={48} className="opacity-20 mb-6" />
            <p className="text-xl font-bold text-slate-700">No students matching risk criteria</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {criticalStudents.map((s) => (
              <div key={s.id} className="bg-slate-50 border border-slate-100 rounded-3xl p-7 transition-all hover:border-indigo-200 hover:shadow-xl group shadow-sm">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-16 h-16 rounded-2xl bg-slate-900 flex items-center justify-center text-white font-black text-2xl group-hover:bg-indigo-600 transition-colors">{s.name.charAt(0)}</div>
                  <div><h4 className="text-xl font-bold text-slate-800">{s.name}</h4><p className="text-xs font-bold text-slate-400 uppercase tracking-tighter">Roll: {s.roll} • {s.course}</p></div>
                </div>
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="bg-white p-4 rounded-2xl border border-slate-100"><p className="text-[10px] font-black uppercase tracking-widest text-rose-600 mb-1">Attendance</p><p className="text-2xl font-black text-slate-800">{s.attendanceRate.toFixed(1)}%</p></div>
                  <div className="bg-white p-4 rounded-2xl border border-slate-100"><p className="text-[10px] font-black uppercase tracking-widest text-amber-600 mb-1">Fee Status</p><p className="text-2xl font-black text-slate-800">OVERDUE</p></div>
                </div>
                <button className="w-full flex items-center justify-center gap-2 bg-slate-900 text-white py-3 rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-indigo-600 transition-colors shadow-md">Intervene<ArrowRight size={14} /></button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default SmartAnalysis;
