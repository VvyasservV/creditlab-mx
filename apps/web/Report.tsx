import React,{useState} from 'react'
import {PDFDocument,StandardFonts,rgb} from 'pdf-lib'

type ReportProps={title:string, file:string, sections:[string,string[]][]}

function download(blob:Blob,file:string){
 const link=document.createElement('a')
 link.download=file
 link.href=URL.createObjectURL(blob)
 link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}

async function makePdf({title,sections}:ReportProps){
 const doc=await PDFDocument.create()
 doc.setTitle(title)
 doc.setLanguage('es-MX')
 doc.setAuthor('CreditLab MX')
 const normal=await doc.embedFont(StandardFonts.Helvetica)
 const bold=await doc.embedFont(StandardFonts.HelveticaBold)
 const ink=rgb(.07,.16,.27),blue=rgb(.08,.29,.60)
 function page(){
  const sheet=doc.addPage([595,842])
  sheet.drawRectangle({x:0,y:780,width:595,height:62,color:ink})
  sheet.drawText('CreditLab MX     /     '+title,{x:40,y:803,size:16,font:bold,color:rgb(1,1,1)})
  sheet.drawText('CreditLab MX    /    Uso educativo    /    Generado en tu dispositivo',{x:40,y:26,size:10,font:normal,color:ink})
  sheet.drawText(String(doc.getPageCount()),{x:530,y:26,size:10,font:bold,color:ink})
  return sheet
 }
 let sheet=page(),y=750
 function space(n:number){
  if(y-n<46){sheet=page();y=750}
 }
 for(const [label,rows] of sections){
  space(59)
  sheet.drawText(label,{x:40,y,size:14,font:bold,color:blue})
  y-=23
  for(const text of rows){
   const lines:string[]=[]
   let line=''
   for(const word of text.replace(/−/g,'-').split(/\s+/)){
    const next=line?line+' '+word:word
    if(normal.widthOfTextAtSize(next,12)>505){lines.push(line);line=word}
    else line=next
   }
   lines.push(line)
   space(lines.length*17)
   for(const l of lines){
    sheet.drawText(l,{x:40,y,font:normal,size:12,color:ink})
    y-=17
   }
   y-=4
  }
  y-=10
 }
 return new Blob([new Uint8Array(await doc.save())],{type:'application/pdf'})
}

export default function Report(props:ReportProps){
 const [busy,setBusy]=useState(false),[notice,setNotice]=useState('')
 const name='CreditLab_'+props.file
 async function pdf(){
  setBusy(true)
  setNotice('Preparando el PDF…')
  try{
   download(await makePdf(props),name+'.pdf')
   setNotice('PDF preparado. Revisa tus descargas.')
  }catch{setNotice('No se pudo crear el PDF. Puedes guardar la versión de texto.')}
  finally{setBusy(false)}
 }
 function text(){
  const contents=[props.title,...props.sections.map(([label,rows])=>[label,...rows].join('\n'))]
  download(new Blob([contents.join('\n\n')],{type:'text/plain;charset=utf-8'}),name+'.txt')
  setNotice('Texto preparado. Revisa tus descargas.')
 }
 return <div className="report" role="group" aria-label={'Informe de '+props.title}>
 <button disabled={busy} onClick={pdf}>Descargar PDF de {props.title}</button>
 <button onClick={text}>Guardar como texto</button>
 <p>El archivo incluye los datos de esta vista. Se genera en tu dispositivo.</p>
 <div className="sr" role="status">{notice}</div>
 {notice&&<p aria-hidden="true">{notice}</p>}
 </div>
}
