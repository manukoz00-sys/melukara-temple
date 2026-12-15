import {MessageSquare, Send, ShieldCheck} from 'lucide-react';
import {Lotus} from './motifs';

export function Feedback({ml}:{ml:boolean}){
  const t=(en:string,mal:string)=>ml?mal:en;
  return <section className="wrap section feedback">
    <div className="heading"><Lotus/><h1 className="page-title" id="feedback-title">{t('Share your feedback','അഭിപ്രായം അറിയിക്കുക')}</h1>
      <p id="feedback-intro">{t('What went well? What could we improve?','ക്ഷേത്രത്തെക്കുറിച്ചുള്ള നിങ്ങളുടെ അഭിപ്രായങ്ങളും നിർദേശങ്ങളും അറിയിക്കുക.')}</p>
    </div>
    <form id="feedback-form" method="post" aria-labelledby="feedback-title" aria-describedby="feedback-intro" autoComplete="off">
      <fieldset id="feedback-fields" disabled>
        <legend>{t('How would you like to send it?','എങ്ങനെ അറിയിക്കണം?')}</legend>
        <div className="feedback-modes">
          <label><input type="radio" name="mode" value="anonymous" defaultChecked/><span>{t('Anonymous','പേര് വെളിപ്പെടുത്താതെ')}</span></label>
          <label><input type="radio" name="mode" value="contact"/><span>{t('Share my details','വിവരങ്ങൾ നൽകി')}</span></label>
        </div>
        <p id="anonymous-note">{t('No name or phone number is attached. Leave identifying details out of your message.','പേരും ഫോൺ നമ്പറും ചേർക്കില്ല. നിങ്ങളെ തിരിച്ചറിയാൻ കഴിയുന്ന വിവരങ്ങൾ സന്ദേശത്തിൽ എഴുതാതിരിക്കുക.')}</p>
        <div id="feedback-contact" hidden>
          <p>{t('Enter your name, phone number or both. The temple admin can see the details you share.','പേരോ ഫോൺ നമ്പറോ രണ്ടും കൂടിയോ നൽകുക. ക്ഷേത്ര അഡ്മിന് ഈ വിവരങ്ങൾ കാണാം.')}</p>
          <div className="feedback-details">
            <label>{t('Name','പേര്')}<input id="sender-name" type="text" maxLength={100} autoComplete="name" disabled/></label>
            <label>{t('Phone number','ഫോൺ നമ്പർ')}<input id="sender-phone" type="tel" inputMode="tel" maxLength={30} autoComplete="tel" disabled/></label>
          </div>
        </div>
        <label className="feedback-trap" aria-hidden="true">Website<input id="feedback-website" tabIndex={-1} autoComplete="off"/></label>
        <label className="feedback-message"><MessageSquare size={18}/><span id="message-label">{t('Your message','നിങ്ങളുടെ സന്ദേശം')}</span>
          <textarea id="feedback-message" dir="auto" rows={5} maxLength={1500} required aria-describedby="feedback-length"/>
        </label>
        <div id="feedback-length">0 / 1500</div>
        <p className="feedback-privacy"><ShieldCheck size={20}/><span>{t(
          'Your feedback goes to the temple admin’s private inbox. The admin may forward the message to their own WhatsApp. Please avoid sensitive information.',
          'ക്ഷേത്ര അഡ്മിന്റെ സ്വകാര്യ ഇൻബോക്‌സിലേക്കാണ് അഭിപ്രായം അയയ്ക്കുന്നത്. അഡ്മിൻ ഈ സന്ദേശം സ്വന്തം വാട്സ്ആപ്പിലേക്ക് കൈമാറിയേക്കാം. രഹസ്യവിവരങ്ങൾ ചേർക്കരുത്.'
        )}</span></p>
        <button type="submit" className="btn dark"><Send size={18}/><span id="feedback-button">{t('Send feedback','അഭിപ്രായം അയയ്ക്കുക')}</span></button>
      </fieldset>
      <p id="feedback-status" role="status" tabIndex={-1}/>
      <noscript>{t('Enable JavaScript to send feedback.','അഭിപ്രായം അയയ്ക്കാൻ ജാവാസ്ക്രിപ്റ്റ് ആവശ്യമുണ്ട്.')}</noscript>
    </form>
  </section>;
}
