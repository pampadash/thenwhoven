# Contrato do certificado personalizado

Referências oficiais fornecidas em 04/12/2026, preservadas como anexos da conversa:
- thenwhoven-modelo-certificado-personalizado.docx — SHA-256 5ad8fbad435796c92d90bb7953d6f2d6736a427fdb3653973b6027d707a3f101
- thenwhoven-modelo-certificado-personalizado.pdf — SHA-256 90a2e946139ac6e397e9f7a090cdf5ae203ec2a0d2e2e9cdcaa182e4a6833450
- Thenwhoven_Logo_Símbolo.svg — SHA-256 be218cf2f988378dd08840449e7d39e0a62ae789ec2d2b29293e5054e1ce7f76

PDF A4, duas páginas de referência, margem lateral 51 pt e vertical 46,75 pt no DOCX, rodapé 18,45 pt. Cabeçalho com símbolo preto e nome THENWHOVEN, slogan, título centralizado, regra horizontal. Arial corpo ~9,8 pt, rótulos/observações 8,2 pt, Calibri Bold 27 pt título e 12 pt seções, Consolas 9 pt hashes; cores #18181A e #606168, cinza claro nas linhas destacadas. Usar fontes licenciadas equivalentes e validar visualmente; não redistribuir fontes proprietárias.
Seções 01 Identificação do declarante; 02 Objeto do registro; 03 Síntese das evidências; 04 Referências temporais. Anexo técnico a partir de página nova: 05 Inventário de evidências digitais; 06 Manifesto e provas temporais; 07 Como verificar; 08 Observações e limites. Paginação dinâmica, repetir blocos de evidências e provas, evitar órfãos e cortes, omitir opcionais e separadores vazios. Não limitar a duas páginas. Preservar texto fixo, logo, hierarquia e limites do original.

## Campos (40 distintos)
- registro: id, revisao, criado_em_utc, observacoes
- emissao: data, data_utc
- temporal: estado, referencia_validada
- manifesto: versao, nome_arquivo, sha256
- declarante: nome, nome_profissional, tipo_documento, documento, contato, localidade, relacao
- objeto: titulo, categoria, descricao, declaracao, texto
- evidencias: quantidade, tamanho_total
- evidencia (repetível): caminho, tamanho_bytes, tipo, sha256, descricao
- prova (repetível): metodo, provedor, estado, referencia_utc, arquivo, referencia, verificada_em_utc
- verificacao: url, arquivos_associados
- software: versao

Cada campo no DOCX usa chaves duplas. O manifesto deve vincular os dados declarados e os hashes; provas vinculadas aos bytes exatos do manifesto. A data local não prova anterioridade. Somente mostrar referência validada após verificação efetiva. Não afirmar que o manifesto autentica todos os bytes do PDF. O símbolo não é QR funcional. Originais opcionais no ZIP, não persistidos no navegador. Modelo de dados final e motor PDF ainda pendentes.

## Revisão de campos — B14.5 (05/12/2026)
Reabertos os DOCX/PDF oficiais e conferidos seus hashes, texto e duas páginas renderizadas. AED original main src/main.ts e árvore 38df2cf28a3d6deadcee7b8b7807303225cfce09: landing conceitual sem emissão ou campos funcionais; não inventar requisitos do AED. Decisão de implementação: nome/razão social e título obrigatórios; evidência arquivo(s) ou texto não vazio (ambos permitidos). Nome profissional, categoria, relação, finalidade, declaração, contato, localidade, observações e descrição por arquivo opcionais; tipo e número de documento condicionais entre si, sem autenticar identidade ou impor formato nacional. Sugestões abertas para tipo, categoria e relação. Metadados técnicos, data UTC, hash, UUID, revisão e provas gerados pelo sistema. Valores de identificação/título novos aparados nas bordas; textos livres preservados exatamente, inclusive espaços/quebras; nenhuma alteração do parser/serialização dos formatos 1 e 2 existentes. Validação antes de hashing, descrição individual até 2000 caracteres, paginação 10 itens sem reduzir capacidade. Inspeção PDF amplia ocorrências de campos opcionais presentes, vínculo anterior, tipos e descrições. Não confundir ocorrência com autenticação. Layout do PDF segue referência, fidelidade final ainda a homologar.

Complemento documental: reintroduz faixa cinza de identificação/síntese, regras horizontais do original e subtítulos; certificado individual referencia nomes CERT-AAAA-UUID-Rnn e anexos pelo nome exportável, pacote referencia manifesto.json/certificado.pdf/provas/. Seção 06 diferencia método, autoridade/calendário não confirmado, estado, referência temporal não verificada e hash do anexo. Instante de verificação validada não é fabricado. Endereço público do verificador ainda indefinido, indicação à área Verificar. Fonte Roboto continua provisória; não redistribuir Arial/Calibri/Consolas. Revisão visual e testes PDF multipágina ainda necessários. O DOCX/PDF oficial de referência não foi alterado.

B14.6: Guia didático apresenta cada campo, condição, exemplo e sugestões exatamente com a terminologia do formulário. Sugestões continuam abertas (não restringem categoria, tipo de documento ou relação). Lixeira não modifica manifesto ou certificado. Favicon segue preferência do navegador independentemente do tema da interface.
