import test from 'node:test'
import assert from 'node:assert/strict'
import data from '../apps/web/households.json' with {type:'json'}
test('ENIGH reproduce cifras nacionales y distribución de rubros',()=>{
 const country=data['0-0']
 assert.equal(country.weight,38830230)
 assert.equal(country.n,91414)
 assert.deepEqual(country.stats.slice(0,3).map(x=>Math.round(x[4]/100)),[77864,47674,17982])
 for(const {stats,n} of Object.values(data)){
  assert.ok(n>=100)
  for(const [,l,m,h] of stats)assert.ok(l<=m&&m<=h)
  assert.ok(Math.abs(stats.slice(2).reduce((s,x)=>s+x[0],0)-stats[1][0])<=5)
 }
})
test('entidades y tramos no duplican hogares',()=>{
 for(let s=0;s<=32;s++)for(const key of ['weight','n']){
  assert.equal(data[s+'-0'][key],[1,2,3].reduce((a,i)=>a+data[s+'-'+i][key],0))
 }
 for(let b=0;b<4;b++){
  const national=data['0-'+b]
  const states=Array.from({length:32},(_,i)=>data[i+1+'-'+b])
  assert.equal(states.reduce((sum,x)=>sum+x.weight,0),national.weight)
  assert.ok(Math.abs(states.reduce((sum,x)=>sum+x.weight*x.stats[1][0],0)/national.weight-national.stats[1][0])<1)
 }
})
