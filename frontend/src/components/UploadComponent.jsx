import { useState } from 'react';
import { uploadDocument } from '../services/documentApi';

export default function UploadComponent({ onUploadSuccess }) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [owner, setOwner] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();

    if (!selectedFile) {
      setErrorMessage('Selecione um arquivo antes de enviar.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage('');

    try {
      const createdDocument = await uploadDocument(selectedFile, owner.trim());
      setSelectedFile(null);
      setOwner('');
      event.currentTarget.reset();

      if (typeof onUploadSuccess === 'function') {
        onUploadSuccess(createdDocument);
      }
    } catch (error) {
      setErrorMessage(error.message || 'Nao foi possivel concluir o upload.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section style={styles.card}>
      <h2 style={styles.title}>Enviar documento</h2>

      <form onSubmit={handleSubmit} style={styles.form}>
        <label style={styles.label}>
          Dono do documento
          <input
            name="owner"
            type="text"
            placeholder="Ex.: equipe-financeira"
            onChange={(event) => setOwner(event.target.value)}
            style={styles.input}
          />
        </label>

        <label style={styles.label}>
          Arquivo
          <input
            name="file"
            type="file"
            onChange={(event) => setSelectedFile(event.target.files?.[0] || null)}
            style={styles.input}
          />
        </label>

        {errorMessage ? <p style={styles.error}>{errorMessage}</p> : null}

        <button type="submit" disabled={isSubmitting} style={styles.button}>
          {isSubmitting ? 'Enviando...' : 'Enviar'}
        </button>
      </form>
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
  form: {
    display: 'grid',
    gap: '0.75rem',
  },
  label: {
    display: 'grid',
    gap: '0.35rem',
    fontWeight: 500,
  },
  input: {
    border: '1px solid #bcccdc',
    borderRadius: '0.5rem',
    padding: '0.5rem 0.625rem',
  },
  button: {
    border: 'none',
    borderRadius: '0.5rem',
    padding: '0.6rem 0.9rem',
    backgroundColor: '#146c43',
    color: '#fff',
    fontWeight: 700,
    cursor: 'pointer',
  },
  error: {
    margin: 0,
    color: '#b42318',
    fontWeight: 600,
  },
};