const API_BASE_URL = import.meta.env.VITE_API_URL || '/api'

export async function submitOpportunityApplication(opportunity, opportunityType, details = {}) {
  const token = localStorage.getItem('justskill_auth_token')
  if (!token) throw new Error('Please sign in before applying for an opportunity.')

  const response = await fetch(`${API_BASE_URL}/applications`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      opportunityId: String(opportunity.id),
      opportunityType,
      title: opportunity.title,
      organization: opportunity.company || opportunity.organization || opportunity.host || opportunity.sponsors?.[0] || 'JUSTSKILL & Co.',
      ...details,
    }),
  })
  const result = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(result.message || 'Could not submit your application.')
  return result
}
