import {useEffect,useState,type ReactNode} from 'react';
import './brand-animation.css';

const repeatAfter=30*60*1000;
const welcomeDuration=1100;
const reminderDuration=1800;

export function BrandAnimation({children}:{children:ReactNode}){
 const [welcome,setWelcome]=useState(true);
 const [reminder,setReminder]=useState(false);

 useEffect(()=>{
  let next=Date.now()+repeatAfter;
  let welcomeTimer:number|undefined;
  let repeatTimer:number|undefined;
  let hideTimer:number|undefined;

  function schedule(){
   window.clearTimeout(repeatTimer);
   if(document.hidden){
    window.clearTimeout(hideTimer);
    setReminder(false);
    return;
   }
   const now=Date.now();
   if(welcomeTimer===undefined){
    welcomeTimer=window.setTimeout(()=>setWelcome(false),welcomeDuration);
    next=now+repeatAfter;
   }else if(next<=now){
    setReminder(true);
    window.clearTimeout(hideTimer);
    hideTimer=window.setTimeout(()=>setReminder(false),reminderDuration);
    next=now+repeatAfter;
   }
   repeatTimer=window.setTimeout(schedule,next-now);
  }

  if(!document.hidden)schedule();
  document.addEventListener('visibilitychange',schedule);
  return ()=>{
   window.clearTimeout(repeatTimer);
   window.clearTimeout(hideTimer);
   window.clearTimeout(welcomeTimer);
   document.removeEventListener('visibilitychange',schedule);
  };
 },[]);

 return <>
  <div inert={welcome}>{children}</div>
  {(welcome||reminder)&&<div className={`pos-brand-animation ${welcome?'pos-brand-welcome':'pos-brand-reminder'}`} aria-hidden="true" translate="no"><span>COMUNIC@TE</span></div>}
 </>;
}
