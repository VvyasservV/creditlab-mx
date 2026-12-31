import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
const browser=await chromium.launch({executablePath:process.env.CHROME||undefined})
try{
 for(const width of [320,390,768,1280]){
  const page=await browser.newPage({viewport:{width,height:980},bypassCSP:true,reducedMotion:'reduce'})
  page.setDefaultTimeout(5000)
  const button=name=>page.getByRole('button',{name,exact:true})
  const check=async()=>{
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width)
   assert.deepEqual(await page.evaluate(async()=> (await axe.run()).violations.map(v=>[v.id,v.nodes[0].target])),[])
  }
  await page.goto(pathToFileURL(resolve('release/CreditLab_MX.html')).href)
  await page.locator('#inicio').waitFor()
  await page.addScriptTag({path:'node_modules/axe-core/axe.min.js'})
  await check()
  await page.screenshot({path:'release/home'+width+'.png',fullPage:true})
  await page.keyboard.press('Tab')
  await page.keyboard.press('Enter')
  assert.equal(await page.evaluate(()=>document.activeElement.id),'inicio')
  await button('Revisar mi presupuesto').focus()
  await page.keyboard.press('Enter')
  await page.waitForFunction(()=>document.activeElement.id==='simulador')
  await page.locator('#v0').fill('17800')
  await button('Inicio').click()
  await page.getByRole('radio',{name:'Detallado'}).check()
  for(const [i,id] of ['offers','pruebas','indicadores','experimento'].entries()){
   await page.locator('.pathways button').nth(i).click()
   await page.waitForFunction(id=>document.activeElement.id===id,id)
   await button('Inicio').click()
  }
  assert.equal(await page.locator('#v0').inputValue(),'17800')
  await button('Texto grande').click()
  await button('Alto contraste').click()
  await check()
  await page.addStyleTag({content:'*{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}p{margin-bottom:2em!important}'})
  await check()
  await page.emulateMedia({forcedColors:'active'})
  await check()
  await page.close()
  console.log('Inicio',width,'OK')
 }
}finally{await browser.close()}
