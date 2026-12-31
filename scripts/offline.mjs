import {readFile,writeFile,mkdir,readdir} from 'node:fs/promises'
const root='apps/web/dist'
const dir=root+'/assets'
const assets=await readdir(dir)
const load=async ext=>{
 const names=assets.filter(f=>f.endsWith(ext))
 if(names.length!==1)throw Error('Se necesita un solo archivo '+ext)
 return readFile(dir+'/'+names[0],'utf8')
}
const js=(await load('.js')).replace(/<\/script/gi,'<\\/script')
const css=await load('.css')
await mkdir('release',{recursive:true})
for(const [name,route] of Object.entries({CreditLab_MX:'',CreditLab_Piloto:'pilot',Mexico_en_datos:'mexico',Laboratorio:'laboratorio',Escenarios:'escenarios'})){
 const start=route&&route!=='pilot'?"if(!location.hash)history.replaceState(null,'','#"+route+"');":''
 const html=`<!doctype html><html lang="es-MX"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none';style-src 'unsafe-inline';script-src 'unsafe-inline';base-uri 'none';form-action 'none'"><title>CreditLab MX</title><style>${css}</style></head><body style="margin:0" ${route==='pilot'?'data-pilot':''}><div id="root"></div><script>${start}${js}</script></body></html>`
 await writeFile('release/'+name+'.html',html)
}
