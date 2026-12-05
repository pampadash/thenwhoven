# THENWHOVEN — ANTERIORIDADE

O tempo passa. A evidência permanece

Aplicação local-first para registro particular, preservação e comparação de evidências digitais. Versão 1.0.0, preparada para publicação. Sem backend próprio, conta ou sincronização de registros.

## Executar localmente

Node.js 24 recomendado (mínimo 22.12), Git e navegador moderno.

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm run dev -- --host 127.0.0.1
```

Abra o endereço indicado pelo Vite. Para validar: `npm run validate`, `npx --no-install playwright install chromium`, `npm run test:browser`. CI executa testes Node, TypeScript, build, Chromium e diagnóstico de dependências. Lockfile versionado; utilize npm ci para reproduzir as dependências.

## Funcionalidades

Início V11, Certificar (arquivos, pasta, texto e revisões), Verificar (análise integrada, hash avulso e vínculos), Registros (histórico, backup/restauração e lixeira, recuperação e exclusão definitiva confirmada), Guia e Configurações. Manifestos formato 1 e 2 com SHA-256, Worker incremental, IndexedDB, PDF sob demanda, ZIP STORE, anexos OTS/TSQ/TSR, favicon por preferência do navegador e OG por tema. Limites locais 10 famílias/10 versões por família, 10 por página e aproximadamente 16 MiB de dados de registros. Não persistir originais ou PDF.

**Limites probatórios:** data local declaratória; a prova temporal deve ser validada independentemente. FreeTSA foi verificado via Node/OpenSSL em fixture sintética, mas a consulta Chromium falhou. OpenTimestamps manual. PDF textual não autentica autoria, assinatura ou posição visual; hashes não provam identidade ou titularidade.

## Documentação

- [Manifestos e revisões](docs/manifesto.md)
- [Modelo documental](docs/modelo-certificado.md)
- [Exportações](docs/exportacoes.md)
- [Limites e desempenho](docs/limites-e-desempenho.md)
- [Homologação temporal](docs/homologacao-temporal.md)
- [Verificação documental](docs/verificacao-documental.md)
- [Refinamento visual](docs/refinamento-visual.md)
- [Preparação de publicação](docs/publicacao.md)

## Publicação

Build estático em dist. Eurobase Free previsto, condicionado a custo zero, domínio, documentos jurídicos aprovados, DPA/fluxos aplicáveis, CI e autorização. Build padrão permanece não indexável; build de publicação exige origem HTTPS confirmada e THENWHOVEN_RELEASE=1. A execução no Eurobase requer conferência da conta e das condições aplicáveis. Nenhum dado real deve ser incluído no repositório. Código e marca originais reservados; licenças de terceiros preservadas nos avisos do build.

## Responsável e contato

Yan William Veloso da Costa (Amarath Pampadash). Contato público: yanveloso1611@gmail.com | +55 (91) 9 8074-2854. Licença proprietária: [LICENSE](LICENSE). Documentos aprovados pelo responsável em 05/12/2026, com vigência a partir da publicação.

### Páginas institucionais locais

Os endereços /termos/, /privacidade/, /cookies/ e /compartilhar/ são páginas estáticas, não abas React. A configuração Vite resolve os índices de diretório no dev e preview. Após atualizar o repositório, reinicie o servidor para carregar a configuração.

### Desempenho

`npm run validate` inclui `check:performance`: orçamento de 150 KiB gzip para JS/CSS diretamente referenciados pelo HTML inicial. PDF, verificação documental e rolagem suave são carregados sob demanda. Os testes Chromium preservam somente documentos fictícios e prévias públicas em `test-results/documentos`.

### Histórico e lixeira

A lixeira não apaga automaticamente registros. Permite mover versões ou famílias, restaurar e excluir definitivamente com confirmação. Os limites 10/10 aplicam-se ao histórico ativo; o orçamento agregado de aproximadamente 16 MiB inclui a lixeira. O backup integral mantém seu estado local, sem alterar os bytes do manifesto. O Guia explica cada campo e sugestão. O favicon acompanha `prefers-color-scheme`, não o tema escolhido na interface.
