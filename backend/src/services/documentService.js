const crypto = require('node:crypto');
const documentRepository = require('../repositories/documentRepository');

function createDocument(file, owner) {
  const metadata = {
    id: crypto.randomUUID(),
    originalName: file.originalname,
    size: file.size,
    mimeType: file.mimetype,
    createdAt: new Date().toISOString(),
    owner: owner || 'anonymous',
    storedFilename: file.filename,
    storagePath: file.path,
  };

  return documentRepository.saveDocument(metadata);
}

function listDocuments() {
  return documentRepository.findAllDocuments();
}

function getDocumentById(id) {
  return documentRepository.findDocumentById(id);
}

module.exports = {
  createDocument,
  listDocuments,
  getDocumentById,
};