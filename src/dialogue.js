import {DT} from './climb.js'

export function script(pages,prayer){
  return pages.map(rows=>{
    let text=''
    const breaks=[]
    for(const row of rows){
      if(text)breaks.push(text.length)
      text+=row
    }
    return {rows,text,breaks,slow:rows===prayer}
  })
}
export function beginDialogue(pages){
  return {pages,page:0,shown:0,letterWait:0,voice:0}
}
export function pageComplete(state){
  return state.shown===state.pages[state.page].text.length&&state.letterWait<=0
}
// Run on the same clock as the scene. Nothing is queued past a pause or skip.
export function speak(state,emit){
  state.voice=Math.max(0,state.voice-DT)
  if(pageComplete(state))return
  const {text,breaks,slow}=state.pages[state.page]
  state.letterWait-=DT
  if(state.letterWait>0||state.shown===text.length)return
  const i=state.shown++,ch=text[i]
  if(ch==='.'||ch==='?')state.letterWait+=text[i+1]==='.' ? .11 : .28
  else if(ch==='«'||ch==='»'||ch==='¿')state.letterWait+=.08
  else if(ch===',')state.letterWait+=.15
  else if(ch===' ')state.letterWait+=.026
  else{
    state.letterWait+=slow ? .145 : .04
    // One short syllable spans several letters. Punctuation stays silent.
    if(!state.voice){
      state.voice=.075
      emit('speech',i)
    }
  }
  if(breaks.includes(state.shown))state.letterWait+=.08
  if(state.shown===text.length)state.letterWait=slow ? .62 : 0
}
// True only when the last fully visible page has been dismissed.
export function nextPage(state){
  const done=pageComplete(state)
  state.voice=0
  state.letterWait=0
  if(!done){
    state.shown=state.pages[state.page].text.length
  }else if(state.page+1<state.pages.length){
    state.page++
    state.shown=0
  }else return true
  return false
}
