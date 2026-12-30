/* Embedded: js/app/app-script-006.js */
(function(){
  function initHomeBannerSlider(){
    const slider=document.getElementById('homeBannerSlider');
    const track=document.getElementById('homeBannerTrack');
    if(!slider||!track||slider.dataset.sliderReady==='1') return;
    const slides=Array.from(track.querySelectorAll('.banner-slide'));
    const dots=Array.from(document.querySelectorAll('#homeBannerDots .banner-dot'));
    if(slides.length<2) return;
    slider.dataset.sliderReady='1';
    let index=0, timer=null, startX=0, deltaX=0;
    function show(next){
      index=(next+slides.length)%slides.length;
      track.style.transform='translateX(-'+(index*100)+'%)';
      dots.forEach((d,i)=>d.classList.toggle('active',i===index));
    }
    function start(){stop();timer=setInterval(()=>show(index+1),4000);}
    function stop(){if(timer){clearInterval(timer);timer=null;}}
    dots.forEach((dot,i)=>dot.addEventListener('click',()=>{show(i);start();}));
    slider.addEventListener('mouseenter',stop);
    slider.addEventListener('mouseleave',start);
    slider.addEventListener('touchstart',e=>{stop();startX=e.touches[0].clientX;deltaX=0;},{passive:true});
    slider.addEventListener('touchmove',e=>{deltaX=e.touches[0].clientX-startX;},{passive:true});
    slider.addEventListener('touchend',()=>{if(Math.abs(deltaX)>45)show(index+(deltaX<0?1:-1));start();},{passive:true});
    show(0);start();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',initHomeBannerSlider);
  else initHomeBannerSlider();
})();
