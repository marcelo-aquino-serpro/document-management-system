const crypto = require('node:crypto');
const documentRepository = require('../repositories/documentRepository');

function normalizeOwner(owner) {
  if (typeof owner !== 'string') {
    return 'anonymous';
  }

  const normalizedOwner = owner.trim();
  return normalizedOwner || 'anonymous';
}

function buildDocumentMetadata(file, owner) {
  return {
    id: crypto.randomUUID(),
    originalName: file.originalname,
    size: file.size,
    mimeType: file.mimetype,
    createdAt: new Date().toISOString(),
    owner: normalizeOwner(owner),
    storedFilename: file.filename,
    storagePath: file.path,
  };
}

function toPublicDocument(document) {
  if (!document) {
    return null;
  }

  return {
    id: document.id,
    originalName: document.originalName,
    size: document.size,
    mimeType: document.mimeType,
    createdAt: document.createdAt,
    owner: document.owner,
  };
}

function findStoredDocumentById(id) {
  if (!id) {
    return null;
  }

  return documentRepository.findDocumentById(id);
}

function createDocument(file, owner) {
  const metadata = buildDocumentMetadata(file, owner);
  const savedDocument = documentRepository.saveDocument(metadata);
  return toPublicDocument(savedDocument);
}

function listDocuments() {
  const storedDocuments = documentRepository.findAllDocuments();
  return storedDocuments.map(toPublicDocument);
}

function getDocumentById(id) {
  const storedDocument = findStoredDocumentById(id);
  return toPublicDocument(storedDocument);
}

function getDownloadDataById(id) {
  const storedDocument = findStoredDocumentById(id);

  if (!storedDocument) {
    return null;
  }

  return {
    originalName: storedDocument.originalName,
    storagePath: storedDocument.storagePath,
  };
}

module.exports = {
  createDocument,
  listDocuments,
  getDocumentById,
  getDownloadDataById,
};