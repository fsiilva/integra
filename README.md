# Integra+ Hub

Intranet corporativa com autenticação, chamados, descontos, chat por setor e chat privado, usando React + Node + MySQL.

## Stack

- Frontend: React, TypeScript, Vite, shadcn/ui, Tailwind CSS, React Query
- Backend: Node.js, Express, MySQL (`mysql2`)
- Banco: MySQL (Hostinger)

## Funcionalidades

### Autenticação

- Login com validação de `email + senha` no backend.
- Senhas armazenadas com hash (`bcryptjs`) na tabela `usuarios`.
- Seed automático de usuários padrão (senha inicial `123456`) quando o banco estiver vazio.

### Usuários

- Listar usuários cadastrados (ativos).
- Cadastrar usuário com senha obrigatória.
- Editar dados do usuário e opcionalmente redefinir senha.
- Excluir usuário (soft delete via campo `ativo`).
- Tela protegida para perfil `admin`.

### Chamados

- Criar chamado.
- Listar chamados com busca e filtro por status.
- Visualizar detalhes de chamado.
- Usuário do setor `TI` pode:
  - `Atender` chamado (`aberto -> em_andamento`)
  - `Encerrar` chamado (`em_andamento -> resolvido`)
- Backend valida permissão e transição de status.

### Descontos

- Cadastrar descontos.
- Seleção de colaborador a partir dos usuários cadastrados.
- Listagem de descontos:
  - usuário comum: apenas os próprios descontos criados
  - setor `RH`: todos os descontos
- Editar e excluir descontos:
  - usuário comum: apenas os próprios registros
  - setor `RH`: todos os registros
- Relatório por período (somente `RH`) com exportação em PDF.

### Chat

- Chat por canais (setores) com persistência no banco.
- Chat privado entre usuários.
- Indicador de mensagens privadas não lidas por usuário.
- Mensagens marcadas como lidas ao abrir a conversa.

## Estrutura principal

- `src/` frontend React
- `server/index.js` API Express
- `server/schema.sql` schema completo do banco
- `server/init-db.js` inicialização do schema no MySQL

## Configuração

### 1) Instalação

```sh
npm install
```

### 2) Ambiente

Crie `.env` na raiz com base em `.env.example`:

```env
VITE_API_URL=http://localhost:3001
DB_HOST=srv1181.hstgr.io
DB_PORT=3306
DB_NAME=u802600129_integraplus
DB_USER=u802600129_useradminroot
DB_PASSWORD="SUA_SENHA"
```

### 3) Inicializar banco

```sh
npm run db:init
```

## Execução

### Desenvolvimento (frontend + API)

```sh
npm run dev
```

Após subir:

- Frontend: `http://localhost:8080`
- API health: `http://localhost:3001/health`

### Build

```sh
npm run build
```

## Scripts

- `npm run dev` inicia API + frontend
- `npm run dev:api` inicia apenas backend
- `npm run dev:web` inicia apenas frontend
- `npm run db:init` aplica schema no banco
- `npm run build` gera build de produção

## Permissões por setor/perfil

- `admin`: gerência de usuários
- `TI`: atendimento e encerramento de chamados
- `RH`: visão completa de descontos + relatório por período

## Observações

- O frontend depende da API em `http://localhost:3001`.
- Se aparecer `ERR_CONNECTION_REFUSED`, a API não está rodando.

## Migrations versionadas

- `npm run db:migrate`: aplica migrations pendentes
- `npm run db:migrate:status`: mostra aplicadas e pendentes
- `npm run db:migrate:baseline`: marca pendentes como aplicadas sem executar SQL (usar uma vez em banco ja existente)
