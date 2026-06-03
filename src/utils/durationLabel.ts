/**
 * Converts a millisecond duration between project creation and completion
 * into a positive, motivational text label describing the writing journey.
 */
export function getDurationLabel(msDuration: number): string {
  const days = Math.max(1, Math.round(msDuration / (1000 * 60 * 60 * 24)))

  if (days < 30) {
    return `A focused sprint of ${days} ${days === 1 ? 'day' : 'days'}`
  }

  const months = Math.round(days / 30)
  if (months <= 6) {
    const displayMonths = Math.max(1, months)
    return `A steady journey of ${displayMonths} ${displayMonths === 1 ? 'month' : 'months'}`
  }

  if (months <= 12) {
    return `A dedicated quest spanning ${months} months`
  }

  const yearsVal = days / 365
  // Format to 1 decimal place, remove trailing .0
  const displayYears = yearsVal.toFixed(1).replace('.0', '')
  return `An epic journey spanning ${displayYears} ${displayYears === '1' ? 'year' : 'years'}`
}
