import React,{createContext,useContext} from 'react'

export const Reading=createContext(false)
export const useDetailed=()=>useContext(Reading)
export function ReadingSwitch({detailed,change}:{detailed:boolean,change:(v:boolean)=>void}){
 return <fieldset className="reading" aria-describedby="modeHint">
  <legend>Modo de lectura</legend>
  <div>{['Sencillo','Detallado'].map((label,i)=>
    <label key={label}><input type="radio" name="reading" value={label} checked={detailed===!!i} onChange={()=>change(!!i)}/>{label}</label>)}</div>
  <span id="modeHint" role="status">{detailed?'Cifras completas, métodos y métricas.':'Explicaciones breves y ejemplos.'}</span>
 </fieldset>
}
