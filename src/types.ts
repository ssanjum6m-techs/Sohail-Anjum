export type Level = 'pp' | 'pr' | 'el' | 'sec' | 'admin' | 'report' | 'past';

export interface SubjectData {
  name: string;
  topic: string;
}

export interface ClassData {
  id: string;
  label: string;
  level: Level;
  coordinator: string;
  teacher: string;
  total: string;
  present: string;
  absent: string;
  subjects: SubjectData[];
  activities: string;
  homework: string;
  testResults: string;
  issues: string;
  remarks: string;
}

export interface AdminData {
  name: string;
  openTime: string;
  correspondenceIn: string;
  correspondenceOut: string;
  feeCollected: string;
  visitors: string;
  tasksCompleted: string;
  pendingMatters: string;
  remarks: string;
}

export interface StaffData {
  maid1: {
    name: string;
    attendance: string;
    areas: string;
    tasks: string;
    remarks: string;
  };
  maid2: {
    name: string;
    attendance: string;
    areas: string;
    tasks: string;
    remarks: string;
  };
  cleanlinessStatus: string;
  pendingTasks: string;
}

export interface GuardData {
  name: string;
  attendance: string;
  startTime: string;
  endTime: string;
  gateOpen: string;
  gateClose: string;
  visitors: string;
  status: string;
  incidents: string;
  remarks: string;
}

export interface ReportSettings {
  schoolName: string;
  principalName: string;
  submittedTo: string;
  preparedBy: string;
  recipientEmail: string;
  includePP: boolean;
  includePR: boolean;
  includeEL: boolean;
  includeSEC: boolean;
  includeAdmin: boolean;
}

export interface SavedReport {
  id: string;
  date: string;
  lang: 'en' | 'ur';
  content: string;
  timestamp: number;
  preview: string;
}

export interface AppState {
  date: string;
  classes: Record<string, ClassData>;
  admin: AdminData;
  staff: StaffData;
  guard: GuardData;
  settings: ReportSettings;
}
