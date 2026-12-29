export const INDUSTRIES = [
  'IT & Software',
  'Marketing',
  'Design',
  'Finance & Banking',
  'Healthcare',
  'Education',
  'Customer Support',
  'Human Resources',
  'Other',
]

export const JOB_TYPES = ['Full Time', 'Part Time', 'Internship', 'Contract', 'Freelance']
export const WORK_MODES = ['On-site', 'Remote', 'Hybrid']

export const EXPERIENCE_OPTIONS = [
  { label: 'Fresher (0 years)', value: '0' },
  { label: '1-2 years', value: '1-2' },
  { label: '3-5 years', value: '3-5' },
  { label: '6-10 years', value: '6-10' },
  { label: '10+ years', value: '10+' },
]

export const DATE_OPTIONS = [
  { label: 'Last 24 hours', value: 'today' },
  { label: 'Last 3 days', value: '3days' },
  { label: 'Last 7 days', value: '7days' },
  { label: 'Last 30 days', value: '30days' },
]

// min and max are rupees per year
export const SALARY_OPTIONS = [
  { label: 'Up to ₹3 LPA', value: '0-3', min: '', max: 300000 },
  { label: '₹3 - 6 LPA', value: '3-6', min: 300000, max: 600000 },
  { label: '₹6 - 10 LPA', value: '6-10', min: 600000, max: 1000000 },
  { label: '₹10 - 15 LPA', value: '10-15', min: 1000000, max: 1500000 },
  { label: '₹15+ LPA', value: '15+', min: 1500000, max: '' },
]

export const SORT_OPTIONS = [
  { label: 'Newest first', value: 'newest' },
  { label: 'Highest salary', value: 'salary' },
  { label: 'Deadline soonest', value: 'deadline' },
]