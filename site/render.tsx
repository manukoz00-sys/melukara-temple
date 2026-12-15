import { copy } from './wording';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  ChevronDown, ArrowRight, ArrowUp, ArrowUpRight, ChevronRight, ChevronLeft,
  Globe, HandHeart, X, MapPin, MessageCircle, Phone, Copy, Car, Footprints,
  TrainFront, Plane, Earth, Navigation, Play, Pause, BellRing, Flame, BookOpen,
} from 'lucide-react';
import { Crest, Lotus } from './motifs';
import { history, invocation, milestones, prayer } from './history';
import { base, temple, contact, offerings, annual, sponsors, patrons, officeBearers, committeeMembers, gallery } from './content';


export const paths = { ml:'/', en:'/en/' };
export const pages = ['home','poojas','calendar','visit','office-bearers','contact'] as const;
type Page = typeof pages[number];
function path(lang:Lang,page:Page) {
  return paths[lang]+(page==='home'?'':page+'/');
}
export const urls=pages.flatMap(page=>[base+path('ml',page),base+path('en',page)]);
const pin=contact.lat+','+contact.lng;
const tel='tel:+91'+contact.phone;
const wa='https://wa.me/91'+contact.phone;
const earth='https://earth.google.com/web/search/'+pin;
const external={target:'_blank',rel:'noopener noreferrer'};
const mapUrl='https://www.google.com/maps?q='+pin+'&t=k&z=17&output=embed';
type Lang = 'ml'|'en';
export function render(lang: Lang,page:Page='home'){
  const ml=lang==='ml', other=ml?'en':'ml';
  const t=(en:string,mal:string)=>ml?mal:en;
  const name=temple[lang];
  const labels={
    home:t('Home','ഹോം'),poojas:t('Poojas','പൂജകൾ'),calendar:t('Calendar','കലണ്ടർ'),
    visit:t('Directions','വഴികാട്ടി'), 'office-bearers':t('Office Bearers','ഭാരവാഹികൾ'),
    contact:t('Contact','ബന്ധപ്പെടുക')
  };
  const home=paths[lang];
  const url=(p:Page)=>path(lang,p);
  const canonical=base+url(page);
  const title=page==='home'?name+t(' | Melukara, Kerala',' | മേലുകര, കേരളം'):labels[page]+' | '+name;
  const description={
    poojas:t('Monthly poojas, annual festivals, special offerings, rates by enquiry and monthly sponsors at Puthuppallil Temple, Melukara.','മേലുകര പുത്തൂപ്പള്ളിൽ ക്ഷേത്രത്തിലെ മാസപൂജ, ആണ്ടുവിശേഷങ്ങൾ, വഴിപാടുകൾ, മാസപൂജ നടത്തുന്നവർ.'),
    visit:t('Find Puthuppallil Temple, Melukara on the map and plan your visit by road, rail, on foot or by air.','മേലുകര പുത്തൂപ്പള്ളിൽ ക്ഷേത്രത്തിലേക്കുള്ള യാത്രാമാർഗങ്ങളും ഭൂപടവും.'),
    calendar:t('Upcoming poojas and festival announcements at Puthuppallil Sree Bhadrakali Ladaguru Temple, Melukara.','മേലുകര പുത്തൂപ്പള്ളിൽ ക്ഷേത്രത്തിലെ പൂജാ തീയതികളും പുതിയ അറിയിപ്പുകളും.'),
    'office-bearers':t('Current office bearers of Puthuppallil Sree Bhadrakali Ladaguru Temple, Melukara, and temple contact details.','മേലുകര പുത്തൂപ്പള്ളിൽ ശ്രീ ഭദ്രകാളി ലാടഗുരു ക്ഷേത്രത്തിലെ നിലവിലെ ഭാരവാഹികളും ക്ഷേത്രവുമായി ബന്ധപ്പെടാനുള്ള വിവരങ്ങളും.'),
    contact:t('Contact Puthuppallil Temple, Melukara by phone or WhatsApp to arrange offerings or enquire about prices and timings.','പൂജാസമയം, വഴിപാട് നിരക്കുകൾ, മുൻകൂട്ടിയുള്ള ക്രമീകരണങ്ങൾ എന്നിവയ്ക്ക് മേലുകര പുത്തൂപ്പള്ളിൽ ക്ഷേത്രവുമായി ബന്ധപ്പെടുക.'),
    home:t(
    'Visit Puthuppallil Temple in Melukara, Kerala. Explore the history of Sree Bhadrakali and Ladaguru, upcoming poojas, offerings and directions to the temple by the Pampa River.',
    'മേലുകര പുത്തൂപ്പള്ളിൽ ശ്രീ ഭദ്രകാളി ലാടഗുരു ക്ഷേത്രത്തിന്റെ ചരിത്രം, മാസപൂജാ തീയതികൾ, വഴിപാടുകൾ, ആണ്ടുവിശേഷങ്ങൾ, ക്ഷേത്രത്തിലെത്താനുള്ള വഴി.'
    )
  }[page];
  const schema={
    '@context':'https://schema.org','@type':'HinduTemple','@id':base+'/#temple',
    name:temple.en,alternateName:[temple.ml,'Puthuppallil Temple, Melukara','Puthuppallil Bhagavati Temple, Melukara'],
    url:base+'/',hasMap:contact.maps,telephone:'+91'+contact.phone,
    geo:{'@type':'GeoCoordinates',latitude:contact.lat,longitude:contact.lng},
    address:{'@type':'PostalAddress',streetAddress:'Melukara, Kozhencherry P.O.',addressLocality:'Pathanamthitta',addressRegion:'Kerala',postalCode:'689641',addressCountry:'IN'},
    image:base+'/temple/main.webp',description
  };
  const nav=[
    ...pages.map(id=>({href:url(id),label:labels[id],current:id===page})),
    {href:home+'#gallery',label:t('Gallery','ഗാലറി'),current:false}
  ];
  nav.splice(1,0,{href:home+'#about',label:t('History','ചരിത്രം'),current:false});
  const route=(mode:string,origin='')=>'https://www.google.com/maps/dir/?api=1&destination='+pin+
    '&travelmode='+mode+(origin?'&origin='+encodeURIComponent(origin):'');
  const travel=[
    {icon:Car, title:t('By car','കാറിൽ'),link:route('driving'),
      text:copy.visit[2][ml?1:2]},
    {icon:Footprints,title:t('On foot','നടന്ന്'),link:route('walking'),
      text:copy.visit[3][ml?1:2]},
    {icon:TrainFront,title:t('By train','ട്രെയിനിൽ'),link:route('driving','Chengannur Railway Station, Kerala'),
      text:copy.visit[4][ml?1:2]},
    {icon:Plane,title:t('By flight','വിമാനത്തിൽ'),link:route('driving','Thiruvananthapuram International Airport, Kerala'),
      text:copy.visit[5][ml?1:2]},
  ];
  function events(short:boolean){
    return <>
      <ol className="events" id={short?'next-two':'calendar-list'} hidden
        data-sponsors={short?undefined:JSON.stringify(sponsors)}/>
      <p className="empty" hidden role="status" data-empty={t('New dates will be announced here.','പുതിയ തീയതികൾ ഇവിടെ അറിയിക്കുന്നതാണ്.')}
        data-error={t('The calendar is unavailable. Contact the temple to confirm dates.','കലണ്ടർ ഇപ്പോൾ ലഭ്യമല്ല. തീയതികൾ അറിയാൻ ക്ഷേത്രവുമായി ബന്ധപ്പെടുക.')}>
        {t('Loading poojas…','പൂജാ വിവരങ്ങൾ ശേഖരിക്കുന്നു…')}
      </p>
      <noscript><a href={url('contact')}>{t('Contact the temple for pooja dates','പൂജാ തീയതികൾക്കായി ബന്ധപ്പെടുക')}</a></noscript>
    </>;
  }
  const copyLabel=t('Copy UPI ID','യുപിഐ ഐഡി പകർത്തുക');
  return '<!doctype html>'+renderToStaticMarkup(<html lang={lang}><head>
    <meta charSet="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/>
    <title>{title}</title><meta name="description" content={description}/>
    <meta name="theme-color" content="#430911"/><meta name="robots" content="index,follow,max-image-preview:large"/>
    <link rel="canonical" href={canonical}/>
    <link rel="alternate" hrefLang="ml" href={base+path('ml',page)}/><link rel="alternate" hrefLang="en" href={base+path('en',page)}/>
    <link rel="alternate" hrefLang="x-default" href={base+path('ml',page)}/>
    <meta property="og:type" content="website"/><meta property="og:title" content={title}/>
    <meta property="og:description" content={description}/><meta property="og:image" content={base+'/temple/main.webp'}/>
    <meta property="og:url" content={canonical}/><meta property="og:locale" content={ml?'ml_IN':'en_IN'}/>
    <link rel="icon" href="/favicon.svg"/><link rel="stylesheet" href="/site.css"/>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema)}}/>
    <script type="module" src="/site.js"/>
  </head><body id="home" data-page={page}>
    <a href="#main" className="skip">{t('Skip to content','ഉള്ളടക്കത്തിലേക്ക്')}</a>
    <header><div className="wrap top">
      <a className="brand" href={home} lang="ml"><Crest/><span>പുത്തൂപ്പള്ളിൽ ശ്രീ ഭദ്രകാളി<small>ലാടഗുരു ക്ഷേത്രം • മേലുകര</small></span></a>
      <nav id="navigation" aria-label={t('Main','പ്രധാന മെനു')}>{nav.map(({href,label,current})=>
        <a key={href} href={href} aria-current={current?'page':undefined}>{label}</a>)}
        <a className="mobile-donate" href={home+'#donate'}>{t('Donate','കാണിക്ക')}</a>
      </nav>
      <div className="actions">
        <a className="language" href={path(other,page)} lang={other} hrefLang={other}><Globe size={17}/>{t('മലയാളം','English')}</a>
        <a className="btn gold desktop" href={home+'#donate'}><HandHeart size={19}/>{t('Donate','കാണിക്ക')}</a>
      </div>
    </div></header>
    <main id="main">
      {page==='home' && <>
      <section className="hero">
        <div className="sanctum" role="group" aria-label={t('Temple slideshow','ക്ഷേത്ര ചിത്രാവലി')}>
          <img className="painting" src="/devi.webp" width="1983" height="793" fetchPriority="high" aria-hidden="false"
            alt={t('Devotional painting of Sree Bhadrakali','ശ്രീ ഭദ്രകാളിയുടെ ചുവർചിത്രം')}/>
          <img src="/temple/main.webp" width="1448" height="1086" aria-hidden="true" alt={t(gallery[0][1],gallery[0][2])}/>
          <img src="/temple/sanyasi.webp" width="1448" height="1086" aria-hidden="true"
            alt={t('Painting of a sanyasi holding a small mazhu','കൈയിൽ ചെറിയ മഴുവേന്തിയ സന്യാസിയുടെ ചിത്രം')}/>
          <div className="slides" hidden>
            <button aria-label={t('Show Bhadrakali','ഭദ്രകാളിയെ കാണുക')} aria-pressed="true"/>
            <button aria-label={t('Show temple','ക്ഷേത്രം കാണുക')} aria-pressed="false"/>
            <button aria-label={t('Show sanyasi','സന്യാസിയെ കാണുക')} aria-pressed="false"/>
            <button className="motion" data-start={t('Play slideshow','ചിത്രങ്ങൾ മാറിമാറി കാണുക')}
              data-stop={t('Pause slideshow','ചിത്രമാറ്റം നിർത്തുക')}><Play size={15}/><Pause size={15}/></button>
          </div>
        </div>
        <div className="wrap hero-inner"><div className="intro">
          <div className="location"><i/>{t('Melukara, Kerala','മേലുകര, കേരളം')}<i/></div>
          <h1><span>{t('Puthuppallil','പുത്തൂപ്പള്ളിൽ')}</span>{' '}{t('Sree Bhadrakali','ശ്രീ ഭദ്രകാളി')}<br/>{' '}{t('Ladaguru Temple','ലാടഗുരു ക്ഷേത്രം')}</h1>
          <div className="verse" lang="ml">
            <h2><i/>ഭദ്രകാളീധ്യാനശ്ലോകം<i/></h2>
            <p>{prayer.map(line=><span key={line}>{line}</span>)}</p>
          </div>
        </div></div>
      </section>
      <section className="next" aria-labelledby="next-heading"><div className="wrap upcoming">
        <div><h2 data-copy="home-0" id="next-heading">{copy.home[0][ml?1:2]}</h2>
          <a href={url('calendar')} className="text-link">{t('View calendar','കലണ്ടർ കാണുക')} <ArrowRight size={17}/></a>
        </div>
        {events(true)}
      </div></section>
      <section className="wrap section about" id="about">
        <div className="story">
          <div className="eyebrow"><BookOpen size={17}/>{t('Puthuppallil Temple, Melukara','പുത്തൂപ്പള്ളിൽ ക്ഷേത്രം, മേലുകര')}</div>
          <h2>{history[lang][0][0]}</h2>
          <p className="byname" lang={other}>{temple[other]}</p>
          <div className="story-intro">{history[lang][0].slice(1).map(p=><p key={p}>{p}</p>)}</div>
          {history[lang].slice(1).map(([label,...paras])=>
            <section className="story-part" key={label}>
              <h3>{label}</h3>
              {paras.map(p=><p key={p}>{p}</p>)}
            </section>)}
          <p className="chant" lang="ml">{invocation}</p>
        </div>
        <aside className="timeline reveal">
          <Lotus/>
          <div><h3>{t('Temple milestones','ചരിത്രത്തിന്റെ നാഴികക്കല്ലുകൾ')}</h3>
            <ol>{milestones[lang].map(([year,detail])=><li key={year}><strong>{year}</strong><p>{detail}</p></li>)}</ol>
          </div>
        </aside>
      </section>
      <section className="wrap section" id="gallery">
        <div className="heading reveal"><Lotus/><h2 data-copy="home-1">{copy.home[1][ml?1:2]}</h2></div>
        <div className="albums" hidden role="group" aria-label={t('Albums','ആൽബങ്ങൾ')}/>
        <p role="status" className="gallery-status"/>
        <button hidden className="retry btn dark">{t('Try again','വീണ്ടും ശ്രമിക്കുക')}</button>
        <div className="gallery"/>
        <noscript>{t('Enable JavaScript to view the gallery.','ഗാലറി കാണാൻ ജാവാസ്ക്രിപ്റ്റ് പ്രവർത്തനക്ഷമമാക്കുക.')}</noscript>
        <dialog aria-label={t('Gallery','ഗാലറി')}>
          <button className="close" aria-label={t('Close','അടയ്ക്കുക')}><X/></button>
          <img alt=""/><video hidden controls playsInline preload="none"/>
          <iframe hidden title="YouTube" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"/>
          <div className="caption"><button aria-label={t('Previous','മുമ്പത്തേത്')}><ChevronLeft/></button>
            <span aria-live="polite"/><button aria-label={t('Next','അടുത്തത്')}><ChevronRight/></button></div>
        </dialog>
      </section>
      <section className="support" id="donate">
        <div className="wrap donation">
          <div><h2 data-copy="home-2">{copy.home[2][ml?1:2]}</h2>
            <p data-copy="home-3">{copy.home[3][ml?1:2]}</p>
          </div>
          <div className="upi">
            <span>UPI ID</span>
            <strong id="upi">{contact.upi}</strong>
            <button className="btn gold" id="copy" data-success={t('UPI ID copied','ഐഡി പകർത്തി')}
              data-select={t('Select and copy the ID above','മുകളിലെ ഐഡി തിരഞ്ഞെടുത്ത് പകർത്തുക')}>
              <Copy size={17}/><span aria-live="polite">{copyLabel}</span>
            </button>
          </div>
        </div>
      </section>
      </>}
      {page==='poojas' && <section id="poojas" className="tint"><div className="wrap section">
        <div className="heading reveal"><Lotus/><h1 data-copy="poojas-0" className="page-title">{copy.poojas[0][ml?1:2]}</h1></div>
        <div className="worship">
          <div className="monthly"><Flame aria-hidden size={30}/><h3 data-copy="poojas-1">{copy.poojas[1][ml?1:2]}</h3>
            <p data-copy="poojas-2">{copy.poojas[2][ml?1:2]}</p>
            <a href="#sponsors" className="text-link">{t('Monthly sponsors','മാസപൂജ നടത്തുന്നവർ')}<ArrowRight size={17}/></a>
          </div>
          <div><h3 data-copy="poojas-3">{copy.poojas[3][ml?1:2]}</h3>
            <table><thead><tr><th>{t('Pooja / Festival','പൂജ / ഉത്സവം')}</th><th>{t('Day','ദിവസം')}</th></tr></thead>
              <tbody>{annual.map(([en,mal,day,dayMl])=><tr key={en}><th scope="row">{t(en,mal)}</th><td>{t(day,dayMl)}</td></tr>)}</tbody></table>
          </div>
        </div>
        <div className="offering-intro">
          <h3 data-copy="poojas-4">{copy.poojas[4][ml?1:2]}</h3>
          <a className="text-link" {...external} href={wa}><MessageCircle size={17}/>WhatsApp · {contact.phone}</a>
        </div>
        <ul className="rates" data-whatsapp={wa}>{offerings.map(([en,mal])=>
          <li key={en}><span>{t(en,mal)}</span>
            <a {...external} href={wa+'?text='+encodeURIComponent(t('Namaskaram, could you share the price for '+en+' at Puthuppallil Temple?', 'നമസ്കാരം, '+mal+' എന്ന വഴിപാടിന്റെ നിരക്ക് അറിയാമോ?'))}
              aria-label={t('Enquire for price of '+en+' on WhatsApp',mal+' നിരക്ക് വാട്സ്ആപ്പിൽ ചോദിക്കുക')}>
              {t('Enquire for price','നിരക്ക് ചോദിക്കുക')}<ArrowUpRight size={15}/>
            </a></li>)}
        </ul>
        <details id="sponsors" className="chapter">
          <summary>{t('Monthly pooja sponsors','മാസപൂജ വഴിപാടുകൾ നടത്തുന്നവർ')}<ChevronDown/></summary>
          <table><thead><tr><th>{t('Malayalam month','മലയാള മാസം')}</th><th>{t('Sponsor','വഴിപാട് നടത്തുന്നവർ')}</th></tr></thead>
          <tbody>{sponsors.map(([en,mal,who])=><tr key={en}><th scope="row">{t(en,mal)}</th><td lang="ml">{who}</td></tr>)}</tbody></table>
        </details>
        <a className="btn dark" href={url('contact')}><Phone size={18}/>{t('Arrange a pooja','പൂജയ്ക്കായി ബന്ധപ്പെടുക')}</a>
      </div></section>}
      {page==='office-bearers' && <section id="office-bearers" className="wrap section officers">
        <div className="heading"><Lotus/><h1 data-copy="office-0" className="page-title">{copy.office[0][ml?1:2]}</h1></div>
        <dl className="patrons">
          {patrons.map(({roleEn,roleMl,names})=>
            <div key={roleEn}>
              <dt>{t(roleEn,roleMl)}</dt>
              {names.map(person=><dd key={person} lang="ml">{person}</dd>)}
            </div>)}
        </dl>
        <div className="committee">
          <section>
            <h2 data-copy="office-1">{copy.office[1][ml?1:2]}</h2>
            <dl className="officer-list">
              {officeBearers.map(({roleEn,roleMl,name})=>
                <div key={roleEn}>
                  <dt>{t(roleEn,roleMl)}</dt>
                  <dd lang="ml">{name}</dd>
                </div>)}
            </dl>
          </section>
          <section>
            <h2 data-copy="office-2">{copy.office[2][ml?1:2]}</h2>
            <ul className="members" lang="ml">
              {committeeMembers.map(person=><li key={person}>{person}</li>)}
            </ul>
          </section>
        </div>
        <div className="office-contact">
          <p data-copy="office-3">{copy.office[3][ml?1:2]}</p>
          <div className="ctas">
            <a className="btn dark" href={tel}><Phone size={18}/>{contact.phone}</a>
            <a className="text-link" href={wa} {...external}><MessageCircle size={19}/>WhatsApp<ArrowUpRight size={16}/></a>
          </div>
        </div>
      </section>}
      {page==='contact' && <section id="contact" className="wrap section contact-page">
        <div className="heading"><Lotus/><h1 data-copy="contact-0" className="page-title">{copy.contact[0][ml?1:2]}</h1></div>
        <div className="enquire">
          <div><h3 data-copy="contact-1">{copy.contact[1][ml?1:2]}</h3>
          <p data-copy="contact-2">{copy.contact[2][ml?1:2]}</p>
          <p data-copy="contact-3">{copy.contact[3][ml?1:2]}</p></div>
          <div className="reach"><a href={tel}><Phone size={18}/>{contact.phone}</a>
          <a className="btn dark" href={wa} {...external}><MessageCircle size={19}/>{t('Chat on WhatsApp','WhatsApp വഴി ബന്ധപ്പെടുക')}</a></div>
        </div>
        <div className="contact-links">
          <a className="text-link" href={url('visit')}><MapPin size={18}/>{t('Directions to the temple','ക്ഷേത്രത്തിലേക്കുള്ള വഴി')}<ArrowRight size={17}/></a>
          <a className="text-link" href={url('office-bearers')}>{t('Current Office Bearers','ക്ഷേത്ര ഭാരവാഹികൾ')}<ArrowRight size={17}/></a>
        </div>
      </section>}
      {page==='calendar' && <section id="announcements" className="wrap section calendar">
        <div><div className="eyebrow"><BellRing size={17}/>{t('Temple announcements','ക്ഷേത്ര അറിയിപ്പുകൾ')}</div>
          <h1 data-copy="calendar-0" className="page-title">{copy.calendar[0][ml?1:2]}</h1>
          <p data-copy="calendar-1">{copy.calendar[1][ml?1:2]}</p>
          <a href={tel} className="text-link"><Phone size={17}/>{contact.phone}</a>
        </div>
        <div>{events(false)}
          <button id="all-dates" className="text-link" hidden aria-expanded="false" aria-controls="calendar-list"
            data-more={t('Show all dates','എല്ലാ തീയതികളും കാണുക')} data-less={t('Show fewer dates','ചുരുക്കുക')}>
            <span>{t('Show all dates','എല്ലാ തീയതികളും കാണുക')}</span><ChevronDown size={17}/>
          </button>
        </div>
      </section>}
      {page==='visit' && <section id="visit" className="tint"><div className="section wrap visit">
        <div><div className="eyebrow"><MapPin size={17}/>{t('Melukara, Kerala','മേലുകര, കേരളം')}</div>
          <h1 data-copy="visit-0" className="page-title">{copy.visit[0][ml?1:2]}</h1>
          <address data-copy="visit-1">{copy.visit[1][ml?1:2]}</address>
          <div className="travel">{travel.map(({icon:Icon,title,text,link},i)=>
            <a href={link} key={title} {...external}><Icon size={22}/><div><strong>{title} <ArrowUpRight size={14}/></strong><p data-copy={'visit-'+(i+2)}>{text}</p></div></a>)}</div>
        </div>
        <div className="map">
          <iframe title={t('Satellite view of the temple','ക്ഷേത്രത്തിന്റെ ഉപഗ്രഹദൃശ്യം')} loading="lazy"
            src={mapUrl} allowFullScreen referrerPolicy="strict-origin-when-cross-origin"/>
          <div className="ctas">
            <a className="btn dark" href={contact.maps} {...external}><Navigation size={17}/>Google Maps</a>
            <a className="text-link" href={earth} {...external}><Earth size={18}/>Google Earth<ArrowUpRight size={15}/></a>
          </div>
        </div>
      </div></section>}
    </main>
    <footer><div className="wrap bottom">
      <a href={home} className="brand" lang="ml"><Crest/><span>പുത്തൂപ്പള്ളിൽ ശ്രീ ഭദ്രകാളി<small>ലാടഗുരു ക്ഷേത്രം • മേലുകര</small></span></a>
      <a href={home+'#about'}>{t('Temple history','ക്ഷേത്രചരിത്രം')}</a>
      <a href={url('contact')}>{labels.contact}</a>
      <a href="#home">{t('Back to top','മുകളിലേക്ക്')} <ArrowUp size={17}/></a>
    </div></footer>
  </body></html>);
}
