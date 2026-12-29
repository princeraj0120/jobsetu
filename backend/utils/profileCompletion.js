// Returns a number from 0 to 100
export const calculateCompletion = (p) => {
  let score = 0

  if (p.phone) score += 10
  if (p.headline) score += 10
  if (p.summary && p.summary.length >= 30) score += 10
  if (p.currentLocation) score += 5
  if (p.profilePhoto?.url) score += 10
  if (p.resume?.url) score += 20
  if (p.skills?.length >= 3) score += 10
  if (p.education?.length > 0) score += 10
  if (p.experience?.length > 0 || p.isFresher) score += 5

  const prefs = p.careerPreferences
  if (prefs?.jobTypes?.length || prefs?.workModes?.length || prefs?.preferredLocations?.length) score += 5
  if (p.expectedSalary?.min || p.expectedSalary?.max) score += 5

  return score
}