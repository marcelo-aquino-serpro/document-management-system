const API_BASE_URL = '/api';

async function parseJsonResponse(response) {
  const contentType = response.headers.get('content-type') || '';

  if (contentType.includes('application/json')) {
    return response.json();
  }

  return null;
}

async function handleResponse(response, fallbackMessage) {
  const payload = await parseJsonResponse(response);

  if (!response.ok) {
    const message = payload?.message || fallbackMessage;
    throw new Error(message);
  }

  return payload;
}

export async function uploadDocument(file, owner) {
  const formData = new FormData();
  formData.append('file', file);

  if (owner) {
    formData.append('owner', owner);
  }

  const response = await fetch(`${API_BASE_URL}/upload`, {
    method: 'POST',
    body: formData,
  });

  return handleResponse(response, 'Falha ao enviar documento.');
}

export async function fetchDocuments() {
  const response = await fetch(`${API_BASE_URL}/documents`);
  return handleResponse(response, 'Falha ao listar documentos.');
}

export function getDownloadUrl(documentId) {
  return `${API_BASE_URL}/documents/${documentId}/download`;
}