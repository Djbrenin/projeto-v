// Apaga a pasta ios/ para gerar de novo com "npm run refaz". Mudanças feitas à mão no Xcode se perdem.
import {rmSync} from 'node:fs';
rmSync(new URL('./ios',import.meta.url),{recursive:true,force:true});
