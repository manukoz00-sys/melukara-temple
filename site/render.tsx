import { renderToStaticMarkup } from 'react-dom/server';
import {
  CalendarDays, ChevronDown, ArrowRight, ArrowUp, ArrowUpRight, ChevronRight, ChevronLeft,
  Globe, HandHeart, Menu, X, MapPin, MessageCircle, Phone, Copy, Car, Footprints,
  TrainFront, Plane, Earth, Navigation, Expand, Flower2, BellRing, Flame, BookOpen,
} from 'lucide-react';
import { Crest, Lotus } from './motifs';
import { history, invocation, milestones, prayer } from './history';
import { base, temple, contact, offerings, annual, sponsors, gallery } from './content';
import { schedule } from './calendar';

export const urls = { en:base+'/', ml:base+'/ml/' };
const pin=contact.lat+','+contact.lng;
const tel='tel:+91'+contact.phone;
const wa='https://wa.me/91'+contact.phone;
const earth='https://earth.google.com/web/search/'+pin;
const external={target:'_blank',rel:'noopener noreferrer'};
const mapUrl='https://www.google.com/maps?q='+pin+'&t=k&z=17&output=embed';
type Lang = 'ml'|'en';
export function render(lang: Lang){
  const ml=lang==='ml', other=ml?'en':'ml';
  const t=(en:string,mal:string)=>ml?mal:en;
  const name=temple[lang];
  const title=name+t(' | Melukara, Kerala',' | മേലുകര, കേരളം');
  const description=t(
    'Visit Puthuppallil Temple in Melukara, Kerala. Explore the history of Sree Bhadrakali and Ladaguru, upcoming poojas, offerings and directions to the temple by the Pampa River.',
    'മേലുകര പുത്തൂപ്പള്ളിൽ ശ്രീ ഭദ്രകാളി ലാടഗുരു ക്ഷേത്രത്തിന്റെ ചരിത്രം, മാസപൂജാ തീയതികൾ, വഴിപാടുകൾ, ആണ്ടുവിശേഷങ്ങൾ, ക്ഷേത്രത്തിലെത്താനുള്ള വഴി.'
  );
  const schema={
    '@context':'https://schema.org','@type':'HinduTemple','@id':base+'/#temple',
    name:temple.en,alternateName:[temple.ml,'Puthuppallil Temple, Melukara','Puthuppallil Bhagavati Temple, Melukara'],
    url:urls.en,hasMap:contact.maps,telephone:'+91'+contact.phone,
    geo:{'@type':'GeoCoordinates',latitude:contact.lat,longitude:contact.lng},
    address:{'@type':'PostalAddress',streetAddress:'Kanjeettukara',addressLocality:'Melukara',addressRegion:'Kerala',postalCode:'689641',addressCountry:'IN'},
    image:base+'/devi.webp',description
  };
  const nav=[
    ['about',t('About','ചരിത്രം')],['poojas',t('Poojas','പൂജകൾ')],
    ['announcements',t('Announcements','അറിയിപ്പുകൾ')],
    ['gallery',t('Gallery','ഗാലറി')],['visit',t('How to reach','വഴികാട്ടി')],
  ];
  const days=schedule();
  const route=(mode:string,origin='')=>'https://www.google.com/maps/dir/?api=1&destination='+pin+
    '&travelmode='+mode+(origin?'&origin='+encodeURIComponent(origin):'');
  const travel=[
    {icon:Car, title:t('By car','കാറിൽ'),link:route('driving'),
      text:t('Drive towards Kanjeettukara in Melukara. Follow the temple pin for the final stretch beside the Pampa River.',
      'മേലുകരയിലെ കാഞ്ഞീറ്റുകരയിലേക്ക് വരുക. പമ്പയോരത്തെ ക്ഷേത്രത്തിലേക്കുള്ള അവസാന ഭാഗത്ത് മാപ്പിലെ സ്ഥാനം പിന്തുടരുക.')},
    {icon:Footprints,title:t('On foot','നടന്ന്'),link:route('walking'),
      text:t('Already in Melukara? Open walking directions from your location to the temple entrance.',
      'മേലുകരയിൽ എത്തിയാൽ നിങ്ങൾ നിൽക്കുന്ന സ്ഥലത്തുനിന്ന് ക്ഷേത്രത്തിലേക്കുള്ള നടപ്പാത മാപ്പിൽ കാണാം.')},
    {icon:TrainFront,title:t('By train','ട്രെയിനിൽ'),link:route('driving','Chengannur Railway Station, Kerala'),
      text:t('Get off at Chengannur railway station. Take a taxi or auto-rickshaw to Puthuppallil Temple, Melukara.',
      'ചെങ്ങന്നൂർ റെയിൽവേ സ്റ്റേഷനിൽ ഇറങ്ങി ടാക്സിയിലോ ഓട്ടോയിലോ മേലുകര പുത്തൂപ്പള്ളിൽ ക്ഷേത്രത്തിലെത്താം.')},
    {icon:Plane,title:t('By flight','വിമാനത്തിൽ'),link:route('driving','Thiruvananthapuram International Airport, Kerala'),
      text:t('From Thiruvananthapuram International Airport, take a taxi to Melukara or connect by train to Chengannur.',
      'തിരുവനന്തപുരം അന്താരാഷ്ട്ര വിമാനത്താവളത്തിൽ നിന്ന് ടാക്സിയിൽ മേലുകരയിലേക്ക് വരാം. ട്രെയിനിൽ ചെങ്ങന്നൂർ വഴിയും എത്താം.')},
  ];
  function dateParts(date:string) {
    const d=new Date(date+'T12:00:00+05:30');
    const fmt=(a:Intl.DateTimeFormatOptions)=>d.toLocaleDateString(ml?'ml-IN':'en-IN',{...a,timeZone:'Asia/Kolkata'});
    return {day:date.slice(-2),month:fmt({month:ml?'long':'short'}),week:fmt({weekday:'long'}),year:date.slice(0,4)};
  }
  function events(short:boolean){
    return days.map(([date,items],index)=>{
      const {day,month,week,year}=dateParts(date);
      return <li key={date} data-day={date} hidden={short && index>=2}>
        <time dateTime={date}><b>{day}</b><span>{month}</span></time>
        <div><strong>{items.map(v=>v[lang]).join(ml?' • ':' & ')}</strong>
          <small>{week} · {year}</small>
          {!short && items.map((v,i)=> <small key={i}>{ml?v.noteMl:v.note}</small>)}
        </div>
      </li>;
    });
  }
  const copy=t('Copy UPI ID','യുപിഐ ഐഡി പകർത്തുക');
  return '<!doctype html>'+renderToStaticMarkup(<html lang={lang}><head>
    <meta charSet="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/>
    <title>{title}</title><meta name="description" content={description}/>
    <meta name="theme-color" content="#430911"/><meta name="robots" content="index,follow,max-image-preview:large"/>
    <link rel="canonical" href={urls[lang]}/>
    <link rel="alternate" hrefLang="ml" href={urls.ml}/><link rel="alternate" hrefLang="en" href={urls.en}/>
    <link rel="alternate" hrefLang="x-default" href={urls.en}/>
    <meta property="og:type" content="website"/><meta property="og:title" content={title}/>
    <meta property="og:description" content={description}/><meta property="og:image" content={base+'/devi.webp'}/>
    <meta property="og:url" content={urls[lang]}/><meta property="og:locale" content={ml?'ml_IN':'en_IN'}/>
    <link rel="icon" href="/favicon.svg"/><link rel="stylesheet" href="/site.css"/>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema)}}/>
    <script defer src="/site.js"/>
  </head><body id="home">
    <a href="#main" className="skip">{t('Skip to content','ഉള്ളടക്കത്തിലേക്ക്')}</a>
    <header><div className="wrap top">
      <a className="brand" href="#home" lang="ml"><Crest/><span>പുത്തൂപ്പള്ളിൽ ശ്രീ ഭദ്രകാളി<small>ലാടഗുരു ക്ഷേത്രം • മേലുകര</small></span></a>
      <nav id="navigation" aria-label={t('Main','പ്രധാന മെനു')}>{nav.map(([id,label])=>
        <a key={id} href={'#'+id}>{label}</a>)}
        <a className="compact" href="#donate">{t('Donate','സംഭാവന')}</a>
      </nav>
      <div className="actions">
        <a className="language" href={ml?'/':'/ml/'} lang={other} hrefLang={other}><Globe size={17}/>{t('മലയാളം','English')}</a>
        <a className="btn gold desktop" href="#donate"><HandHeart size={19}/>{t('Donate','സംഭാവന')}</a>
        <button className="compact" id="menu" aria-label={t('Menu','മെനു')} aria-expanded="false" aria-controls="navigation"><Menu/><X/></button>
      </div>
    </div></header>
    <main id="main">
      <section className="hero">
        <img className="painting" src="/devi.webp" fetchPriority="high" alt={t('Devotional painting of Sree Bhadrakali','ശ്രീ ഭദ്രകാളിയുടെ ചുവർചിത്രം')}/>
        <div className="wrap hero-inner"><div className="intro">
          <div className="location"><i/>{t('Melukara, Kerala','മേലുകര, കേരളം')}<i/></div>
          <h1><span>{t('Puthuppallil','പുത്തൂപ്പള്ളിൽ')}</span>{' '}{t('Sree Bhadrakali','ശ്രീ ഭദ്രകാളി')}<br/>{' '}{t('Ladaguru Temple','ലാടഗുരു ക്ഷേത്രം')}</h1>
          <div className="verse" lang="ml">
            <h2><i/>ഭദ്രകാളീധ്യാനശ്ലോകം<i/></h2>
            <p>{prayer.map(line=><span key={line}>{line}</span>)}</p>
          </div>
          <div className="ctas">
            <a className="btn gold" href="#poojas"><Flower2 size={19}/>{t('Poojas & Offerings','പൂജകളും വഴിപാടുകളും')}</a>
            <a className="btn outline" href="#visit"><MapPin size={18}/>{t('Directions','വഴികാട്ടി')}</a>
          </div>
        </div></div>
      </section>
      <section className="next" aria-labelledby="next-heading"><div className="wrap upcoming">
        <div><h2 id="next-heading">{t('Upcoming Poojas','വരുന്ന പൂജകൾ')}</h2>
          <a href="#announcements" className="text-link">{t('View calendar','കലണ്ടർ കാണുക')} <ArrowRight size={17}/></a>
        </div>
        <ol className="events" id="next-two">{events(true)}</ol>
        <p className="empty" hidden>{t('Call the temple for the next dates.','അടുത്ത തീയതികൾ അറിയാൻ ക്ഷേത്രത്തിൽ വിളിക്കുക.')}</p>
      </div></section>
      <section className="wrap section about" id="about">
        <div className="story">
          <div className="eyebrow"><BookOpen size={17}/>{t('Puthuppallil Temple, Melukara','പുത്തൂപ്പള്ളിൽ ക്ഷേത്രം, മേലുകര')}</div>
          <h2>{history[lang][0][0]}</h2>
          <p className="byname" lang={other}>{temple[other]}</p>
          {history[lang][0].slice(1).map(p=><p key={p}>{p}</p>)}
          {history[lang].slice(1).map(([label,...paras])=>
            <details className="chapter" key={label}>
              <summary>{label}<ChevronDown size={21}/></summary>
              {paras.map(p=><p key={p}>{p}</p>)}
            </details>)}
          <p className="chant" lang="ml">{invocation}</p>
        </div>
        <aside className="timeline reveal">
          <img src="/offering-3.webp" alt={t('Lit brass lamp','തെളിയിച്ച നിലവിളക്ക്')} loading="lazy"/>
          <div><h3>{t('Temple milestones','ചരിത്രത്തിന്റെ നാഴികക്കല്ലുകൾ')}</h3>
            <ol>{milestones[lang].map(([year,detail])=><li key={year}><strong>{year}</strong><p>{detail}</p></li>)}</ol>
          </div>
        </aside>
      </section>
      <section id="poojas" className="tint"><div className="wrap section">
        <div className="heading reveal"><Lotus/><h2>{t('Poojas & Offerings','പൂജകളും വഴിപാടുകളും')}</h2></div>
        <div className="worship">
          <div className="monthly"><Flame aria-hidden size={30}/><h3>{t('Monthly pooja','മാസപൂജ')}</h3>
            <p>{t('Masapooja is observed on the first Friday of every Malayalam month.','എല്ലാ മലയാള മാസത്തിലെയും ആദ്യ വെള്ളിയാഴ്ച ക്ഷേത്രത്തിൽ മാസപൂജ നടത്തിവരുന്നു.')}</p>
            <a href="#sponsors" className="text-link">{t('Monthly sponsors','മാസപൂജ നടത്തുന്നവർ')}<ArrowRight size={17}/></a>
          </div>
          <div><h3>{t('Annual festivals','പ്രധാന ആണ്ടുവിശേഷങ്ങൾ')}</h3>
            <table><thead><tr><th>{t('Pooja / Festival','പൂജ / ഉത്സവം')}</th><th>{t('Day','ദിവസം')}</th></tr></thead>
              <tbody>{annual.map(([en,mal,day,dayMl])=><tr key={en}><th scope="row">{t(en,mal)}</th><td>{t(day,dayMl)}</td></tr>)}</tbody></table>
          </div>
        </div>
        <div className="offering-intro">
          <h3>{t('Special poojas & offerings','വിശേഷാൽ പൂജകളും വഴിപാടുകളും')}</h3>
          <a className="text-link" {...external} href={wa}><MessageCircle size={17}/>WhatsApp · {contact.phone}</a>
        </div>
        <ul className="rates">{offerings.map(([en,mal])=>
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
        <div className="enquire" id="contact">
          <div><h3>{t('Arrange a pooja in advance','പൂജകൾ മുൻകൂട്ടി ബുക്ക് ചെയ്യാം')}</h3>
          <p>{t('Anyone can arrange special poojas and offerings on a convenient day with advance notice, including those who do not sponsor the monthly pooja.',
            'മാസപൂജ നടത്തുന്നവർക്കും അല്ലാത്തവർക്കും സൗകര്യപ്രദമായ ഏത് ദിവസവും മുൻകൂട്ടി അറിയിച്ച് വിശേഷാൽ പൂജകളും വഴിപാടുകളും നടത്താവുന്നതാണ്.')}</p>
          <p>{t('For arrangements, prices and timings, contact the temple directly.','പൂജകൾക്കും വഴിപാടുകൾക്കും കൂടുതൽ വിവരങ്ങൾക്കും ക്ഷേത്രവുമായി ബന്ധപ്പെടുക.')}</p></div>
          <div className="reach"><a href={tel}><Phone size={18}/>{contact.phone}</a>
          <a className="btn dark" href={wa} {...external}><MessageCircle size={19}/>{t('Chat on WhatsApp','WhatsApp വഴി ബന്ധപ്പെടുക')}</a></div>
        </div>
      </div></section>
      <section id="announcements" className="wrap section calendar">
        <div><div className="eyebrow"><BellRing size={17}/>{t('Temple announcements','ക്ഷേത്ര അറിയിപ്പുകൾ')}</div>
          <h2>{t('Pooja calendar','പൂജാ കലണ്ടർ')}</h2>
          <p>{t('Dates follow the Malayalam calendar. Please call the temple to confirm timings before your visit.',
            'മലയാള കലണ്ടർ പ്രകാരമുള്ള തീയതികളാണിവ. ദർശനത്തിന് മുമ്പ് പൂജാസമയം ക്ഷേത്രത്തിൽ വിളിച്ച് ഉറപ്പാക്കുക.')}</p>
          <a href={tel} className="text-link"><Phone size={17}/>{contact.phone}</a>
        </div>
        <div><ol className="events" id="calendar-list">{events(false)}</ol>
          <p className="empty" hidden>{t('New dates will be announced here.','പുതിയ തീയതികൾ ഇവിടെ അറിയിക്കുന്നതാണ്.')}</p>
          <button id="all-dates" className="text-link" hidden aria-expanded="false" aria-controls="calendar-list"
            data-more={t('Show all dates','എല്ലാ തീയതികളും കാണുക')} data-less={t('Show fewer dates','ചുരുക്കുക')}>
            <span>{t('Show all dates','എല്ലാ തീയതികളും കാണുക')}</span><ChevronDown size={17}/>
          </button>
        </div>
      </section>
      <section className="support" id="donate">
        <div className="wrap donation">
          <div><h2>{t('Support the Temple','ക്ഷേത്രത്തിന് സംഭാവന നൽകുക')}</h2>
            <p>{t('Copy the UPI ID into your payment app and check the recipient’s name before sending your donation.',
            'യുപിഐ ഐഡി പകർത്തി നിങ്ങളുടെ പേയ്‌മെന്റ് ആപ്പിൽ നൽകുക. സംഭാവന അയയ്ക്കുന്നതിനു മുമ്പ് സ്വീകർത്താവിന്റെ പേര് പരിശോധിക്കുക.')}</p>
          </div>
          <div className="upi">
            <span>UPI ID</span>
            <strong id="upi">{contact.upi}</strong>
            <button className="btn gold" id="copy" data-success={t('UPI ID copied','ഐഡി പകർത്തി')}
              data-select={t('Select and copy the ID above','മുകളിലെ ഐഡി തിരഞ്ഞെടുത്ത് പകർത്തുക')}>
              <Copy size={17}/><span aria-live="polite">{copy}</span>
            </button>
          </div>
        </div>
      </section>
      <section className="wrap section" id="gallery">
        <div className="heading reveal"><Lotus/><h2>{t('Devotional Gallery','ഭക്തിചിത്രങ്ങൾ')}</h2></div>
        <div className="gallery">{gallery.map(([src,en,mal])=>
          <a key={src} href={src} aria-haspopup="dialog"><img loading="lazy" src={src} alt={t(en,mal)}/><Expand size={18}/></a>)}
        </div>
        <dialog aria-label={t('Gallery','ഗാലറി')}><button className="close" aria-label={t('Close','അടയ്ക്കുക')}><X/></button>
          <img alt=""/><div className="caption"><button aria-label={t('Previous','മുൻചിത്രം')}><ChevronLeft/></button>
          <span aria-live="polite"/><button aria-label={t('Next','അടുത്ത ചിത്രം')}><ChevronRight/></button></div>
        </dialog>
      </section>
      <section id="visit" className="tint"><div className="section wrap visit">
        <div><div className="eyebrow"><MapPin size={17}/>{t('Melukara, Kerala','മേലുകര, കേരളം')}</div>
          <h2>{t('How to reach','ക്ഷേത്രത്തിൽ എത്തിച്ചേരാൻ')}</h2>
          <address>{t('Puthuppallil Bhagavati Temple, Kanjeettukara, Melukara, Kerala 689641',
            'പുത്തൂപ്പള്ളിൽ ഭഗവതി ക്ഷേത്രം, കാഞ്ഞീറ്റുകര, മേലുകര, കേരളം 689641')}</address>
          <div className="travel">{travel.map(({icon:Icon,title,text,link})=>
            <a href={link} key={title} {...external}><Icon size={22}/><div><strong>{title} <ArrowUpRight size={14}/></strong><p>{text}</p></div></a>)}</div>
        </div>
        <div className="map">
          <iframe title={t('Satellite view of the temple','ക്ഷേത്രത്തിന്റെ ഉപഗ്രഹദൃശ്യം')} loading="lazy"
            src={mapUrl} allowFullScreen referrerPolicy="strict-origin-when-cross-origin"/>
          <div className="ctas">
            <a className="btn dark" href={contact.maps} {...external}><Navigation size={17}/>Google Maps</a>
            <a className="text-link" href={earth} {...external}><Earth size={18}/>Google Earth<ArrowUpRight size={15}/></a>
          </div>
        </div>
      </div></section>
    </main>
    <footer><div className="wrap bottom">
      <a href="#home" className="brand" lang="ml"><Crest/><span>പുത്തൂപ്പള്ളിൽ ശ്രീ ഭദ്രകാളി<small>ലാടഗുരു ക്ഷേത്രം • മേലുകര</small></span></a>
      <a href={tel}><Phone size={16}/>{contact.phone}</a>
      <a href={wa} {...external}><MessageCircle size={17}/>WhatsApp</a>
      <a href="#home">{t('Back to top','മുകളിലേക്ക്')} <ArrowUp size={17}/></a>
    </div></footer>
  </body></html>);
}
