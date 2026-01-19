
import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Users, 
  CheckSquare, 
  CreditCard, 
  Bell, 
  AlertTriangle,
  Layers,
  SearchCode,
  LogOut,
  Menu,
  X,
  FileText
} from 'lucide-react';
import { Student, AttendanceRecord, FeeRecord, Notification, Batch, AcademicRecord } from './types';
import Dashboard from './components/Dashboard';
import StudentManager from './components/StudentManager';
import AttendanceTracker from './components/AttendanceTracker';
import FeeManager from './components/FeeManager';
import Reports from './components/Reports';
import NotificationLog from './components/NotificationLog';
import BatchManager from './components/BatchManager';
import SmartAnalysis from './components/SmartAnalysis';
import MonthlyReports from './components/MonthlyReports';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const [students, setStudents] = useState<Student[]>(() => {
    const saved = localStorage.getItem('uims_students');
    return saved ? JSON.parse(saved) : [];
  });

  const [batches, setBatches] = useState<Batch[]>(() => {
    const saved = localStorage.getItem('uims_batches');
    return saved ? JSON.parse(saved) : [];
  });

  const [attendance, setAttendance] = useState<AttendanceRecord[]>(() => {
    const saved = localStorage.getItem('uims_attendance');
    return saved ? JSON.parse(saved) : [];
  });

  const [fees, setFees] = useState<FeeRecord[]>(() => {
    const saved = localStorage.getItem('uims_fees');
    return saved ? JSON.parse(saved) : [];
  });

  const [academicRecords, setAcademicRecords] = useState<AcademicRecord[]>(() => {
    const saved = localStorage.getItem('uims_academic');
    return saved ? JSON.parse(saved) : [];
  });

  const [notifications, setNotifications] = useState<Notification[]>(() => {
    const saved = localStorage.getItem('uims_notifications');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('uims_students', JSON.stringify(students));
  }, [students]);

  useEffect(() => {
    localStorage.setItem('uims_batches', JSON.stringify(batches));
  }, [batches]);

  useEffect(() => {
    localStorage.setItem('uims_attendance', JSON.stringify(attendance));
  }, [attendance]);

  useEffect(() => {
    localStorage.setItem('uims_fees', JSON.stringify(fees));
  }, [fees]);

  useEffect(() => {
    localStorage.setItem('uims_academic', JSON.stringify(academicRecords));
  }, [academicRecords]);

  useEffect(() => {
    localStorage.setItem('uims_notifications', JSON.stringify(notifications));
  }, [notifications]);

  const clearNotifications = () => {
    if (confirm("Are you sure you want to clear all notification history?")) {
      setNotifications([]);
    }
  };

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'analysis', label: 'Smart Analysis', icon: SearchCode },
    { id: 'batches', label: 'Batches', icon: Layers },
    { id: 'students', label: 'Students', icon: Users },
    { id: 'attendance', label: 'Attendance', icon: CheckSquare },
    { id: 'finance', label: 'Finance', icon: CreditCard },
    { id: 'academic', label: 'Monthly Reports', icon: FileText },
    { id: 'reports', label: 'Alert Center', icon: AlertTriangle },
    { id: 'notifications', label: 'Notifications', icon: Bell },
  ];

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-indigo-900 text-white transform transition-transform duration-300 ease-in-out md:relative md:translate-x-0 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex flex-col h-full">
          <div className="p-6">
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <span className="bg-indigo-500 p-1 rounded-lg">SM</span>
              Smart UIMS
            </h1>
          </div>
          <nav className="flex-1 px-4 space-y-1 mt-4 overflow-y-auto">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  if (window.innerWidth < 768) setIsSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${activeTab === item.id ? 'bg-indigo-700 text-white shadow-lg' : 'text-indigo-200 hover:bg-indigo-800 hover:text-white'}`}
              >
                <item.icon size={18} />
                <span className="font-medium text-sm">{item.label}</span>
              </button>
            ))}
          </nav>
          <div className="p-4 mt-auto border-t border-indigo-800">
            <button className="w-full flex items-center gap-3 px-4 py-3 text-indigo-200 hover:bg-red-500/10 hover:text-red-400 rounded-lg transition-colors">
              <LogOut size={20} />
              <span className="font-medium">Sign Out</span>
            </button>
          </div>
        </div>
      </aside>

      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="h-16 flex items-center justify-between px-6 bg-white border-b border-slate-200 sticky top-0 z-40">
          <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2 hover:bg-slate-100 rounded-lg text-slate-500">
            {isSidebarOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-semibold text-slate-700 leading-tight">Admin User</p>
              <p className="text-xs text-slate-500">Super Administrator</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-indigo-100 border border-indigo-200 flex items-center justify-center text-indigo-700 font-bold">AD</div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-6">
          <div className="max-w-6xl mx-auto space-y-6">
            {activeTab === 'dashboard' && <Dashboard students={students} attendance={attendance} fees={fees} onNavigateToAnalysis={() => setActiveTab('analysis')} />}
            {activeTab === 'analysis' && <SmartAnalysis students={students} attendance={attendance} fees={fees} />}
            {activeTab === 'batches' && <BatchManager batches={batches} setBatches={setBatches} />}
            {activeTab === 'students' && <StudentManager students={students} setStudents={setStudents} batches={batches} attendance={attendance} fees={fees} />}
            {activeTab === 'attendance' && <AttendanceTracker students={students} attendance={attendance} setAttendance={setAttendance} batches={batches} />}
            {activeTab === 'finance' && <FeeManager students={students} fees={fees} setFees={setFees} batches={batches} />}
            {activeTab === 'academic' && <MonthlyReports students={students} academicRecords={academicRecords} setAcademicRecords={setAcademicRecords} batches={batches} />}
            {activeTab === 'reports' && <Reports students={students} attendance={attendance} fees={fees} notifications={notifications} setNotifications={setNotifications} />}
            {activeTab === 'notifications' && <NotificationLog notifications={notifications} onClear={clearNotifications} />}
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
