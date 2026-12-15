import { useEffect, useState, useRef, FormEvent } from "react";
import {
  CalendarDays,
  HandHeart,
  Images,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  Globe,
  Mail,
  Phone,
  MessageCircle,
  CheckCircle2,
  Settings,
  Upload,
  Trash2,
  Plus,
  Minus,
} from "lucide-react";
import {
  samples,
  empty,
  today,
  Media,
  Entry,
  isEmail,
  isPhone,
} from "./temple";
const preview = import.meta.env.MODE === "demo";
const api = "/api/temple";
const nameML = "ശ്രീ ഭദ്രകാളി - ലാടഗുരു ക്ഷേത്രം മേലുകര";
function Crest() {
  return (
    <svg
      className="crest"
      viewBox="0 0 80 84"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden
    >
      <path d="M40 5v8m-3-4h6M40 13c-8 14-15 15-24 19h48C55 28 48 27 40 13ZM40 14Q35 27 27 32m13-18q5 13 13 18M40 19v13M14 30l3 6h46l3-6m-44 7v5m36-5v5M9 50h62l3-5-6 2-10-6H22l-10 6-6-2zM15 47h50M13 54h54M18 54v17m5-17v17m34-17v17m5-17v17M30 71V57h20v14M15 71h50v4H15zM9 78h62M6 71h4m60 0h4M8 66v-8m64 8v-8M5 62h6m58 0h6" />
      <path
        d="M40 60q-5 6 0 6t0-6M35 67h10l-2 3h-6zM12 18v7m-3-3h6m53-4v7m-3-3h6M26 9v4m28-4v4"
        fill="currentColor"
      />
    </svg>
  );
}
function Lotus() {
  return (
    <div className="orn" aria-hidden>
      <i />
      <svg
        width="44"
        height="31"
        viewBox="0 0 48 32"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
        fill="none"
      >
        <path d="M24 28Q10 17 24 2Q38 17 24 28ZM18 15Q13 10 7 9Q7 25 24 28Q41 25 41 9Q35 10 30 15M9 18L1 17Q6 31 24 28Q42 31 47 17L39 18" />
      </svg>
      <i />
    </div>
  );
}
const initial = { settings: empty, media: [] as Media[], admin: false };
const picture = (id: string) => api + "?image=" + id;
export default function Page() {
  const [ml, lang] = useState(false),
    [menu, setMenu] = useState(false),
    [slide, setSlide] = useState(0),
    [active, activate] = useState("home");
  const [data, setData] = useState(initial),
    [offline, setOffline] = useState(false);
  const [modal, show] = useState(""),
    [offer, choose] = useState(""),
    [view, select] = useState(0);
  const [amount, setAmount] = useState("501"),
    [busy, wait] = useState(false),
    [error, fail] = useState(""),
    [success, done] = useState("");
  const [tab, setTab] = useState("Inbox"),
    [entries, setEntries] = useState<Entry[]>([]),
    [expanded, expand] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const t = (en: string, mal: string) => (ml ? mal : en);
  const { settings: s, media, admin } = data;
  const list = s.offerings.length ? s.offerings : samples;
  const gallery = media.length
    ? media.map((m) => ({ src: picture(m.id), label: m.caption }))
    : [
        {
          src: "/devi.webp",
          label: t("Bhadrakali mural", "ഭദ്രകാളി ചുവർചിത്രം"),
        },
        ...[3, 0, 1, 2].map((i) => ({
          src: "/offering-" + i + ".webp",
          label: t(samples[i].en, samples[i].ml),
        })),
      ];
  const slides = [
    "/devi.webp",
    ...gallery
      .filter((m) => m.src !== "/devi.webp")
      .slice(0, 2)
      .map((m) => m.src),
  ];
  const load = async () => {
    try {
      const response = await fetch(api, { cache: "no-store" });
      if (!response.ok) throw Error();
      setData(await response.json());
      setOffline(false);
      return true;
    } catch {
      setOffline(true);
      return false;
    }
  };
  const inbox = async () => {
    try {
      const res = await fetch(api + "?requests");
      if (res.status === 403) {
        show("login");
        setEntries([]);
        await load();
        return;
      }
      if (!res.ok) throw Error();
      setEntries(await res.json());
    } catch {
      fail("Could not load the inbox. Try again.");
    }
  };
  useEffect(() => {
    lang(localStorage.getItem("lang") === "ml");
    if (!preview) load();
    const track = () => {
      let section = "home";
      for (const key of ["poojas", "gallery", "contact"]) {
        const el = document.getElementById(key);
        if (el && el.getBoundingClientRect().top < window.innerHeight * 0.36)
          section = key;
      }
      if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 5)
        section = "contact";
      activate(section);
    };
    window.addEventListener("scroll", track);
    track();
    return () => window.removeEventListener("scroll", track);
  }, []);
  useEffect(() => {
    document.documentElement.lang = ml ? "ml" : "en";
  }, [ml]);
  useEffect(() => {
    if (!modal) return;
    const el = dialog.current!;
    el.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      el.close();
      document.body.style.overflow = "";
    };
  }, [modal]);
  function open(type: string, pooja = "") {
    setMenu(false);
    choose(pooja);
    fail("");
    done("");
    show(type);
    if (type === "office") {
      setTab("Inbox");
      inbox();
    }
  }
  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const password = new FormData(event.currentTarget).get("password");
    wait(true);
    fail("");
    try {
      const result = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Temple": "1" },
        body: JSON.stringify({ password }),
      });
      if (!result.ok) {
        fail(
          result.status === 429
            ? "Too many attempts. Try again later."
            : "Unable to sign in. Check the office password.",
        );
        return;
      }
      if (await load()) open("office");
      else fail(failure);
    } catch {
      fail(failure);
    } finally {
      wait(false);
    }
  }
  async function signOut() {
    wait(true);
    try {
      const result = await fetch("/api/logout", {
        method: "POST",
        headers: { "X-Temple": "1" },
      });
      if (!result.ok) throw Error();
      setEntries([]);
      show("");
      setData((d) => ({ ...d, admin: false }));
    } catch {
      fail("Could not sign out. Please try again.");
    } finally {
      wait(false);
    }
  }
  function close() {
    if (!busy) show("");
  }
  const book = t("Book a Pooja", "പൂജ ബുക്ക് ചെയ്യുക");
  const donate = t("Donate", "സംഭാവന");
  const send = t("Send a Message", "സന്ദേശം അയയ്ക്കുക");
  const title =
    modal === "pooja"
      ? book
      : modal === "pledge"
        ? t("Make a Donation", "സംഭാവന നൽകുക")
        : modal === "contact"
          ? send
          : "Temple office";
  const galleryMove = (step: number) =>
    select((view + gallery.length + step) % gallery.length);
  const nav = [
    ["home", t("Home", "ഹോം")],
    ["poojas", t("Poojas", "പൂജകൾ")],
    ["gallery", t("Gallery", "ഗാലറി")],
    ["contact", t("Contact", "ബന്ധപ്പെടുക")],
  ];
  const failure = t(
    "Unable to save. Please try again.",
    "സേവ് ചെയ്യാനായില്ല. വീണ്ടും ശ്രമിക്കുക.",
  );
  async function save(action: string, f: FormData) {
    fail("");
    done("");
    wait(true);
    try {
      f.set("action", action);
      if (f.has("contact")) {
        const contact = String(f.get("contact")).trim();
        if (!isEmail(contact) && !isPhone(contact)) {
          fail(
            t(
              "Enter a valid phone number or email.",
              "ശരിയായ ഫോൺ നമ്പറോ ഇമെയിലോ നൽകുക.",
            ),
          );
          return false;
        }
      }
      const res = await fetch(api, {
        method: "POST",
        body: f,
        headers: { "X-Temple": "1" },
      });
      if (!res.ok) {
        fail(
          res.status === 400
            ? t(
                "Check your entries and try again.",
                "വിവരങ്ങൾ പരിശോധിച്ച് വീണ്ടും ശ്രമിക്കുക.",
              )
            : failure,
        );
        return false;
      }
      const result = (await res.json()) as { id?: string };
      if (result.id) done(result.id);
      else {
        if (action === "update") await inbox();
        else {
          setSlide(0);
          if (!(await load())) {
            fail("Saved. Reload to see changes.");
            return true;
          }
        }
        done(
          action === "upload"
            ? "Added to gallery."
            : action === "remove"
              ? "Removed from gallery."
              : "Saved.",
        );
      }
      return true;
    } catch {
      fail(failure);
      return false;
    } finally {
      wait(false);
    }
  }
  function submit(e: FormEvent<HTMLFormElement>, action: string) {
    e.preventDefault();
    const form = e.currentTarget;
    save(action, new FormData(form)).then((ok) => {
      if (ok && action === "upload") form.reset();
    });
  }
  function update(action: string, id: string, status = "") {
    const f = new FormData();
    f.set("id", id);
    f.set("status", status);
    save(action, f);
  }
  const donationLink = s.payment && modal === "pledge";
  return (
    <main className={ml ? "mal" : ""} id="home">
      {preview && (
        <div className="preview-note">
          {t(
            "Test preview · Sample content only. Bookings, donations and messages are disabled.",
            "പരീക്ഷണ പതിപ്പ് · മാതൃകാ വിവരങ്ങൾ മാത്രം. ബുക്കിങ്ങും സംഭാവനകളും സന്ദേശങ്ങളും സ്വീകരിക്കുന്നില്ല.",
          )}
        </div>
      )}
      <header>
        <div className="wrap top">
          <a className="brand" href="#home" onClick={() => setMenu(false)}>
            <Crest />
            <span lang="ml">
              ശ്രീ ഭദ്രകാളി - ലാടഗുരു<small>ക്ഷേത്രം മേലുകര</small>
            </span>
          </a>
          <nav className={menu ? "visible" : ""}>
            {nav.map(([id, label]) => (
              <a
                href={"#" + id}
                key={id}
                onClick={() => setMenu(false)}
                className={active === id ? "active" : ""}
              >
                {label}
              </a>
            ))}
          </nav>
          <div className="actions">
            <button
              className="language"
              onClick={() => {
                lang(!ml);
                localStorage.setItem("lang", ml ? "en" : "ml");
                setMenu(false);
              }}
            >
              <Globe size={18} />
              {t("മലയാളം", "English")}
            </button>
            <button className="gold btn donate" onClick={() => open("pledge")}>
              <HandHeart />
              {donate}
            </button>
            <button
              className="hamburger"
              aria-expanded={menu}
              aria-label={t("Menu", "മെനു")}
              onClick={() => setMenu(!menu)}
            >
              {menu ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>
      <section className={"hero " + (slide ? "alternate" : "")}>
        <img
          className="painting"
          key={slides[slide]}
          src={slides[slide]}
          alt={
            slide
              ? gallery.find((p) => p.src === slides[slide])?.label
              : t("Bhadrakali devotional artwork", "ഭദ്രകാളി ചിത്രം")
          }
          fetchPriority="high"
        />
        <div className="shade" />
        <div className="wrap herowrap">
          <div className="copy">
            <div className="location">
              <i />
              {t("Melukara, Kerala", "മേലുകര, കേരളം")}
              <i />
            </div>
            <h1>
              {t("Sree Bhadrakali", "ശ്രീ ഭദ്രകാളി")}
              <br />
              {t("Ladaguru Temple", "ലാടഗുരു ക്ഷേത്രം")}
            </h1>
            <p lang={ml ? "en" : "ml"}>
              {t(nameML, "Sree Bhadrakali Ladaguru Temple, Melukara")}
            </p>
            <div className="ctas">
              <button className="btn gold" onClick={() => open("pooja")}>
                <CalendarDays />
                {book}
              </button>
              <a className="btn outline" href="#gallery">
                <Images />
                {t("View Gallery", "ഗാലറി കാണുക")}
              </a>
            </div>
          </div>
          <div className="slider">
            <div className="dots">
              {slides.map((src, i) => (
                <button
                  key={src}
                  aria-label={t("Show image ", "ചിത്രം ") + (i + 1)}
                  aria-pressed={i === slide}
                  onClick={() => setSlide(i)}
                >
                  <span />
                </button>
              ))}
            </div>
            <div className="arrows">
              {[-1, 1].map((d) => (
                <button
                  key={d}
                  aria-label={
                    d === 1
                      ? t("Next image", "അടുത്ത ചിത്രം")
                      : t("Previous image", "മുൻചിത്രം")
                  }
                  onClick={() =>
                    setSlide((slide + d + slides.length) % slides.length)
                  }
                >
                  {d === 1 ? <ChevronRight /> : <ChevronLeft />}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>
      {offline && (
        <p className="notice">
          {t("Unable to load temple details.", "വിവരങ്ങൾ ലഭ്യമല്ല.")}{" "}
          <button onClick={load}>{t("Try again", "വീണ്ടും ശ്രമിക്കുക")}</button>
        </p>
      )}
      <section id="poojas" className="section wrap">
        <Lotus />
        <h2>{t("Poojas & Offerings", "പൂജകളും വഴിപാടുകളും")}</h2>
        <div className="cards">
          {list.slice(0, expanded ? list.length : 4).map((p, i) => (
            <button
              className="card"
              key={p.en}
              onClick={() => open("pooja", p.en)}
            >
              <img src={"/offering-" + (i % 4) + ".webp"} alt="" />
              <div>
                <h3>{t(p.en, p.ml)}</h3>
                <span>{t(p.ml, p.en)}</span>
                <span className="cardlink">
                  <CalendarDays size={17} />
                  {t("Book Pooja", "ബുക്ക് ചെയ്യുക")}
                </span>
              </div>
            </button>
          ))}
        </div>
        {list.length > 4 && (
          <button className="more" onClick={() => expand(!expanded)}>
            {expanded ? <Minus /> : <Plus />}
            {expanded
              ? t("Show fewer", "ചുരുക്കുക")
              : t("All offerings", "എല്ലാ വഴിപാടുകളും")}
          </button>
        )}
        {!s.offerings.length && (
          <p className="note">
            {t(
              "Sample offerings. The temple office will confirm availability and fees.",
              "മാതൃകാ വഴിപാടുകൾ. ലഭ്യതയും നിരക്കും ക്ഷേത്ര ഓഫീസിൽ നിന്ന് സ്ഥിരീകരിക്കണം.",
            )}
          </p>
        )}
      </section>
      <section className="support">
        <div className="wrap">
          <div>
            <h2>{t("Support the Temple", "ക്ഷേത്രത്തിന് സംഭാവന നൽകുക")}</h2>
            <p>
              {t(
                "Contribute towards worship and the upkeep of the temple.",
                "ക്ഷേത്ര പരിപാലനത്തിനും പൂജകൾക്കുമായി സംഭാവന നൽകാം.",
              )}
            </p>
          </div>
          <button className="btn gold" onClick={() => open("pledge")}>
            <HandHeart />
            {t("Make a Donation", "സംഭാവന നൽകുക")}
          </button>
        </div>
      </section>
      <section id="gallery" className="section wrap">
        <Lotus />
        <h2>{t("Temple Gallery", "ക്ഷേത്ര ഗാലറി")}</h2>
        <div className="gallery">
          {gallery.map((g, i) => (
            <button
              key={g.src}
              onClick={() => {
                select(i);
                open("image");
              }}
            >
              <img loading="lazy" src={g.src} alt={g.label} />
            </button>
          ))}
        </div>
        {!media.length && (
          <p className="note">
            {t("Illustrative artwork and sample images", "മാതൃകാ ചിത്രങ്ങൾ")}
          </p>
        )}
        {admin && (
          <button
            className="more"
            onClick={() => {
              open("office");
              setTab("Gallery");
            }}
          >
            <Upload size={18} />
            {t("Add photos or GIFs", "ചിത്രങ്ങളോ GIF ഫയലുകളോ ചേർക്കുക")}
          </button>
        )}
      </section>
      <footer id="contact">
        <div className="wrap">
          <div className="contact">
            <div>
              <h2>{t("Contact the Temple", "ക്ഷേത്രവുമായി ബന്ധപ്പെടുക")}</h2>
              <p>
                {t(
                  "Reach the temple representatives for pooja enquiries and visit information.",
                  "പൂജകളെയും ക്ഷേത്രദർശനത്തെയും കുറിച്ചുള്ള വിവരങ്ങൾക്ക് ക്ഷേത്ര ഭാരവാഹികളുമായി ബന്ധപ്പെടുക.",
                )}
              </p>
              {s.phone && (
                <a href={"tel:" + s.phone}>
                  <Phone />
                  {s.phone}
                </a>
              )}
              {s.email && (
                <a href={"mailto:" + s.email}>
                  <Mail />
                  {s.email}
                </a>
              )}
            </div>
            <button className="btn gold" onClick={() => open("contact")}>
              <MessageCircle />
              {send}
            </button>
          </div>
          <div className="bottom">
            <span>{nameML}</span>
            {!preview && (
              <button onClick={() => open(admin ? "office" : "login")}>
                <Settings size={17} />
                {t("Temple office", "ക്ഷേത്ര ഓഫീസ്")}
              </button>
            )}
          </div>
        </div>
      </footer>
      <dialog
        ref={dialog}
        className={modal}
        aria-label={modal === "image" ? gallery[view]?.label : title}
        onCancel={(e) => {
          e.preventDefault();
          close();
        }}
        onClick={(e) => {
          if (e.target === dialog.current) close();
        }}
        onKeyDown={(e) => {
          if (modal === "image" && ["ArrowLeft", "ArrowRight"].includes(e.key))
            galleryMove(e.key === "ArrowLeft" ? -1 : 1);
        }}
      >
        {modal && (
          <div className="inside">
            <button
              className="close"
              aria-label={t("Close", "അടയ്ക്കുക")}
              onClick={close}
            >
              <X />
            </button>
            {modal === "image" ? (
              <>
                <img
                  className="large"
                  src={gallery[view]?.src}
                  alt={gallery[view]?.label}
                />
                <div className="caption">
                  <button
                    aria-label={t("Previous", "മുൻപത്തെ ചിത്രം")}
                    onClick={() => galleryMove(-1)}
                  >
                    <ChevronLeft />
                  </button>
                  {gallery[view]?.label}
                  <button
                    aria-label={t("Next", "അടുത്ത ചിത്രം")}
                    onClick={() => galleryMove(1)}
                  >
                    <ChevronRight />
                  </button>
                </div>
              </>
            ) : modal === "login" ? (
              <form onSubmit={signIn}>
                <h2>{t("Temple office", "ക്ഷേത്ര ഓഫീസ്")}</h2>
                <label>
                  {t("Office password", "പാസ്‌വേഡ്")}
                  <input
                    name="password"
                    type="password"
                    required
                    autoComplete="current-password"
                  />
                </label>
                <button className="btn dark" disabled={busy}>
                  {t("Sign in", "പ്രവേശിക്കുക")}
                </button>
              </form>
            ) : modal === "office" ? (
              <>
                <h2>{title}</h2>
                <button className="logout" disabled={busy} onClick={signOut}>
                  Sign out
                </button>
                <div className="tabs">
                  {["Inbox", "Gallery", "Settings"].map((item) => (
                    <button
                      disabled={busy}
                      key={item}
                      className={item === tab ? "chosen" : ""}
                      onClick={() => {
                        fail("");
                        done("");
                        setTab(item);
                        if (item === "Inbox") inbox();
                      }}
                    >
                      {item}
                    </button>
                  ))}
                </div>
                {success && <p role="status">{success}</p>}
                {tab === "Inbox" ? (
                  <div className="inbox">
                    {!entries.length && <p>No requests yet.</p>}
                    {entries.map((row) => (
                      <article key={row.id}>
                        <b>
                          {row.category === "pooja"
                            ? "Pooja booking"
                            : row.category === "contact"
                              ? "Message"
                              : "Donation pledge"}{" "}
                          · {row.id.slice(0, 8).toUpperCase()}
                        </b>
                        <small>
                          {new Date(row.created).toLocaleString("en-IN", {
                            timeZone: "Asia/Kolkata",
                          })}{" "}
                          IST
                        </small>
                        {Object.entries(JSON.parse(row.details)).map(
                          ([k, v]) =>
                            v ? (
                              <p key={k}>
                                <b>{k}</b> {String(v)}
                              </p>
                            ) : null,
                        )}
                        <label>
                          Status
                          <select
                            value={row.status}
                            disabled={busy}
                            onChange={(e) =>
                              update("update", row.id, e.target.value)
                            }
                          >
                            {(row.category === "pooja"
                              ? ["New", "Confirmed", "Declined", "Closed"]
                              : ["New", "Closed"]
                            ).map((a) => (
                              <option key={a}>{a}</option>
                            ))}
                          </select>
                        </label>
                      </article>
                    ))}
                    <p className="note">
                      Status changes are internal. Contact the sender directly
                      to confirm.
                    </p>
                  </div>
                ) : tab === "Gallery" ? (
                  <>
                    <form onSubmit={(e) => submit(e, "upload")}>
                      <label>
                        Image or animated GIF · up to 8 MB
                        <input
                          required
                          name="file"
                          type="file"
                          accept="image/jpeg,image/gif,image/png,image/webp"
                        />
                      </label>
                      <label>
                        Caption
                        <input required name="caption" maxLength={100} />
                      </label>
                      <button className="btn dark" disabled={busy}>
                        <Upload />
                        Add to gallery
                      </button>
                    </form>
                    <p className="note">
                      Uploads replace the sample gallery. The newest two also
                      appear in the homepage slideshow.
                    </p>
                    {media.map((m) => (
                      <div key={m.id} className="thumb">
                        <img src={picture(m.id)} alt="" />
                        <span>{m.caption}</span>
                        <button
                          aria-label={"Delete " + m.caption}
                          disabled={busy}
                          onClick={() => {
                            if (confirm("Remove this image from the site?"))
                              update("remove", m.id);
                          }}
                        >
                          <Trash2 size={20} />
                        </button>
                      </div>
                    ))}
                  </>
                ) : (
                  <form onSubmit={(e) => submit(e, "settings")}>
                    <label>
                      Representative phone
                      <input
                        name="phone"
                        type="tel"
                        defaultValue={s.phone}
                        placeholder="+91 …"
                      />
                    </label>
                    <label>
                      Representative email
                      <input
                        name="email"
                        type="email"
                        defaultValue={s.email}
                        placeholder="Temple office email"
                      />
                    </label>
                    <label>
                      Official donation page
                      <input
                        name="payment"
                        type="url"
                        placeholder="https://…"
                        pattern="https://.+"
                        defaultValue={s.payment}
                      />
                    </label>
                    <small>
                      Leave blank to collect pledges only. Use a verified
                      payment page that lets donors choose their amount.
                    </small>
                    <label>
                      Offerings · one per line, English | Malayalam
                      <textarea
                        name="offerings"
                        rows={5}
                        defaultValue={s.offerings
                          .map((o) => o.en + " | " + o.ml)
                          .join("\n")}
                        placeholder={samples
                          .map((o) => o.en + " | " + o.ml)
                          .join("\n")}
                      />
                    </label>
                    <small>Leave blank to show sample offerings.</small>
                    <button className="btn dark" disabled={busy}>
                      Save changes
                    </button>
                  </form>
                )}
              </>
            ) : success ? (
              <div className="result">
                <CheckCircle2 size={44} />
                <h2>
                  {modal === "pooja"
                    ? t("Request received", "അപേക്ഷ ലഭിച്ചു")
                    : modal === "pledge"
                      ? t("Pledge recorded", "വാഗ്ദാനം രേഖപ്പെടുത്തി")
                      : t("Message received", "സന്ദേശം ലഭിച്ചു")}
                </h2>
                <p>
                  {t("Reference", "റഫറൻസ്")} <b>#{success}</b>
                </p>
                <p>
                  {modal === "pooja"
                    ? t(
                        "Your pooja is pending confirmation by the temple office.",
                        "ക്ഷേത്ര ഓഫീസ് സ്ഥിരീകരിച്ച ശേഷം മാത്രമേ ബുക്കിംഗ് പൂർത്തിയാകൂ.",
                      )
                    : modal === "pledge"
                      ? t(
                          "No payment was taken. The temple office can follow up with payment details.",
                          "പണം സ്വീകരിച്ചിട്ടില്ല. ക്ഷേത്ര ഓഫീസിൽ നിന്ന് കൂടുതൽ വിവരങ്ങൾ ലഭിക്കും.",
                        )
                      : t(
                          "Your message is in the temple office inbox.",
                          "സന്ദേശം ക്ഷേത്ര ഓഫീസിൽ ലഭിച്ചിട്ടുണ്ട്.",
                        )}
                </p>
                <button onClick={close} className="btn dark">
                  {t("Done", "ശരി")}
                </button>
              </div>
            ) : (
              <>
                <h2>{title}</h2>
                {donationLink ? (
                  <>
                    <p>
                      {t(
                        "Choose your donation amount and pay on the temple’s payment page.",
                        "ക്ഷേത്രത്തിന്റെ പേയ്‌മെന്റ് പേജിൽ തുക തിരഞ്ഞെടുത്ത് സംഭാവന നൽകാം.",
                      )}
                    </p>
                    <a
                      className="btn dark"
                      href={s.payment}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {t("Continue to payment", "പണം അടയ്ക്കുക")}
                    </a>
                  </>
                ) : (
                  <form onSubmit={(e) => preview ? e.preventDefault() : submit(e, modal)}>
                    {preview && (
                      <div className="preview-note">
                        {t(
                          "Sample form only. Nothing is sent or saved, and no payment is taken.",
                          "മാതൃക മാത്രം. വിവരങ്ങൾ അയയ്ക്കുകയോ സൂക്ഷിക്കുകയോ പണം ഈടാക്കുകയോ ചെയ്യില്ല.",
                        )}
                      </div>
                    )}
                    {modal === "pooja" && (
                      <>
                        <label>
                          {t("Pooja", "പൂജ")}
                          <select required name="pooja" defaultValue={offer}>
                            <option value="" disabled>
                              {t("Select a pooja", "പൂജ തിരഞ്ഞെടുക്കുക")}
                            </option>
                            {list.map((p) => (
                              <option key={p.en} value={p.en}>
                                {t(p.en, p.ml)}
                              </option>
                            ))}
                          </select>
                        </label>
                        <div className="row">
                          <label>
                            {t("Preferred date", "തീയതി")}
                            <input
                              type="date"
                              name="date"
                              required
                              min={today()}
                            />
                          </label>
                          <label>
                            {t("Birth star (optional)", "നക്ഷത്രം (ഐച്ഛികം)")}
                            <input name="star" maxLength={60} readOnly={preview} />
                          </label>
                        </div>
                      </>
                    )}
                    {modal === "pledge" && (
                      <>
                        {!preview && <p>
                          {t(
                            "Online payments are not set up yet. Leave a pledge for the temple office to follow up. No money will be taken.",
                            "ഓൺലൈൻ പേയ്‌മെന്റ് ഇപ്പോൾ ലഭ്യമല്ല. സംഭാവന നൽകാനുള്ള താത്പര്യം അറിയിക്കാം. പണം ഈടാക്കില്ല.",
                          )}
                        </p>}
                        <div className="amounts">
                          {["101", "501", "1001", "5001"].map((a) => (
                            <button
                              type="button"
                              className={a === amount ? "chosen" : ""}
                              key={a}
                              onClick={() => setAmount(a)}
                            >
                              ₹{a}
                            </button>
                          ))}
                        </div>
                        <label>
                          {t("Pledge amount (₹)", "സംഭാവന തുക (₹)")}
                          <input
                            name="amount"
                            type="number"
                            min="1"
                            max="99999999"
                            required
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                          />
                        </label>
                      </>
                    )}
                    <label>
                      {modal === "pooja"
                        ? t("Devotee name", "ഭക്തന്റെ പേര്")
                        : t("Your name", "പേര്")}
                      <input
                        name="name"
                        readOnly={preview}
                        defaultValue={preview ? t("Sample devotee", "മാതൃകാ പേര്") : undefined}
                        autoComplete={preview ? "off" : "name"}
                        maxLength={100}
                        required
                        pattern=".*\S.*"
                      />
                    </label>
                    <label>
                      {t(
                        "Phone number or email",
                        "ഫോൺ നമ്പർ അല്ലെങ്കിൽ ഇമെയിൽ",
                      )}
                      <input
                        name="contact"
                        readOnly={preview}
                        defaultValue={preview ? "devotee@example.com" : undefined}
                        maxLength={150}
                        required
                      />
                    </label>
                    {modal === "contact" && (
                      <label>
                        {t("Your message", "സന്ദേശം")}
                        <textarea
                          name="message"
                          readOnly={preview}
                          defaultValue={preview ? t("What are the temple opening hours?", "ക്ഷേത്രം തുറക്കുന്നത് എപ്പോഴാണ്?") : undefined}
                          rows={4}
                          maxLength={1500}
                          required
                        />
                      </label>
                    )}
                    {preview ? (
                      <button className="btn dark" type="button" onClick={close}>
                        {t("Close preview", "മാതൃക അടയ്ക്കുക")}
                      </button>
                    ) : (
                      <>
                        <small>
                          {modal === "pooja"
                            ? s.offerings.length
                              ? t(
                                  "The temple office will confirm your date and fee.",
                                  "തീയതിയും നിരക്കും ക്ഷേത്ര ഓഫീസ് സ്ഥിരീകരിക്കും.",
                                )
                              : t(
                                  "Sample list. The temple office must confirm your request and fee.",
                                  "മാതൃകാ പട്ടിക. അപേക്ഷയും നിരക്കും ക്ഷേത്ര ഓഫീസ് സ്ഥിരീകരിക്കണം.",
                                )
                            : t(
                                "Your details go to the temple office.",
                                "വിവരങ്ങൾ ക്ഷേത്ര ഓഫീസിന് ലഭിക്കും.",
                              )}
                        </small>
                        <button className="btn dark" disabled={busy}>
                          {busy
                            ? t("Sending…", "അയയ്ക്കുന്നു…")
                            : modal === "pledge"
                              ? t("Submit Pledge", "താത്പര്യം അറിയിക്കുക")
                              : modal === "pooja"
                                ? t("Request Booking", "ബുക്കിങ്ങിന് അപേക്ഷിക്കുക")
                                : t("Send Message", "സന്ദേശം അയയ്ക്കുക")}
                        </button>
                      </>
                    )}
                  </form>
                )}
              </>
            )}
            {error && <p role="alert">{error}</p>}
          </div>
        )}
      </dialog>
    </main>
  );
}
