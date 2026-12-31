import {chromium} from 'playwright'
import {mkdir} from 'node:fs/promises'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
const browser=await chromium.launch({executablePath:process.env.CHROME||undefined})
try{
 const page=await browser.newPage({viewport:{width:1280,height:850},reducedMotion:'reduce'})
 await mkdir('docs/demo',{recursive:true})
 const bad=[]
 page.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith('http://127.0.0.1:'))bad.push(r.url())})
 page.on('pageerror',err=>bad.push(err.message))
 await page.goto(process.env.LOCAL_PREVIEW||pathToFileURL(resolve('release/CreditLab_MX.html')).href)
 const shot=async(name)=>{await page.evaluate(()=>window.scrollTo(0,0));await page.screenshot({path:'docs/demo/'+name+'.png'})}
 const button=name=>page.getByRole('button',{name,exact:true})
 await button('Revisar mi presupuesto').click()
 await page.locator('#result').waitFor()
 await shot('calendario')
 await button('Usar mensualidad B').click()
 await page.locator('#result').filter({hasText:'2,950'}).waitFor()
 await shot('oferta')
 await button('Escenarios').click()
 await page.locator('#outcome').waitFor()
 await shot('escenarios')
 await button('México en datos').click()
 await page.locator('#indicadores').waitFor()
 await shot('mexico')
 await button('Laboratorio').click()
 await button('Experimentos').click()
 await page.locator('#experiments').waitFor()
 await shot('modelos')
 if(bad.length)throw Error(bad.join(','))
} finally {await browser.close()}
