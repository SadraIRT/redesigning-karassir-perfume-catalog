import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Heart,
  Search,
  X,
  Menu,
  ChevronDown,
  Flame,
  Flower2,
  Droplets,
  Phone,
  ArrowUp,
  Snowflake,
  VolumeX,
  AudioLines,
} from "lucide-react";
import { perfumes, slides, digits, type Product } from "./catalog";

type Panel = "search" | "saved" | "about" | "contact" | "menu" | "finder" | "";
const genders = ["همه", "زنانه", "مردانه", "مشترک"];
const norm = (v: string) =>
  v
    .toLowerCase()
    .replace(/[‌\s.]/g, "")
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[۰-۹]/g, (c) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(c)));
function Logo() {
  return (
    <a href="#home" className="logo" dir="ltr">
      FERMISK<small>PERFUME</small>
    </a>
  );
}
function Specs({ p }: { p: Product }) {
  return (
    <div className="specs">
      <span>
        {p.mood.startsWith("گرم") ? <Flame /> : <Snowflake />}
        {p.mood}
      </span>
      <span>
        <Flower2 />
        {p.family}
      </span>
      <span>
        <Droplets />
        ۳۰ میلی‌لیتر
      </span>
    </div>
  );
}
function mist(canvas: HTMLCanvasElement, source: HTMLElement) {
  const ctx = canvas.getContext("2d")!;
  const box = source.getBoundingClientRect(),
    rect = canvas.getBoundingClientRect();
  const w = (canvas.width = rect.width),
    h = (canvas.height = rect.height);
  // Nozzle center in the rotated open-bottle artwork.
  const x = box.left - rect.left + box.width * 0.375,
    y = box.top - rect.top + box.height * 0.112;
  const particles = Array.from({ length: 740 }, () => ({
    a: Math.random() * 1.65 - 0.88,
    r: (0.12 + Math.random() ** 1.5) * Math.min(w * 0.52, 540),
    size: Math.random() ** 4 * 2 + 0.35,
    t: Math.random() * 0.17,
  }));
  let start = performance.now();
  function frame(now: number) {
    const t = (now - start) / 1500;
    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = "lighter";
    for (const p of particles) {
      const f = (t - p.t) * 1.22;
      if (f < 0 || f > 1) continue;
      const d = p.r * (1 - (1 - f) ** 3);
      ctx.fillStyle = `rgba(255,209,172,${0.78 * (1 - f) ** 2})`;
      ctx.beginPath();
      ctx.arc(
        x + d * Math.cos(p.a),
        y + d * Math.sin(p.a) * 0.68 - 55 * f,
        p.size,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }
    if (t < 1.01) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
export default function App() {
  const [index, setIndex] = useState(0),
    [panel, setPanel] = useState<Panel>(""),
    [detail, setDetail] = useState<Product | null>(null);
  const [favorites, setFavorites] = useState<number[]>(() =>
    JSON.parse(localStorage.getItem("fermisk-favs") || "[]"),
  );
  const [gender, setGender] = useState("همه"),
    [temp, setTemp] = useState("همه"),
    [query, setQuery] = useState(""),
    [sound, setSound] = useState(false);
  const audio = useRef<AudioContext | null>(null),
    canvas = useRef<HTMLCanvasElement>(null),
    bottle = useRef<HTMLButtonElement>(null),
    touch = useRef(0);
  const p = slides[index];
  const modal = !!(panel || detail);
  function spray(enabled = sound) {
    if (
      canvas.current &&
      bottle.current &&
      !matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      mist(canvas.current, bottle.current);
    if (!enabled || !window.AudioContext) return;
    const ac = audio.current ?? (audio.current = new AudioContext());
    void ac.resume();
    const buf = ac.createBuffer(1, ac.sampleRate * 0.72, ac.sampleRate),
      data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const src = ac.createBufferSource(),
      gain = ac.createGain(),
      filter = ac.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 5200;
    src.buffer = buf;
    src.connect(filter).connect(gain).connect(ac.destination);
    gain.gain.setValueAtTime(0, ac.currentTime);
    gain.gain.linearRampToValueAtTime(0.24, ac.currentTime + 0.045);
    gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.7);
    src.start();
  }
  function change(i: number) {
    spray();
    setIndex((i + slides.length) % slides.length);
  }
  function close() {
    if (detail) setDetail(null);
    else setPanel("");
  }
  useEffect(() => {
    document.body.style.overflow = modal ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [modal]);
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.key === "Escape") close();
      if (!modal && scrollY < innerHeight * 0.6) {
        if (e.key === "ArrowLeft") change(index + 1);
        if (e.key === "ArrowRight") change(index - 1);
      }
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });
  function save(id: number) {
    const ids = favorites.includes(id)
      ? favorites.filter((i) => i !== id)
      : [...favorites, id];
    setFavorites(ids);
    localStorage.setItem("fermisk-favs", JSON.stringify(ids));
  }
  function like(a: Product) {
    return (
      <button
        className="like round"
        aria-label={
          favorites.includes(a.id)
            ? "حذف از علاقه‌مندی‌ها"
            : "افزودن به علاقه‌مندی‌ها"
        }
        aria-pressed={favorites.includes(a.id)}
        onClick={() => save(a.id)}
      >
        <Heart fill={favorites.includes(a.id) ? "currentColor" : "none"} />
      </button>
    );
  }
  const nav = (
    <>
      <a href="#home" onClick={() => setPanel("")}>
        خانه
      </a>
      <a
        href="#collection"
        onClick={() => {
          setPanel("");
          setGender("همه");
          setTemp("همه");
        }}
      >
        مجموعه عطرها
      </a>
      <button onClick={() => setPanel("finder")}>عطریاب</button>
      <button onClick={() => setPanel("about")}>درباره ما</button>
      <button onClick={() => setPanel("contact")}>تماس با ما</button>
    </>
  );
  const list = perfumes.filter(
    (a) =>
      (gender === "همه" || a.gender === gender) &&
      (temp === "همه" || a.mood.startsWith(temp)),
  );
  const results = perfumes.filter((a) =>
    panel === "saved"
      ? favorites.includes(a.id)
      : norm(
          [a.name, a.fa, a.notes, a.family, a.mood, a.gender, a.id].join(" "),
        ).includes(norm(query)),
  );
  function gendersUI() {
    return (
      <div className="filters">
        {genders.map((g) => (
          <button
            key={g}
            aria-pressed={gender === g}
            onClick={() => setGender(g)}
          >
            {g}
          </button>
        ))}
      </div>
    );
  }
  return (
    <>
      <main>
        <section
          id="home"
          className="hero"
          onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            const delta = e.changedTouches[0].clientX - touch.current;
            if (Math.abs(delta) > 70) change(index + (delta > 0 ? 1 : -1));
          }}
        >
          {slides.map((a, i) => (
            <div
              key={a.id}
              className={"scene " + (i === index ? "active" : "")}
              style={{ backgroundImage: `url(${import.meta.env.BASE_URL}${a.bg}.jpg)` }}
            />
          ))}
          <header>
            <Logo />
            <nav>{nav}</nav>
            <div className="tools" dir="ltr">
              <button
                className="mobileMenu"
                aria-label="منو"
                onClick={() => setPanel("menu")}
              >
                <Menu />
              </button>
              <button
                aria-label="جست‌وجو"
                onClick={() => {
                  setQuery("");
                  setPanel("search");
                }}
              >
                <Search />
              </button>
              <button
                className="relative"
                aria-label="علاقه‌مندی‌ها"
                onClick={() => setPanel("saved")}
              >
                <Heart />
                {favorites.length > 0 && <i />}
              </button>
              <button
                className="sound"
                aria-label={sound ? "قطع صدای اسپری" : "فعال کردن صدای اسپری"}
                title="صدای اسپری"
                onClick={() => {
                  if (!sound) spray(true);
                  setSound(!sound);
                }}
              >
                {sound ? <AudioLines /> : <VolumeX />}
              </button>
            </div>
          </header>
          <button
            ref={bottle}
            className="bottle"
            onClick={() => spray()}
            aria-label={"اسپری عطر " + p.fa}
          >
            <img
              key={p.id}
              src={`${import.meta.env.BASE_URL}products/open-${p.id}.webp`}
              alt={"بسته‌بندی فرمیسک " + p.fa}
              draggable={false}
            />
          </button>
          <canvas ref={canvas} />
          <div className="copy" key={p.id} aria-live="polite">
            <div className="eyebrow">
              <b />
              عطر {p.gender} فرمیسک
              <span />
              شماره {digits(p.id)}
            </div>
            <h1 dir="ltr" className={index === 3 ? "long" : ""}>
              {p.name}
            </h1>
            <h2>{p.fa}</h2>
            <Specs p={p} />
            <div className="actions">
              <button className="primary" onClick={() => setDetail(p)}>
                مشاهده جزئیات <ArrowLeft />
              </button>
              {like(p)}
            </div>
          </div>
          <div className="controls">
            <div className="thumbs">
              {slides.map((a, i) => (
                <button
                  key={a.id}
                  aria-label={a.fa}
                  aria-pressed={index === i}
                  onClick={() => change(i)}
                >
                  <img src={a.image} alt="" />
                </button>
              ))}
            </div>
            <a className="scroll" href="#collection" aria-label="مشاهده مجموعه">
              <span />
              <ChevronDown size={17} />
            </a>
            <div className="pager" dir="ltr">
              <button
                className="round"
                aria-label="عطر بعدی"
                onClick={() => change(index + 1)}
              >
                <ArrowLeft />
              </button>
              <button
                className="round"
                aria-label="عطر قبلی"
                onClick={() => change(index - 1)}
              >
                <ArrowRight />
              </button>
              <div className="count">
                0{index + 1}
                <span>
                  <i style={{ width: `${25 * (index + 1)}%` }} />
                </span>
                <small>04</small>
              </div>
            </div>
          </div>
        </section>
        <section id="collection" className="catalog">
          <div className="kicker" dir="ltr">
            FERMISK COLLECTION
          </div>
          <h2>مجموعه عطرهای فرمیسک</h2>
          <div className="filterBar">
            {gendersUI()}
            <select
              aria-label="طبع عطر"
              value={temp}
              onChange={(e) => setTemp(e.target.value)}
            >
              <option value="همه">همه طبع‌ها</option>
              <option>گرم</option>
              <option>خنک</option>
              <option>معتدل</option>
            </select>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-6">
            {list.map((a) => (
              <article key={a.id}>
                {like(a)}
                <button className="card" onClick={() => setDetail(a)}>
                  <small>№ {a.id}</small>
                  <img loading="lazy" src={a.image} alt={a.fa} />
                  <h3 dir="ltr">{a.name}</h3>
                  <p>
                    {a.fa} · {a.gender}
                  </p>
                </button>
              </article>
            ))}
          </div>
          {!list.length && (
            <div className="empty">
              عطری با این ویژگی‌ها پیدا نشد.
              <button
                onClick={() => {
                  setGender("همه");
                  setTemp("همه");
                }}
              >
                نمایش همه عطرها
              </button>
            </div>
          )}
        </section>
      </main>
      <footer>
        <Logo />
        <button onClick={() => setPanel("contact")}>تماس با ما</button>
        <a href="#home" className="round" aria-label="بازگشت به بالا">
          <ArrowUp />
        </a>
      </footer>
      {modal && (
        <div className="overlay" onClick={close}>
          <section
            role="dialog"
            aria-modal="true"
            aria-label={detail?.fa || "فرمیسک"}
            className={"popup " + (detail ? "detail" : "")}
            key={detail?.id || panel}
            onClick={(e) => e.stopPropagation()}
          >
            <button className="exit round" aria-label="بستن" onClick={close}>
              <X />
            </button>
            {detail ? (
              <>
                <div className="showcase">
                  <img src={detail.image} alt={detail.fa} />
                </div>
                <div className="info">
                  <div className="eyebrow">
                    {detail.gender} · شماره {digits(detail.id)}
                  </div>
                  <h3 dir="ltr">{detail.name}</h3>
                  <h2>{detail.fa}</h2>
                  <Specs p={detail} />
                  <h4>حال‌وهوای رایحه</h4>
                  <p>{detail.notes}</p>
                  <button className="primary" onClick={() => save(detail.id)}>
                    <Heart
                      fill={
                        favorites.includes(detail.id) ? "currentColor" : "none"
                      }
                    />
                    {favorites.includes(detail.id)
                      ? "حذف از علاقه‌مندی‌ها"
                      : "افزودن به علاقه‌مندی‌ها"}
                  </button>
                </div>
              </>
            ) : (
              <>
                {panel === "menu" && <nav>{nav}</nav>}
                {panel === "about" && (
                  <>
                    <h2>درباره فرمیسک</h2>
                    <p>
                      شرکت رایح کاراس زاگرس کار خود را با شش رایحه آغاز کرد.
                      امروز در این مجموعه می‌توانید ۲۴ عطر فرمیسک را در
                      بسته‌بندی‌های استوانه‌ای رنگی و حجم ۳۰ میلی‌لیتر بشناسید.
                    </p>
                    <p>
                      نام عطرهای شناخته‌شده برای مقایسه و معرفی الهام بویایی ذکر
                      شده‌اند. محصولات فرمیسک مستقل‌اند و وابستگی به این برندها
                      ندارند.
                    </p>
                    <a className="primary" href="#collection" onClick={close}>
                      مشاهده مجموعه <ArrowLeft />
                    </a>
                  </>
                )}
                {panel === "contact" && (
                  <>
                    <h2>تماس با ما</h2>
                    <p>شرکت رایح کاراس زاگرس</p>
                    <p>
                      برای اطلاعات محصولات و همکاری در پخش فرمیسک با ما تماس
                      بگیرید.
                    </p>
                    <a className="primary" dir="ltr" href="tel:+982122926353">
                      <Phone />
                      ۰۲۱ ۲۲۹۲۶۳۵۳
                    </a>
                  </>
                )}
                {panel === "finder" && (
                  <>
                    <h2>عطریاب فرمیسک</h2>
                    <p>برای چه کسی عطر انتخاب می‌کنید؟</p>
                    {gendersUI()}
                    <p>کدام طبع را می‌پسندید؟</p>
                    <div className="filters">
                      {["همه", "گرم", "خنک", "معتدل"].map((t) => (
                        <button
                          key={t}
                          aria-pressed={temp === t}
                          onClick={() => setTemp(t)}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                    {list.length ? (
                      <a className="primary" href="#collection" onClick={close}>
                        مشاهده {digits(list.length)} عطر
                        <ArrowLeft />
                      </a>
                    ) : (
                      <p>
                        برای این ترکیب عطری پیدا نشد. طبع دیگری انتخاب کنید.
                      </p>
                    )}
                  </>
                )}
                {(panel === "saved" || panel === "search") && (
                  <>
                    <h2>
                      {panel === "search" ? "جست‌وجوی عطر" : "علاقه‌مندی‌ها"}
                    </h2>
                    {panel === "search" && (
                      <input
                        autoFocus
                        type="search"
                        value={query}
                        placeholder="نام، شماره یا رایحه عطر…"
                        onChange={(e) => setQuery(e.target.value)}
                      />
                    )}
                    <div className="results">
                      {results.map((a) => (
                        <button key={a.id} onClick={() => setDetail(a)}>
                          <img src={a.image} alt="" />
                          <span>
                            {a.fa}
                            <small>{a.name}</small>
                          </span>
                          <ArrowLeft />
                        </button>
                      ))}
                      {!results.length && (
                        <p>
                          {panel === "search"
                            ? "نتیجه‌ای پیدا نشد."
                            : "هنوز عطری به علاقه‌مندی‌ها اضافه نکرده‌اید."}
                        </p>
                      )}
                    </div>
                  </>
                )}
              </>
            )}
          </section>
        </div>
      )}
    </>
  );
}
