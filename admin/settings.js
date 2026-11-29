import {supabase,isConfigured} from './supabase.js';
const $=s=>document.querySelector(s),form=$('#settings-form'),status=$('#status'),save=$('#save');
const fields={about:'about_bio',story:'story_content',email:'contact_email',showreel:'showreel_url',social:'social_links',footer:'footer_text'};
function say(v){status.textContent=v;}
if(!isConfigured){say('Connect the new Supabase project to activate website settings.');save.disabled=true;}
else{
 const {data:{session}}=await supabase.auth.getSession();
 if(!session||session.user?.app_metadata?.role!=='admin'){say('Administrator access is required.');save.disabled=true;}
 else{
  const {data,error}=await supabase.from('site_settings').select('key,value').in('key',Object.values(fields));
  if(error)say('Unable to load settings: '+error.message);
  else for(const row of data||[]){const id=Object.keys(fields).find(k=>fields[k]===row.key);if(!id)continue;const el=$('#'+id);el.value=id==='social'?(row.value?.value||[]).join('\n'):(row.value?.value||'');}
  form.addEventListener('submit',async e=>{
   e.preventDefault();save.disabled=true;say('Saving…');
   const rows=Object.entries(fields).map(([id,key])=>({key,value:{value:id==='social'?$('#'+id).value.split('\n').map(x=>x.trim()).filter(Boolean):$('#'+id).value.trim()},is_public:true,updated_at:new Date().toISOString()}));
   const {error}=await supabase.from('site_settings').upsert(rows,{onConflict:'key'});
   say(error?'Unable to save settings. '+error.message:'Website settings saved.');
   save.disabled=false;
  });
 }
}
