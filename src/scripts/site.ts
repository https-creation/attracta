document.documentElement.classList.add('js');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
// WP navigation's appearance is retained; use native dialog semantics and keyboard handling.
document.querySelectorAll<HTMLElement>('nav.wp-block-navigation').forEach(nav=>{
 const open=nav.querySelector<HTMLButtonElement>('.wp-block-navigation__responsive-container-open');
 const container=nav.querySelector<HTMLElement>('.wp-block-navigation__responsive-container');
 const close=nav.querySelector<HTMLButtonElement>('.wp-block-navigation__responsive-container-close');
 if(!open||!container||!close)return;
 function setOpen(value:boolean){document.documentElement.classList.toggle('has-modal-open',value);if(value)document.querySelectorAll('header').forEach(h=>h.classList.remove('is-hidden'));container!.classList.toggle('is-menu-open',value);container!.classList.toggle('has-modal-open',value);open!.setAttribute('aria-expanded',String(value));if(value){container!.setAttribute('role','dialog');container!.setAttribute('aria-modal','true');container!.setAttribute('aria-label','メニュー');function focusWhenVisible(){if(!container!.classList.contains('is-menu-open'))return;if(getComputedStyle(close!).visibility==='visible')close!.focus({preventScroll:true});else requestAnimationFrame(focusWhenVisible)}requestAnimationFrame(focusWhenVisible)}else{container!.removeAttribute('aria-modal');container!.removeAttribute('role');open!.focus()}}
 open.addEventListener('click',()=>setOpen(true));close.addEventListener('click',()=>setOpen(false));
 document.addEventListener('keydown',e=>{if(!container.classList.contains('is-menu-open'))return;if(e.key==='Escape'){setOpen(false);return}if(e.key==='Tab'){const links=[...container.querySelectorAll<HTMLElement>('button,a[href]')];let first=links[0],last=links.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus()}}});
});
// Each archive is filtered independently; keep the original ?vp_filter URLs and history.
document.querySelectorAll<HTMLElement>('.vp-portfolio').forEach(portfolio=>{
 portfolio.classList.add('vp-portfolio__ready');
 const items=[...portfolio.querySelectorAll<HTMLElement>('.vp-portfolio__item-wrap')];
 const wrapper=portfolio.querySelector<HTMLElement>('.vp-portfolio__items');
 if(!wrapper)return;const gap=Number(portfolio.dataset.vpItemsGap)||15;wrapper.style.setProperty('--static-gap',`${gap}px`);wrapper.style.rowGap=`${Number(portfolio.dataset.vpItemsGapVertical)||gap}px`;
 function layout(){
  const columns=Number(portfolio.dataset.vpGridColumns||portfolio.dataset.vpMasonryColumns)||3;
  portfolio.style.setProperty('--static-columns',String(innerWidth<600?1:innerWidth<980?Math.min(columns,2):columns));
  const aspect=portfolio.dataset.vpGridImagesAspectRatio;
  portfolio.style.setProperty('--static-aspect',aspect?aspect.replace(':','/'):'auto');
  if(portfolio.dataset.vpLayout!=='justified')return;
  const visible=items.filter(i=>!i.hidden);const width=wrapper!.clientWidth;
  let row:HTMLElement[]=[];let ratio=0;
  function flush(last=false){if(!row.length)return;let height=(width-gap*(row.length-1))/ratio;if(last)height=Math.min(height,300);for(let i of row){let img=i.querySelector('img')!;let r=Number(img.getAttribute('width'))/Number(img.getAttribute('height'))||1;i.style.setProperty('--item-width',`${r*height}px`);i.style.setProperty('--image-height',`${height}px`)}row=[];ratio=0;}
  for(const item of visible){const img=item.querySelector('img');if(!img)continue;let r=Number(img.getAttribute('width'))/Number(img.getAttribute('height'))||1;row.push(item);ratio+=r;if((width-gap*(row.length-1))/ratio<=600||width<600)flush();}flush(true);
 }
 function filter(value:string){
  for(const item of items){const cats=[...item.querySelectorAll<HTMLAnchorElement>('.vp-portfolio__item-meta-category a')].map(a=>new URL(a.href).searchParams.get('vp_filter')?.split(':').at(-1));item.hidden=value!=='*'&&!cats.includes(value)}
  portfolio.querySelectorAll<HTMLElement>('.vp-filter__item').forEach(el=>{const a=el.querySelector<HTMLAnchorElement>('a');const key=a?.dataset.vpFilter||'*';const active=key===value;el.classList.toggle('vp-filter__item-active',active);if(active)a?.setAttribute('aria-current','true');else a?.removeAttribute('aria-current')});layout();
 }
 function fromUrl(){const value=new URL(location.href).searchParams.get('vp_filter')?.split(':').at(-1)||'*';filter(value)}
 portfolio.querySelectorAll<HTMLAnchorElement>('.vp-filter a').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();history.pushState({},'',a.href);fromUrl()}));
 window.addEventListener('popstate',fromUrl);new ResizeObserver(layout).observe(wrapper);fromUrl();
 // Existing image carousels: native horizontal scroll / swipe, automatic stepping when visible.
 if(portfolio.dataset.vpLayout==='slider'&&items.length>3&&!reduced.matches){let active=true;new IntersectionObserver(([entry])=>active=entry.isIntersecting).observe(wrapper);let index=0;const interval=Math.max(2000,Number(portfolio.dataset.vpSliderAutoplay)*1000||6000);window.setInterval(()=>{if(!active||document.hidden||wrapper.matches(':hover,:focus-within'))return;index=(index+1)%items.length;wrapper.scrollTo({left:items[index].offsetLeft,behavior:'smooth'})},interval)}
});
document.querySelectorAll<HTMLElement>('.metaslider').forEach(slider=>{
 const slides=[...slider.querySelectorAll<HTMLElement>('.slides>li')];if(!slides.length)return;
 slider.classList.add('static-slider-ready');let current=0;let paused=false;
 const controls=document.createElement('div');controls.className='static-slider-controls';controls.setAttribute('aria-label','スライド操作');
 const buttons=slides.map((_,i)=>{const b=document.createElement('button');b.type='button';b.textContent=String(i+1);b.setAttribute('aria-label',`スライド ${i+1}`);b.addEventListener('click',()=>show(i));controls.append(b);return b});
 for(const [label,text,step,cls]of [['前の写真','‹',-1,'slide-prev'],['次の写真','›',1,'slide-next']]as const){let b=document.createElement('button');b.type='button';b.textContent=text;b.className=cls;b.setAttribute('aria-label',label);b.addEventListener('click',()=>show(current+step));controls.append(b)}
 const pause=document.createElement('button');pause.type='button';pause.textContent='停止';pause.setAttribute('aria-label','スライド自動再生を停止');pause.addEventListener('click',()=>{paused=!paused;pause.textContent=paused?'再生':'停止';pause.setAttribute('aria-label',paused?'スライド自動再生を開始':'スライド自動再生を停止')});controls.append(pause);
 slider.append(controls);
 function show(index:number){current=(index+slides.length)%slides.length;slides.forEach((s,i)=>{s.classList.toggle('static-slide-active',i===current);s.setAttribute('aria-hidden',String(i!==current))});buttons.forEach((b,i)=>b.setAttribute('aria-current',String(i===current)))}show(0);
 if(!reduced.matches)setInterval(()=>{if(!paused&&!document.hidden&&!slider.matches(':hover,:focus-within'))show(current+1)},5000);
 let touchX=0;slider.addEventListener('touchstart',e=>touchX=e.touches[0].clientX,{passive:true});slider.addEventListener('touchend',e=>{let dx=e.changedTouches[0].clientX-touchX;if(Math.abs(dx)>50)show(current+(dx<0?1:-1))},{passive:true});
});
// Native image dialog replaces the old photo plugin without runtime dependencies.
const lightbox=document.createElement('dialog');lightbox.className='static-lightbox';lightbox.setAttribute('aria-label','写真の拡大表示');const image=document.createElement('img');const closeImage=document.createElement('button');closeImage.type='button';closeImage.textContent='×';closeImage.setAttribute('aria-label','閉じる');closeImage.onclick=()=>lightbox.close();lightbox.append(image,closeImage);document.body.append(lightbox);lightbox.addEventListener('click',e=>{if(e.target===lightbox)lightbox.close()});
document.querySelectorAll<HTMLAnchorElement>('a[href^="/assets/"]').forEach(a=>{if(!/\.(png|webp|jpe?g)$/i.test(a.pathname))return;a.addEventListener('click',e=>{e.preventDefault();image.src=a.href;image.alt=a.querySelector('img')?.alt||'';lightbox.showModal()})});
document.querySelectorAll<HTMLFormElement>('[data-preview-form]').forEach(form=>form.addEventListener('submit',e=>e.preventDefault()));

// Preserve the source scroll-reveal attributes through IntersectionObserver.
if(!reduced.matches){
 document.body.setAttribute('data-aos-easing','ease');document.body.setAttribute('data-aos-duration','400');
 const reveal=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{if(isIntersecting){target.classList.add('aos-animate');if(target.getAttribute('data-aos-once')==='true')reveal.unobserve(target)}else if(target.getAttribute('data-aos-once')!=='true')target.classList.remove('aos-animate')}),{threshold:0.05});
 document.querySelectorAll('[data-aos]').forEach(e=>{e.classList.add('aos-init');reveal.observe(e)});
}else{
 document.querySelectorAll('[data-aos]').forEach(e=>e.classList.add('aos-animate'));
 document.querySelectorAll('video').forEach(v=>{v.autoplay=false;v.pause()});
}
let lastScroll=window.scrollY;
window.addEventListener('scroll',()=>{const y=window.scrollY;if(document.querySelector('.wp-block-navigation__responsive-container.is-menu-open')){lastScroll=y;return}if(Math.abs(y-lastScroll)<5)return;document.querySelectorAll('header').forEach(h=>h.classList.toggle('is-hidden',y>120&&y>lastScroll));lastScroll=y},{passive:true});
