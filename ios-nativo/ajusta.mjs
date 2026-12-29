// Deixa o projeto do Xcode com os textos, permissões e ícones do Projeto V. Pode rodar quantas vezes quiser.
import {readFileSync,writeFileSync,copyFileSync,existsSync} from 'node:fs';
const u=p=>new URL(p,import.meta.url),le=p=>readFileSync(u(p),'utf8'),grava=(p,s)=>{if(!existsSync(u(p))||le(p)!==s)writeFileSync(u(p),s)};
const APP='./ios/App/App/',PROJ='./ios/App/App.xcodeproj/project.pbxproj';
if(!existsSync(u(PROJ))){console.error('Falta a pasta ios/. Rode: npm run refaz');process.exit(1)}
const S=x=>`<string>${x}</string>`,CH={
  CFBundleDevelopmentRegion:S('pt-BR'),
  CFBundleLocalizations:'<array><string>pt-BR</string></array>',
  NSBluetoothAlwaysUsageDescription:S('O Projeto V usa o Bluetooth para mostrar ao vivo os batimentos da sua pulseira durante o treino.'),
  NSHealthShareUsageDescription:S('O Projeto V lê a sua frequência cardíaca no app Saúde para completar os treinos já feitos. A leitura fica só neste iPhone.'),
  // o plugin de saúde também sabe gravar, e a Apple confere este texto mesmo sem uso. O app nunca pede para gravar
  NSHealthUpdateUsageDescription:S('O Projeto V não grava nada no app Saúde.'),
  // o app não usa criptografia própria: evita a pergunta a cada envio
  ITSAppUsesNonExemptEncryption:'<false/>',
  UIUserInterfaceStyle:S('Dark'),// o app é escuro: relógio e bateria em branco
  UIRequiredDeviceCapabilities:'<array><string>arm64</string></array>'};
let p=le(APP+'Info.plist');
for(const[k,v]of Object.entries(CH)){const r=new RegExp(`(<key>${k}</key>\\s*)(<string>[^<]*</string>|<array>[\\s\\S]*?</array>|<true/>|<false/>)`);p=r.test(p)?p.replace(r,(_,a)=>a+v):p.replace(/<\/dict>\s*<\/plist>\s*$/,`\t<key>${k}</key>\n\t${v}\n</dict>\n</plist>\n`)}
grava(APP+'Info.plist',p);
grava(APP+'App.entitlements',`<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
\t<key>com.apple.developer.healthkit</key>
\t<true/>
</dict>
</plist>
`);
const id=JSON.parse(le('./capacitor.config.json')).appId;
let x=le(PROJ);x=x.replace(/PRODUCT_BUNDLE_IDENTIFIER = [^;]+;/g,`PRODUCT_BUNDLE_IDENTIFIER = ${id};`).replace(/\n\t*CODE_SIGN_ENTITLEMENTS = [^;]+;/g,'').replace(/(\n(\t*)INFOPLIST_FILE = App\/Info\.plist;)/g,'\n$2CODE_SIGN_ENTITLEMENTS = App/App.entitlements;$1');
if((x.match(/CODE_SIGN_ENTITLEMENTS/g)||[]).length<2)throw new Error('O modelo do Capacitor mudou: ligue o HealthKit à mão em Signing & Capabilities.');
grava(PROJ,x);
copyFileSync(u('./recursos/icone-1024.png'),u(APP+'Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png'));
for(const f of['splash-2732x2732.png','splash-2732x2732-1.png','splash-2732x2732-2.png'])copyFileSync(u('./recursos/abertura-2732.png'),u(APP+'Assets.xcassets/Splash.imageset/'+f));
console.log('Projeto do Xcode ajustado:',id);
