import { finishSharedLoader } from '../../components/loader/loader.js';
import { bootAuthGate } from '../../components/auth/auth-gate.js';
import { initHeader } from '../../components/header/header.js';

const here = new URL('.', import.meta.url);
const componentURL = path => new URL('../../components/' + path, import.meta.url);
function addCss(url) {
  return new Promise((resolve,reject)=>{
    const absolute=url.href;
    if([...document.querySelectorAll('link[rel="stylesheet"]')].some(x=>x.href===absolute)){resolve();return;}
    const link=document.createElement('link');link.rel='stylesheet';link.href=absolute;
    link.onload=resolve;link.onerror=()=>reject(new Error('Could not load '+absolute));document.head.appendChild(link);
  });
}
async function getHtml(path){const response=await fetch(componentURL(path),{cache:'no-cache'});if(!response.ok)throw new Error('Component load failed: '+path);return response.text();}
async function mount(path,targetId){const host=document.getElementById(targetId);if(!host)return;host.innerHTML=await getHtml(path);}
async function start(){
  let gateReady=false;
  try{
    await Promise.all([
      addCss(componentURL('loader/loader.css')),
      addCss(componentURL('auth/auth-gate.css')),
      addCss(componentURL('header/header.css'))
    ]);
    await Promise.all([
      mount('loader/loader.html','de-site-loader-mount'),
      mount('auth/auth-gate.html','de-site-auth-mount'),
      mount('header/header.html','header')
    ]);
    initHeader();
    const authPromise=bootAuthGate();
    // Let the branded loader be visible long enough to make page transition clear.
    await Promise.all([authPromise,new Promise(resolve=>setTimeout(resolve,850))]);
    gateReady=true;
  }catch(error){
    console.error('[Diploma Engineers shared shell]',error);
    const host=document.getElementById('de-site-auth-mount');
    if(host)host.innerHTML='<div style="position:fixed;inset:0;z-index:2147483647;background:#fff;display:grid;place-items:center;padding:24px;font:600 14px Arial;color:#991b1b;text-align:center">The secure student portal could not load. Please refresh or check your connection.</div>';
  }finally{
    finishSharedLoader();
    if(gateReady && studentAuthenticated()) document.body.classList.remove('de-site-booting');
  }
}
function studentAuthenticated(){return !!window.DEStudentUser;}
start();
