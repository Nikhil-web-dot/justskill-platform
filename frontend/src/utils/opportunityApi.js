const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

export async function fetchCompanyOpportunities(type) {
  const query = type ? `?type=${encodeURIComponent(type)}` : '';
  const response = await fetch(`${API_BASE_URL}/opportunities${query}`);
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.message || 'Could not load opportunities.');
  return Array.isArray(result.opportunities) ? result.opportunities : [];
}

export async function fetchCompanyOpportunity(id) {
  const response = await fetch(`${API_BASE_URL}/opportunities/${encodeURIComponent(id)}`);
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.message || 'Could not load opportunity.');
  return result.opportunity;
}
