// Set this to the deployed Cloudflare Worker URL after completing worker/SETUP.md.
// Example: https://101-challenges-moderation.your-subdomain.workers.dev
export const RECORDS_API_URL = '';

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
