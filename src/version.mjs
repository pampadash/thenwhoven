// Fonte única de versão para a aplicação e documentos.
import pkg from '../package.json' with {type:'json'};
export const VERSION=pkg.version;
export const IS_PREVIEW=VERSION!=='1.0.0';
export const VERSION_LABEL='v'+VERSION+(IS_PREVIEW?' · Prévia':'');
