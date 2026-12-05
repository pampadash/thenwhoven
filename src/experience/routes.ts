export const pages=[['Início','Início'],['Certificar','Certificar'],['Verificar','Verificar'],['Registros','Registros'],['Guia','Guia'],['Configurações','Configurações']] as const;
export type Page=typeof pages[number][0];
export function supportsNativeRoute(ua:string,available:boolean){return available&&!(/AppleWebKit/i.test(ua)&&!/(Chrome|Chromium|Edg|OPR)\//i.test(ua))}
