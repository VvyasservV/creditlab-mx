export function compare(amounts:number[],centers:number[][]){
 const total=amounts.reduce((x,y)=>x+y,0)
 if(total<=0||amounts.some(x=>!Number.isFinite(x)||x<0))return null
 const shares=amounts.map(x=>x/total)
 const ranks=centers.map((center,i)=>{
  const errors=center.map((v,k)=>(v-shares[k])**2)
  return {i,errors,d:errors.reduce((a,b)=>a+b,0)}
 }).sort((a,b)=>a.d-b.d)
 const [first,next]=ranks
 const gains=first.errors.map((v,k)=>({k,gain:next.errors[k]-v})).sort((a,b)=>b.gain-a.gain)
 return {first,next,shares,gains,total}
}
