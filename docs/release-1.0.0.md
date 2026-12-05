# Plano de release v1.0.0 — ainda não autorizada
## Gates
- CI verde, lockfile versionado e npm ci; avisos de terceiros sem pendências; auditoria de dependências.
- Homologação visual, PDF (incluindo multipágina), OG e favicon.
- Origem HTTPS confirmada no Eurobase Free, quota/custo zero, contrato/DPA e bases legais confirmadas, textos jurídicos aprovados.
- Atualizar versão package.json e lockfile, CHANGELOG seção 1.0.0, textos de versão e retirar minutas apenas após aprovação. Sem alterar formatos manifestos 1/2.
- Build com THENWHOVEN_PUBLIC_ORIGIN e THENWHOVEN_RELEASE=1; npm run check:release. Testar páginas indexáveis, noindex variantes, robots, sitemap, canonicals, PNG OG, assets e limites.
## Ordem autorizada posteriormente
1. Revisar e aprovar PR #1 após CI final. Merge sem force.
2. Criar tag Git anotada v1.0.0 no commit efetivamente incorporado em main, SemVer 2.0.0. Não criar tag antes de confirmar merge e versão.
3. Publicar GitHub Release 1.0.0 com notas do CHANGELOG, limitações reais e link do commit/tag.
4. Eurobase Free: Static site, branch main, Node 24, instalação npm ci --ignore-scripts --no-audit --no-fund, build npm run build && npm run check:release, output dist; variáveis acima. Confirmar configuração real da plataforma e nenhuma cobrança antes.
5. Homologar HTTPS, rotas, ausência de acesso a registros remotos, resposta de headers/404, legal, SEO, OG, fluxo local com dados sintéticos. Não enviar conteúdo real a provedores. Se falhar, reverter pelo mecanismo de deployment anterior; não reescrever tag publicada.
## Nota de release proposta
Primeira versão estável: registro e verificação local de evidências; manifestos 1/2, SHA-256 incremental, certificado, ZIP, anexos temporais, revisões, histórico, lixeira, backup, guia e temas. Limites 10/10 ativos e ~16 MiB agregados. FreeTSA no navegador pode falhar e OTS manual; nenhum carimbo validado automaticamente. A publicação não equivale a registro oficial ou certificação ICP-Brasil.

## B14.8 — Checklist de execução
Estética aprovada pelo usuário; ajuste pontual final nos recortes. Versão da interface/PDF/pacote centralizada em package.json. Não atualizar 1.0.0 antes da aprovação final e da remoção de minutas. A origem exata precisa ser confirmada pelo painel Eurobase; não criar projeto antecipadamente. O texto de licença MIT declarado para brotli/dfa foi suplementado com texto SPDX e atribuição expressa, sem declarar recuperação de LICENSE inexistente. Validar o inventário, avisos e auditoria da CI. Verificar páginas públicas, SEO, OG e cabeçalhos no host; _headers não é garantia de configuração NGINX. Não ativar cobrança ou mudar visibilidade.
