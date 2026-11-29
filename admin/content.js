import {supabase,isConfigured} from './supabase.js';
const $=s=>document.querySelector(s), esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const select=$('#collection'),form=$('#entry-form'),list=$('#items'),status=$('#status'),title=$('#title'),desc=$('#description'),category=$('#category'),date=$('#date'),locationField=$('#location'),image=$('#image'),published=$('#published');\nconst requestedType=new URLSearchParams(location.search).get('type');if(requestedType&&[...select.options].some(o=>o.value===requestedType))select.value=requestedType;
const tables={
 inspiration_items:{label:'Inspiration',title:'title',desc:'notes',category:'category',image:'image_url',requiredImage:true},
 mood_boards:{label:'Mood Boards',title:'title',desc:'description'},
 colour_palettes:{label:'Colour Palettes',title:'name',desc:'description'},
 illustrations:{label:'Illustrations',title:'title',desc:'description',category:'category',image:'image_url',requiredImage:true},
 final_outputs:{label:'Final Outputs',title:'title',desc:'description',image:'image_url',requiredImage:true},
 achievements:{label:'Achievements & Exhibitions',title:'title',desc:'description',category:'kind',image:'image_url',date:'event_date',location:'location'}
};
let editing=null;\nconst swatches=$('#swatches');\nfunction updateFields(){if(swatches)swatches.closest('label')?.style.setProperty('display',select.value==='colour_palettes'?'block':'none');}\nupdateFields();
function say(s){status.textContent=s;}
async function checkAccess(){
 if(!isConfigured){say('Connect the new Supabase project to activate this manager.');form.querySelector('button[type=submit]').disabled=true;return false;}
 const {data:{session}}=await supabase.auth.getSession();
 if(!session||session.user?.app_metadata?.role!=='admin'){say('Administrator access is required.');form.querySelector('button[type=submit]').disabled=true;return false;}
 return true;
}
async function upload(file){
 if(!file)return null;
 if(!/^image\/(jpeg|png|webp|avif)$/.test(file.type)||file.size>10*1024*1024)throw new Error('Choose JPG, PNG, WebP or AVIF under 10 MB.');
 const key='portfolio/'+crypto.randomUUID()+'.'+file.name.split('.').pop().toLowerCase();
 const {error}=await supabase.storage.from('portfolio-assets').upload(key,file,{contentType:file.type});
 if(error)throw error;
 return supabase.storage.from('portfolio-assets').getPublicUrl(key).data.publicUrl;
}
function fields(){return tables[select.value];}
async function refresh(){
 const t=select.value,f=fields();
 const {data,error}=await supabase.from(t).select('*').order('sort_order').order('created_at',{ascending:false});
 if(error){say('Unable to load content: '+error.message);return;}
 list.innerHTML=data.length?data.map(row=>{const img=row.cover_image||row.image_url;return `<article class="item">${img?`<img src="${esc(img)}" alt="">`:'<div style="width:88px;min-width:88px;background:#eee8df"></div>'}<div style="min-width:0;flex:1"><h3>${esc(row[f.title])}</h3><p class="muted">${row.is_published?'Published':'Draft'} · ${esc(row[f.category]||f.label)}</p><p class="muted">${esc(row[f.desc])}</p><div class="actions"><button data-edit="${row.id}">Edit</button><button data-publish="${row.id}" data-state="${row.is_published}">${row.is_published?'Unpublish':'Publish'}</button><button data-delete="${row.id}">Delete</button></div></div></article>`}).join(''):'<p class="muted" style="padding:36px 0;text-align:center">Nothing has been added here yet.</p>';
 list.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>edit(data.find(x=>x.id===b.dataset.edit)));
 list.querySelectorAll('[data-publish]').forEach(b=>b.onclick=async()=>{const {error}=await supabase.from(t).update({is_published:b.dataset.state!=='true'}).eq('id',b.dataset.publish);say(error?.message||'Publishing status updated.');if(!error)refresh();});
 list.querySelectorAll('[data-delete]').forEach(b=>b.onclick=async()=>{if(!confirm('Delete this item permanently?'))return;const {error}=await supabase.from(t).delete().eq('id',b.dataset.delete);say(error?.message||'Item deleted.');if(!error)refresh();});
}
function edit(row){editing=row.id;const f=fields();$('#form-title').textContent='Edit content';title.value=row[f.title]||'';desc.value=row[f.desc]||'';category.value=row[f.category]||'';date.value=row[f.date]||'';locationField.value=row[f.location]||'';published.checked=!!row.is_published;image.value='';say('Editing selected item.');}
function reset(){editing=null;form.reset();$('#form-title').textContent='Add content';say('');updateFields();}
select.addEventListener('change',()=>{reset();updateFields();refresh();});
$('#reset').addEventListener('click',reset);
form.addEventListener('submit',async e=>{
 e.preventDefault();const f=fields(),t=select.value;$('#save').disabled=true;say('Saving…');
 try{
  const payload={[f.title]:title.value.trim(),[f.desc]:desc.value.trim(),is_published:published.checked,updated_at:new Date().toISOString()};
  if(f.category)payload[f.category]=category.value.trim();
  if(f.date)payload[f.date]=date.value||null;
  if(f.location)payload[f.location]=locationField.value.trim();
  const url=await upload(image.files[0]);if(url&&f.image)payload[f.image]=url;
  if(f.requiredImage&&!url&&!editing)throw new Error('Please upload an image before saving.');
  let result;
  if(editing)result=await supabase.from(t).update(payload).eq('id',editing).select('id').single();
  else result=await supabase.from(t).insert(payload).select('id').single();
  if(result.error)throw result.error;
  const id=editing||result.data.id;
  if(t==='mood_boards'&&url){const {error}=await supabase.from('mood_board_images').insert({mood_board_id:id,image_url:url,note:desc.value.trim()});if(error)throw error;}
  if(t==='colour_palettes'){
    const raw=$('#swatches')?.value.trim();
    if(raw){const rows=raw.split('\n').map(x=>x.trim()).filter(Boolean).map((line,i)=>{const [name,hex]=line.split(':').map(x=>x.trim());if(!name||!/^#[0-9a-f]{6}$/i.test(hex||''))throw new Error('Swatches must use one per line: Name: #AABBCC');return {palette_id:id,name,hex_value:hex,sort_order:i};});if(editing)await supabase.from('colour_swatches').delete().eq('palette_id',id);const {error}=await supabase.from('colour_swatches').insert(rows);if(error)throw error;}
  }
  say('Saved successfully.');reset();await refresh();
 }catch(err){say(err.message||'Unable to save this item.');}
 finally{$('#save').disabled=false;}
});
if(await checkAccess())await refresh();
