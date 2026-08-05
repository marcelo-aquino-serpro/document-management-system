# Especificação Completa - Document Management System
 
## 1. Objetivo
 
Entregar um sistema web simples para upload, listagem e download de documentos por usuário, com armazenamento local de arquivos e metadados em memória.
 
## 2. Escopo
 
### Dentro do escopo
 
- Upload de documentos via API HTTP
- Listagem de documentos com metadados
- Download de documentos por identificador
- Associação de documento a um dono (owner)
- Interface frontend consumindo backend via prefixo /api
 
### Fora do escopo
 
- Armazenamento externo (S3, Blob, CDN, etc.)
- Versionamento de documentos
- Busca textual dentro do conteúdo dos arquivos
- Controle avançado de permissões (ACL, RBAC)
- Persistência de metadados em banco de dados
 
## 3. Requisitos funcionais
 
| ID | Requisito | Prioridade | Critério de aceite |
| --- | --- | --- | --- |
| RF-01 | O usuário deve conseguir enviar um documento | Alta | Dado um arquivo válido, quando enviar para POST /upload, então o backend grava o arquivo em backend/storage e retorna metadados com id |
| RF-02 | O sistema deve associar o documento a um owner | Alta | Dado um upload válido, quando informar owner, então a resposta inclui owner e este valor fica disponível na listagem |
| RF-03 | O usuário deve conseguir listar documentos enviados | Alta | Dado ao menos um upload concluído, quando chamar GET /documents, então recebe lista com metadados dos documentos |
| RF-04 | O usuário deve conseguir baixar um documento pelo id | Alta | Dado um id existente, quando chamar GET /documents/:id/download, então recebe o arquivo binário correspondente |
| RF-05 | O sistema deve rejeitar upload sem arquivo | Alta | Dado uma requisição sem arquivo em POST /upload, então retorna 400 com mensagem de erro clara |
| RF-06 | O sistema deve retornar erro para id inexistente no download | Alta | Dado um id inexistente, quando chamar GET /documents/:id/download, então retorna 404 |
| RF-07 | O sistema deve manter endpoint de saúde | Média | Quando chamar GET /health, então retorna 200 com status ok |
 
## 4. Requisitos não funcionais
 
| ID | Requisito | Critério de aceite |
| --- | --- | --- |
| RNF-01 | Armazenamento local obrigatório com multer + diskStorage | Configuração de upload usa multer e grava em backend/storage |
| RNF-02 | Metadados em memória nesta fase | Não há dependência de banco para metadados |
| RNF-03 | Arquitetura em camadas (routes -> controllers -> services -> repositories) | Código backend organizado em pastas e fluxo de dependências respeitado |
| RNF-04 | Configuração por variáveis de ambiente (12-Factor) | Porta, limites e caminhos configuráveis via process.env com defaults seguros |
| RNF-05 | Respostas HTTP consistentes | Erros retornam JSON padronizado com code e message |
| RNF-06 | Manter simplicidade (KISS/YAGNI) | Sem abstrações ou infraestrutura não necessária para o escopo inicial |
 
## 5. Modelo de dados
 
### 5.1 Entidade DocumentMetadata
 
| Campo | Tipo | Obrigatório | Descrição |
| --- | --- | --- | --- |
| id | string | Sim | Identificador único lógico do documento |
| originalName | string | Sim | Nome original do arquivo enviado |
| storedName | string | Sim | Nome do arquivo persistido no disco |
| mimeType | string | Sim | MIME type informado pelo upload |
| size | number | Sim | Tamanho em bytes |
| uploadedAt | string (ISO 8601) | Sim | Data e hora UTC do upload |
| owner | string | Sim | Identificador textual do usuário dono |
| storagePath | string | Sim | Caminho absoluto ou relativo interno do arquivo no backend/storage |
 
### 5.2 Regras de negócio dos metadados
 
- id deve ser único por documento.
- uploadedAt deve ser gerado no servidor.
- storagePath não deve ser exposto integralmente em respostas públicas quando não necessário.
- owner é obrigatório para distinguir gestão simples por usuário.
 
### 5.3 Estrutura em memória
 
- Repositório mantém coleção em memória (exemplo: array ou map) de DocumentMetadata.
- O conteúdo em memória é reiniciado quando o processo do backend reinicia.
 
## 6. Contratos de API
 
Base URL (backend): /  
Base URL (frontend via proxy Vite): /api
 
### 6.1 GET /health
 
Objetivo: verificação de disponibilidade da API.
 
Resposta 200:
 
```json
{
  "status": "ok"
}
```
 
### 6.2 POST /upload
 
Objetivo: receber um documento e registrar metadados.
 
Request:
 
- Content-Type: multipart/form-data
- Campo de arquivo: file
- Campo textual obrigatório: owner
 
Resposta 201 (sucesso):
 
```json
{
  "id": "doc_01JABCDEF123",
  "originalName": "contrato.pdf",
  "storedName": "1722863490-contrato.pdf",
  "mimeType": "application/pdf",
  "size": 245901,
  "uploadedAt": "2026-08-05T12:00:00.000Z",
  "owner": "user-123"
}
```
 
Resposta 400 (validação):
 
```json
{
  "error": {
    "code": "INVALID_UPLOAD",
    "message": "Arquivo e owner são obrigatórios."
  }
}
```
 
Resposta 500 (falha interna):
 
```json
{
  "error": {
    "code": "UPLOAD_FAILED",
    "message": "Não foi possível concluir o upload."
  }
}
```
 
### 6.3 GET /documents
 
Objetivo: listar metadados dos documentos.
 
Query params opcionais:
 
- owner: filtra documentos por dono
 
Resposta 200:
 
```json
[
  {
    "id": "doc_01JABCDEF123",
    "originalName": "contrato.pdf",
    "storedName": "1722863490-contrato.pdf",
    "mimeType": "application/pdf",
    "size": 245901,
    "uploadedAt": "2026-08-05T12:00:00.000Z",
    "owner": "user-123"
  }
]
```
 
### 6.4 GET /documents/:id/download
 
Objetivo: baixar o conteúdo binário de um documento por id.
 
Parâmetros de rota:
 
- id: identificador do documento
 
Resposta 200:
 
- Conteúdo binário do arquivo
- Headers esperados:
- Content-Type: conforme mimeType do arquivo
- Content-Disposition: attachment; filename="<originalName>"
 
Resposta 404:
 
```json
{
  "error": {
    "code": "DOCUMENT_NOT_FOUND",
    "message": "Documento não encontrado."
  }
}
```
 
Resposta 500:
 
```json
{
  "error": {
    "code": "DOWNLOAD_FAILED",
    "message": "Não foi possível realizar o download."
  }
}
```
 
## 7. Decisões arquiteturais
 
### 7.1 Backend (Clean Architecture simples)
 
Fluxo obrigatório de dependências:
 
- routes recebem requisições e encaminham para controllers
- controllers validam entrada e traduzem respostas HTTP
- services executam regras de negócio
- repositories persistem e consultam metadados em memória e localização do arquivo
 
Estrutura alvo:
 
- backend/src/routes/documentRoutes.js
- backend/src/controllers/documentController.js
- backend/src/services/documentService.js
- backend/src/repositories/documentRepository.js
- backend/src/repositories/fileStorageRepository.js
 
### 7.2 Armazenamento local
 
- Upload implementado com multer e diskStorage.
- Diretório padrão de persistência: backend/storage.
- Nome de arquivo persistido deve evitar colisões (timestamp + sufixo aleatório).
- Nenhum provedor externo de arquivos deve ser utilizado.
 
### 7.3 Frontend
 
- Componentes React consomem API com fetch via prefixo /api.
- Serviços de frontend centralizam chamadas HTTP em frontend/src/services.
 
### 7.4 Tratamento de erros
 
- Erros esperados de validação e recurso inexistente retornam 4xx.
- Erros inesperados retornam 500 com mensagem neutra.
- Stack trace não deve ser exposta na resposta HTTP.
 
## 8. Plano de execução em etapas
 
### Etapa 1 - Estrutura das camadas backend
 
Objetivo:
 
- Criar a espinha dorsal routes, controllers, services e repositories.
 
Arquivos:
 
- Criar backend/src/routes/documentRoutes.js
- Criar backend/src/controllers/documentController.js
- Criar backend/src/services/documentService.js
- Criar backend/src/repositories/documentRepository.js
- Ajustar backend/src/app.js para registrar rotas
 
Critérios de aceite:
 
- Aplicação sobe com as rotas registradas sem quebrar GET /health.
 
### Etapa 2 - Upload com multer e persistência local
 
Objetivo:
 
- Implementar POST /upload com gravação em backend/storage.
 
Arquivos:
 
- Criar backend/src/repositories/fileStorageRepository.js
- Integrar multer diskStorage em routes ou adapter dedicado
- Completar controller/service/repository para salvar metadados em memória
 
Critérios de aceite:
 
- Upload válido retorna 201 com metadados.
- Upload sem arquivo ou owner retorna 400.
 
### Etapa 3 - Listagem de documentos
 
Objetivo:
 
- Implementar GET /documents com retorno de metadados.
 
Arquivos:
 
- Atualizar backend/src/controllers/documentController.js
- Atualizar backend/src/services/documentService.js
- Atualizar backend/src/repositories/documentRepository.js
 
Critérios de aceite:
 
- Lista retorna array JSON.
- Filtro opcional por owner funciona.
 
### Etapa 4 - Download por identificador
 
Objetivo:
 
- Implementar GET /documents/:id/download.
 
Arquivos:
 
- Atualizar backend/src/controllers/documentController.js
- Atualizar backend/src/services/documentService.js
- Atualizar backend/src/repositories/documentRepository.js
- Atualizar backend/src/repositories/fileStorageRepository.js
 
Critérios de aceite:
 
- Download de id existente retorna arquivo binário com headers corretos.
- Id inexistente retorna 404.
 
### Etapa 5 - Testes de backend
 
Objetivo:
 
- Cobrir fluxo principal e erros esperados com node:test.
 
Arquivos:
 
- Atualizar backend/test/app.test.js
- Criar testes para upload, listagem e download
 
Critérios de aceite:
 
- Testes contemplam cenários de sucesso e falha.
- Execução de testes passa sem regressão do endpoint de saúde.
 
### Etapa 6 - Integração frontend mínima
 
Objetivo:
 
- Consumir API no frontend para upload/listagem/download.
 
Arquivos:
 
- Criar ou atualizar frontend/src/services/documentService.js
- Criar ou atualizar páginas/componentes em frontend/src/pages e frontend/src/components
 
Critérios de aceite:
 
- Usuário consegue enviar, visualizar e baixar documentos pela interface.
 
### Etapa 7 - Hardening e validações finais
 
Objetivo:
 
- Padronizar erros, revisar variáveis de ambiente e validar restrições.
 
Arquivos:
 
- Revisar backend/src/app.js
- Revisar controllers/services/repositories
- Atualizar documentação complementar, se necessário
 
Critérios de aceite:
 
- Projeto respeita Clean Architecture simples.
- Persistência local com multer permanece como única estratégia de armazenamento.
- Documentação e comportamento da API estão consistentes.
 
## 9. Riscos e mitigação
 
| Risco | Impacto | Mitigação |
| --- | --- | --- |
| Perda de metadados ao reiniciar servidor | Médio | Registrar claramente limitação da fase e planejar evolução para banco em próximo ciclo |
| Colisão de nomes de arquivo no storage | Médio | Estratégia de nome único no diskStorage |
| Upload de arquivos inválidos ou sem owner | Alto | Validação explícita em controller + testes |
| Acoplamento entre camadas | Médio | Revisão de dependências seguindo fluxo routes -> controllers -> services -> repositories |
 
## 10. Definição de pronto (DoD)
 
- Endpoints GET /health, POST /upload, GET /documents e GET /documents/:id/download funcionam conforme contrato.
- Estrutura de backend está organizada nas quatro camadas definidas.
- Arquivos são gravados localmente em backend/storage via multer diskStorage.
- Metadados ficam em memória na fase atual.
- Testes automatizados do backend cobrem fluxo principal.
- Frontend consegue integrar com backend via /api para as operações principais.

