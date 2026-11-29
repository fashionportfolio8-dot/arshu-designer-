import { supabase, isConfigured } from './supabase.js';
const form=document.querySelector('#login'),status=document.querySelector('#status'),button=document.querySelector('#submit');
if(!isConfigured){status.textContent='Admin sign-in is not connected yet. Add the Supabase project URL and publishable key to admin/supabase.js after the new project is created.';button.disabled=true;}
else{
 const {data:{session}}=await supabase.auth.getSession();
 if(session?.user?.app_metadata?.role==='admin') location.replace('./dashboard.html');
 form.addEventListener('submit',async e=>{e.preventDefault();button.disabled=true;status.textContent='Verifying access…';const {data,error}=await supabase.auth.signInWithPassword({email:document.querySelector('#email').value.trim(),password:document.querySelector('#password').value});if(error){status.textContent='Unable to sign in. Check your details and try again.';button.disabled=false;return;}if(data.user?.app_metadata?.role!=='admin'){await supabase.auth.signOut();status.textContent='This account is not authorized for the atelier.';button.disabled=false;return;}location.replace('./dashboard.html');});
}
