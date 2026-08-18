// Fonction serverless Vercel — proxy vers l'API vttour.fr.
// L'appel part du serveur Vercel, pas du navigateur : pas de blocage CORS.
// La clé API reste secrète côté serveur (variable d'environnement VTTOUR_API_KEY).

export default async function handler(req, res) {
  // Autorise les appels depuis ta propre page (même domaine, mais on garde le header au cas où)
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET');

  const apiKey = process.env.VTTOUR_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ ERROR: 'VTTOUR_API_KEY manquante dans les variables d\'environnement Vercel.' });
  }

  const { d, n = '1000', p = '1' } = req.query;
  if (!d) {
    return res.status(400).json({ ERROR: 'Paramètre "d" (département/région) requis.' });
  }

  const url = `https://vttour.fr/api/topos?d=${encodeURIComponent(d)}&n=${encodeURIComponent(n)}&p=${encodeURIComponent(p)}`;

  try {
    const upstream = await fetch(url, { headers: { cle: apiKey } });
    const data = await upstream.json();
    // Petit cache navigateur/CDN de 6h pour économiser le quota (1000 req/24h chez vttour)
    res.setHeader('Cache-Control', 's-maxage=21600, stale-while-revalidate');
    return res.status(200).json(data);
  } catch (e) {
    return res.status(502).json({ ERROR: 'Échec de l\'appel à vttour.fr : ' + e.message });
  }
}
