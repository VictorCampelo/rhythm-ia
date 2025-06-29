export interface FrequencyAnalysis { bass:number; mid:number; treble:number; energy:number }

export type NoteType = 'bass' | 'mid' | 'treble' | 'full'

export interface OnsetData {
  time:number
  frequency:FrequencyAnalysis
  strength:number
  type:NoteType
  patternId?:string
  flux:number
}
