// Núcleo experimental: sem rede, sem persistência e sem dependências externas.
const encoder = new TextEncoder();
const decoder = new TextDecoder('utf-8', { fatal: true });
const HEX = /^[0-9a-f]{64}$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
export const MAX_FILES = 1000;
export const MAX_BUFFER_BYTES = 32 * 1024 * 1024; // Limite experimental; streaming pendente.
export const MAX_MANIFEST_BYTES = 2 * 1024 * 1024;
const bytes = value => {
  if (!(value instanceof Uint8Array)) throw new TypeError('Esperados bytes Uint8Array.');
  return value;
};
export async function sha256(data) {
  bytes(data);
  if (data.byteLength > MAX_BUFFER_BYTES) throw new RangeError('Limite experimental de memória excedido.');
  return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', data)), x => x.toString(16).padStart(2, '0')).join('');
}
function checkPath(path) {
  if (typeof path !== 'string' || !path || path.length > 1024 || /[\\:\u0000-\u001f\u007f]/u.test(path) || path.split('/').some(x => !x || x === '.' || x === '..')) throw new Error('Caminho de evidência inválido.');
  return path;
}
function checkEntries(entries) {
  if (!Array.isArray(entries) || !entries.length || entries.length > MAX_FILES) throw new Error('Quantidade de evidências inválida.');
  const seen = new Set();
  return entries.map(e => {
    if (!e || typeof e !== 'object') throw new Error('Evidência inválida.');
    const path = checkPath(e.path);
    if (seen.has(path)) throw new Error('Caminho duplicado.');
    seen.add(path);
    if (!Number.isSafeInteger(e.size) || e.size < 0 || typeof e.sha256 !== 'string' || !HEX.test(e.sha256)) throw new Error('Metadados inválidos.');
    return {path, size:e.size, sha256:e.sha256};
  }).sort((a,b) => a.path < b.path ? -1 : a.path > b.path ? 1 : 0);
}
export async function describeFile(path, data) {
  return {path:checkPath(path),size:bytes(data).byteLength,sha256:await sha256(data)};
}
// Serialização restrita ao esquema desta POC; não é um canonicalizador JCS geral.
function normalizeManifest(input) {
  if (!input || input.schema !== 'thenwhoven-manifest-poc/1' || typeof input.id !== 'string' || !UUID.test(input.id) || typeof input.nonce !== 'string' || !HEX.test(input.nonce)) throw new Error('Identificação ou esquema inválido.');
  if (typeof input.title !== 'string' || !input.title.trim() || input.title.length > 500) throw new Error('Título inválido.');
  if (typeof input.declaredAt !== 'string' || !Number.isFinite(Date.parse(input.declaredAt)) || new Date(input.declaredAt).toISOString() !== input.declaredAt) throw new Error('Data declarada inválida.');
  return {schema:input.schema,id:input.id,nonce:input.nonce,title:input.title,declaredAt:input.declaredAt,evidence:checkEntries(input.evidence)};
}
export function createManifest(title, evidence) {
  const nonce = Array.from(crypto.getRandomValues(new Uint8Array(32)),x=>x.toString(16).padStart(2,'0')).join('');
  return normalizeManifest({schema:'thenwhoven-manifest-poc/1',id:crypto.randomUUID(),nonce,title,declaredAt:new Date().toISOString(),evidence});
}
export function encodeManifest(manifest) {
  const data = encoder.encode(JSON.stringify(normalizeManifest(manifest)));
  if (data.byteLength > MAX_MANIFEST_BYTES) throw new RangeError('Manifesto excede limite experimental.');
  return data;
}
export function parseManifest(data) {
  bytes(data);
  if (data.byteLength > MAX_MANIFEST_BYTES) throw new RangeError('Manifesto excede limite experimental.');
  const text = decoder.decode(data);
  const parsed = normalizeManifest(JSON.parse(text));
  // Aceita apenas a representação exata produzida pela POC, sem ambiguidades/duplicatas.
  if (text !== decoder.decode(encodeManifest(parsed))) throw new Error('Manifesto fora da representação experimental esperada.');
  return parsed;
}
export async function verifyEvidence(manifestBytes, provided) {
  const manifest = parseManifest(manifestBytes);
  if (!Array.isArray(provided) || provided.length > MAX_FILES) throw new Error('Quantidade de arquivos inválida.');
  const expected = new Map(manifest.evidence.map(e=>[e.path,e]));
  const seen = new Set();
  const results = [];
  for (const item of provided) {
    const path = checkPath(item.path);
    if (seen.has(path)) throw new Error('Arquivo fornecido em duplicidade.');
    seen.add(path);
    const actual = await describeFile(path,item.data);
    const reference = expected.get(path);
    results.push({path,status:!reference?'extra':actual.sha256===reference.sha256&&actual.size===reference.size?'correspondente':'divergente',actual,expected:reference??null});
  }
  for (const reference of manifest.evidence) if (!seen.has(reference.path)) results.push({path:reference.path,status:'ausente',expected:reference,actual:null});
  return {manifestSha256:await sha256(manifestBytes),results,temporalStatus:'nao-verificado',identityStatus:'nao-verificada'};
}
