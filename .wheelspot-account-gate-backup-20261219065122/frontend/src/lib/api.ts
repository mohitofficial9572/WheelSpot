export const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
export type Spot = {
  _id: string; name: string; address: string; description?: string; coordinates: number[];
  capacity: number; availability: number; allowedVehicleTypes: string[]; pricing: string;
  operatingHours: string; approvalStatus: string; isDemo: boolean; verificationStatus: string;
  availabilityUpdatedAt: string; photos?: string[]; authorizationDocuments?: string[];
};
export function token() { if (typeof window === 'undefined') return ''; return localStorage.getItem('wheelspot_token') || ''; }
export async function api(path: string, options: RequestInit = {}) {
  const headers = new Headers(options.headers);
  headers.set('Content-Type', 'application/json');
  if (token()) headers.set('Authorization', `Bearer ${token()}`);
  const response = await fetch(`${API}${path}`, { ...options, headers, cache: 'no-store' });
  const data = await response.json().catch(() => ({ message: 'Unexpected server response' }));
  if (!response.ok) throw new Error(data.message || 'Request failed');
  return data;
}
