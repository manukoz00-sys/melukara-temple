import {temple} from './content.ts';
export const pages = ['home','poojas','calendar','stotras','visit','office-bearers','contact','feedback'] as const;
type Page = typeof pages[number];
export function pageInfo(lang:'ml'|'en',page:Page){
  const t=(en:string,mal:string)=>lang==='ml'?mal:en;
  const name=temple[lang];
  const labels={
    home:t('Home','ഹോം'),stotras:t('Devi Stotrangal','ദേവീ സ്തോത്രങ്ങൾ'),poojas:t('Poojas','പൂജകൾ'),calendar:t('Calendar','കലണ്ടർ'),
    visit:t('Directions','വഴികാട്ടി'), 'office-bearers':t('Office Bearers','ഭാരവാഹികൾ'),
    feedback:t('Feedback','അഭിപ്രായങ്ങൾ'),contact:t('Contact','ബന്ധപ്പെടുക')
  };
  const title=page==='home'?name+t(' | Melukara, Kozhencherry',' | മേലുകര, കോഴഞ്ചേരി'):labels[page]+' | '+name;
  const description={
    feedback:t('Send feedback privately to the temple administrator.','ക്ഷേത്ര അഡ്മിനെ നിങ്ങളുടെ അഭിപ്രായം അറിയിക്കുക.'),
    stotras:t('Read hymns to Devi at Puthuppallil Temple, Melukara.','മേലുകര പുത്തൂപ്പള്ളിൽ ക്ഷേത്രത്തിലെ ദേവീ സ്തോത്രങ്ങൾ.'),
    poojas:t('Monthly poojas, annual festivals, special offerings, rates by enquiry and monthly sponsors at Puthuppallil Temple, Melukara.','മേലുകര പുത്തൂപ്പള്ളിൽ ക്ഷേത്രത്തിലെ മാസപൂജ, ആണ്ടുവിശേഷങ്ങൾ, വഴിപാടുകൾ, മാസപൂജ നടത്തുന്നവർ.'),
    visit:t('Find Puthuppallil Temple, Melukara on the map and plan your visit by road, rail, on foot or by air.','മേലുകര പുത്തൂപ്പള്ളിൽ ക്ഷേത്രത്തിലേക്കുള്ള യാത്രാമാർഗങ്ങളും ഭൂപടവും.'),
    calendar:t('Upcoming poojas and festival announcements at Puthuppallil Sree Bhadrakali Ladaguru Temple, Melukara.','മേലുകര പുത്തൂപ്പള്ളിൽ ക്ഷേത്രത്തിലെ പൂജാ തീയതികളും പുതിയ അറിയിപ്പുകളും.'),
    'office-bearers':t('Current office bearers of Puthuppallil Sree Bhadrakali Ladaguru Temple, Melukara, and temple contact details.','മേലുകര പുത്തൂപ്പള്ളിൽ ശ്രീ ഭദ്രകാളി ലാടഗുരു ക്ഷേത്രത്തിലെ നിലവിലെ ഭാരവാഹികളും ക്ഷേത്രവുമായി ബന്ധപ്പെടാനുള്ള വിവരങ്ങളും.'),
    contact:t('Contact Puthuppallil Temple, Melukara by phone or WhatsApp to arrange offerings or enquire about prices and timings.','പൂജാസമയം, വഴിപാട് നിരക്കുകൾ, മുൻകൂട്ടിയുള്ള ക്രമീകരണങ്ങൾ എന്നിവയ്ക്ക് മേലുകര പുത്തൂപ്പള്ളിൽ ക്ഷേത്രവുമായി ബന്ധപ്പെടുക.'),
    home:t(
    'Puthuppallil Sree Bhadrakali Ladaguru Temple, Melukara, Kozhencherry, Pathanamthitta, Kerala. Explore temple history, poojas, festivals, offerings and directions.',
    'കോഴഞ്ചേരി, പത്തനംതിട്ടയിലെ മേലുകര പുത്തൂപ്പള്ളിൽ ശ്രീ ഭദ്രകാളി ലാടഗുരു ക്ഷേത്രം. ക്ഷേത്രചരിത്രം, മാസപൂജ, വഴിപാടുകൾ, ആണ്ടുവിശേഷങ്ങൾ, യാത്രാമാർഗം.'
    )
  }[page];
  return {labels,title,description};
}
