import {readFile,writeFile,rename} from 'node:fs/promises'
import {pathToFileURL} from 'node:url'
export function parse(inegi,banxico,id,old){
 const s=inegi.Series[0],t=banxico.bmx.series[0]
 if(String(s.INDICADOR)!==id||t.idSerie!=='SF61745')throw Error('Serie incorrecta')
 const levels=new Map()
 for(const o of s.OBSERVATIONS){
  const m=/^(\d{4})[/-](0[1-9]|1[012])$/.exec(o.TIME_PERIOD)
  if(!m||!o.OBS_VALUE)continue
  const k=12*Number(m[1])+Number(m[2])-1
  if(levels.has(k)||!(+o.OBS_VALUE>0))throw Error('Nivel inválido')
  levels.set(k,+o.OBS_VALUE)
 }
 const last=Math.max(...levels.keys()),year=Math.floor(last/12),month=last%12
 if(levels.get(2026*12+10)!==148.176||last<(old.prices.key??2026*12+10))throw Error('Base o periodo incorrecto')
 const change=n=>Math.round(10000*(levels.get(last)/levels.get(last-n)-1))
 const {fecha,dato}=t.datos[0]
 const [day,mo,y]=fecha.split('/').map(Number)
 const date=new Date(Date.UTC(y,mo-1,day))
 const key=date.toISOString().slice(0,10)
 if(!/^\d{2}\/\d{2}\/\d{4}$/.test(fecha)||date.getUTCDate()!==day||date.getUTCMonth()!==mo-1||key<(old.rate.key??'2026-12-17')||!/^\d+(\.\d+)?$/.test(dato)||+dato>100||!(Math.abs(change(1))<=1000&&Math.abs(change(12))<=5000))throw Error('Observación inválida')
 const period=new Date(year,month,1).toLocaleDateString('es-MX',{month:'long',year:'numeric'})
 return {prices:{period,key:last,release:period,monthBP:change(1),yearBP:change(12),source:'https://www.inegi.org.mx/temas/inpc/'},
 rate:{release:fecha,key,targetBP:Math.round(+dato*100),source:'https://www.banxico.org.mx/SieInternet/consultarDirectorioInternetAction.do?sector=18&accion=consultarCuadro&idCuadro=CF101'}}
}
async function get(url,headers={}){
 const r=await fetch(url,{headers,redirect:'error',signal:AbortSignal.timeout(20000)})
 if(!r.ok)throw Error('API')
 return r.json()
}
async function update(){
 const {INEGI_TOKEN:token,BANXICO_TOKEN:bank,INPC_ID:id,INEGI_BANK:base='BISE'}=process.env
 if(!token&&!bank&&process.argv.includes('--optional'))return
 if(!token||!bank||!/^\d+$/.test(id??'')||!['BISE','BIE'].includes(base))throw Error('Configuración')
 const file=new URL('../apps/web/economy.json',import.meta.url)
 const a=await get('https://www.inegi.org.mx/app/api/indicadores/desarrolladores/jsonxml/INDICATOR/'+id+'/es/00/false/'+base+'/2.0/'+encodeURIComponent(token)+'?type=json')
 const b=await get('https://www.banxico.org.mx/SieAPIRest/service/v1/series/SF61745/datos/oportuno',{'Bmx-Token':bank})
 const result=parse(a,b,id,JSON.parse(await readFile(file,'utf8')))
 const temp=new URL('economy.json.tmp',file)
 await writeFile(temp,JSON.stringify(result,null,2)+'\n')
 await rename(temp,file)
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)update().catch(()=>{
 console.error('No se actualizaron los indicadores. Revisa las credenciales, la serie del INPC y las fechas. Se conserva la copia anterior.')
 if(!process.argv.includes('--optional'))process.exitCode=1
})
