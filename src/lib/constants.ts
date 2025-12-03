export const INDUSTRIES = [
  'Fitness/MMA',
  'Cosmetics/Beauty',
  'Healthcare/Chiropractic',
  'Real Estate',
  'E-commerce General',
  'SaaS/Software',
  'Education/Online Courses',
  'Restaurant/Food Service',
  'Legal Services',
  'Financial Services',
] as const;

export const OBJECTIVES = [
  { value: 'leads', label: 'Leads', icon: '🎯', description: 'Generate leads & signups' },
  { value: 'purchases', label: 'Purchases', icon: '🛒', description: 'Drive online sales' },
  { value: 'traffic', label: 'Traffic', icon: '👆', description: 'Get website visits' },
  { value: 'awareness', label: 'Awareness', icon: '📢', description: 'Reach more people' },
] as const;

export const TARGET_PERIODS = [
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
] as const;

export const COMPETITION_LEVELS = [
  { value: 'low', label: 'Low', description: 'Less competitive market' },
  { value: 'medium', label: 'Medium', description: 'Average competition' },
  { value: 'high', label: 'High', description: 'Highly competitive market' },
] as const;

export type Industry = (typeof INDUSTRIES)[number];
