import DownloadButton from './DownloadButton';

function formatSize(sizeInBytes) {
  if (!Number.isFinite(sizeInBytes)) {
    return 'N/A';
  }

  if (sizeInBytes < 1024) {
    return `${sizeInBytes} B`;
  }

  const kilobytes = sizeInBytes / 1024;

  if (kilobytes < 1024) {
    return `${kilobytes.toFixed(1)} KB`;
  }

  return `${(kilobytes / 1024).toFixed(1)} MB`;
}

export default function DocumentList({ documents, isLoading, errorMessage }) {
  return (
    <section style={styles.card}>
      <h2 style={styles.title}>Documentos</h2>

      {isLoading ? <p style={styles.state}>Carregando documentos...</p> : null}
      {errorMessage ? <p style={styles.error}>{errorMessage}</p> : null}

      {!isLoading && !errorMessage && documents.length === 0 ? (
        <p style={styles.state}>Nenhum documento enviado ate o momento.</p>
      ) : null}

      {!isLoading && !errorMessage && documents.length > 0 ? (
        <ul style={styles.list}>
          {documents.map((document) => (
            <li key={document.id} style={styles.listItem}>
              <div>
                <strong>{document.originalName}</strong>
                <p style={styles.meta}>
                  {formatSize(document.size)} - Dono: {document.owner}
                </p>
              </div>
              <DownloadButton documentId={document.id} />
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}

const styles = {
  card: {
    border: '1px solid #d9e2ec',
    borderRadius: '0.75rem',
    padding: '1rem',
    backgroundColor: '#fff',
  },
  title: {
    marginTop: 0,
  },
  state: {
    margin: '0.5rem 0',
  },
  error: {
    margin: '0.5rem 0',
    color: '#b42318',
    fontWeight: 600,
  },
  list: {
    listStyle: 'none',
    margin: 0,
    padding: 0,
    display: 'grid',
    gap: '0.75rem',
  },
  listItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '0.75rem',
    border: '1px solid #e4e7ec',
    borderRadius: '0.5rem',
    padding: '0.75rem',
  },
  meta: {
    margin: '0.35rem 0 0',
    color: '#475467',
  },
};