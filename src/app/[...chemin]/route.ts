import genere from '../../../content/genere.json';

/**
 * Toute adresse inconnue. Avant, elle recevait l'accueil avec un code 200 :
 * Google y voyait des copies de la page d'accueil.
 */
export const dynamic = 'force-dynamic';

export function GET(req: Request) {
  if (new URL(req.url).pathname.startsWith('/api/')) {
    return Response.json({ error: 'introuvable' }, { status: 404 });
  }
  return new Response(genere.html404, {
    status: 404,
    headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' },
  });
}
