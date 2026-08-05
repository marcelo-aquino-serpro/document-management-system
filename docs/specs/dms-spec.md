# Especificação - Document Management System

## 1. Objetivo

Entregar um sistema web simples para gerenciamento de documentos que permita
upload, listagem e download por identificador, com armazenamento local de
arquivos e metadados em memoria, seguindo Clean Architecture simples no
backend.

## 2. Escopo

### Dentro do escopo

- Upload de documentos com `multipart/form-data`
- Listagem de documentos enviados
- Download de documento por identificador
- Gestao simples por usuario via campo `owner` informado no upload
- Endpoint operacional de saude (`GET /health`)

### Fora do escopo

- Armazenamento externo ou em nuvem
- Versionamento de documentos
- Autenticacao/autorizacao real
- Banco de dados
- Paginacao e filtros avancados

## 3. Requisitos funcionais

| ID    | Requisito | Criterios de aceitacao |
| ----- | --------- | ---------------------- |
| RF-01 | O usuario pode enviar um documento | Dado um `multipart/form-data` com `file` e `owner`, quando o arquivo for valido, o sistema grava o binario em `backend/storage` e retorna `201` com metadados do documento criado |
| RF-02 | O sistema valida upload | Quando `file` nao for enviado, retorna `400`; quando `owner` estiver vazio, retorna `400`; quando tipo de arquivo nao estiver na whitelist, retorna `415`; quando exceder 10 MB, retorna `413` |
| RF-03 | O usuario pode listar documentos | Quando chamar `GET /documents`, o sistema retorna `200` com lista de metadados ordenada por `uploadedAt` descendente |
| RF-04 | O usuario pode baixar documento por id | Quando chamar `GET /documents/:id/download` com id existente, retorna `200` com stream binario e cabecalhos de download; se id nao existir, retorna `404` |
| RF-05 | O sistema trata inconsistencia arquivo-metadado | Se houver metadado em memoria mas arquivo ausente no disco, `GET /documents/:id/download` retorna `404` |
| RF-06 | O sistema disponibiliza endpoint de saude | `GET /health` retorna `200` para verificacao operacional da API |

## 4. Requisitos nao funcionais

| ID     | Requisito |
| ------ | --------- |
| RNF-01 | Arquivos devem ser gravados exclusivamente no filesystem local em `backend/storage` usando `multer` com `diskStorage` |
| RNF-02 | Metadados dos documentos devem permanecer em memoria nesta fase (volatil em reinicios) |
| RNF-03 | Configuracao deve ser feita por variaveis de ambiente (12-Factor), sem valores hardcoded fora de defaults seguros |
| RNF-04 | Backend deve manter separacao por camadas: `routes -> controllers -> services -> repositories` |
| RNF-05 | Erros da API devem seguir formato padrao JSON: `{ "error": { "code", "message", "details?" } }` |
| RNF-06 | Integracao frontend-backend em desenvolvimento deve usar prefixo `/api` via proxy do Vite |
| RNF-07 | Solucao deve usar JavaScript puro (sem TypeScript) |

## 5. Modelo de dados

### 5.1 Entidade `DocumentMetadata`

| Campo | Tipo | Obrigatorio | Exposto na API | Descricao |
| ----- | ---- | ----------- | -------------- | --------- |
| id | string | Sim | Sim | Identificador unico do documento |
| originalName | string | Sim | Sim | Nome original enviado pelo cliente |
| mimeType | string | Sim | Sim | Tipo MIME detectado no upload |
| size | number | Sim | Sim | Tamanho do arquivo em bytes |
| uploadedAt | string (ISO 8601) | Sim | Sim | Data e hora do upload em UTC |
| owner | string | Sim | Sim | Identificador textual do dono do documento |
| storageFilename | string | Sim | Nao | Nome interno gerado para arquivo no disco |
| storagePath | string | Sim | Nao | Caminho absoluto/local do arquivo salvo |

### 5.2 Regras de negocio dos metadados

- `id` deve ser unico no repositorio em memoria.
- `owner` deve ser string nao vazia apos trim.
- `uploadedAt` deve ser gerado pelo backend no momento da persistencia.
- `storagePath` e `storageFilename` sao dados internos e nao devem ser
	retornados em listagem publica para reduzir exposicao de infraestrutura.

## 6. Contratos de API

### 6.1 Convencoes gerais

- Base URL em desenvolvimento: `http://localhost:3000`
- Frontend consome via `/api` (proxy Vite)
- Resposta de erro padrao:

```json
{
	"error": {
		"code": "STRING_CODE",
		"message": "Mensagem legivel",
		"details": {}
	}
}
```

`details` e opcional.

### 6.2 POST /upload

Realiza upload de documento.

- Metodo: `POST`
- Path: `/upload`
- Content-Type: `multipart/form-data`

Campos de entrada:

- `file`: arquivo binario (obrigatorio)
- `owner`: texto (obrigatorio)

Regras de validacao:

- Tipos permitidos: `application/pdf`, `application/msword`,
	`application/vnd.openxmlformats-officedocument.wordprocessingml.document`,
	`text/plain`, `image/png`, `image/jpeg`
- Tamanho maximo: `10 MB`

Resposta de sucesso (`201 Created`):

```json
{
	"id": "doc_123",
	"originalName": "contrato.pdf",
	"mimeType": "application/pdf",
	"size": 24567,
	"uploadedAt": "2026-08-05T12:10:30.000Z",
	"owner": "user-001"
}
```

Erros esperados:

- `400 Bad Request` - `MISSING_FILE`
- `400 Bad Request` - `INVALID_OWNER`
- `413 Payload Too Large` - `FILE_TOO_LARGE`
- `415 Unsupported Media Type` - `INVALID_FILE_TYPE`
- `500 Internal Server Error` - `UPLOAD_INTERNAL_ERROR`

### 6.3 GET /documents

Lista metadados dos documentos.

- Metodo: `GET`
- Path: `/documents`

Resposta de sucesso (`200 OK`):

```json
[ 
	{
		"id": "doc_123",
		"originalName": "contrato.pdf",
		"mimeType": "application/pdf",
		"size": 24567,
		"uploadedAt": "2026-08-05T12:10:30.000Z",
		"owner": "user-001"
	}
]
```

Regras:

- Lista completa (sem paginacao nesta fase)
- Ordenacao por `uploadedAt` descendente

Erros esperados:

- `500 Internal Server Error` - `LIST_INTERNAL_ERROR`

### 6.4 GET /documents/:id/download

Baixa um documento existente.

- Metodo: `GET`
- Path: `/documents/:id/download`

Parametros de rota:

- `id`: identificador do documento (obrigatorio)

Resposta de sucesso (`200 OK`):

- Corpo binario do arquivo
- Cabecalhos esperados:
	- `Content-Type`: MIME do arquivo
	- `Content-Disposition`: `attachment; filename="<originalName>"`

Erros esperados:

- `404 Not Found` - `DOCUMENT_NOT_FOUND`
- `404 Not Found` - `FILE_NOT_FOUND_ON_STORAGE`
- `500 Internal Server Error` - `DOWNLOAD_INTERNAL_ERROR`

### 6.5 GET /health

Endpoint operacional de saude da aplicacao.

- Metodo: `GET`
- Path: `/health`
- Sucesso: `200 OK`

Exemplo de resposta:

```json
{
	"status": "ok"
}
```

## 7. Decisoes arquiteturais

### 7.1 Backend (Clean Architecture simples)

- `routes/`: mapeiam endpoints HTTP e delegam para controllers.
- `controllers/`: traduzem HTTP para chamadas de servico, validam entrada
	basica e definem status de resposta.
- `services/`: concentram regras de negocio de upload/listagem/download.
- `repositories/`: persistencia dos metadados em memoria e consultas por id.

Direcao de dependencia obrigatoria:

- `routes -> controllers -> services -> repositories`

### 7.2 Persistencia e armazenamento

- Binarios gravados em `backend/storage` usando `multer.diskStorage`.
- Metadados mantidos em repositorio em memoria (array/map), sem banco.
- Em reinicio do processo, metadados sao perdidos (comportamento esperado
	nesta fase).

### 7.3 Frontend

- React com componentes funcionais e hooks.
- Camada de acesso HTTP em `frontend/src/services` usando `fetch`.
- Chamadas para backend com prefixo `/api` para usar o proxy do Vite.

## 8. Plano de execucao em etapas

### Etapa 1 - Fundacao do backend

- Criar configuracao central (porta, limite de upload, pasta de storage).
- Criar repositorio em memoria para `DocumentMetadata`.
- Configurar `multer.diskStorage` com validacoes de tipo e tamanho.

Entregavel: infraestrutura base para upload local e metadados em memoria.

### Etapa 2 - Regras de negocio (services)

- Implementar servico de upload com criacao de metadados.
- Implementar servico de listagem ordenada por data.
- Implementar servico de recuperacao para download por id.

Entregavel: regras de negocio desacopladas de HTTP.

### Etapa 3 - Camada HTTP (controllers e routes)

- Implementar controllers para upload, listagem e download.
- Registrar rotas `POST /upload`, `GET /documents`,
	`GET /documents/:id/download` e `GET /health`.
- Implementar middleware de tratamento de erro padronizado.

Entregavel: API funcional com contratos definidos na secao 6.

### Etapa 4 - Frontend integrado

- Criar servicos de API (`uploadDocument`, `listDocuments`, `downloadDocument`).
- Implementar pagina principal com formulario de upload e tabela de documentos.
- Implementar feedback de sucesso/erro e acao de download.

Entregavel: fluxo completo de usuario no navegador usando `/api`.

### Etapa 5 - Qualidade e verificacao

- Backend: testes de contrato HTTP com `node:test` para sucesso e falhas.
- Validar cenarios de erro (tipo invalido, tamanho excedido, id inexistente).
- Revisar conformidade arquitetural por camada.

Entregavel: evidencias de qualidade e aderencia ao escopo.

## 9. Estrategia de testes

### 9.1 Backend

- `POST /upload`: sucesso, falta de arquivo, owner invalido, tipo invalido,
	tamanho excedido.
- `GET /documents`: lista vazia, lista com ordenacao correta.
- `GET /documents/:id/download`: sucesso, id inexistente, arquivo ausente.
- `GET /health`: retorno 200.

### 9.2 Frontend

- Fluxo de upload com atualizacao da listagem.
- Renderizacao de mensagens de erro da API.
- Acao de download acionando endpoint correto.

### 9.3 Criterios de pronto

- Todos os endpoints retornam os codigos e payloads previstos.
- Fluxo de upload, listagem e download funcionando de ponta a ponta em dev.
- Estrutura backend respeita separacao de camadas definida.

## 10. Riscos e mitigacoes

- Risco: perda de metadados ao reiniciar processo.
	Mitigacao: explicitar comportamento na documentacao e tratar como limite do
	MVP.
- Risco: divergencia entre memoria e disco.
	Mitigacao: validar existencia do arquivo antes de download e retornar erro
	especifico.
- Risco: crescimento de memoria em uso prolongado.
	Mitigacao: definir limite operacional para ambiente local e evoluir para
	persistencia duravel em fase futura.


