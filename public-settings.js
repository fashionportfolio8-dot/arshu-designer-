import {supabase,isConfigured} from './admin/supabase.js';
if(isConfigured){
 const keys=['about_bio','story_content','contact_email','showreel_url'];
 const {data}=await supabase.from('site_settings').select('key,value').in('key',keys).eq('is_public',true);
 const settings=Object.fromEntries((data||[]).map(r=>[r.key,r.value?.value||'']));
 const about=document.querySelector('#about-bio');if(about&&settings.about_bio)about.textContent=settings.about_bio;
 const story=document.querySelector('#story-copy');if(story&&settings.story_content)story.textContent=settings.story_content;
 const email=document.querySelector('#contact-email');if(email&&settings.contact_email)email.textContent=settings.contact_email;
 const reel=document.querySelector('[data-showreel]');if(reel&&settings.showreel_url)reel.dataset.videoUrl=settings.showreel_url;
}
