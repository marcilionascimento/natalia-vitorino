/**
 * Vercel Serverless Function: /api/reviews
 * Puxa automaticamente as avaliações reais do Perfil da Empresa no Google
 * da Natália Vitorino usando a Google Places API (gratuita na cota mensal).
 *
 * Variáveis de ambiente na Vercel (Settings -> Environment Variables):
 * - GOOGLE_PLACES_API_KEY : Chave da Google Places API (obrigatória)
 * - GOOGLE_PLACE_ID       : Place ID da empresa (opcional — se não informar, busca automaticamente pelo nome)
 */

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Cache-Control', 's-maxage=1800, stale-while-revalidate=3600');

  const apiKey = process.env.GOOGLE_PLACES_API_KEY;
  let placeId = process.env.GOOGLE_PLACE_ID || '';

  if (!apiKey) {
    return res.status(200).json({
      ok: false,
      configured: false,
      reviews: [],
      message: 'GOOGLE_PLACES_API_KEY não configurada na Vercel.',
    });
  }

  try {
    // 1. Se GOOGLE_PLACE_ID não foi informado, resolve automaticamente via Places API (New) Text Search
    if (!placeId) {
      const searchResp = await fetch('https://places.googleapis.com/v1/places:searchText', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Goog-Api-Key': apiKey,
          'X-Goog-FieldMask': 'places.id,places.displayName',
        },
        body: JSON.stringify({
          textQuery: 'Natália Vitorino Terapeuta Corporal',
          languageCode: 'pt-BR',
        }),
      });

      if (searchResp.ok) {
        const searchData = await searchResp.json();
        if (searchData.places && searchData.places.length > 0) {
          placeId = searchData.places[0].id;
        }
      }
    }

    if (!placeId) {
      return res.status(200).json({
        ok: false,
        configured: true,
        reviews: [],
        message: 'Place ID não encontrado. Configure GOOGLE_PLACE_ID na Vercel.',
      });
    }

    // 2. Busca as avaliações via Places API (New) em pt-BR
    const detailsResp = await fetch(
      `https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}?languageCode=pt-BR`,
      {
        headers: {
          'X-Goog-Api-Key': apiKey,
          'X-Goog-FieldMask': 'rating,userRatingCount,reviews',
        },
      }
    );

    if (!detailsResp.ok) {
      const errText = await detailsResp.text();
      return res.status(200).json({
        ok: false,
        configured: true,
        reviews: [],
        message: `Erro Places API (${detailsResp.status}): ${errText.slice(0, 180)}`,
      });
    }

    const place = await detailsResp.json();
    const rawReviews = Array.isArray(place.reviews) ? place.reviews : [];

    const reviews = rawReviews
      .filter((r) => r && (r.text?.text || r.originalText?.text))
      .map((r) => ({
        name: r.authorAttribution?.displayName || 'Cliente Google',
        service: 'Avaliação verificada no Google',
        rating: Number(r.rating) || 5,
        comment: (r.text?.text || r.originalText?.text || '').trim(),
        date: r.relativePublishTimeDescription || 'Google',
        source: 'google',
      }));

    return res.status(200).json({
      ok: true,
      configured: true,
      rating: place.rating || null,
      userRatingCount: place.userRatingCount || reviews.length,
      placeId,
      reviews,
    });
  } catch (err) {
    return res.status(200).json({
      ok: false,
      configured: true,
      reviews: [],
      message: String(err),
    });
  }
}
