import { supabase, isConfigured } from './supabase.js';

const $ = (s, root=document) => root.querySelector(s);
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const status = (message, target=document.body) => {
  let el = $('#cms-status', target);
  if (!el) { el=document.createElement('p'); el.id='cms-status'; el.setAttribute('role','status'); el.style.cssText='padding:12px 16px;color:#76634e;font:12px sans-serif'; target.prepend(el); }
  el.textContent=message;
};
if (!isConfigured) { status('Supabase is not connected yet. The private CMS will activate after the new project URL and publishable key are configured.'); }
else {
  const { data:{session} } = await supabase.auth.getSession();
  if (!session || session.user?.app_metadata?.role !== 'admin') { status('Administrator access is required.'); }
  else {
    const path=location.pathname;
    if (path.endsWith('/projects.html')) await initProjects();
    if (path.endsWith('/messages.html')) await initMessages();
    if (path.endsWith('/dashboard.html')) await initDashboard();
  }
}
async function upload(file) {
  if (!file) return null;
  if (!/^image\/(jpeg|png|webp|avif)$/.test(file.type) || file.size>10*1024*1024) throw new Error('Use a JPG, PNG, WebP or AVIF image under 10 MB.');
  const ext=file.name.split('.').pop().toLowerCase();
  const key='portfolio/'+crypto.randomUUID()+'.'+ext;
  const {error}=await supabase.storage.from('portfolio-assets').upload(key,file,{contentType:file.type,upsert:false});
  if(error) throw error;
  return supabase.storage.from('portfolio-assets').getPublicUrl(key).data.publicUrl;
}
async function initProjects() {
  const main=$('main'); if(!main)return;
  let list=$('#cms-projects');
  if(!list){list=document.createElement('section');list.id='cms-projects';list.className='grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6';main.append(list);}
  const form=$('form', $('#project-editor'));
  const inputs=form?.querySelectorAll('input')||[];
  const title=inputs[0], tags=inputs[1], category=$('select',form), description=$('textarea',form);
  if(!form||!title||!category||!description)return;
  title.required=true;
  const cover=document.createElement('input');cover.type='file';cover.accept='image/jpeg,image/png,image/webp,image/avif';cover.setAttribute('aria-label','Project cover image');cover.className='block w-full text-sm';form.append(cover);
  const gallery=document.createElement('input');gallery.type='file';gallery.multiple=true;gallery.accept=cover.accept;gallery.setAttribute('aria-label','Project gallery images');gallery.className='block w-full text-sm';form.append(gallery);
  let currentId=null;
  const buttons=[...$('#project-editor').querySelectorAll('button')];
  const draft=buttons.find(b=>/save as draft/i.test(b.textContent));
  const publish=buttons.find(b=>/publish project/i.test(b.textContent));
  async function refresh(){
    const {data,error}=await supabase.from('projects').select('id,title,description,category,tags,cover_image,is_published,created_at').order('sort_order').order('created_at',{ascending:false});
    if(error){status('Could not load projects: '+error.message);return;}\n    const emptyState=main.querySelectorAll('section')[1];if(emptyState)emptyState.classList.toggle('hidden',data.length>0);
    list.innerHTML=data.length?data.map(p=>`<article class="rounded-xl border border-[#d9d1c5] bg-white/70 p-4"><div class="aspect-[4/3] bg-[#eee9e1] overflow-hidden mb-3">${p.cover_image?`<img loading="lazy" src="${esc(p.cover_image)}" alt="" class="w-full h-full object-cover">`:''}</div><h3 class="font-serif text-xl">${esc(p.title)}</h3><p class="text-xs tracking-widest uppercase my-2">${esc(p.category||'Uncategorised')} · ${p.is_published?'Published':'Draft'}</p><p class="text-sm text-stone-600">${esc(p.description)}</p><div class="flex gap-3 mt-4"><button data-edit="${p.id}" class="text-xs underline">Edit</button><button data-toggle="${p.id}" data-published="${p.is_published}" class="text-xs underline">${p.is_published?'Unpublish':'Publish'}</button><button data-delete="${p.id}" class="text-xs underline text-red-800">Delete</button></div></article>`).join(''):'<p class="col-span-full py-16 text-center font-serif text-xl text-stone-500">Your collection is waiting for its first published work.</p>';
    list.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>{const p=data.find(x=>x.id===b.dataset.edit);currentId=p.id;title.value=p.title;category.value=p.category||category.options[0]?.value;description.value=p.description||'';if(tags)tags.value=(p.tags||[]).join(', ');$('#project-editor').classList.remove('hidden');});
    list.querySelectorAll('[data-toggle]').forEach(b=>b.onclick=async()=>{const {error}=await supabase.from('projects').update({is_published:b.dataset.published!=='true'}).eq('id',b.dataset.toggle);if(error)status(error.message);else refresh();});
    list.querySelectorAll('[data-delete]').forEach(b=>b.onclick=async()=>{if(!confirm('Delete this project?'))return;const {error}=await supabase.from('projects').delete().eq('id',b.dataset.delete);if(error)status(error.message);else refresh();});
  }
  async function save(published){
    try{
      const data={title:title.value.trim(),category:category.value,description:description.value.trim(),tags:tags?.value.split(',').map(x=>x.trim()).filter(Boolean)||[],is_published:published,updated_at:new Date().toISOString()};
      if(!data.title)throw new Error('Add a project title first.');
      if(cover.files[0])data.cover_image=await upload(cover.files[0]);
      let result;
      if(currentId) result=await supabase.from('projects').update(data).eq('id',currentId).select('id').single();
      else result=await supabase.from('projects').insert(data).select('id').single();
      if(result.error)throw result.error;
      const projectId=currentId||result.data.id;
      for(const file of gallery.files){const url=await upload(file);const {error}=await supabase.from('project_images').insert({project_id:projectId,image_url:url,alt_text:data.title});if(error)throw error;}
      currentId=null;form.reset();cover.value='';gallery.value='';$('#project-editor').classList.add('hidden');status('Project saved.');await refresh();
    }catch(e){status(e.message||'Unable to save this project.');}
  }
  form.addEventListener('submit',e=>{e.preventDefault();save(false);});
  if(draft)draft.onclick=()=>save(false);
  if(publish)publish.onclick=()=>save(true);
  const open=$('#open-editor-btn'), empty=$('#empty-add-btn');
  [open,empty].forEach(b=>{if(b)b.onclick=()=>{currentId=null;form.reset();$('#project-editor').classList.remove('hidden');};});
  await refresh();
}
async function initMessages(){
  const main=$('main');if(!main)return;
  let panel=$('#cms-inbox-panel');
  if(!panel){panel=document.createElement('section');panel.id='cms-inbox-panel';panel.className='lg:col-span-12 rounded-xl border border-[#d9d1c5] bg-white/70 p-5';panel.innerHTML='<h2 class="font-serif text-2xl mb-4">Private inquiries</h2><div id="cms-inbox" class="space-y-3"></div>';main.append(panel);}
  const inbox=$('#cms-inbox',panel);
  const load=async()=>{
    const {data,error}=await supabase.from('contact_messages').select('*').order('created_at',{ascending:false});
    if(error){inbox.textContent='Unable to load messages.';return;}
    inbox.innerHTML=data.length?data.map(m=>`<article class="border-b border-stone-200 py-4"><div class="flex flex-wrap justify-between gap-2"><strong>${esc(m.name)}</strong><span class="text-xs text-stone-500">${new Date(m.created_at).toLocaleString()}</span></div><a class="text-sm underline" href="mailto:${esc(m.email)}">${esc(m.email)}</a><p class="font-medium mt-2">${esc(m.subject)}</p><p class="text-sm whitespace-pre-wrap my-2">${esc(m.message)}</p><div class="flex gap-4 text-xs"><button data-read="${m.id}" data-value="${m.is_read}" class="underline">${m.is_read?'Mark unread':'Mark read'}</button><button data-remove="${m.id}" class="underline text-red-800">Delete</button></div></article>`).join(''):'<p class="py-12 text-center text-stone-500">Your private inbox is quiet.</p>';
    inbox.querySelectorAll('[data-read]').forEach(b=>b.onclick=async()=>{const {error}=await supabase.from('contact_messages').update({is_read:b.dataset.value!=='true'}).eq('id',b.dataset.read);if(error)status(error.message);else load();});
    inbox.querySelectorAll('[data-remove]').forEach(b=>b.onclick=async()=>{if(confirm('Delete this message?')){const {error}=await supabase.from('contact_messages').delete().eq('id',b.dataset.remove);if(error)status(error.message);else load();}});
  };
  await load();
}
async function initDashboard(){
  const main=$('main');if(!main)return;
  const [p,m,i]=await Promise.all([supabase.from('projects').select('id,is_published',{count:'exact'}),supabase.from('contact_messages').select('id',{count:'exact',head:true}),supabase.from('inspiration_items').select('id',{count:'exact',head:true})]);
  const panel=document.createElement('section');panel.className='mx-auto max-w-7xl w-full grid grid-cols-1 sm:grid-cols-3 gap-4 p-4';
  const published=(p.data||[]).filter(x=>x.is_published).length;
  panel.innerHTML=[['Projects',p.count??0],['Published',published],['Private messages',m.count??0],['Inspiration items',i.count??0]].map(([k,v])=>`<div class="border border-[#d9d1c5] bg-white/70 p-5"><p class="text-xs uppercase tracking-widest text-stone-500">${k}</p><p class="font-serif text-3xl mt-2">${v}</p></div>`).join('');
  main.prepend(panel);
}
