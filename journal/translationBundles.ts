type Dictionary = Record<string, string>;
const requests = new Map<string, Promise<Dictionary>>();

function read(url: string) {
  const cached = requests.get(url);
  if (cached) return cached;
  const pending = fetch(url).then(async response => {
    if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) {
      throw new Error('Missing translation file');
    }
    return await response.json() as Dictionary;
  }).catch(error => {
    requests.delete(url);
    throw error;
  });
  requests.set(url, pending);
  return pending;
}

// URLs are supplied by the build, including for previews, cases and the 404.
// No location, search terms or draft contents are sent in the asset path.
export async function loadDictionary(id: string): Promise<Dictionary> {
  const urls = document.querySelector<HTMLMetaElement>('meta[name="journal-' + id + '"]')?.content;
  if (!urls) throw new Error('Unknown journal language');
  const parts = await Promise.all(urls.split(' ').map(read));
  return Object.assign(Object.create(null), ...parts);
}
