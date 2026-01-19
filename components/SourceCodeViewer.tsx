
import React, { useState } from 'react';
import { Copy, Check, Terminal, FileCode, Download } from 'lucide-react';

const SourceCodeViewer: React.FC = () => {
  const [copied, setCopied] = useState(false);

  const pythonCode = `import sqlite3
import tkinter as tk
from tkinter import messagebox, ttk
from datetime import date, datetime
import time
import threading

# ================= DATABASE SETUP =================
def init_db():
    conn = sqlite3.connect("uims.db")
    cur = conn.cursor()
    
    # Batches Table
    cur.execute("""CREATE TABLE IF NOT EXISTS batches(
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT,
        joining_year TEXT,
        passing_year TEXT
    )""")

    # Students Table (updated with batch_id)
    cur.execute("""CREATE TABLE IF NOT EXISTS students(
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT,
        roll TEXT UNIQUE,
        course TEXT,
        batch_id INTEGER,
        parent_name TEXT,
        parent_contact TEXT,
        FOREIGN KEY(batch_id) REFERENCES batches(id)
    )""")

    # Attendance Table
    cur.execute("""CREATE TABLE IF NOT EXISTS attendance(
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        student_id INTEGER,
        day TEXT,
        status TEXT,
        FOREIGN KEY(student_id) REFERENCES students(id)
    )""")

    # Fees Table
    cur.execute("""CREATE TABLE IF NOT EXISTS fees(
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        student_id INTEGER,
        total_fee INTEGER,
        paid_fee INTEGER,
        due_date TEXT,
        FOREIGN KEY(student_id) REFERENCES students(id)
    )""")

    # Notifications Table
    cur.execute("""CREATE TABLE IF NOT EXISTS notifications(
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        student_name TEXT,
        message TEXT,
        date TEXT
    )""")
    conn.commit()
    return conn

conn = init_db()

# ================= LOGIC HELPER FUNCTIONS =================

def get_attendance_rate(student_id):
    cur = conn.cursor()
    cur.execute("SELECT COUNT(*) FROM attendance WHERE student_id=?", (student_id,))
    total = cur.fetchone()[0]
    if total == 0: return 100.0
    cur.execute("SELECT COUNT(*) FROM attendance WHERE student_id=? AND status='Present'", (student_id,))
    present = cur.fetchone()[0]
    return (present / total) * 100

def is_fee_overdue(student_id):
    cur = conn.cursor()
    cur.execute("SELECT total_fee, paid_fee, due_date FROM fees WHERE student_id=?", (student_id,))
    row = cur.fetchone()
    if not row: return False
    total, paid, due_date_str = row
    if paid >= total: return False
    try:
        due_date = datetime.strptime(due_date_str, "%Y-%m-%d").date()
        return date.today() > due_date
    except:
        return False

# ================= GUI COMPONENTS =================

class SmartUIMS:
    def __init__(self, root):
        self.root = root
        self.root.title("Smart UIMS - Python Enterprise")
        self.root.geometry("600x700")
        self.root.configure(bg="#f1f5f9")
        
        # Style
        style = ttk.Style()
        style.theme_use('clam')
        style.configure("TButton", font=("Inter", 10), padding=10)
        style.configure("Header.TLabel", font=("Inter", 18, "bold"), background="#f1f5f9", foreground="#1e1b4b")

        self.setup_main_menu()

    def setup_main_menu(self):
        header = ttk.Label(self.root, text="SMART UIMS DASHBOARD", style="Header.TLabel")
        header.pack(pady=30)

        btn_frame = ttk.Frame(self.root)
        btn_frame.pack(pady=10, padx=50, fill="x")

        actions = [
            ("Smart Analysis Mode", self.open_smart_analysis, "#4f46e5"),
            ("Manage Batches", self.open_batch_manager, None),
            ("Student Directory", self.open_student_manager, None),
            ("Mark Attendance", self.open_attendance_portal, None),
            ("Fee Management", self.open_fee_manager, None),
            ("Notification Logs", self.open_logs, None)
        ]

        for text, cmd, color in actions:
            btn = tk.Button(btn_frame, text=text, command=cmd, font=("Inter", 11, "bold"), 
                           bg=color if color else "#ffffff", 
                           fg="white" if color else "#334155",
                           relief="flat", bd=1, pady=10)
            btn.pack(pady=8, fill="x")

    def open_batch_manager(self):
        win = tk.Toplevel(self.root)
        win.title("Batch Management")
        win.geometry("400x500")

        tk.Label(win, text="Add New Batch", font=("Inter", 12, "bold")).pack(pady=10)
        
        tk.Label(win, text="Batch Name:").pack()
        name_ent = ttk.Entry(win)
        name_ent.pack()

        tk.Label(win, text="Joining Year:").pack()
        join_ent = ttk.Entry(win)
        join_ent.insert(0, str(date.today().year))
        join_ent.pack()

        tk.Label(win, text="Passing Year:").pack()
        pass_ent = ttk.Entry(win)
        pass_ent.insert(0, str(date.today().year + 4))
        pass_ent.pack()

        def save():
            cur = conn.cursor()
            cur.execute("INSERT INTO batches (name, joining_year, passing_year) VALUES (?,?,?)",
                        (name_ent.get(), join_ent.get(), pass_ent.get()))
            conn.commit()
            messagebox.showinfo("Success", "Batch Created")
            win.destroy()

        ttk.Button(win, text="Save Batch", command=save).pack(pady=20)

    def open_student_manager(self):
        win = tk.Toplevel(self.root)
        win.title("Student Directory")
        win.geometry("500x600")

        cur = conn.cursor()
        cur.execute("SELECT id, name FROM batches")
        batches = cur.fetchall()
        batch_map = {b[1]: b[0] for b in batches}

        tk.Label(win, text="Register New Student", font=("Inter", 12, "bold")).pack(pady=10)
        
        fields = ["Name", "Roll No", "Course", "Parent Name", "Parent Contact"]
        entries = {}
        for f in fields:
            tk.Label(win, text=f"{f}:").pack()
            ent = ttk.Entry(win)
            ent.pack()
            entries[f] = ent

        tk.Label(win, text="Select Batch:").pack()
        batch_cb = ttk.Combobox(win, values=list(batch_map.keys()))
        batch_cb.pack()

        def save():
            cur = conn.cursor()
            b_id = batch_map.get(batch_cb.get())
            try:
                cur.execute("""INSERT INTO students (name, roll, course, batch_id, parent_name, parent_contact)
                            VALUES (?,?,?,?,?,?)""",
                            (entries["Name"].get(), entries["Roll No"].get(), entries["Course"].get(),
                             b_id, entries["Parent Name"].get(), entries["Parent Contact"].get()))
                conn.commit()
                messagebox.showinfo("Success", "Student Registered")
                win.destroy()
            except sqlite3.IntegrityError:
                messagebox.showerror("Error", "Roll number must be unique")

        ttk.Button(win, text="Register", command=save).pack(pady=20)

    def open_smart_analysis(self):
        win = tk.Toplevel(self.root)
        win.title("Neural Scan - Smart Analysis")
        win.geometry("500x550")
        win.configure(bg="#0f172a")

        header = tk.Label(win, text="SMART ANALYSIS CORE", font=("Courier", 16, "bold"), fg="#818cf8", bg="#0f172a")
        header.pack(pady=20)

        log_box = tk.Text(win, bg="#020617", fg="#10b981", font=("Courier", 9), height=10)
        log_box.pack(padx=20, pady=10, fill="x")

        progress = ttk.Progressbar(win, orient="horizontal", length=400, mode="determinate")
        progress.pack(pady=20)

        def run_scan():
            logs = [
                "Establishing secure link to database...",
                "Querying attendance matrices...",
                "Correlating financial transaction history...",
                "Identifying behavioral patterns...",
                "Calculating composite risk factors...",
                "Neural Scan Complete."
            ]
            for i, l in enumerate(logs):
                log_box.insert(tk.END, f"> {l}\\n")
                log_box.see(tk.END)
                progress['value'] = (i + 1) * (100 / len(logs))
                win.update_idletasks()
                time.sleep(0.5)
            
            show_results()

        def show_results():
            results_frame = tk.Frame(win, bg="#0f172a")
            results_frame.pack(fill="both", expand=True, padx=20)
            
            tk.Label(results_frame, text="CRITICAL COMPOSITE RISKS DETECTED", fg="#f43f5e", bg="#0f172a", font=("Inter", 10, "bold")).pack(pady=10)

            cur = conn.cursor()
            cur.execute("SELECT id, name, roll FROM students")
            all_students = cur.fetchall()
            
            found = False
            for s_id, name, roll in all_students:
                rate = get_attendance_rate(s_id)
                overdue = is_fee_overdue(s_id)
                
                if rate < 75 and overdue:
                    found = True
                    card = tk.Frame(results_frame, bg="#1e293b", pady=5)
                    card.pack(fill="x", pady=2)
                    tk.Label(card, text=f"STUDENT: {name} ({roll})", fg="white", bg="#1e293b", font=("Inter", 9, "bold")).pack(side="left", padx=10)
                    tk.Label(card, text=f"ATT: {rate:.1f}% | FEE: OVERDUE", fg="#fbbf24", bg="#1e293b", font=("Inter", 8)).pack(side="right", padx=10)

            if not found:
                tk.Label(results_frame, text="NO CRITICAL RISKS IDENTIFIED", fg="#10b981", bg="#0f172a").pack(pady=20)

        threading.Thread(target=run_scan).start()

    def open_attendance_portal(self):
        win = tk.Toplevel(self.root)
        win.title("Attendance Portal")
        win.geometry("400x500")

        tk.Label(win, text="Mark Attendance", font=("Inter", 12, "bold")).pack(pady=10)
        
        cur = conn.cursor()
        cur.execute("SELECT id, name, roll FROM students")
        for s_id, name, roll in cur.fetchall():
            frame = ttk.Frame(win)
            frame.pack(fill="x", padx=20, pady=5)
            tk.Label(frame, text=f"{name} ({roll})", width=20, anchor="w").pack(side="left")
            
            def mark(sid=s_id, status="Present"):
                cur = conn.cursor()
                cur.execute("INSERT INTO attendance (student_id, day, status) VALUES (?,?,?)",
                            (sid, date.today().isoformat(), status))
                conn.commit()
                messagebox.showinfo("Marked", f"{status} recorded.")

            ttk.Button(frame, text="P", width=3, command=lambda sid=s_id: mark(sid, "Present")).pack(side="right", padx=2)
            ttk.Button(frame, text="A", width=3, command=lambda sid=s_id: mark(sid, "Absent")).pack(side="right")

    def open_fee_manager(self):
        win = tk.Toplevel(self.root)
        win.title("Fee Management")
        win.geometry("400x400")

        tk.Label(win, text="Update Fee Record", font=("Inter", 12, "bold")).pack(pady=10)
        
        tk.Label(win, text="Student Roll No:").pack()
        roll_ent = ttk.Entry(win)
        roll_ent.pack()

        tk.Label(win, text="Total Fee:").pack()
        total_ent = ttk.Entry(win)
        total_ent.pack()

        tk.Label(win, text="Paid Amount:").pack()
        paid_ent = ttk.Entry(win)
        paid_ent.pack()

        tk.Label(win, text="Due Date (YYYY-MM-DD):").pack()
        due_ent = ttk.Entry(win)
        due_ent.insert(0, date.today().isoformat())
        due_ent.pack()

        def update():
            cur = conn.cursor()
            cur.execute("SELECT id FROM students WHERE roll=?", (roll_ent.get(),))
            res = cur.fetchone()
            if res:
                s_id = res[0]
                cur.execute("DELETE FROM fees WHERE student_id=?", (s_id,))
                cur.execute("INSERT INTO fees (student_id, total_fee, paid_fee, due_date) VALUES (?,?,?,?)",
                            (s_id, total_ent.get(), paid_ent.get(), due_ent.get()))
                conn.commit()
                messagebox.showinfo("Success", "Fees updated")
                win.destroy()
            else:
                messagebox.showerror("Error", "Student not found")

        ttk.Button(win, text="Save Record", command=update).pack(pady=20)

    def open_logs(self):
        win = tk.Toplevel(self.root)
        win.title("System Logs")
        win.geometry("500x400")
        
        txt = tk.Text(win, font=("Consolas", 10))
        txt.pack(fill="both", expand=True)
        
        cur = conn.cursor()
        cur.execute("SELECT student_name, message, date FROM notifications ORDER BY id DESC")
        for row in cur.fetchall():
            txt.insert(tk.END, f"[{row[2]}] {row[0]}:\\n{row[1]}\\n{'-'*30}\\n")

if __name__ == "__main__":
    root = tk.Tk()
    app = SmartUIMS(root)
    root.mainloop()`;

  const handleCopy = () => {
    navigator.clipboard.writeText(pythonCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Python Source Code</h2>
          <p className="text-slate-500">The exact Tkinter and SQLite logic running behind the system</p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={handleCopy}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all shadow-sm ${copied ? 'bg-emerald-100 text-emerald-700' : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-50'}`}
          >
            {copied ? <Check size={16} /> : <Copy size={16} />}
            {copied ? 'Copied!' : 'Copy Source'}
          </button>
          <a 
            href={`data:text/plain;charset=utf-8,${encodeURIComponent(pythonCode)}`}
            download="main.py"
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200"
          >
            <Download size={16} />
            Download .py
          </a>
        </div>
      </div>

      <div className="bg-slate-900 rounded-2xl shadow-2xl overflow-hidden border border-slate-800">
        <div className="bg-slate-800 px-6 py-3 flex items-center justify-between border-b border-slate-700">
          <div className="flex items-center gap-4">
            <div className="flex gap-1.5">
              <div className="w-3 h-3 rounded-full bg-rose-500"></div>
              <div className="w-3 h-3 rounded-full bg-amber-500"></div>
              <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
            </div>
            <div className="h-4 w-px bg-slate-700 mx-1"></div>
            <div className="flex items-center gap-2 text-slate-400 text-xs font-mono">
              <FileCode size={14} />
              main.py
            </div>
          </div>
          <div className="flex items-center gap-2 text-[10px] font-black uppercase text-slate-500 tracking-widest">
            <Terminal size={12} />
            Python 3.x • SQLite3 • Tkinter
          </div>
        </div>
        
        <div className="p-6 overflow-auto max-h-[70vh] bg-[#0d1117]">
          <pre className="font-mono text-sm leading-relaxed text-slate-300 whitespace-pre">
            {pythonCode.split('\n').map((line, i) => {
              // Very basic visual syntax highlighting
              let styledLine = line;
              if (line.trim().startsWith('#')) {
                return <div key={i} className="text-slate-500 italic">{line}</div>;
              }
              
              const keywords = ['import', 'from', 'def', 'class', 'if', 'else', 'elif', 'for', 'while', 'return', 'try', 'except', 'with', 'as', 'None', 'True', 'False', 'lambda'];
              
              return (
                <div key={i} className="flex">
                  <span className="inline-block w-8 text-slate-600 text-right pr-4 select-none text-[10px]">{i + 1}</span>
                  <span dangerouslySetInnerHTML={{
                    __html: line
                      .replace(/"(.*?)"/g, '<span class="text-emerald-400">"$1"</span>')
                      .replace(/'(.*?)'/g, "<span class='text-emerald-400'>'$1'</span>")
                      .replace(/\\b(${keywords.join('|')})\\b/g, '<span class="text-indigo-400">$1</span>')
                      .replace(/\\b(self|root|conn|cur)\\b/g, '<span class="text-rose-400 italic">$1</span>')
                  }} />
                </div>
              );
            })}
          </pre>
        </div>
      </div>
    </div>
  );
};

export default SourceCodeViewer;
