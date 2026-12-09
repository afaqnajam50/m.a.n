import { useEffect, useState, type ReactNode } from 'react';
import { useAuth, usePortfolio, useToast } from '../lib/context';
import { asset, sb, type Software } from '../lib/supabase';
import { Reveal, Tilt, SectionHead } from './ui';

const BUILT_IN_PROJECTS = 3;

/* ============================== HERO ============================== */
export function Hero() {
  const { profileUrl } = usePortfolio();
  const [broken, setBroken] = useState(false);
  const src = profileUrl || asset('assets/aistudio/portrait-hero.jpg');
  useEffect(() => setBroken(false), [src]);

  return (
    <section className="hero" id="hero">
      <div className="hero-glow" aria-hidden />
      <div className="wrap hero-stage">
        <div className="hero-copy">
          <div className="eyebrow">Developer · Builder · Problem solver</div>
          <h1>
            I build useful things for the <em>digital world.</em>
          </h1>
          <p className="lead">
            I'm M.A.N, a young web developer who creates responsive websites and practical software. I combine AI tools with coding to turn
            ideas into working projects.
          </p>
          <div className="actions">
            <a className="btn" href="#projects">Explore my work ↘</a>
            <a className="btn secondary" href="#contact">Contact me</a>
          </div>
        </div>

        <figure className="hero-portrait" id="avatar">
          {broken ? (
            <span id="initials" className="initials">M.A.N</span>
          ) : (
            <img id="profileImage" src={src} alt="M.A.N, web developer and creator of Build with M.A.N" onError={() => setBroken(true)} />
          )}
          <figcaption>
            <b id="profileName">M.A.N</b>
            <span className="role">Web Developer & Software Builder</span>
          </figcaption>
        </figure>

        <aside className="hero-quote">
          <p>Building clean, useful and mobile-friendly digital experiences.</p>
          <small>Web developer · Software builder · Build with M.A.N</small>
        </aside>
      </div>

      <div className="wrap">
        <ul className="hero-services">
          {['Web Development', 'Software Projects', 'AI-assisted coding', 'Testing & improvement'].map((s, i) => (
            <li key={s}>
              <span className="num">#0{i + 1}</span>
              {s}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ============================== ABOUT + SKILLS ============================== */
export function About() {
  const { projects } = usePortfolio();
  const count = String(BUILT_IN_PROJECTS + projects.length).padStart(2, '0');
  const cards = [
    ['⌘', 'My approach', 'I plan the goal, build the first version, test it, and improve the details until it works well on mobile and desktop.'],
    ['✦', 'AI + coding', 'I use AI as a helper, then review and fix the code so I can understand and improve the result.'],
    ['↗', 'My goal', 'Build real projects, learn from feedback, and help people and small businesses use technology.'],
  ];
  return (
    <section id="about">
      <SectionHead eyebrow="A little about me" title="Making ideas real, one project at a time.">
        I enjoy learning how websites and software work, solving problems, and improving my skills with every project. My goal is to create
        technology that is helpful, simple and accessible.
      </SectionHead>
      <div className="grid">
        {cards.map(([i, t, p], k) => (
          <Reveal key={t} delay={k * 0.08}>
            <Tilt>
              <div className="iconbox">{i}</div>
              <h3>{t}</h3>
              <p>{p}</p>
            </Tilt>
          </Reveal>
        ))}
      </div>
      <Reveal className="stats">
        <div className="stat"><strong id="projectCount">{count}</strong><span>Projects</span></div>
        <div className="stat"><strong>24/7</strong><span>Learning</span></div>
        <div className="stat"><strong>100%</strong><span>Dedication</span></div>
      </Reveal>
    </section>
  );
}

export function Skills() {
  const cards = [
    ['⌘', 'Website Development', 'Responsive layouts, landing pages, portfolio sites and small-business websites.'],
    ['▤', 'HTML, CSS & JavaScript', 'Page structure, styling, interactive elements and browser-based functionality.'],
    ['▦', 'Database Basics', 'Learning to store and organize data for practical applications.'],
    ['⚙', 'Software & Tools', 'Building useful utilities and small software projects with an iterative workflow.'],
    ['✧', 'AI-assisted workflow', 'Using AI to brainstorm, generate starting points, debug and learn faster.'],
    ['✓', 'Testing & improvement', 'Checking layouts, fixing bugs and making projects easier to use.'],
  ];
  return (
    <section id="skills">
      <SectionHead eyebrow="What I work with" title="Skills & capabilities">
        Edit these cards to match your real skills and experience.
      </SectionHead>
      <div className="grid">
        {cards.map(([i, t, p], k) => (
          <Reveal key={t} delay={(k % 3) * 0.08}>
            <Tilt>
              <div className="iconbox">{i}</div>
              <h3>{t}</h3>
              <p>{p}</p>
            </Tilt>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ============================== PROJECTS ============================== */
export function Projects() {
  const { projects } = usePortfolio();
  return (
    <section id="projects">
      <SectionHead eyebrow="Selected work" title="Projects I've been building.">
        New projects you publish from the Admin Panel appear here with their screenshot and Live Project link.
      </SectionHead>
      <div className="grid" id="projectsGrid">
        <Reveal>
          <Tilt className="project">
            <div className="project-cover"><span>STORE / 01</span></div>
            <h3>Khalid Sanitary Store</h3>
            <p>A responsive website project created to present a local sanitary store and its business information online.</p>
            <Tags tags={['HTML', 'CSS', 'Responsive']} />
            <div className="project-links">
              <a href="https://afaq1406.github.io/Khalid-sanitary-store/" target="_blank" rel="noreferrer">Live website ↗</a>
            </div>
          </Tilt>
        </Reveal>
        <Reveal delay={0.08}>
          <Tilt className="project">
            <div className="project-cover"><span>TOOLS / 02</span></div>
            <h3>Inventory Management</h3>
            <p>A planned tool for keeping product records, stock levels and simple business information organized.</p>
            <Tags tags={['Software', 'Database']} />
            <div className="project-links"><a href="#contact">Discuss project ↗</a></div>
          </Tilt>
        </Reveal>
        <Reveal delay={0.16}>
          <Tilt className="project">
            <div className="project-cover"><span>PORTFOLIO / 03</span></div>
            <h3>Build with M.A.N</h3>
            <p>This portfolio presents my skills, projects and a contact form for people who want to connect.</p>
            <Tags tags={['HTML', 'CSS', 'JavaScript']} />
            <div className="project-links"><a href="#contact">Send a message ↗</a></div>
          </Tilt>
        </Reveal>
        {projects.map((p) => (
          <Reveal key={p.id}>
            <Tilt className="project">
              <div className="project-cover">
                <img loading="lazy" src={p.image_url} alt={p.title + ' screenshot'} />
              </div>
              <h3>{p.title}</h3>
              <p>{p.description || 'Project by Build with M.A.N.'}</p>
              <Tags tags={String(p.tags || '').split(',').map((t) => t.trim()).filter(Boolean).slice(0, 8)} />
              <div className="project-links">
                <a href={p.live_url} target="_blank" rel="noopener noreferrer">Open live project ↗</a>
              </div>
            </Tilt>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

const Tags = ({ tags }: { tags: string[] }) => (
  <div className="tags">
    {tags.map((t) => (
      <span className="tag" key={t}>{t}</span>
    ))}
  </div>
);

/* ============================== DOWNLOADS ============================== */
export function Downloads() {
  const { user } = useAuth();
  const toast = useToast();
  const [list, setList] = useState<Software[] | null>(null);
  const [err, setErr] = useState('');

  useEffect(() => {
    if (!user || !sb) {
      setList(null);
      return;
    }
    let alive = true;
    sb.from('software_downloads')
      .select('id,title,description,version,live_url,file_name,storage_path,created_at')
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (!alive) return;
        if (error) setErr(error.message);
        else {
          setErr('');
          setList((data as Software[]) || []);
        }
      });
    return () => {
      alive = false;
    };
  }, [user]);

  const download = async (x: Software) => {
    if (!sb) return;
    const { data, error } = await sb.storage.from('software-downloads').createSignedUrl(x.storage_path, 120);
    if (error || !data) {
      toast('Download error: ' + (error?.message ?? ''));
      return;
    }
    window.location.href = data.signedUrl;
  };

  let body: ReactNode;
  if (!user) body = <p className="hint">Sign in to see available downloads.</p>;
  else if (err) body = <p className="hint">Downloads load nahi huay. SQL setup check karo: {err}</p>;
  else if (list && !list.length) body = <p className="hint">Abhi koi setup publish nahi hua.</p>;
  else
    body = (list || []).map((x) => (
      <Reveal key={x.id}>
        <Tilt>
          <div className="iconbox">⇩</div>
          <h3>{x.title}</h3>
          <p>{x.description || ''}</p>
          <p className="hint">Version {x.version || '1.0'} · {x.file_name}</p>
          {x.live_url && (
            <p><a href={x.live_url} target="_blank" rel="noopener">Project website ↗</a></p>
          )}
          <button className="btn" onClick={() => download(x)}>Download setup</button>
        </Tilt>
      </Reveal>
    ));

  return (
    <section id="downloads">
      <SectionHead eyebrow="Software downloads" title="Software & setup files">
        Sign in to download software setups published by the site owner. Download first, then install only software you trust.
      </SectionHead>
      <div id="softwareDownloads" className="grid">{body}</div>
    </section>
  );
}

/* ============================== GALLERY ============================== */
function GalleryImg({ src, alt, caption }: { src: string; alt: string; caption: string }) {
  const [bad, setBad] = useState(false);
  return (
    <Reveal>
      <div className="gallery-item">
        {bad ? <span className="ph">✦</span> : <img src={src} alt={alt} loading="lazy" onError={() => setBad(true)} />}
        <small>{caption}</small>
      </div>
    </Reveal>
  );
}

export function Gallery() {
  const { gallery } = usePortfolio();
  return (
    <section id="gallery">
      <SectionHead eyebrow="Photos & moments" title="My gallery">
        Use these spaces for your own photos, workspace, certificates or project screenshots.
      </SectionHead>
      <div className="gallery">
        {gallery.length ? (
          gallery.map((a) => <GalleryImg key={a.id} src={a.public_url} alt={a.title || 'Gallery photo'} caption={a.title || 'Photo'} />)
        ) : (
          <>
            <GalleryImg src={asset('assets/profile-full.jpg')} alt="M.A.N standing in a classroom, personal profile photo" caption="My profile" />
            <GalleryImg src={asset('assets/workspace.jpg')} alt="M.A.N working at a computer in a computer lab" caption="Learning and coding" />
            <Reveal>
              <div className="gallery-item">
                <a href="https://afaq1406.github.io/Khalid-sanitary-store/" target="_blank" rel="noopener noreferrer" aria-label="Open Khalid Sanitary Store project">
                  <div className="project-cover" style={{ height: 250, margin: 0 }}><span>KHALID SANITARY STORE ↗</span></div>
                </a>
                <small>My website project</small>
              </div>
            </Reveal>
          </>
        )}
      </div>
      {!gallery.length && (
        <p className="hint">Personal photos and a featured project. More project screenshots can be added as you publish them.</p>
      )}
    </section>
  );
}

/* ============================== CONTACT ============================== */
export function Contact() {
  return (
    <section id="contact">
      <SectionHead eyebrow="Get in touch" title="Have an idea? Let's talk.">
        Use the secure message center below to sign in, start a conversation and return later to read replies.
      </SectionHead>
      <div className="contact-layout">
        <Reveal className="card contact-panel">
          <h3>Contact details</h3>
          <p className="hint">Message me through the private message centre or visit my GitHub profile.</p>
          <div className="contact-row"><span>✉</span><div><b>Email</b><span>Use the private message centre below</span></div></div>
          <div className="contact-row">
            <span>⌘</span>
            <div>
              <b>GitHub</b>
              <a href="https://github.com/afaqnajam50/Build-with-M.A.N" target="_blank" rel="noreferrer">Build with M.A.N on GitHub ↗</a>
            </div>
          </div>
          <div className="contact-row"><span>⌖</span><div><b>Availability</b><span>Open to learning and suitable projects</span></div></div>
        </Reveal>
        <Reveal className="card form-panel" delay={0.08}>
          <h3>Send me a private message</h3>
          <p className="hint">Create a visitor account in the message centre to send a message and return later to read replies.</p>
          <a className="btn" href="#live-messages">Open message centre ↗</a>
        </Reveal>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footin">
        <span>© <span id="year">{new Date().getFullYear()}</span> Build with M.A.N. Built with curiosity.</span>
        <a href="#home">Back to top ↑</a>
      </div>
    </footer>
  );
}
