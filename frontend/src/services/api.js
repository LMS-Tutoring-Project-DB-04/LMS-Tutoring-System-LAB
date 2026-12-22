const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export async function apiRequest(endpoint, options = {}) {
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  };

  try {
    const response = await fetch(`${BASE_URL}${endpoint}`, config);
    const contentType = response.headers.get('content-type') || '';
    const result = contentType.includes('application/json')
      ? await response.json()
      : {
          success: false,
          message: `Endpoint ${endpoint} tidak mengembalikan JSON (HTTP ${response.status}).`,
        };

    if (!response.ok || result.success === false) {
      const error = new Error(result.message || 'Terjadi kesalahan pada server.');
      error.code = result.code || 'UNKNOWN_ERROR';
      error.status = response.status;
      throw error;
    }

    return result;
  } catch (err) {
    if (err.name === 'TypeError' && err.message === 'Failed to fetch') {
      throw new Error(
        'Gagal terhubung ke server backend. Pastikan server sedang aktif.',
        { cause: err }
      );
    }
    throw err;
  }
}
