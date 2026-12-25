import { readFileSync } from 'node:fs';

// Écrit par `npm run pages` : la liste des pages réelles.
const { urls } = JSON.parse(readFileSync(new URL('./content/genere.json', import.meta.url), 'utf8'));

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Aucun rendu : les pages sont des fichiers statiques dans public/, les
  // seules routes applicatives sont les route handlers sous src/app/.

  // Les liens internes portent un slash final et sont servis tels quels.
  // `trailingSlash: true` ajouterait un 308 sur /api/reservation : une
  // redirection sur un POST est un piège.
  skipTrailingSlashRedirect: true,

  async redirects() {
    const vers = (source, destination) => ({ source, destination, permanent: true });
    return [
      // Le Bugatti interdit la publicité de stages (consigne du 08/12/2026).
      vers('/stage-de-pilotage/le-mans', '/circuits/#le-mans-bugatti'),
      vers('/circuits/le-mans-bugatti', '/circuits/#le-mans-bugatti'),
      // Adresses liées par les versions précédentes du site.
      vers('/formules/:reste*', '/tarifs/'),
      vers('/reservation', '/#reserver'),
      vers('/location-voiture-circuit', '/'),
    ];
  },

  async rewrites() {
    // Tout le reste tombe sur src/app/[...chemin]/route.ts, qui répond 404.
    return [
      { source: '/', destination: '/index.html' },
      ...urls.map((u) => ({ source: u.replace(/\/$/, ''), destination: `${u}index.html` })),
    ];
  },
};
export default nextConfig;
