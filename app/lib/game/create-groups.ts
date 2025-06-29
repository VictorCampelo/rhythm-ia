import {OnsetData} from '../shared/types'

export const createGroups=(onsets:OnsetData[],isMobile:boolean)=>{
  const groups:OnsetData[][]=[]
  if(!onsets.length)return groups
  const min=3,max=isMobile?5:6
  let cur:OnsetData[]=[]
  let last:OnsetData|null=null
  for(const onset of onsets){
    if(!cur.length){cur.push(onset);last=onset;continue}
    const diff=(onset.time-(last as OnsetData).time)*1000
    const avg=cur.reduce((s,o)=>s+o.strength,0)/cur.length
    const ratio=onset.strength/avg
    let brk=false
    if(cur.length>=max)brk=true
    else if(diff>1200)brk=true
    else if(diff>800&&cur.length>=4)brk=true
    else if(cur.length>=min&&onset.patternId&&last?.patternId&&onset.patternId!==last.patternId)brk=true
    else if(cur.length>=min&&(ratio>1.8||ratio<0.5))brk=true
    if(brk){if(cur.length>=min)groups.push([...cur]);cur=[onset]} else cur.push(onset)
    last=onset
  }
  if(cur.length>=min)groups.push(cur)
  else if(groups.length){const lg=groups[groups.length-1];if(lg.length+cur.length<=max)lg.push(...cur)}
  return groups
}
