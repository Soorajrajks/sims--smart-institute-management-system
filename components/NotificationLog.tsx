
import React from 'react';
import { Bell, Clock, Trash2 } from 'lucide-react';
import { Notification } from '../types';

interface NotificationLogProps {
  notifications: Notification[];
  onClear?: () => void;
}

const NotificationLog: React.FC<NotificationLogProps> = ({ notifications, onClear }) => {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Notifications</h2>
          <p className="text-slate-500">History of automated alerts and system messages</p>
        </div>
        {notifications.length > 0 && (
          <button 
            onClick={onClear}
            className="flex items-center gap-2 px-4 py-2 bg-rose-50 text-rose-600 hover:bg-rose-100 rounded-lg text-sm font-bold transition-all"
          >
            <Trash2 size={16} />
            Clear History
          </button>
        )}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="divide-y divide-slate-100">
          {notifications.length === 0 ? (
            <div className="py-20 text-center text-slate-400">
              <Bell size={48} className="mx-auto mb-4 opacity-20" />
              <p className="text-lg font-medium">No notifications sent yet</p>
              <p className="text-sm">Logged alerts will appear here</p>
            </div>
          ) : (
            notifications.slice().reverse().map((n) => (
              <div key={n.id} className="p-6 hover:bg-slate-50 transition-colors">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600 shrink-0">
                    <Bell size={24} />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-bold text-slate-800 text-lg">Alert: {n.studentName}</h4>
                      <div className="flex items-center gap-1.5 text-slate-400 text-sm font-medium">
                        <Clock size={14} />
                        {n.date}
                      </div>
                    </div>
                    <div className="bg-slate-100 p-4 rounded-xl border border-slate-200 text-slate-700 font-mono text-sm whitespace-pre-wrap leading-relaxed shadow-inner">
                      {n.message}
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default NotificationLog;
