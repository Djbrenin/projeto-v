// Confere o que dá para conferir sem Xcode: arquivos, permissões, plugins e se a ponte do app usa métodos que os plugins têm.
import {readFileSync,existsSync} from 'node:fs';
const u=p=>new URL(p,import.meta.url),le=p=>existsSync(u(p))?readFileSync(u(p),'utf8'):'',ruim=[],ok=(c,m)=>c||ruim.push(m);
const pl=le('./ios/App/App/Info.plist'),pr=le('./ios/App/App.xcodeproj/project.pbxproj'),sp=le('./ios/App/CapApp-SPM/Package.swift');
for(const k of['NSBluetoothAlwaysUsageDescription','NSHealthShareUsageDescription','NSHealthUpdateUsageDescription'])ok(new RegExp(`<key>${k}</key>\\s*<string>.{20,}</string>`).test(pl),`Info.plist sem ${k}`);
ok(/com\.apple\.developer\.healthkit/.test(le('./ios/App/App/App.entitlements')),'falta a capacidade HealthKit');ok((pr.match(/CODE_SIGN_ENTITLEMENTS = App\/App\.entitlements/g)||[]).length===2,'o projeto não aponta para App.entitlements');
ok(pr.includes(`PRODUCT_BUNDLE_IDENTIFIER = ${JSON.parse(le('./capacitor.config.json')).appId};`),'identificador diferente do capacitor.config.json');
for(const f of['index.html','app.js','ios.js','body.js','style.css'])ok(existsSync(u('./ios/App/App/public/'+f)),`o app não foi copiado: ${f}. Rode npm run sincroniza`);
ok(!existsSync(u('./ios/App/App/public/sw.js')),'o sw.js não deveria ir para o app nativo');
const USA={'@capacitor-community/bluetooth-le':['BluetoothLe',['initialize','setDisplayStrings','requestDevice','connect','disconnect','startNotifications']],'@capgo/capacitor-health':['Health',['isAvailable','requestAuthorization','readSamples']],'@capacitor/local-notifications':['LocalNotifications',['requestPermissions','getPending','cancel','schedule']],'@capacitor/filesystem':['Filesystem',['writeFile']],'@capacitor/share':['Share',['share']],'@capacitor-community/keep-awake':['KeepAwake',['keepAwake','allowSleep']]};
const {globSync}=await import('node:fs');const js=le('./www/ios.js');
for(const[pac,[nome,ms]]of Object.entries(USA)){const sw=globSync('ios/**/*.swift',{cwd:u('./node_modules/'+pac+'/')}).map(f=>le('./node_modules/'+pac+'/'+f)).join('\n');
  ok(sp.includes(pac),`Package.swift sem ${pac}`);ok(new RegExp(`jsName\\s*=\\s*"${nome}"`).test(sw),`${pac}: o plugin não se chama ${nome}`);ok(new RegExp(`["'\`]${nome}["'\`]`).test(js),`app/ios.js não usa ${nome}`);
  for(const m of ms)ok(new RegExp(`CAPPluginMethod\\((?:name:\\s*)?"${m}"`).test(sw)||new RegExp(`CAPPluginMethod\\(#selector\\(${m}`).test(sw)||new RegExp(`func ${m}\\(`).test(sw),`${pac}: não achei o método ${m}`)}
console.log(ruim.length?'FALHOU\n - '+ruim.join('\n - '):'Tudo no lugar. Falta compilar, e isso só o Xcode faz.');process.exit(ruim.length?1:0);
