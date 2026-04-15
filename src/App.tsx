/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  School, 
  Calendar, 
  Users, 
  Shield, 
  FileText, 
  History, 
  Save, 
  Mail, 
  Printer, 
  Copy, 
  ChevronRight,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Menu,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Level, 
  ClassData, 
  AdminData, 
  StaffData, 
  GuardData, 
  ReportSettings, 
  SavedReport,
  AppState 
} from './types';
import { 
  CLASSES_CONFIG, 
  LEVEL_TABS, 
  ADMIN_LABELS 
} from './constants';
import { generateReport } from './lib/gemini';

const INITIAL_STATE: AppState = {
  date: new Date().toISOString().split('T')[0],
  classes: CLASSES_CONFIG.reduce((acc, cl) => {
    acc[cl.id] = {
      ...cl,
      teacher: '',
      total: '',
      present: '',
      absent: '',
      subjects: cl.subjects.map(s => ({ name: s, topic: '' })),
      activities: '',
      homework: '',
      testResults: '',
      issues: '',
      remarks: ''
    };
    return acc;
  }, {} as Record<string, ClassData>),
  admin: {
    name: '',
    openTime: '',
    correspondenceIn: '',
    correspondenceOut: '',
    feeCollected: '',
    visitors: '',
    tasksCompleted: '',
    pendingMatters: '',
    remarks: ''
  },
  staff: {
    maid1: { name: '', attendance: 'Present', areas: '', tasks: '', remarks: '' },
    maid2: { name: '', attendance: 'Present', areas: '', tasks: '', remarks: '' },
    cleanlinessStatus: 'Excellent — all areas fully clean and tidy',
    pendingTasks: ''
  },
  guard: {
    name: '',
    attendance: 'Present',
    startTime: '',
    endTime: '',
    gateOpen: '',
    gateClose: '',
    visitors: '',
    status: 'All clear — no incidents reported',
    incidents: '',
    remarks: ''
  },
  settings: {
    schoolName: 'Ghazali School, Phalia',
    principalName: '',
    submittedTo: 'District Education Officer, Mandi Bahauddin',
    preparedBy: '',
    recipientEmail: '',
    includePP: true,
    includePR: true,
    includeEL: true,
    includeSEC: true,
    includeAdmin: true
  }
};

export default function App() {
  const [state, setState] = useState<AppState>(() => {
    const saved = localStorage.getItem('ghz-app-state');
    return saved ? JSON.parse(saved) : INITIAL_STATE;
  });

  const [activeLevel, setActiveLevel] = useState<Level>('pp');
  const [activeTab, setActiveTab] = useState<string>('pre1');
  const [generatedReport, setGeneratedReport] = useState<string>('');
  const [reportLang, setReportLang] = useState<'en' | 'ur'>('en');
  const [isGenerating, setIsGenerating] = useState(false);
  const [status, setStatus] = useState<string>('');
  const [savedReports, setSavedReports] = useState<SavedReport[]>(() => {
    const saved = localStorage.getItem('ghz-saved-reports');
    return saved ? JSON.parse(saved) : [];
  });
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem('ghz-app-state', JSON.stringify(state));
  }, [state]);

  useEffect(() => {
    localStorage.setItem('ghz-saved-reports', JSON.stringify(savedReports));
  }, [savedReports]);

  const handleClassChange = (classId: string, field: keyof ClassData, value: any) => {
    setState(prev => ({
      ...prev,
      classes: {
        ...prev.classes,
        [classId]: { ...prev.classes[classId], [field]: value }
      }
    }));
  };

  const handleSubjectChange = (classId: string, subjectIndex: number, topic: string) => {
    setState(prev => {
      const newSubjects = [...prev.classes[classId].subjects];
      newSubjects[subjectIndex] = { ...newSubjects[subjectIndex], topic };
      return {
        ...prev,
        classes: {
          ...prev.classes,
          [classId]: { ...prev.classes[classId], subjects: newSubjects }
        }
      };
    });
  };

  const handleAdminChange = (field: keyof AdminData, value: string) => {
    setState(prev => ({ ...prev, admin: { ...prev.admin, [field]: value } }));
  };

  const handleStaffChange = (path: string, value: string) => {
    setState(prev => {
      const newState = { ...prev };
      if (path.includes('.')) {
        const [obj, field] = path.split('.');
        (newState.staff as any)[obj][field] = value;
      } else {
        (newState.staff as any)[path] = value;
      }
      return newState;
    });
  };

  const handleGuardChange = (field: keyof GuardData, value: string) => {
    setState(prev => ({ ...prev, guard: { ...prev.guard, [field]: value } }));
  };

  const handleSettingsChange = (field: keyof ReportSettings, value: any) => {
    setState(prev => ({ ...prev, settings: { ...prev.settings, [field]: value } }));
  };

  const collectRawData = () => {
    let d = `School: ${state.settings.schoolName}\nDate: ${state.date}\n\n`;
    
    const levels = [
      { key: 'pp', label: 'PRE-PRIMARY SECTION', ids: LEVEL_TABS.pp, include: state.settings.includePP },
      { key: 'pr', label: 'PRIMARY SECTION', ids: LEVEL_TABS.pr, include: state.settings.includePR },
      { key: 'el', label: 'ELEMENTARY SECTION', ids: LEVEL_TABS.el, include: state.settings.includeEL },
      { key: 'sec', label: 'SECONDARY SECTION', ids: LEVEL_TABS.sec, include: state.settings.includeSEC }
    ];

    levels.forEach(lv => {
      if (!lv.include) return;
      d += `\n===== ${lv.label} =====\n`;
      lv.ids.forEach(cid => {
        const cl = state.classes[cid];
        const topics = cl.subjects.map(s => `  * ${s.name}: ${s.topic || 'Not taught'}`).join('\n');
        d += `\n${cl.label}:\nTeacher: ${cl.teacher || 'N/A'} | Enrolled: ${cl.total || '?'} | Present: ${cl.present || '?'} | Absent: ${cl.absent || '?'}\nTopics:\n${topics}\n`;
        if (cl.activities) d += `Activities: ${cl.activities}\n`;
        if (cl.homework) d += `Homework: ${cl.homework}\n`;
        if (cl.testResults) d += `Test Results: ${cl.testResults}\n`;
        if (cl.issues) d += `Issues: ${cl.issues}\n`;
        if (cl.remarks) d += `Remarks: ${cl.remarks}\n`;
      });
    });

    if (state.settings.includeAdmin) {
      d += `\n===== ADMIN OFFICE =====\nOfficer: ${state.admin.name || 'N/A'} | Opened: ${state.admin.openTime || 'N/A'}\nReceived: ${state.admin.correspondenceIn || 'None'}\nDispatched: ${state.admin.correspondenceOut || 'None'}\nFee Collected: ${state.admin.feeCollected || 'N/A'}\nVisitors: ${state.admin.visitors || 'None'}\nTasks Done: ${state.admin.tasksCompleted || 'Routine tasks'}\nPending: ${state.admin.pendingMatters || 'None'}\n`;
      d += `\n===== SUPPORT STAFF =====\nMaid 1: ${state.staff.maid1.name || 'N/A'} (${state.staff.maid1.attendance}) | Areas: ${state.staff.maid1.areas || 'N/A'} | Tasks: ${state.staff.maid1.tasks || 'N/A'}\nMaid 2: ${state.staff.maid2.name || 'N/A'} (${state.staff.maid2.attendance}) | Areas: ${state.staff.maid2.areas || 'N/A'} | Tasks: ${state.staff.maid2.tasks || 'N/A'}\nCleanliness: ${state.staff.cleanlinessStatus}\nPending: ${state.staff.pendingTasks || 'None'}\n`;
      d += `\n===== GUARD & SECURITY =====\nGuard: ${state.guard.name || 'N/A'} (${state.guard.attendance}) | Duty: ${state.guard.startTime || '?'}-${state.guard.endTime || '?'} | Gate: ${state.guard.gateOpen || '?'}-${state.guard.gateClose || '?'}\nVisitors: ${state.guard.visitors || 'None'}\nSecurity Status: ${state.guard.status}\n${state.guard.incidents ? `Incidents: ${state.guard.incidents}\n` : ''}`;
    }
    return d;
  };

  const handleGenerate = async (lang: 'en' | 'ur') => {
    setIsGenerating(true);
    setReportLang(lang);
    setStatus('Preparing data...');
    
    const raw = collectRawData();
    const prompt = lang === 'en' 
      ? `You are a school administrative assistant in Pakistan. Write a complete, formal Daily School Report.\n\nSchool: ${state.settings.schoolName}\nLocation: Phalia, District Mandi Bahauddin, Punjab, Pakistan\nPrincipal: ${state.settings.principalName}\nDate: ${state.date}\nSubmitted To: ${state.settings.submittedTo}\nPrepared By: ${state.settings.preparedBy}\n\nDAILY DATA:\n${raw}\n\nWrite a well-structured formal report with these sections:\n1. REPORT HEADER — school name, full location, date, To, From, Subject\n2. ACADEMIC REPORT — for each class: teacher, attendance, subjects taught, activities, homework\n3. ADMINISTRATIVE OFFICE REPORT\n4. SUPPORT STAFF & CLEANLINESS REPORT\n5. SECURITY & GUARD REPORT\n6. OVERALL DAILY ASSESSMENT\n7. ISSUES & RECOMMENDATIONS (if any)\n8. SIGNATURE BLOCK — Prepared by: ${state.settings.preparedBy} | Verified by: ${state.settings.principalName}\n\nUse formal Pakistani school administrative English.`
      : `آپ پاکستان کے ایک اسکول کے سرکاری انتظامی معاون ہیں۔ غزالی اسکول کی روزانہ رپورٹ اردو میں لکھیں۔\n\nاسکول: ${state.settings.schoolName}\nمقام: پھالیہ، ضلع منڈی بہاؤالدین، پنجاب، پاکستان\nپرنسپل: ${state.settings.principalName}\nتاریخ: ${state.date}\nارسال بہ: ${state.settings.submittedTo}\nتیار کردہ: ${state.settings.preparedBy}\n\nروزانہ ڈیٹا:\n${raw}\n\nرپورٹ کے حصے:\n۱۔ رپورٹ ہیڈر\n۲۔ تعلیمی رپورٹ — ہر کلاس کی تفصیل\n۳۔ دفتری رپورٹ\n۴۔ صفائی اور معاون عملہ کی رپورٹ\n۵۔ گارڈ اور سیکیورٹی رپورٹ\n۶۔ دن کا مجموعی جائزہ\n۷۔ تجاویز و سفارشات\n۸۔ دستخط — ${state.settings.preparedBy} اور ${state.settings.principalName}\n\nپیشہ ورانہ سرکاری اردو میں لکھیں۔`;

    try {
      setStatus('AI is writing your report...');
      const result = await generateReport(prompt);
      setGeneratedReport(result);
      setStatus('Success! Report generated.');
    } catch (error) {
      setStatus('Error generating report. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const saveReport = () => {
    if (!generatedReport) return;
    const newReport: SavedReport = {
      id: Date.now().toString(),
      date: state.date,
      lang: reportLang,
      content: generatedReport,
      timestamp: Date.now(),
      preview: generatedReport.substring(0, 100) + '...'
    };
    setSavedReports(prev => [newReport, ...prev]);
    setStatus('Report saved successfully!');
  };

  const deleteReport = (id: string) => {
    setSavedReports(prev => prev.filter(r => r.id !== id));
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedReport);
    setStatus('Copied to clipboard!');
  };

  const switchLevel = (level: Level) => {
    setActiveLevel(level);
    const tabs = LEVEL_TABS[level];
    if (tabs && tabs.length > 0) {
      setActiveTab(tabs[0]);
    } else {
      setActiveTab(level);
    }
    setIsSidebarOpen(false);
  };

  const renderClassForm = (classId: string) => {
    const cl = state.classes[classId];
    return (
      <div className="space-y-6">
        <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded-r-lg">
          <p className="text-sm font-semibold text-blue-800">{cl.coordinator}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Teacher Name</label>
            <input 
              type="text" 
              value={cl.teacher} 
              onChange={e => handleClassChange(classId, 'teacher', e.target.value)}
              placeholder="e.g. Miss Ayesha Naz"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Enrolled</label>
            <input 
              type="number" 
              value={cl.total} 
              onChange={e => handleClassChange(classId, 'total', e.target.value)}
              placeholder="30"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Present</label>
            <input 
              type="number" 
              value={cl.present} 
              onChange={e => handleClassChange(classId, 'present', e.target.value)}
              placeholder="27"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Absent</label>
            <input 
              type="number" 
              value={cl.absent} 
              onChange={e => handleClassChange(classId, 'absent', e.target.value)}
              placeholder="3"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
            />
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-slate-700 uppercase tracking-widest border-b pb-2">Subjects & Topics</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {cl.subjects.map((s, idx) => (
              <div key={s.name} className="flex items-center gap-3 p-2 bg-slate-50 rounded-lg border border-slate-100">
                <span className="text-xs font-semibold text-slate-600 w-24 shrink-0">{s.name}</span>
                <input 
                  type="text" 
                  value={s.topic} 
                  onChange={e => handleSubjectChange(classId, idx, e.target.value)}
                  placeholder="Topic taught today"
                  className="flex-1 px-3 py-1.5 bg-white border border-slate-200 rounded-md text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Activities / Events</label>
              <textarea 
                value={cl.activities} 
                onChange={e => handleClassChange(classId, 'activities', e.target.value)}
                placeholder="Quiz, group work, project..."
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg h-24 resize-none focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Homework Assigned</label>
              <textarea 
                value={cl.homework} 
                onChange={e => handleClassChange(classId, 'homework', e.target.value)}
                placeholder="Exercises, worksheets..."
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg h-24 resize-none focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
          </div>
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Test / Exam Results</label>
              <textarea 
                value={cl.testResults} 
                onChange={e => handleClassChange(classId, 'testResults', e.target.value)}
                placeholder="Class test averages, grades..."
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg h-24 resize-none focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Remarks / Issues</label>
              <textarea 
                value={cl.remarks} 
                onChange={e => handleClassChange(classId, 'remarks', e.target.value)}
                placeholder="Additional comments..."
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg h-24 resize-none focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderAdminForm = () => (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-6">
        <h3 className="text-sm font-bold text-slate-700 uppercase tracking-widest border-b pb-2">Office Operations</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Admin Officer Name</label>
            <input 
              type="text" 
              value={state.admin.name} 
              onChange={e => handleAdminChange('name', e.target.value)}
              placeholder="e.g. Miss Rabia Khalid"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Office Opened At</label>
            <input 
              type="time" 
              value={state.admin.openTime} 
              onChange={e => handleAdminChange('openTime', e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Correspondence Received</label>
            <textarea 
              value={state.admin.correspondenceIn} 
              onChange={e => handleAdminChange('correspondenceIn', e.target.value)}
              placeholder="Letters, circulars..."
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg h-24 resize-none focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Correspondence Sent</label>
            <textarea 
              value={state.admin.correspondenceOut} 
              onChange={e => handleAdminChange('correspondenceOut', e.target.value)}
              placeholder="Notices, letters dispatched..."
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg h-24 resize-none focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
        </div>
        <div className="space-y-1">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Fee Collection / Visitors</label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input 
              type="text" 
              value={state.admin.feeCollected} 
              onChange={e => handleAdminChange('feeCollected', e.target.value)}
              placeholder="Fee details..."
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            />
            <input 
              type="text" 
              value={state.admin.visitors} 
              onChange={e => handleAdminChange('visitors', e.target.value)}
              placeholder="Visitor log..."
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
        </div>
      </div>
    </div>
  );

  const renderStaffForm = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {[1, 2].map(num => {
          const maidKey = `maid${num}` as 'maid1' | 'maid2';
          const maid = state.staff[maidKey];
          return (
            <div key={maidKey} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
              <h3 className="text-sm font-bold text-slate-700 uppercase tracking-widest border-b pb-2">Maid {num} Report</h3>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Name</label>
                <input 
                  type="text" 
                  value={maid.name} 
                  onChange={e => handleStaffChange(`${maidKey}.name`, e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Attendance</label>
                <select 
                  value={maid.attendance} 
                  onChange={e => handleStaffChange(`${maidKey}.attendance`, e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                >
                  <option>Present</option>
                  <option>Absent</option>
                  <option>Late Arrival</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Areas Cleaned</label>
                <textarea 
                  value={maid.areas} 
                  onChange={e => handleStaffChange(`${maidKey}.areas`, e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg h-20 resize-none focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
            </div>
          );
        })}
      </div>
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-slate-700 uppercase tracking-widest border-b pb-2">Overall Cleanliness</h3>
        <select 
          value={state.staff.cleanlinessStatus} 
          onChange={e => handleStaffChange('cleanlinessStatus', e.target.value)}
          className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
        >
          <option>Excellent — all areas fully clean and tidy</option>
          <option>Good — most areas clean, minor issues noted</option>
          <option>Satisfactory — adequate cleanliness maintained</option>
          <option>Needs Improvement — several areas require attention</option>
        </select>
      </div>
    </div>
  );

  const renderGuardForm = () => (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-6">
        <h3 className="text-sm font-bold text-slate-700 uppercase tracking-widest border-b pb-2">Security Log</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Guard Name</label>
            <input 
              type="text" 
              value={state.guard.name} 
              onChange={e => handleGuardChange('name', e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Attendance</label>
            <select 
              value={state.guard.attendance} 
              onChange={e => handleGuardChange('attendance', e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            >
              <option>Present</option>
              <option>Absent</option>
              <option>Late Arrival</option>
            </select>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Duty Start</label>
            <input type="time" value={state.guard.startTime} onChange={e => handleGuardChange('startTime', e.target.value)} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Duty End</label>
            <input type="time" value={state.guard.endTime} onChange={e => handleGuardChange('endTime', e.target.value)} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Gate Open</label>
            <input type="time" value={state.guard.gateOpen} onChange={e => handleGuardChange('gateOpen', e.target.value)} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Gate Close</label>
            <input type="time" value={state.guard.gateClose} onChange={e => handleGuardChange('gateClose', e.target.value)} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
          </div>
        </div>
        <div className="space-y-1">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Visitors Log</label>
          <textarea 
            value={state.guard.visitors} 
            onChange={e => handleGuardChange('visitors', e.target.value)}
            placeholder="Name / Purpose / Time..."
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg h-24 resize-none focus:ring-2 focus:ring-blue-500 outline-none"
          />
        </div>
      </div>
    </div>
  );

  const renderReportGenerator = () => (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-6">
        <h3 className="text-sm font-bold text-slate-700 uppercase tracking-widest border-b pb-2">Report Configuration</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Principal Name</label>
            <input 
              type="text" 
              value={state.settings.principalName} 
              onChange={e => handleSettingsChange('principalName', e.target.value)}
              placeholder="e.g. Miss Zainab Hussain"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Prepared By</label>
            <input 
              type="text" 
              value={state.settings.preparedBy} 
              onChange={e => handleSettingsChange('preparedBy', e.target.value)}
              placeholder="Your name and title"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
        </div>
        <div className="space-y-1">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Include Sections</label>
          <div className="flex flex-wrap gap-4 pt-2">
            {['PP', 'PR', 'EL', 'SEC', 'Admin'].map(lv => (
              <label key={lv} className="flex items-center gap-2 cursor-pointer group">
                <input 
                  type="checkbox" 
                  checked={(state.settings as any)[`include${lv}`]} 
                  onChange={e => handleSettingsChange(`include${lv}` as keyof ReportSettings, e.target.checked)}
                  className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-sm text-slate-600 group-hover:text-slate-900 transition-colors">{lv} Section</span>
              </label>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <button 
          onClick={() => handleGenerate('en')}
          disabled={isGenerating}
          className="flex-1 min-w-[200px] bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-xl shadow-lg shadow-blue-200 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {isGenerating && reportLang === 'en' ? <Loader2 className="animate-spin" /> : <FileText size={20} />}
          Generate in English
        </button>
        <button 
          onClick={() => handleGenerate('ur')}
          disabled={isGenerating}
          className="flex-1 min-w-[200px] bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 px-6 rounded-xl shadow-lg shadow-emerald-200 transition-all flex items-center justify-center gap-2 disabled:opacity-50 font-urdu text-lg"
        >
          {isGenerating && reportLang === 'ur' ? <Loader2 className="animate-spin" /> : <FileText size={20} />}
          اردو میں بنائیں
        </button>
      </div>

      {status && (
        <div className={`p-4 rounded-lg flex items-center gap-3 ${status.includes('Error') ? 'bg-red-50 text-red-700 border border-red-100' : 'bg-blue-50 text-blue-700 border border-blue-100'}`}>
          {status.includes('Error') ? <AlertCircle size={18} /> : <CheckCircle2 size={18} />}
          <p className="text-sm font-medium">{status}</p>
        </div>
      )}

      {generatedReport && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-8 rounded-2xl border border-slate-200 shadow-xl space-y-6"
        >
          <div className="flex items-center justify-between border-b pb-4">
            <h3 className="font-bold text-slate-800 uppercase tracking-widest">Report Preview</h3>
            <div className="flex gap-2">
              <button onClick={saveReport} className="p-2 hover:bg-slate-100 rounded-lg text-slate-600 transition-colors" title="Save"><Save size={20} /></button>
              <button onClick={copyToClipboard} className="p-2 hover:bg-slate-100 rounded-lg text-slate-600 transition-colors" title="Copy"><Copy size={20} /></button>
              <button onClick={() => window.print()} className="p-2 hover:bg-slate-100 rounded-lg text-slate-600 transition-colors" title="Print"><Printer size={20} /></button>
            </div>
          </div>
          <div className={`whitespace-pre-wrap text-slate-800 leading-relaxed ${reportLang === 'ur' ? 'rtl' : ''}`}>
            {generatedReport}
          </div>
        </motion.div>
      )}
    </div>
  );

  const renderPastReports = () => (
    <div className="space-y-4">
      {savedReports.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-slate-300">
          <History size={48} className="mx-auto text-slate-300 mb-4" />
          <p className="text-slate-500 font-medium">No saved reports yet.</p>
        </div>
      ) : (
        savedReports.map(report => (
          <div key={report.id} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow group">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <span className="font-bold text-slate-800">{report.date}</span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-tighter ${report.lang === 'ur' ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-100 text-blue-700'}`}>
                  {report.lang === 'ur' ? 'اردو' : 'English'}
                </span>
              </div>
              <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={() => deleteReport(report.id)} className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors">
                  <X size={16} />
                </button>
              </div>
            </div>
            <p className="text-sm text-slate-500 line-clamp-2 mb-4">{report.preview}</p>
            <button 
              onClick={() => {
                setGeneratedReport(report.content);
                setReportLang(report.lang);
                setActiveLevel('report');
                setActiveTab('report');
              }}
              className="text-xs font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1"
            >
              View Full Report <ChevronRight size={14} />
            </button>
          </div>
        ))
      )}
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      {/* Header */}
      <header className="bg-slate-900 text-white sticky top-0 z-50 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <button 
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                className="lg:hidden p-2 hover:bg-slate-800 rounded-lg transition-colors"
              >
                <Menu size={24} />
              </button>
              <div className="flex items-center gap-2">
                <div className="bg-blue-600 p-1.5 rounded-lg">
                  <School size={20} className="text-white" />
                </div>
                <h1 className="text-lg font-bold tracking-tight">
                  <span className="text-blue-400">Ghazali</span> School Report
                </h1>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="hidden sm:flex items-center gap-2 bg-slate-800 px-3 py-1.5 rounded-full border border-slate-700">
                <Calendar size={14} className="text-slate-400" />
                <input 
                  type="date" 
                  value={state.date} 
                  onChange={e => setState(prev => ({ ...prev, date: e.target.value }))}
                  className="bg-transparent text-xs font-medium outline-none text-slate-200"
                />
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="flex-1 flex max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 gap-8">
        {/* Sidebar Navigation */}
        <aside className={`
          fixed inset-0 z-40 lg:relative lg:z-0 lg:block w-64 shrink-0
          ${isSidebarOpen ? 'block' : 'hidden'}
        `}>
          <div className="h-full bg-white lg:bg-transparent rounded-2xl lg:rounded-none border lg:border-none border-slate-200 p-6 lg:p-0 shadow-xl lg:shadow-none space-y-8">
            <div className="flex items-center justify-between lg:hidden mb-6">
              <span className="font-bold text-slate-800">Menu</span>
              <button onClick={() => setIsSidebarOpen(false)} className="p-2 hover:bg-slate-100 rounded-lg"><X size={20} /></button>
            </div>
            
            <nav className="space-y-1">
              {[
                { id: 'pp', label: 'Pre-Primary', icon: <Users size={18} /> },
                { id: 'pr', label: 'Primary', icon: <Users size={18} /> },
                { id: 'el', label: 'Elementary', icon: <Users size={18} /> },
                { id: 'sec', label: 'Secondary', icon: <Users size={18} /> },
                { id: 'admin', label: 'Admin & Staff', icon: <Shield size={18} /> },
                { id: 'report', label: 'Generate', icon: <FileText size={18} /> },
                { id: 'past', label: 'Saved Reports', icon: <History size={18} /> },
              ].map(item => (
                <button
                  key={item.id}
                  onClick={() => switchLevel(item.id as Level)}
                  className={`
                    w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all
                    ${activeLevel === item.id 
                      ? 'bg-blue-600 text-white shadow-md shadow-blue-100' 
                      : 'text-slate-500 hover:bg-white hover:text-blue-600 hover:shadow-sm'}
                  `}
                >
                  {item.icon}
                  {item.label}
                </button>
              ))}
            </nav>

            <div className="pt-8 border-t border-slate-200">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4 px-4">Location</p>
              <div className="px-4 space-y-2">
                <p className="text-xs text-slate-600 font-medium">Phalia, Mandi Bahauddin</p>
                <p className="text-xs text-slate-400">Punjab, Pakistan</p>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 min-w-0 space-y-8">
          {/* Section Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide">
            {LEVEL_TABS[activeLevel].map(tabId => (
              <button
                key={tabId}
                onClick={() => setActiveTab(tabId)}
                className={`
                  px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all
                  ${activeTab === tabId 
                    ? 'bg-white text-blue-600 shadow-sm border border-blue-100 ring-2 ring-blue-500/10' 
                    : 'text-slate-500 hover:text-slate-800'}
                `}
              >
                {ADMIN_LABELS[tabId] || CLASSES_CONFIG.find(c => c.id === tabId)?.label}
              </button>
            ))}
          </div>

          {/* Dynamic Forms */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
            >
              {activeLevel === 'pp' || activeLevel === 'pr' || activeLevel === 'el' || activeLevel === 'sec' 
                ? renderClassForm(activeTab)
                : activeTab === 'admin' ? renderAdminForm()
                : activeTab === 'staff' ? renderStaffForm()
                : activeTab === 'guard' ? renderGuardForm()
                : activeTab === 'report' ? renderReportGenerator()
                : renderPastReports()
              }
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-8 mt-auto">
        <div className="max-w-7xl mx-auto px-4 text-center space-y-2">
          <p className="text-sm font-bold text-slate-800">Ghazali School System</p>
          <p className="text-xs text-slate-400">© 2026 Daily Reporting System. Powered by Gemini AI.</p>
        </div>
      </footer>
    </div>
  );
}
