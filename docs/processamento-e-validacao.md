# Processamento e verificação independente — B07
Hash SHA-256 incremental via @noble/hashes 2.4.0 (MIT), usando blocos de 1 MiB e Web Worker na interface, limite experimental de 2 GiB por arquivo. Manifesto formato 1 preserva a mesma serialização; limites de tamanho ampliados apenas para metadados de evidência. POC Web Crypto e hashes dos manifestos/anexos mantidos. ZIP STORE continua limitado a 64 MiB total e 32 MiB por entrada; arquivos maiores são comparados individualmente e não incluídos no pacote. Testes de Node incluem leitura simulada de 33 MiB com blocos limitados, sem alocar todo o arquivo; homologação real de navegador e desempenho pendentes. Fonte https://github.com/paulmillr/noble-hashes.
## Verificar RFC 3161 independentemente
Em máquina confiável com Node e OpenSSL 3, após npm install, obtenha a raiz e o certificado TSA de fonte independente e confira suas impressões digitais. Use:
```sh
npm run verify:tsa -- manifesto.json arquivo.tsq arquivo.tsr raiz-confiavel.pem tsa.crt
```
O script valida o manifesto, confere o imprint do TSQ e executa openssl ts -verify usando a âncora explicitamente fornecida, sem caminhos/pools padrão. Não avalia revogação, política de confiança da autoridade ou validade jurídica; não modifica o certificado nem importa o resultado como prova válida no navegador. Fonte https://freetsa.org/index_en.php. OTS permanece manual. Teste real de emissão de provedor e homologação OpenSSL pendentes.
