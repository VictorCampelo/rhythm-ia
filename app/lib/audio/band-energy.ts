export const calculateBandEnergy=(frame:Float32Array,start:number,end:number)=>{
  let energy=0
  for(let i=start;i<Math.min(end,frame.length);i++) energy+=frame[i]*frame[i]
  return energy/(end-start)
}
