exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: JSON.stringify({ error: 'Method not allowed' }) };
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'YOUR_SECRET_API_KEY') {
    return {
      statusCode: 503,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        error: 'MISSING_API_KEY',
        message:
          'GEMINI_API_KEY is not configured on the server yet. Add GEMINI_API_KEY in Netlify → Site settings → Environment variables (or your local .env file) and redeploy.',
      }),
    };
  }

  try {
    const body = JSON.parse(event.body || '{}');
    const prompt = String(body.prompt || '').trim();
    const aspectRatio = String(body.aspectRatio || '1:1');
    const model = process.env.IMAGE_GEN_MODEL || 'imagen-3.0-generate-002';

    if (!prompt) {
      return { statusCode: 400, body: JSON.stringify({ error: 'Prompt is required.' }) };
    }

    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:predict?key=${encodeURIComponent(apiKey)}`;
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        instances: [{ prompt }],
        parameters: {
          sampleCount: 1,
          aspectRatio,
        },
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      return {
        statusCode: res.status,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          error: 'IMAGE_API_ERROR',
          message:
            data?.error?.message ||
            'Image generation failed. Verify that your GEMINI_API_KEY has access to an active image-generation model (billing may be required for Imagen).',
        }),
      };
    }

    const pred = data?.predictions?.[0];
    const b64 = pred?.bytesBase64Encoded;
    const mimeType = pred?.mimeType || 'image/png';
    if (!b64) {
      return {
        statusCode: 502,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ error: 'NO_IMAGE_RETURNED', message: 'The image API returned no image data.' }),
      };
    }

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        imageUrl: `data:${mimeType};base64,${b64}`,
        model,
      }),
    };
  } catch (err) {
    return {
      statusCode: 500,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        error: 'SERVER_ERROR',
        message: err?.message || 'Unexpected server error.',
      }),
    };
  }
};
