// Keyed providers: Unsplash, Pexels, Pixabay.
// Their APIs require secret keys, which must never ship in frontend code or a public repo.
// Status: adapters defined, DISABLED until a small server-side proxy holds the keys.
// No fake data is returned: search() reports the provider as awaiting configuration.

function awaiting(id, name, docsUrl) {
  return {
    id, name,
    needsKey: true,
    types: ['image', 'video'],
    docsUrl,
    enabled: false,
    async search() {
      const err = new Error(`${name} is awaiting API key configuration`);
      err.code = 'AWAITING_KEY';
      throw err;
    },
  };
}

export const unsplash = awaiting('unsplash', 'Unsplash', 'https://unsplash.com/developers');
export const pexels = awaiting('pexels', 'Pexels', 'https://www.pexels.com/api/');
export const pixabay = awaiting('pixabay', 'Pixabay', 'https://pixabay.com/api/docs/');
