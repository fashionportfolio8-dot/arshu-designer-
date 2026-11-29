import { supabase, isConfigured } from './admin/supabase.js';
const form=document.querySelector('#contact-form');
if(form){
 const status=form.querySelector('#form-status');
 const button=form.querySelector('button[type="submit"],button:not([type])');
 form.addEventListener('submit',async e=>{
  e.preventDefault();
  if(!form.reportValidity()) return;
  if(!isConfigured){status.textContent='The contact form is being prepared. Please try again soon.';return;}
  const values=Object.fromEntries(new FormData(form).entries());
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)){status.textContent='Please enter a valid email address.';return;}
  if(button){button.disabled=true;button.dataset.original=button.textContent;button.textContent='SENDING…';}
  status.textContent='Sending your message…';
  const {error}=await supabase.from('contact_messages').insert({name:values.name.trim(),email:values.email.trim(),subject:values.subject.trim(),message:values.message.trim()});
  if(button){button.disabled=false;button.textContent=button.dataset.original;}
  if(error){status.textContent='Your message could not be sent. Please try again later.';return;}
  form.reset();status.textContent='Thank you. Your message has been received.';
 });
}
