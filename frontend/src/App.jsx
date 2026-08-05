import { useCallback, useEffect, useState } from 'react';
import UploadComponent from './components/UploadComponent';
import DocumentList from './components/DocumentList';
import { fetchDocuments } from './services/documentApi';

export default function App() {
  const [documents, setDocuments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  const loadDocuments = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage('');

    try {
      const documentList = await fetchDocuments();
      setDocuments(documentList || []);
    } catch (error) {
      setErrorMessage(error.message || 'Nao foi possivel carregar os documentos.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDocuments();
  }, [loadDocuments]);

  function handleUploadSuccess(newDocument) {
    setDocuments((previousDocuments) => [newDocument, ...previousDocuments]);
  }

  return (
    <main style={styles.page}>
      <header style={styles.header}>
        <h1 style={styles.heading}>Document Management System</h1>
        <p style={styles.subtitle}>Upload, listagem e download de documentos.</p>
      </header>

      <section style={styles.layout}>
        <UploadComponent onUploadSuccess={handleUploadSuccess} />
        <DocumentList documents={documents} isLoading={isLoading} errorMessage={errorMessage} />
      </section>
    </main>
  );
}

const styles = {
  page: {
    maxWidth: '960px',
    margin: '0 auto',
    padding: '2rem 1rem',
    fontFamily: 'system-ui, sans-serif',
    color: '#101828',
  },
  header: {
    marginBottom: '1.5rem',
  },
  heading: {
    marginBottom: '0.5rem',
  },
  subtitle: {
    margin: 0,
    color: '#475467',
  },
  layout: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
    gap: '1rem',
    alignItems: 'start',
  },
};
