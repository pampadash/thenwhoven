# Continuidade — 04/12/2026
THENWHOVEN; slogan: O tempo passa. A evidência permanece. Repo privado, Eurobase Free (segunda vaga confirmada pelo usuário), custo adicional zero. Meta 10/12/2026. DOCX/PDF/SVG oficiais em anexos; contrato docs/modelo-certificado.md; referência visual CRONOSSOM/WHEEKFLOW; gate visual final obrigatório.
B02: main e58d444, PR #1 rascunho, branch feat/estrutura-inicial 7023ce9, CI núcleo aprovada 13 testes.
B03: adiciona React/TS/Vite, tema claro/escuro/sistema, navegação, manifesto experimental formato 1 com dados declarados vinculados, histórico IndexedDB sem originais, comparação e exportação JSON. Mantém POC e seus testes. 8 testes novos; CI ampliada para typecheck/build; resultado ainda não verificado neste arquivo. Dependências diretas fixadas; lockfile e validação de navegador pendentes. Limites 32 MiB/arquivo, 2 MiB manifesto, 1000 entradas. Ainda sem PDF/ZIP, timestamp, backups, SEO final ou documentos legais; noindex provisório. Sem versão estável ou deploy. Próximo: validar CI, lockfile, streaming, armazenamento/backup, PDF e ZIP, provedores temporais, estética, SEO e jurídicos.
Notion: https://app.notion.com/p/42c272055e2281f0b2f0ffb7847dbea5

B03 revisão: CI do commit 45f456e (run 47411533943) job validate concluído com sucesso, incluindo npm install e npm run validate. Reforço posterior rejeita UUID/nonce não textuais e BOM UTF-8; adiciona dois testes. CI do reforço a verificar.

B03 CI d8d6bc5 concluída success. B04: PDF experimental (pdfmake, Roboto provisória, SVG local), ZIP exportação sem originais/provas, backup JSON validado e restauração atômica sem sobrescrita, UI de exportação/restauração. Seis testes novos; CI a confirmar. Leitura ZIP arbitrária, validação de renderização, navegador, provas temporais, streaming, lockfile, SEO/jurídicos e gate visual ainda pendentes. Referência docs/exportacoes.md. Nenhum deploy.

B04 CI 9951ef0 completed/success. B05: leitura restrita ZIP STORE, inventário e comparação de originais; solicitação RFC3161 exportável, tentativa explícita FreeTSA não verificada; OTS manual via site oficial e comparação de cabeçalho. Provas não persistidas/validadas, CORS real e OTS integrado pendentes; sete testes adicionais, CI a confirmar. Sem deploy.

B05: CI do head 3818d61 completed/success. B06: anexos temporais imutáveis em relação ao manifesto, backup e ZIP preservam bytes; restauração agrega anexos de registros idênticos; originais opcionais revalidados antes de exportar. OTS/TSQ correspondência limitada, TSR não verificado. Limites 8 anexos/4 MiB por registro, 64 MiB pacote. Validação temporal real, CORS, streaming, navegador, lockfile, SEO/jurídicos, refinamento visual e fidelidade PDF ainda pendentes. CI a confirmar. Sem deploy.

B06 CI f252ebd completed/success. B07: SHA-256 incremental @noble/hashes 2.4.0, blocos 1 MiB, Worker e progresso na interface, limite experimental 2 GiB por arquivo individual; ZIP mantém limites anteriores. Formato 1 preservado. CLI independente RFC3161 via OpenSSL 3, âncoras explícitas, valida manifesto/imprint TSQ e resposta criptográfica; não é integração automática no browser, não valida revogação. Corrige quebras de linha no LEIA-ME do ZIP. Quatro testes novos, CI pendente; teste de provedor real e navegador ainda pendentes. Sem merge/release/deploy.

B07 revisão: OpenSSL 3.5.5 local rejeitou -no-CApath/-no-CAstore; corrigido para CAfile/CAstore explícitos e CApath vazio temporário. Comando real em fixture sintética validou resposta e rejeitou solicitação divergente. Adicionado teste E2E do CLI com TSA fictícia e rejeição de nonce/imprint divergentes. CI do head ainda a conferir; nenhuma prova de serviço externo real obtida.

CI 47415184052: logs confirmam 47/47 testes aprovados, mas typecheck falhou TS2345 no callback de progresso do Worker. Corrigida assinatura do callback, sem suprimir erro; nova CI necessária.

CI 47415470414: 48/48 testes aprovados (incluindo TSA fictícia), typecheck falhou na passagem Blob para File (TS2345). Corrigidos tipos do Worker e cliente para Blob, compatível com leitura incremental; sem mudança na lógica de manifesto. CI do novo head a verificar.

B07 encerrado: CI 47415604255 completed/success, logs 48/48, typecheck e build aprovados. B08: minutas legais estáticas e SEO provisório, links no rodapé, tema compartilhado e testes de contrato. Domínio, identificação do controlador, contato, bases legais/transferências, revisão de políticas e configuração real obrigatórios antes da publicação. Não liberar indexação agora. CI B08 pendente. Sem deploy.

B08 CI 47416302205 completed/success, logs 51/51. B09: pedido explícito de favicon e OG adaptados ao tema; favicon dinâmico e theme-color em todas páginas, variantes SVG 1200x630 e rotas estáticas de compartilhamento claro/escuro. PNG/JPEG e OG absoluto aguardam origem HTTPS e homologação. Sem dados privados em URLs; 3 testes novos. CI a confirmar. Sem deploy.

B09 revisão: CI 47417032215 success. Geração de PNG OG no build e metadados absolutos condicionados a THENWHOVEN_PUBLIC_ORIGIN (sem liberar noindex), botão copiar link do tema atual, correção inversão das prévias. @resvg/resvg-js dev-only com SVG próprio; tipografia e dependências pendentes de homologação. Dois testes novos. CI novo head a conferir.

B09 head c657c64 CI 47417272419 completed/success. B10 (05/12): Vite 7.3.8 corrige advisory da série 7, Playwright Chromium com três cenários E2E, preview local, CI gera lockfile/audit em artefato temporário. Sem versionar lockfile ainda; aguardar resultados, rever auditoria e licenças. Sem prova externa real ou publicação.

B10 CI 47509888826 completed/success: três E2E aprovados (7,6s), build e testes unitários aprovados. Artefato 15928476638 recuperado, SHA-256 conferido, npm audit 0 vulnerabilidades conhecidas na árvore B10. B11: PDF.js 6.5.438 sob demanda, extração local limitada e comparação de ocorrências textuais com manifesto, PDF opcional ou ZIP. Não comprova autenticidade/assinatura/identidade/tempo. Novo lockfile e auditoria necessários; revisão de licenças pendente. Dois testes unitários e ampliação E2E; CI a confirmar. Sem publicação.

B11 revisão: assertiva E2E exata para localizado/não localizado, cenário com manifesto alterado e espera por término da análise. Exportação do relatório bloqueada durante processamento. CI do novo head pendente.

B11 encerrado: CI 47510346010 success, 58/58 testes e 3/3 E2E; artefato 15928382170 conferido, npm audit 0 vulnerabilidades conhecidas/116 dependências. Lockfile B11 ainda não versionado. B12: diagnóstico FreeTSA opt-in com fixture sintética, pin de certificados publicados em 05/12, Chromium + alternativa Node e OpenSSL; resultados não conferidos ainda. Sem nova dependência, backend ou prova automaticamente validada. OTS segue manual. Sem merge/deploy.

B12 CI 47510615023 aprovada, 58/58 e 3/3 E2E. FreeTSA real via Node verificado OpenSSL; carimbo 05/12/2026 10:41:56 UTC; Chromium Failed to fetch; não comprova CORS, revogação ou confiança independente. B13 adaptação visual CRONOSSOM/WHEEKFLOW: Inter/Anton locais, hero editorial animada, navbar flutuante, tokens, responsividade e reduced motion. CSS nativo leve em vez de palco 3D/Lenis integral, sujeito à aprovação. Capturas E2E desktop/mobile; instruções prévia Windows em docs/refinamento-visual.md. Fontes PDF, OG tipográfico, lockfile final e aprovação visual pendentes; CI a confirmar. Sem merge/deploy.

B13 CI 47510963742 completed/success. B13.2: pedido de reutilização estrutural CRONOSSOM/WHEEKFLOW, assinatura ANTERIORIDADE. Port direto de componentes WHEEKFLOW V1/V11, quatro cenas sticky e rotação, indicador, morph/fallback, Lenis opcional, footer/chrome e marca duas linhas. CI e acabamento estático a confirmar. Sem merge/deploy.

B13.2 acabamento: assinatura visual estática e OG, teste narrativa V11; build gera inventário de avisos, cabeçalhos estáticos, canonical/sitemap condicionais e gates check:build/check:release. Sem liberar indexação; verificação do host, lockfile, licenças ausentes e minutas continuam pendentes. CI a confirmar.

B13.3: usuário aprova hero V11, solicita fundos próprios e alternância lateral. Preservados relógio, rotação, capítulos e crossfade; campo temporal vetorial, trilhas de evidência, matriz ilustrativa, cenas de sequência/comparação/pacote e símbolo centro→direita→esquerda→direita. E2E verifica sinais laterais. CI anterior 47547842245 success; 3 avisos de terceiros pendentes. Sem deploy.

B14 frontend: configurações, guia ampliado, hash avulso e modo anexos/revisões, metadados/inventário no histórico, seleção de pastas e revisão imutável formato 2 com vínculo SHA-256 anterior, preserva formato 1. Limpa seleções de arquivo em troca de página para evitar evidência oculta. Três testes unitários e um E2E adicionais; CI a confirmar. Não valida temporalidade automaticamente. Sem deploy.

B14.1: CI anterior 47549135273 success (61 unitários, 6 E2E). Usuário aprovou aparência, solicitou otimização, semântica, jurídicos e limites de 10 como referências. Limites 10 famílias/10 versões incluindo inicial e ramos, 10 por página, ~16 MiB payload; validação transacional IndexedDB inclusive restore/anexos, sem exclusão automática. Backup individual e remoção folha após confirmação; sem lixeira. Paginação, detalhes sob demanda, progresso Worker limitado, RAF agrupado e pausa aba/fora da hero. 4 novos testes; CI a confirmar. Sem deploy.

B14.2: revisão jurídica semântica, bases propostas e referências LGPD/ANPD/Eurobase atualizadas; identificação/contato e aprovação específicos pendentes. README, AGENTS, llms e gate documental atualizados. Nomes de exportação CERT-AAAA-UUID-Rnn.ext sem dados pessoais; testes de nomes e limite/restauração/remover confirmação. CI a confirmar. Não publicar.

B14.3: usuário confirmou identidade/contato iguais ao WHEEKFLOW e deseja prévia estética final local. CI 47550664957 success (66/66 + 7/7 E2E). Artefato 15945029367 digest verificado; audit 0/119 dependências, lockfile recuperado. Identificação e contatos replicados dos textos publicados v1.0.0, licença proprietária, teste de canais e docs. Minutas não vigentes. Lockfile/versionamento, três avisos, PDF/OG, domínio/DPA e autorização final pendentes. Sem deploy.

B14.4: usuário relata links jurídicos que não abrem. CI anterior 47551177819 success. Arquivos presentes; comportamento conhecido Vite publicDir, corrigido com appType mpa e resolução de seis rotas explícitas em dev/preview. Testes Chromium nas duas origens e acesso direto/reload/retorno/404. Sem nova dependência ou alteração estética. CI a confirmar; hospedagem real ainda não homologada. Sem deploy.

B14.4 complemento: check:performance orçamento 150 KiB gzip de JS/CSS referenciados diretamente; baseline 94,31 kB gzip no log B14.3. E2E impede imports pesados na abertura, exporta OG e PDF sintético para artefato de CI. Não garante desempenho integral. Sem dependência nova. CI a confirmar.

B14.5: usuário aprova frontend e pede revisão de campos conforme AED e DOCX/PDF oficiais. Reabertos ambos os arquivos e AED original read-only; 40 marcadores/8 seções. Campos obrigatórios mínimos nome/título + arquivo ou texto; documento tipo/número condicionado, demais opcionais; dicas, validação pré-hash, descrição individual paginada e preservação do texto. Ampliação de ocorrências PDF. Sem mudança no esquema existente; compatibilidade legada testada. CI anterior 47552739968 success. Nova CI a confirmar. Sem deploy.

B14.5 complemento: PDF individual/pacote referencia nomes realmente exportados; estados, métodos e hash do anexo separados; URL pública não inventada, faixas e linhas do modelo original. Fonte Roboto provisória, revisão visual final pendente. Novo teste de contexto de exportação. CI a confirmar.
