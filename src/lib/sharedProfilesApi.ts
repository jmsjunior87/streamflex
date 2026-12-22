import { Profile } from '@/types/Profile';

const apiBaseUrl = (import.meta.env.VITE_PROFILE_API_URL as string | undefined)?.trim().replace(/\/$/, '') ?? '';

export const isSharedProfilesApiConfigured = Boolean(apiBaseUrl);

export async function loadSharedProfiles(): Promise<Profile[]> {
  const response = await fetch(`${apiBaseUrl}/api/profiles`);
  if (!response.ok) throw new Error('Profile API could not load profiles');
  const data: unknown = await response.json();
  if (!Array.isArray(data)) throw new Error('Profile API returned invalid data');
  return data.filter((profile): profile is Profile =>
    Boolean(profile) &&
    typeof profile.id === 'string' &&
    typeof profile.name === 'string' &&
    typeof profile.avatar === 'string',
  );
}

export async function saveSharedProfiles(profiles: Profile[]): Promise<void> {
  const response = await fetch(`${apiBaseUrl}/api/profiles`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ profiles }),
  });
  if (!response.ok) throw new Error('Profile API could not save profiles');
}
