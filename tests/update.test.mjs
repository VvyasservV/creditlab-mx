import {parse} from '../scripts/update.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
test('contrato de indicadores, periodos y rechazos',()=>{
 const s={Series:[{INDICADOR:'1',OBSERVATIONS:['2026/11','2026/10','2025/11'].map((TIME_PERIOD,i)=>({TIME_PERIOD,OBS_VALUE:[148.176,147.03,142.64][i]}))}]}
 const b={bmx:{series:[{idSerie:'SF61745',datos:[{fecha:'18/12/2026',dato:'6.25'}]}]}}
 const run=()=>parse(s,b,'1',{prices:{},rate:{}})
 assert.equal(run().prices.monthBP,78)
 assert.equal(run().rate.targetBP,625)
 b.bmx.series[0].datos[0].dato='N/E'
 assert.throws(run)
 b.bmx.series[0].datos[0].dato='6'
 s.Series[0].OBSERVATIONS.pop()
 assert.throws(run)
})
