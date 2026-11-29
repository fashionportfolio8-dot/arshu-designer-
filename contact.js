import { supabase, isConfigured } from './admin/supabase.js';
const form=document.querySelector('#contact-form');
if(form){
 const status=form.querySelector('#form-status');
 const button=form.querySelector('button[type="submit"],button:not([type])');
 const original=button?.textContent||'Send Message';
 const show=message=>{status.textContent=message;status.classList.remove('hidden');};
 form.addEventListener('submit',async event=>{
  event.preventDefault();
  if(!form.reportValidity())return;
  if(!isConfigured){show('The contact form is being prepared. Please try again soon.');return;}
  const values=Object.fromEntries(new FormData(form).entries());
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)){show('Please enter a valid email address.');return;}
  if(button){button.disabled=true;button.textContent='SENDING…';}
  show('Sending your message…');
  try{
   const {error}=await supabase.from('contact_messages').insert({name:values.name.trim(),email:values.email.trim(),subject:(values.subject||'').trim(),message:values.message.trim()});
   if(error)throw error;
   form.reset();show('Thank you. Your message has been received.');
  }catch(error){show('Your message could not be sent. Please try again later.');}
  finally{if(button){button.disabled=false;button.textContent=original;}}
 });
}
