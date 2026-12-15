import {endpoint} from './media.js';

// The anonymous request never contains values from the contact fields.
export function submission(anonymous,message,name,phone){
  const data={anonymous,message:message.trim()};
  return anonymous?data:{...data,name:name.trim(),phone:phone.trim()};
}

const $=id=>document.getElementById(id);
export function mountFeedback(){
  const form=$('feedback-form'),fields=$('feedback-fields'),message=$('feedback-message');
  const name=$('sender-name'),phone=$('sender-phone'),status=$('feedback-status');
  const ml=document.documentElement.lang==='ml';
  const t=(en,mal)=>ml?mal:en;
  const anonymous=()=>form.elements.mode.value==='anonymous';
  function sync(){
    const anon=anonymous();
    $('anonymous-note').hidden=!anon;
    $('feedback-contact').hidden=anon;
    name.disabled=phone.disabled=anon;
    if(anon)name.value=phone.value='';
    $('feedback-length').textContent=message.value.length+' / 1500';
    status.textContent='';
  }
  function tell(text,focus){
    status.textContent=text;
    (focus||status).focus();
  }
  for(const radio of form.elements.mode)radio.onchange=sync;
  window.addEventListener('pageshow',event=>{if(event.persisted){form.reset();sync()}});
  message.oninput=()=>{$('feedback-length').textContent=message.value.length+' / 1500'};
  form.onsubmit=async event=>{
    event.preventDefault();
    if(fields.disabled)return;
    const data=submission(anonymous(),message.value,name.value,phone.value);
    if(!data.message)return tell(t('Enter a message.','സന്ദേശം എഴുതുക.'),message);
    if(!data.anonymous){
      if(!data.name&&!data.phone)return tell(t('Add a name or phone number, or choose Anonymous.','പേരോ ഫോൺ നമ്പറോ നൽകുക. അല്ലെങ്കിൽ പേര് വെളിപ്പെടുത്താതെ അയയ്ക്കുക.'),name);
      if(data.phone&&(!/^\+?[0-9 ()-]+$/.test(data.phone)||!/^\d{7,15}$/.test(data.phone.replace(/\D/g,''))))
        return tell(t('Check the phone number.','ഫോൺ നമ്പർ പരിശോധിക്കുക.'),phone);
    }
    if($('feedback-website').value)return;
    fields.disabled=true;
    status.textContent=t('Sending…','അയയ്ക്കുന്നു…');
    try{
      const result=await fetch(endpoint+'feedback',{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',
        headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:AbortSignal.timeout(25000)});
      if(result.status===429)return tell(t('The inbox is busy. Please try again later.','ദയവായി കുറച്ചു കഴിഞ്ഞ് വീണ്ടും ശ്രമിക്കുക.'));
      if(!result.ok||!(await result.json()).ok)throw Error();
      form.reset();sync();
      tell(t('Thank you. Your feedback reached the temple inbox.','നന്ദി. നിങ്ങളുടെ അഭിപ്രായം ക്ഷേത്രത്തിന്റെ ഇൻബോക്‌സിൽ ലഭിച്ചു.'));
    }catch{
      tell(t('We could not confirm delivery. Your message is still here. Please try again later.','സന്ദേശം ലഭിച്ചെന്ന് സ്ഥിരീകരിക്കാൻ കഴിഞ്ഞില്ല. സന്ദേശം ഇവിടെ തന്നെയുണ്ട്. പിന്നീട് വീണ്ടും ശ്രമിക്കുക.'));
    }finally{fields.disabled=false}
  };
  fields.disabled=false;
  sync();
}
