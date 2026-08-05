import { getDownloadUrl } from '../services/documentApi';

export default function DownloadButton({ documentId }) {
  return (
    <a href={getDownloadUrl(documentId)} style={styles.button}>
      Download
    </a>
  );
}

const styles = {
  button: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '0.5rem 0.75rem',
    borderRadius: '0.5rem',
    textDecoration: 'none',
    fontWeight: 600,
    backgroundColor: '#0d6efd',
    color: '#fff',
  },
};