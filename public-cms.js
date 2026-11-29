import { supabase, isConfigured } from './admin/supabase.js';
if(isConfigured){
 const page=location.pathname.replace(/\/$/,'').split('/').pop()||'index';
 const config={
  projects:['projects','title','description','cover_image','category'],
  inspiration:['inspiration_items','title','notes','image_url','category'],
  'mood-board':['mood_boards','title','description',null,null],
  illustration:['illustrations','title','description','image_url','category'],
  'final-output':['final_outputs','title','description','image_url',null],
  achievements:['achievements','title','description','image_url','kind']
 }[page];
 if(config){
  const [table,titleKey,descKey,imageKey,tagKey]=config;
  const main=document.querySelector('main'),grid=main?.querySelectorAll('section')[1];
  if(grid){
   const {data,error}=await supabase.from(table).select('*').eq('is_published',true).order('sort_order').order('created_at',{ascending:false});
   if(!error&&data){
    const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    if(data.length){
     grid.innerHTML=data.map(item=>`<article class="rounded-xl bg-light-surface/75 backdrop-blur-md border border-light-surface-container-lowest/80 p-gutter-sm shadow-sm flex flex-col gap-gutter-sm">${imageKey&&item[imageKey]?`<img loading="lazy" src="${esc(item[imageKey])}" alt="${esc(item[titleKey])}" class="w-full max-h-96 object-cover rounded-lg" data-lightbox>`:''}<div class="px-gutter-xs pb-gutter-xs"><h2 class="font-headline text-title-lg text-light-on-surface">${esc(item[titleKey])}</h2>${tagKey&&item[tagKey]?`<p class="text-xs uppercase tracking-widest text-light-on-surface-variant mt-1">${esc(item[tagKey])}</p>`:''}<p class="text-sm text-light-on-surface-variant mt-2">${esc(item[descKey])}</p></div></article>`).join('');
     grid.querySelectorAll('[data-lightbox]').forEach(img=>img.addEventListener('click',()=>openLightbox(img.src,img.alt)));
    }
   }
  }
 }
 const form=document.querySelector('#contact-form');
 if(form){
  const settings=await supabase.from('site_settings').select('value').eq('key','contact').maybeSingle();
  if(settings.data?.value?.email){
   const el=[...document.querySelectorAll('main span')].find(x=>x.textContent.includes('arshudesigner.com'));
   if(el)el.textContent=settings.data.value.email;
  }
 }
}
function openLightbox(src,alt){
 const layer=document.createElement('div');layer.setAttribute('role','dialog');layer.setAttribute('aria-modal','true');layer.style.cssText='position:fixed;inset:0;z-index:99999;background:#171512e8;display:grid;place-items:center;padding:24px;cursor:zoom-out';
 layer.innerHTML=`<button aria-label="Close image" style="position:absolute;top:20px;right:24px;color:white;font-size:28px">×</button><img src="${src}" alt="${String(alt).replace(/["&<>]/g,'')}" style="max-width:94vw;max-height:88vh;object-fit:contain">`;
 layer.addEventListener('click',()=>layer.remove());document.addEventListener('keydown',function close(e){if(e.key==='Escape'){layer.remove();document.removeEventListener('keydown',close);}});document.body.append(layer);
}
