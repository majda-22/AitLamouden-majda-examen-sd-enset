export class ApiError extends Error {
  constructor(message, status = 0) {
    super(message);
    this.status = status;
  }
}

export async function request(path, { method = 'GET', body, timeout = 20000 } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  try {
    const response = await fetch(path, {
      method,
      signal: controller.signal,
      headers: { Accept: 'application/json', ...(body ? { 'Content-Type': 'application/json' } : {}) },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
    const text = await response.text();
    let data = null;
    try { data = text ? JSON.parse(text) : null; } catch { /* Une erreur de proxy peut être sans JSON. */ }
    if (!response.ok) {
      const message = data?.detail || (response.status === 503
        ? 'Le service est momentanément indisponible. Réessayez dans quelques instants.'
        : 'Impossible de traiter la demande. Réessayez dans quelques instants.');
      throw new ApiError(message, response.status);
    }
    return data;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (error.name === 'AbortError') {
      throw new ApiError('La réponse tarde. Vérifiez la liste avant de renouveler une opération.');
    }
    throw new ApiError('Connexion au service impossible. Vérifiez votre connexion puis réessayez.');
  } finally {
    clearTimeout(timer);
  }
}

export async function waitForProjection(path, expected = () => true) {
  for (let attempt = 0; attempt < 20; attempt++) {
    try {
      const item = await request(path, { timeout: 3000 });
      if (item && expected(item)) return true;
    } catch { /* La projection peut ne pas être encore disponible après la commande. */ }
    await new Promise(resolve => setTimeout(resolve, 400));
  }
  return false;
}
