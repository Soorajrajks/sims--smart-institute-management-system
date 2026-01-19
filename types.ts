
export interface Batch {
  id: string;
  name: string;
  yearOfJoining: string;
  yearOfPassing: string;
  courseFee: number;
  monthlyEmi: number;
}

export interface Student {
  id: string;
  name: string;
  roll: string;
  course: string;
  batchId?: string;
  joiningDate: string;
  parentName: string;
  parentContact: string;
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  date: string;
  status: 'Present' | 'Absent';
}

export interface FeeRecord {
  id: string;
  studentId: string;
  totalFee: number;
  paidFee: number;
  dueDate: string;
}

export interface AcademicRecord {
  id: string;
  studentId: string;
  month: string;
  assignmentCompletion: number;
  projectStatus: 'In Progress' | 'Completed' | 'Delayed';
  examScore: number;
  examName: string;
  examDate: string;
}

export interface Notification {
  id: string;
  studentName: string;
  message: string;
  date: string;
}
