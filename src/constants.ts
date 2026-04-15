import { Level } from "./types";

export const PP_SUBJECTS = ['English', 'Urdu', 'Mathematics', 'General Knowledge', 'Art & Craft', 'Physical Education'];
export const PR_SUBJECTS = ['English', 'Urdu', 'Mathematics', 'Science', 'Islamiat', 'Social Studies', 'Art & Craft', 'P.E.', 'Computer'];
export const EL_SUBJECTS = ['English', 'Urdu', 'Mathematics', 'Science', 'Islamiat', 'Social Studies', 'Pakistan Studies', 'Computer', 'Punjabi', 'Art & Craft'];
export const SEC_SUBJECTS = ['English', 'Urdu', 'Mathematics', 'Physics', 'Chemistry', 'Biology', 'Pakistan Studies', 'Islamiat', 'Computer Science', 'Elective Subject'];

export const CLASSES_CONFIG = [
  { id: 'pre1', label: 'Pre 1', level: 'pp' as Level, coordinator: 'Pre-Primary Coordinator — Miss Samina Iftikhar', subjects: PP_SUBJECTS },
  { id: 'pre2', label: 'Pre 2', level: 'pp' as Level, coordinator: 'Pre-Primary Coordinator — Miss Samina Iftikhar', subjects: PP_SUBJECTS },
  { id: 'pre3', label: 'Pre 3', level: 'pp' as Level, coordinator: 'Pre-Primary Coordinator — Miss Samina Iftikhar', subjects: PP_SUBJECTS },
  { id: 'g1', label: 'Grade 1', level: 'pr' as Level, coordinator: 'Primary Coordinator — Miss Kokab Hashmi', subjects: PR_SUBJECTS },
  { id: 'g2', label: 'Grade 2', level: 'pr' as Level, coordinator: 'Primary Coordinator — Miss Kokab Hashmi', subjects: PR_SUBJECTS },
  { id: 'g3', label: 'Grade 3', level: 'pr' as Level, coordinator: 'Primary Coordinator — Miss Kokab Hashmi', subjects: PR_SUBJECTS },
  { id: 'g4', label: 'Grade 4', level: 'pr' as Level, coordinator: 'Primary Coordinator — Miss Kokab Hashmi', subjects: PR_SUBJECTS },
  { id: 'g5', label: 'Grade 5', level: 'pr' as Level, coordinator: 'Primary Coordinator — Miss Kokab Hashmi', subjects: PR_SUBJECTS },
  { id: 'g6', label: 'Grade 6', level: 'el' as Level, coordinator: 'Elementary Coordinator', subjects: EL_SUBJECTS },
  { id: 'g7', label: 'Grade 7', level: 'el' as Level, coordinator: 'Elementary Coordinator', subjects: EL_SUBJECTS },
  { id: 'g8', label: 'Grade 8', level: 'el' as Level, coordinator: 'Elementary Coordinator', subjects: EL_SUBJECTS },
  { id: 'g9', label: 'Grade 9', level: 'sec' as Level, coordinator: 'Secondary Coordinator', subjects: SEC_SUBJECTS },
  { id: 'g10', label: 'Grade 10', level: 'sec' as Level, coordinator: 'Secondary Coordinator', subjects: SEC_SUBJECTS }
];

export const LEVEL_TABS: Record<Level, string[]> = {
  pp: ['pre1', 'pre2', 'pre3'],
  pr: ['g1', 'g2', 'g3', 'g4', 'g5'],
  el: ['g6', 'g7', 'g8'],
  sec: ['g9', 'g10'],
  admin: ['admin', 'staff', 'guard'],
  report: ['report'],
  past: ['past']
};

export const ADMIN_LABELS: Record<string, string> = {
  admin: 'Admin Office',
  staff: 'Support Staff',
  guard: 'Guard',
  report: 'Generate Report',
  past: 'Past Reports'
};
