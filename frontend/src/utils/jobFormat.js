const lpa = (n) => `${parseFloat((n / 100000).toFixed(2))}`

// Salary is stored in rupees per year
export const formatSalary = (min, max) => {
  const values = [min, max].filter((v) => v != null)
  if (values.length === 0) return 'Not disclosed'

  if (values.every((v) => v >= 100000)) {
    if (min != null && max != null && min !== max) return `₹${lpa(min)} - ${lpa(max)} LPA`
    return `₹${lpa(values[0])} LPA`
  }

  const rupees = (n) => n.toLocaleString('en-IN')
  if (min != null && max != null) return `₹${rupees(min)} - ${rupees(max)} / year`
  return `₹${rupees(values[0])} / year`
}

export const formatExperience = (min, max) => {
  const low = min ?? 0
  if (max == null) return low > 0 ? `${low}+ years` : 'Any experience'
  if (low === 0 && max === 0) return 'Fresher'
  return `${low}-${max} years`
}

export const timeAgo = (date) => {
  const days = Math.floor((Date.now() - new Date(date).getTime()) / 86400000)
  if (days <= 0) return 'Today'
  if (days === 1) return '1 day ago'
  if (days < 30) return `${days} days ago`
  const months = Math.floor(days / 30)
  return months === 1 ? '1 month ago' : `${months} months ago`
}

export const formatDate = (date) =>
  new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })