import {OnsetData} from '../shared/types'
import {GlobalPositionManager} from './position-manager'

const cos=(deg:number)=>Math.cos(deg*Math.PI/180)
const cosMin=cos(20)
const angleValid=(a:{x:number;y:number},b:{x:number;y:number},c:{x:number;y:number})=>{
  const v1={x:a.x-b.x,y:a.y-b.y}
  const v2={x:c.x-b.x,y:c.y-b.y}
  const dot=v1.x*v2.x+v1.y*v2.y
  const m1=Math.hypot(v1.x,v1.y)
  const m2=Math.hypot(v2.x,v2.y)
  if(m1===0||m2===0)return false
  return dot/(m1*m2)<=cosMin}

export const generatePositions=(group:OnsetData[],margin:number,global:GlobalPositionManager,isMobile:boolean,rng:()=>number)=>{
  const out:{x:number;y:number}[]=[]
  const minDist=isMobile?0.25:0.2
  for(let i=0;i<group.length;i++){
    const time=group[i].time*1000
    let pos:any=null,ok=false,att=0,max=200
    while(!ok&&att<max){att++
      if(i>0){const prev=out[i-1],radius=isMobile?0.45:0.4,ang=rng()*Math.PI*2,r=rng()*radius
        pos={x:prev.x+Math.cos(ang)*r,y:prev.y+Math.sin(ang)*r}
      }else pos=global.find(time,minDist)
      if(i<2)ok=global.valid(pos.x,pos.y,time,minDist)
      else ok=global.valid(pos.x,pos.y,time,minDist)&&angleValid(out[i-2],out[i-1],pos)
      if(att>max/2&&!ok){pos=global.find(time,minDist);ok=i<2?true:angleValid(out[i-2],out[i-1],pos)}
    }
    const final=pos||global.find(time,minDist)
    out.push(final)
    global.register(final.x,final.y,time)
  }
  return out
}
