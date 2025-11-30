const DEFAULT_API_BASE = 'http://localhost:8000/api';

const rawBase = process.env.REACT_APP_API_BASE_URL || DEFAULT_API_BASE;
export const API_BASE_URL = rawBase.endsWith('/')
  ? rawBase.slice(0, -1)
  : rawBase;

const DEFAULT_AUDIENCES = (process.env.REACT_APP_AUDIENCES || 'resident,woffer,visitor')
  .split(',')
  .map((value) => value.trim())
  .filter(Boolean);
export const AUDIENCE_OPTIONS = DEFAULT_AUDIENCES;
export const DEFAULT_AUDIENCE = process.env.REACT_APP_DEFAULT_AUDIENCE || AUDIENCE_OPTIONS[0] || 'resident';

const formatTimestamp = (seconds) => {
  if (!seconds) {
    return '';
  }
  const ms = Number(seconds) * 1000;
  if (Number.isNaN(ms)) {
    return '';
  }
  return new Date(ms).toLocaleString();
};

export const normalizeEntry = (entry) => {
  if (!entry) {
    return entry;
  }
  const icon =
    entry.icon ||
    (entry.icon_urls
      ? { urls: entry.icon_urls }
      : undefined);
  const iconUrls = icon?.urls || {};
  const imageUrl =
    iconUrls.medium ||
    iconUrls.small ||
    iconUrls.legacy ||
    entry.image_url ||
    iconUrls.default ||
    '';
  const created = entry.created_at || entry.timestamp || null;
  const lastModified = entry.last_modified || null;
  const timeAdded = entry.time_added || formatTimestamp(lastModified || created);
  const createdBy = entry.created_by || null;
  const ownerName =
    (createdBy && (createdBy.name || createdBy.email || createdBy.id)) ||
    entry.owner ||
    'Unknown';

  return {
    id: entry.id || entry._id,
    name: entry.name,
    description: entry.description || '',
    owner: ownerName,
    time_added: timeAdded,
    image_url: imageUrl,
    tags: entry.tags || [],
    audience_ids: entry.audience_ids || [],
  };
};

const hasFormData = (body) =>
  typeof FormData !== 'undefined' && body instanceof FormData;

export async function apiFetch(getTokenSilently, path, options = {}) {
  const token =
    typeof getTokenSilently === 'function'
      ? await getTokenSilently().catch(() => null)
      : null;
  const headers = new Headers(options.headers || {});
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  const body = options.body;
  if (body && !hasFormData(body) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });
  if (!response.ok) {
    throw new Error(`API request failed (${response.status})`);
  }
  return response;
}

export async function fetchJson(getTokenSilently, path, options = {}) {
  const response = await apiFetch(getTokenSilently, path, options);
  return response.json();
}
