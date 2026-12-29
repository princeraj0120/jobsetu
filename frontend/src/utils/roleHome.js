export const roleHome = (role) => {
  if (role === 'admin') return '/admin'
  if (role === 'recruiter') return '/recruiter'
  return '/dashboard'
}