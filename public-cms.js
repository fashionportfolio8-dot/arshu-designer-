import { supabase, isConfigured } from './admin/supabase.js';
if (isConfigured) {
 const page = (location.pathname.replace(/\/$/, '').split('/').pop() || 'index').replace(/\.html$/, '');
 const cfg = {
  projects:['projects','title','description','cover_image','category'],
  inspiration:['inspiration_items','title','notes','image_url','category'],
  'mood-board':['mood_boards','title','description',null,null],
  illustration:['illustrations','title','description','image_url','category'],
  'final-output':['final_outputs','title','description','image_url',null],
  achievements:['achievements','title','description','image_url','kind'],
  'colour-board':['colour_palettes','name','description',null,null]
 }[page];
 if (cfg) {
  const [table,titleKey,descKey,imageKey,tagKey]=cfg;
  const main=document.querySelector('main'), grid=main?.querySelectorAll('section')[1];
  if(grid){
   const relation=page==='projects'?',project_images(image_url,alt_text)':page==='mood-board'?',mood_board_images(image_url,note)':page==='colour-board'?',colour_swatches(name,hex_value)':'';
   const {data,error}=await supabase.from(table).select('*'+relation).eq('is_published',true).order('sort_order').order('created_at',{ascending:false});
   if(!error&&data&&data.length){
    const esc=v=>String(v??'').replace(/[&<>\"']/g,c=>c==='&'?'&amp;':c==='<'?'&lt;':c==='>'?'&gt;':c==='\"'?'&quot;':'&#39;');
    grid.innerHTML=data.map(item=>{
     const img=item[imageKey]||(item.mood_board_images?.[0]?.image_url);\n     const extra=page==='projects'&&item.project_images?.length?'<div class="grid grid-cols-3 gap-2">'+item.project_images.map(g=>'<img loading="lazy" src="'+esc(g.image_url)+'" alt="'+esc(g.alt_text||item[titleKey])+'" class="w-full h-24 object-cover rounded-md" data-lightbox>').join('')+'</div>':'';
     const swatches=item.colour_swatches||[];
     const image=img?'<img loading="lazy" src="'+esc(img)+'" alt="'+esc(item[titleKey])+'" class="w-full max-h-96 object-cover rounded-lg" data-lightbox>':'';
     const tag=tagKey&&item[tagKey]?'<p class="text-xs uppercase tracking-widest text-light-on-surface-variant mt-1">'+esc(item[tagKey])+'</p>':'';
     const palette=swatches.length?'<div class="flex flex-wrap gap-2 mt-4">'+swatches.map(s=>'<div title="'+esc(s.name)+' · '+esc(s.hex_value)+'" style="width:44px;height:44px;background:'+esc(s.hex_value)+';border:1px solid #d9d1c5"></div>').join('')+'</div>':'';
     return '<article class="rounded-xl bg-light-surface/75 backdrop-blur-md border border-light-surface-container-lowest/80 p-gutter-sm shadow-sm flex flex-col gap-gutter-sm">'+image+'<div class="px-gutter-xs pb-gutter-xs"><h2 class="font-headline text-title-lg text-light-on-surface">'+esc(item[titleKey])+'</h2>'+tag+'<p class="text-sm text-light-on-surface-variant mt-2">'+esc(item[descKey])+'</p>'+extra+palette+'</div></article>';
    }).join('');
    grid.querySelectorAll('[data-lightbox]').forEach(img=>img.addEventListener('click',()=>openLightbox(img.src,img.alt)));
   }
  }
 }
}
function openLightbox(src,alt){
 const layer=document.createElement('div');layer.setAttribute('role','dialog');layer.setAttribute('aria-modal','true');layer.style.cssText='position:fixed;inset:0;z-index:99999;background:#171512e8;display:grid;place-items:center;padding:24px;cursor:zoom-out';
 const button=document.createElement('button');button.type='button';button.textContent='×';button.setAttribute('aria-label','Close image');button.style.cssText='position:absolute;top:20px;right:24px;color:white;font-size:28px;background:none;border:0';
 const image=document.createElement('img');image.src=src;image.alt=alt;image.style.cssText='max-width:94vw;max-height:88vh;object-fit:contain';
 layer.append(button,image);layer.addEventListener('click',()=>layer.remove());document.addEventListener('keydown',function close(e){if(e.key==='Escape'){layer.remove();document.removeEventListener('keydown',close);}});document.body.append(layer);
}