const path = require('node:path');
const fs = require('node:fs');
const documentService = require('../services/documentService');

function uploadDocument(req, res) {
  if (!req.file) {
    return res.status(400).json({ message: 'Arquivo e obrigatorio para upload.' });
  }

  const createdDocument = documentService.createDocument(req.file, req.body?.owner);

  return res.status(201).json(createdDocument);
}

function listDocuments(req, res) {
  const documents = documentService.listDocuments();
  return res.json(documents);
}

function downloadDocument(req, res) {
  const document = documentService.getDownloadDataById(req.params.id);

  if (!document) {
    return res.status(404).json({ message: 'Documento nao encontrado.' });
  }

  const absolutePath = path.resolve(document.storagePath);

  if (!fs.existsSync(absolutePath)) {
    return res.status(404).json({ message: 'Arquivo do documento nao encontrado no armazenamento.' });
  }

  return res.download(absolutePath, document.originalName);
}

module.exports = {
  uploadDocument,
  listDocuments,
  downloadDocument,
};