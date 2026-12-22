// The game and offline reader use complete dictionaries. The journal stages
// its own loader under this module name for route-specific translations.
const bundles = import.meta.glob<Record<string, string>>('./translations/*.json', { import: 'default' });

export function loadDictionary(id: string) {
  return bundles['./translations/' + id + '.json']();
}
