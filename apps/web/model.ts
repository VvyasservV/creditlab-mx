export const roundPercent=(cents:number,percent:number)=>Math.floor((cents*percent+50)/100)
export function project(values:number[],cut:number,due:number,payFirst=true,days=31){
 if(![28,29,30,31].includes(days)||values.length!==6||values.some(v=>!Number.isSafeInteger(v)||v<0||v>99999999999)||!Number.isInteger(due)||due<1||due>31||![0,10,20].includes(cut)) throw Error("Invalid scenario")
 const [income,expenses,debt,payment,opening,shock]=values
 const net=roundPercent(income,100-cut)
 return calendar(net,expenses,debt,payment,opening,shock,due,payFirst,days)
}

// Adjust scheduled dates before adding delays. A late deposit may cross month-end.
export function calendar(net:number,expenses:number,debt:number,payment:number,opening:number,shock:number,
 due:number,payFirst:boolean,days:number,delays=[0,0],extra=0,extraDay=1,carry=0,carryDay=1,early=0,earlyDay=1){
 const first=Math.floor(net/2),half=Math.floor(expenses/2)
 const events:[number,string,number][]=[[15,'Primera quincena',first],[30,'Segunda quincena',net-first],[due,'Nuevo crédito',-payment],[16,'Gastos de quincena',-half],[31,'Gastos de quincena',half-expenses],[31,'Deudas actuales',-debt],[20,'Imprevisto',-shock]]
 for(const event of events)event[0]=Math.min(days,event[0])
 events[0][0]+=delays[0]
 events[1][0]+=delays[1]
 if(early)events.push([earlyDay,"Primera quincena pendiente",early])
 if(carry)events.push([carryDay,"Quincena pendiente",carry])
 if(extra)events.push([extraDay,'Emergencia adicional',-extra])
 let balance=opening
 const rows=events.filter(e=>e[2] && e[0]<=days).sort((a,b)=>a[0]-b[0] || (payFirst?1:-1)*(Math.sign(a[2])-Math.sign(b[2]))).map(([day,label,amount])=>({day,label,amount,balance:balance+=amount}))
 const firstNegative=rows.find(r=>r.balance<0)
 const firstGap=firstNegative && rows.filter(r=>r.day===firstNegative.day)
   .reduce((low,r)=>r.balance<low.balance?r:low,firstNegative)
 return {debtShare:net===0?null:(debt+payment)/net,rows,balance,minimum:Math.min(opening,...rows.map(r=>r.balance)),firstGap,flow:balance-opening}
}

export function quote(principal:number, payment:number, months:number, fee:number){
 if (![principal,payment,months,fee].every(Number.isSafeInteger)||principal<=0||payment<=0||months<1||months>600||fee<0||!Number.isSafeInteger(payment*months+fee)) throw Error('Invalid quote')
 const total=payment*months+fee
 return {total,cost:total-principal}
}
