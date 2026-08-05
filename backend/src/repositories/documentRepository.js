const documents = [];

function saveDocument(metadata) {
  documents.push(metadata);
  return metadata;
}

function findAllDocuments() {
  return [...documents];
}

function findDocumentById(id) {
  return documents.find((document) => document.id === id) || null;
}

module.exports = {
  saveDocument,
  findAllDocuments,
  findDocumentById,
};