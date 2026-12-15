// Each entry binds a pair of editor fields to existing public text or a named
// attribute. Selectors and behavior stay in code. Editors only supply text.
export const labels={
  menu:['Menu, language & footer','home',[
    ['Home','ഹോം','Home'],['History','ചരിത്രം','History'],['Poojas','പൂജകൾ','Poojas'],
    ['Calendar','കലണ്ടർ','Calendar'],['Devi Stotrangal','ദേവീ സ്തോത്രങ്ങൾ','Devi Stotrangal'],
    ['Directions','വഴികാട്ടി','Directions'],['Office bearers','ഭാരവാഹികൾ','Office Bearers'],
    ['Contact','ബന്ധപ്പെടുക','Contact'],['Gallery','ഗാലറി','Gallery']
  ].map((row,i)=>[...row,'[data-menu="'+i+'"]']).concat([
    ['Donate','കാണിക്ക','Donate','.mobile-donate,.actions .gold'],
    ['Switch language','English','മലയാളം','.language'],
    ['Footer history','ക്ഷേത്രചരിത്രം','Temple history','.bottom a:nth-child(2)'],
    ['Footer contact','ബന്ധപ്പെടുക','Contact us','.bottom a:nth-child(3)'],
    ['Back to top','മുകളിലേക്ക്','Back to top','.bottom a:last-child'],
    ['Skip link','ഉള്ളടക്കത്തിലേക്ക്','Skip to content','.skip'],
    ['Menu description','പ്രധാന മെനു','Main','nav','aria-label']
  ])],
  feedbackwords:['Feedback · footer & form labels','feedback',[
    ['Footer link','അഭിപ്രായങ്ങൾ','Feedback','#feedback-link'],
    ['Page title','അഭിപ്രായം അറിയിക്കുക','Share your feedback','#feedback-title'],
    ['Introduction','ക്ഷേത്രത്തെക്കുറിച്ചുള്ള നിങ്ങളുടെ അഭിപ്രായങ്ങളും നിർദേശങ്ങളും അറിയിക്കുക.','What went well? What could we improve?','#feedback-intro'],
    ['Message label','നിങ്ങളുടെ സന്ദേശം','Your message','#message-label'],
    ['Send button','അഭിപ്രായം അയയ്ക്കുക','Send feedback','#feedback-button']
  ]],
  identity:['Temple name, banner & history labels','home',[
    ['Header & footer · first line','പുത്തൂപ്പള്ളിൽ ശ്രീ ഭദ്രകാളി','പുത്തൂപ്പള്ളിൽ ശ്രീ ഭദ്രകാളി','.brand span'],
    ['Header & footer · second line','ലാടഗുരു ക്ഷേത്രം • മേലുകര','ലാടഗുരു ക്ഷേത്രം • മേലുകര','.brand small'],
    ['Location','മേലുകര, കേരളം','Melukara, Kerala','.location,.visit .eyebrow'],
    ['Banner · first line','പുത്തൂപ്പള്ളിൽ','Puthuppallil','.intro h1 span'],
    ['Banner · second line','ശ്രീ ഭദ്രകാളി','Sree Bhadrakali','.intro h1 b:first-of-type'],
    ['Banner · third line','ലാടഗുരു ക്ഷേത്രം','Ladaguru Temple','.intro h1 b:last-of-type'],
    ['Prayer heading','ഭദ്രകാളീധ്യാനശ്ലോകം','ഭദ്രകാളീധ്യാനശ്ലോകം','.verse h2'],
    ['View calendar','കലണ്ടർ കാണുക','View calendar','.upcoming a'],
    ['Above history','പുത്തൂപ്പള്ളിൽ ക്ഷേത്രം, മേലുകര','Puthuppallil Temple, Melukara','.story .eyebrow'],
    ['Below history title','Puthuppallil Sree Bhadrakali Ladaguru Temple','പുത്തൂപ്പള്ളിൽ ശ്രീ ഭദ്രകാളി ലാടഗുരു ക്ഷേത്രം','.story .byname'],
    ['Milestones heading','ചരിത്രത്തിന്റെ നാഴികക്കല്ലുകൾ','Temple milestones','.timeline h3'],
    ['Donation label','UPI ID','UPI ID','.upi>span'],
    ['Copy button','യുപിഐ ഐഡി പകർത്തുക','Copy UPI ID','#copy span'],
    ['Copy success','ഐഡി പകർത്തി','UPI ID copied','#copy','data-success'],
    ['Copy instructions','മുകളിലെ ഐഡി തിരഞ്ഞെടുത്ത് പകർത്തുക','Select and copy the ID above','#copy','data-select']
  ]],
  notices:['Calendar & sponsor labels','calendar',[
    ['Sponsor','വഴിപാട് നടത്തുന്നവർ','Sponsored by','.events','data-sponsor-label'],
    ['Special badge','വിശേഷാൽ പൂജ','Special pooja','.events','data-badge'],
    ['Announcements','ക്ഷേത്ര അറിയിപ്പുകൾ','Temple announcements','.calendar .eyebrow'],
    ['More dates','എല്ലാ തീയതികളും കാണുക','Show all dates','#all-dates','data-more'],
    ['Fewer dates','ചുരുക്കുക','Show fewer dates','#all-dates','data-less'],
    ['No dates','പുതിയ തീയതികൾ ഇവിടെ അറിയിക്കുന്നതാണ്.','New dates will be announced here.','.empty','data-empty'],
    ['Calendar error','കലണ്ടർ ഇപ്പോൾ ലഭ്യമല്ല. തീയതികൾ അറിയാൻ ക്ഷേത്രവുമായി ബന്ധപ്പെടുക.','The calendar is unavailable. Contact the temple to confirm dates.','.empty','data-error'],
    ['Loading','പൂജാ വിവരങ്ങൾ ശേഖരിക്കുന്നു…','Loading poojas…','.empty','data-loading']
  ]],
  worship:['Pooja links & table labels','poojas',[
    ['Monthly sponsor link','മാസപൂജ നടത്തുന്നവർ','Monthly sponsors','.monthly a'],
    ['Pooja column','പൂജ / ഉത്സവം','Pooja / Festival','.worship thead th:first-child'],
    ['Day column','ദിവസം','Day','.worship thead th:last-child'],
    ['Contact service','WhatsApp','WhatsApp','.offering-intro a','data-label'],
    ['Rate enquiry','നിരക്ക് ചോദിക്കുക','Enquire for price','.rates a'],
    ['Sponsor list','മാസപൂജ വഴിപാടുകൾ നടത്തുന്നവർ','Monthly pooja sponsors','#sponsors summary'],
    ['Month column','മലയാള മാസം','Malayalam month','#sponsors thead th:first-child'],
    ['Name column','വഴിപാട് നടത്തുന്നവർ','Sponsor','#sponsors thead th:last-child'],
    ['Arrange a pooja','പൂജയ്ക്കായി ബന്ധപ്പെടുക','Arrange a pooja','#poojas .btn'],
    ['WhatsApp enquiry · keep {name}','നമസ്കാരം, {name} എന്ന വഴിപാടിന്റെ നിരക്ക് അറിയാമോ?','Namaskaram, could you share the price for {name} at Puthuppallil Temple?','.rates','data-message'],
    ['Price link description · keep {name}','{name} നിരക്ക് വാട്സ്ആപ്പിൽ ചോദിക്കുക','Enquire for price of {name} on WhatsApp','.rates','data-enquiry']
  ]],
  links:['Contact, directions & office buttons','contact',[
    ['WhatsApp','WhatsApp വഴി ബന്ധപ്പെടുക','Chat on WhatsApp','.reach .btn'],
    ['Directions','ക്ഷേത്രത്തിലേക്കുള്ള വഴി','Directions to the temple','.contact-links a:first-child'],
    ['Office bearers','ക്ഷേത്ര ഭാരവാഹികൾ','Current Office Bearers','.contact-links a:last-child'],
    ['Office WhatsApp','WhatsApp','WhatsApp','.office-contact .text-link'],
    ['Lifetime patron','ആജീവനാന്ത രക്ഷാധികാരി','Lifetime Patron','.patrons>div:first-child dt'],
    ['Patrons','രക്ഷാധികാരികൾ','Patrons','.patrons>div:last-child dt'],
    ['By car','കാറിൽ','By car','[data-route="0"] strong'],
    ['On foot','നടന്ന്','On foot','[data-route="1"] strong'],
    ['Train','ട്രെയിനിൽ','By train','[data-route="2"] strong'],
    ['Flight','വിമാനത്തിൽ','By flight','[data-route="3"] strong'],
    ['Maps','Google Maps','Google Maps','.map .btn'],
    ['Earth','Google Earth','Google Earth','.map .text-link'],
    ['Map description','ക്ഷേത്രത്തിന്റെ ഉപഗ്രഹദൃശ്യം','Satellite view of the temple','.map iframe','title']
  ]],
  hymns:['Devi Stotrangal · heading & placeholder','stotras',[
    ['Heading','ദേവീ സ്തോത്രങ്ങൾ','Devi Stotrangal','.hymns h1'],
    ['Placeholder','ദേവീ സ്തോത്രങ്ങൾ ഉടൻ ഇവിടെ ചേർക്കുന്നതാണ്.','Hymns to Devi will be added here soon.','#hymn-empty']
  ]],
  mediawords:['Gallery & slideshow controls','home',[
    ['All albums','എല്ലാം','All','#gallery','data-all'],
    ['Loading gallery','ചിത്രങ്ങൾ ശേഖരിക്കുന്നു…','Loading gallery…','#gallery','data-loading'],
    ['Empty gallery','ചിത്രങ്ങൾ പിന്നീട് ചേർക്കുന്നതാണ്.','No gallery items yet.','#gallery','data-empty'],
    ['Gallery error','ഗാലറി പുതുക്കാൻ കഴിഞ്ഞില്ല.','Unable to refresh the gallery.','#gallery','data-error'],
    ['Try again','വീണ്ടും ശ്രമിക്കുക','Try again','.retry'],
    ['Albums','ആൽബങ്ങൾ','Albums','.albums','aria-label'],
    ['Gallery','ഗാലറി','Gallery','dialog','aria-label'],
    ['Close','അടയ്ക്കുക','Close','.close','aria-label'],
    ['Previous','മുമ്പത്തേത്','Previous','.caption button:first-child','aria-label'],
    ['Next','അടുത്തത്','Next','.caption button:last-child','aria-label'],
    ['Slideshow','ക്ഷേത്ര ചിത്രാവലി','Temple slideshow','.sanctum','aria-label'],
    ['Bhadrakali','ഭദ്രകാളിയെ കാണുക','Show Bhadrakali','.slides button:nth-child(1)','aria-label'],
    ['Temple','ക്ഷേത്രം കാണുക','Show temple','.slides button:nth-child(2)','aria-label'],
    ['Sanyasi','സന്യാസിയെ കാണുക','Show sanyasi','.slides button:nth-child(3)','aria-label'],
    ['Play','ചിത്രങ്ങൾ മാറിമാറി കാണുക','Play slideshow','.motion','data-start'],
    ['Pause','ചിത്രമാറ്റം നിർത്തുക','Pause slideshow','.motion','data-stop'],
    ['Bhadrakali image','ശ്രീ ഭദ്രകാളിയുടെ ചുവർചിത്രം','Devotional painting of Sree Bhadrakali','.sanctum img:first-child','alt'],
    ['Temple image','പുത്തൂപ്പള്ളിൽ ശ്രീകോവിൽ','The shrine at Puthuppallil','.sanctum img:nth-child(2)','alt'],
    ['Sanyasi image','കൈയിൽ ചെറിയ മഴുവേന്തിയ സന്യാസിയുടെ ചിത്രം','Painting of a sanyasi holding a small mazhu','.sanctum img:nth-child(3)','alt']
  ]]
};
export const blocks=[
  ['Prayer','.verse'],['Upcoming poojas','.next'],['History','#about,[data-menu="1"],.bottom a:nth-child(2)'],
  ['Gallery','#gallery,[data-menu="8"]'],['Donations','#donate,.mobile-donate,.actions .gold'],
  ['Language switch','.language'],['Price enquiries','.rates a,.offering-intro a'],
  ['Monthly sponsor list','#sponsors,.monthly a'],['Satellite view','.map iframe'],
  ['Footer','footer'],['Show sponsor names','.sponsor,.listing-sponsor,#sponsors,.monthly a']
];
