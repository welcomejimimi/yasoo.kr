(()=>{
 const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
 // iOS saves downloads to Files, so open the picture there instead: touch and hold saves it to Photos
 const ios=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
 if(ios)document.documentElement.classList.add('is-ios');
 let io,vo;
 const init=()=>{
  if(ios)document.querySelectorAll('a[download]').forEach(a=>{a.removeAttribute('download');a.target='_blank'});
  io&&io.disconnect();vo&&vo.disconnect();
  io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -4% 0px'});
  vo=new IntersectionObserver(es=>es.forEach(e=>{const v=e.target;if(e.isIntersecting&&!reduce){v.preload='auto';const p=v.play();p&&p.catch(()=>{})}else v.pause()}),{rootMargin:'200px'});
  document.querySelectorAll('media-item').forEach(m=>io.observe(m));
  document.querySelectorAll('video').forEach(v=>{v.muted=true;vo.observe(v)});
 };
 // history navigation: swap the page, keep the pinned header
 const cache=new Map();
 const load=u=>{if(!cache.has(u))cache.set(u,fetch(u).then(r=>{if(!r.ok)throw r.status;return r.text()}).catch(e=>{cache.delete(u);throw e}));return cache.get(u)};
 const pos={};let cur=location.pathname,nav=0;
 history.scrollRestoration='manual';
 const go=async(url,push)=>{
  const id=++nav;pos[cur]=scrollY;
  let html;try{html=await load(url)}catch(e){location.href=url;return}
  if(id!==nav)return;
  const d=new DOMParser().parseFromString(html,'text/html');
  document.querySelector('main').replaceWith(d.querySelector('main'));
  document.title=d.title;document.documentElement.lang=d.documentElement.lang;
  if(push)history.pushState(null,'',url);
  cur=location.pathname;scrollTo(0,push?0:(pos[cur]||0));init();
 };
 const inner=e=>{const a=e.target.closest&&e.target.closest('a[href]');return a&&a.origin===location.origin&&!a.target&&!a.hash&&!a.hasAttribute('download')?a:null};
 addEventListener('click',e=>{if(e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;const a=inner(e);if(!a)return;e.preventDefault();go(a.href,a.pathname!==location.pathname)});
 addEventListener('pointerover',e=>{const a=inner(e);a&&load(a.href).catch(()=>{})});
 addEventListener('popstate',()=>go(location.href,false));
 init();
})();
