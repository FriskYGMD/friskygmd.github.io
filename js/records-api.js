// Cloudflare Worker moderation API.
export const RECORDS_API_URL = 'https://moderator-approval.lincolnburgess41.workers.dev';

export async function apiRequest(path, { token, ...options } = {}) {
    if (!RECORDS_API_URL) throw new Error('The moderation service has not been connected yet.');
    const response = await fetch(RECORDS_API_URL + path, {
        ...options,
        headers: {
            ...(options.body ? { 'Content-Type': 'application/json' } : {}),
            ...(token ? { Authorization: 'Bearer ' + token } : {}),
            ...(options.headers || {}),
        },
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.error || 'Request failed.');
    return result;
}
