import React, { useEffect, useRef, useState, useCallback } from 'react'

/* ---------------- Scroll reveal hook ---------------- */
function useReveal() {
  const ref = useRef(null)
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true)
          io.disconnect()
        }
      },
      { threshold: 0.15 }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return [ref, inView]
}

const prefersReduced =
  typeof window !== 'undefined' &&
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

/* ---------------- Boot sequence: `sudo boot portfolio` ---------------- */
const LOAD_STEPS = ['Portfolio', 'Projects', 'Skills', 'Resume', 'Contact']
const BOOT_CMD = 'sudo boot portfolio'

function BootSequence({ onDone }) {
  const [cmdTyped, setCmdTyped] = useState(prefersReduced ? BOOT_CMD : '')
  const [phase, setPhase] = useState(prefersReduced ? 'loading' : 'cmd')
  const [stepIndex, setStepIndex] = useState(0)
  const [blocks, setBlocks] = useState(0)
  const [doneSteps, setDoneSteps] = useState(prefersReduced ? LOAD_STEPS.map((_, i) => i) : [])

  useEffect(() => {
    if (prefersReduced || phase !== 'cmd') return
    if (cmdTyped.length < BOOT_CMD.length) {
      const t = setTimeout(() => setCmdTyped(BOOT_CMD.slice(0, cmdTyped.length + 1)), 42)
      return () => clearTimeout(t)
    }
    const t = setTimeout(() => setPhase('loading'), 420)
    return () => clearTimeout(t)
  }, [cmdTyped, phase])

  useEffect(() => {
    if (prefersReduced) {
      const t = setTimeout(() => setPhase('ready'), 250)
      return () => clearTimeout(t)
    }
    if (phase !== 'loading') return
    if (stepIndex >= LOAD_STEPS.length) {
      const t = setTimeout(() => setPhase('ready'), 260)
      return () => clearTimeout(t)
    }
    if (blocks < 10) {
      const t = setTimeout(() => setBlocks((b) => b + 1), 42)
      return () => clearTimeout(t)
    }
    const t = setTimeout(() => {
      setDoneSteps((d) => [...d, stepIndex])
      setStepIndex((s) => s + 1)
      setBlocks(0)
    }, 130)
    return () => clearTimeout(t)
  }, [phase, stepIndex, blocks])

  useEffect(() => {
    if (phase !== 'ready') return
    const t = setTimeout(onDone, prefersReduced ? 150 : 750)
    return () => clearTimeout(t)
  }, [phase, onDone])

  return (
    <div className="boot" aria-live="polite">
      <div className="boot-line boot-cmd">
        <span className="boot-prompt">$</span>&nbsp;{cmdTyped}
        {phase === 'cmd' && <span className="blink caret" />}
      </div>

      {(phase === 'loading' || phase === 'ready') && (
        <div className="load-list">
          {LOAD_STEPS.map((step, i) => {
            const isDone = doneSteps.includes(i)
            const isActive = i === stepIndex && phase === 'loading'
            const n = isDone ? 10 : isActive ? blocks : 0
            if (!isDone && !isActive) return null
            return (
              <div className={`load-row${isDone ? ' load-done' : ''}`} key={step}>
                <span className="load-label">Loading {step}</span>
                <span className="load-bar">
                  [<span className="load-fill">{'■'.repeat(n)}</span>
                  <span className="load-empty">{'·'.repeat(10 - n)}</span>]
                </span>
                <span className="load-pct">{n * 10}%</span>
              </div>
            )
          })}
        </div>
      )}

      {phase === 'ready' && (
        <div className="boot-line ready-line">
          <span className="ready-check">✔</span> System Ready
        </div>
      )}
    </div>
  )
}

/* ---------------- Welcome / whoami intro log ---------------- */
const WELCOME_LINES = [
  { text: 'Last login: Today from Bengaluru, India', cls: 'w-dim' },
  { text: '', cls: 'w-blank' },
  { text: 'Welcome to Portfolio Terminal v2.0', cls: 'w-brand' },
  { text: '', cls: 'w-blank' },
  { text: "Type 'help' to list available commands.", cls: 'w-dim' },
  { text: '', cls: 'w-blank' },
  { text: 'manoj@portfolio:~$ whoami', cls: 'w-echo' },
  { text: '', cls: 'w-blank' },
  { text: 'Manoj Rugvedi', cls: 'w-name' },
  { text: 'Software Engineer', cls: 'w-role w-role-cyan' },
  { text: 'Python Full Stack Developer', cls: 'w-role w-role-pink' },
  { text: 'B.E. Computer Science & Engineering', cls: 'w-role w-role-amber' },
]

function WelcomeLog({ onFinished, live }) {
  const [shown, setShown] = useState(prefersReduced || live ? WELCOME_LINES.length : 0)

  useEffect(() => {
    if (live) return
    if (prefersReduced) {
      onFinished()
      return
    }
    if (shown < WELCOME_LINES.length) {
      const delay = WELCOME_LINES[shown]?.cls === 'w-blank' ? 90 : 150
      const t = setTimeout(() => setShown((s) => s + 1), delay)
      return () => clearTimeout(t)
    }
    const t = setTimeout(onFinished, 300)
    return () => clearTimeout(t)
  }, [shown, onFinished, live])

  return (
    <div className="boot welcome-log" aria-live="polite">
      {WELCOME_LINES.slice(0, shown).map((l, i) =>
        l.cls === 'w-blank' ? (
          <div key={i} className="w-blank" />
        ) : (
          <div key={i} className={`boot-line ${l.cls}`}>
            {l.text}
          </div>
        )
      )}
      {!live && shown < WELCOME_LINES.length && <span className="blink caret" />}
    </div>
  )
}

/* ---------------- Data ---------------- */
const PROJECTS = [
  {
    id: 'cloud',
    fn: 'cloud_security_toolkit()',
    desc:
      'A cloud security utility that encrypts data in transit and at rest with AES-256, paired with a VPC-scoped authentication layer so only verified network paths can request access to protected resources.',
    tags: ['Python', 'AES-256', 'AWS VPC', 'Security'],
  },
  {
    id: 'ruby',
    fn: 'ruby_voice_assistant()',
    desc:
      'Ruby is a voice-driven assistant that listens for spoken commands, parses intent, and executes task automations — from answering queries to controlling simple workflows — with spoken responses back to the user.',
    tags: ['Python', 'Speech Recognition', 'NLP', 'Automation'],
  },
  {
    id: 'iot',
    fn: 'iot_health_wearable()',
    desc:
      'A wearable prototype that streams vitals and motion data over IoT, using onboard sensors to detect falls or irregular readings and trigger real-time safety alerts to a connected device.',
    tags: ['IoT', 'Embedded C', 'Sensors', 'Health Tech'],
  },
]

const SKILLS = [
  { name: 'Python', level: 90 },
  { name: 'Java', level: 72 },
  { name: 'JavaScript / React', level: 78 },
  { name: 'SQL / MySQL', level: 82 },
  { name: 'AWS / Google Cloud', level: 65 },
  { name: 'Git & GitHub', level: 85 },
]

const TAG_COLORS = ['cyan', 'pink', 'amber', 'purple', 'green']
function tagColor(tag) {
  let h = 0
  for (let i = 0; i < tag.length; i++) h = (h * 31 + tag.charCodeAt(i)) >>> 0
  return TAG_COLORS[h % TAG_COLORS.length]
}

/* ---------------- File section wrapper ---------------- */
function FileWindow({ filename, lineCount, id, children }) {
  const [ref, inView] = useReveal()
  return (
    <div className={`file${inView ? ' in-view' : ''}`} ref={ref} id={id}>
      <div className="file-tab">
        <span className="file-dot" />
        <span className="fname">{filename}</span>
      </div>
      <div className="file-body">
        <div className="gutter" aria-hidden="true">
          {Array.from({ length: lineCount }, (_, i) => (
            <span key={i}>{i + 1}</span>
          ))}
        </div>
        <div className="code">{children}</div>
      </div>
    </div>
  )
}

/* ---------------- About ---------------- */
function AboutSection({ innerRef }) {
  return (
    <div ref={innerRef}>
      <FileWindow filename="about.md" lineCount={10} id="about">
        <span className="row"><span className="cm"># about.md</span></span>
        <span className="row"><span className="kw">class</span> <span className="tp">Manoj</span>:</span>
        <span className="row">&nbsp;&nbsp;role&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;= <span className="str">"Software Engineer, Fresher"</span></span>
        <span className="row">&nbsp;&nbsp;based_in&nbsp;&nbsp;= <span className="str">"Bengaluru, India"</span></span>
        <span className="row">&nbsp;&nbsp;education 2.0(Engineering)&nbsp;= <span className="str">"B.E. in Computer Science &amp; Engineering"</span></span>
        <span className="row">&nbsp;&nbsp;education 1.0(Diploma)&nbsp;= <span className="str">"Diploma in Computer Science &amp; Engineering"</span></span>
        <span className="row">&nbsp;&nbsp;college 2.0(Engineering)&nbsp;&nbsp;&nbsp;= <span className="str">"City Engineering College, Bengaluru — 2026"</span></span>
        <span className="row">&nbsp;&nbsp;college 1.0(Diploma)&nbsp;&nbsp;&nbsp;&nbsp;= <span className="str">"APS Polytechnic College, Bengaluru — 2022"</span></span>
        <span className="row">&nbsp;&nbsp;training&nbsp;&nbsp;= <span className="str">"Full Stack Python — QSpiders, Bengaluru"</span></span>
        <span className="row">&nbsp;&nbsp;focus&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;= [<span className="str">"backend systems"</span>, <span className="str">"security"</span>, <span className="str">"IoT"</span>]</span>
        <span className="row">&nbsp;&nbsp;status&nbsp;&nbsp;&nbsp;&nbsp;= <span className="str">"Open to fresher SDE roles &amp; freelance work"</span></span>
      </FileWindow>
    </div>
  )
}

/* ---------------- Skills ---------------- */
function SkillBar({ name, level, delay }) {
  const [ref, inView] = useReveal()
  return (
    <div className="skill-row" ref={ref}>
      <div className="skill-top">
        <span className="skill-name">{name}</span>
        <span className="skill-pct">{level}%</span>
      </div>
      <div className="skill-track">
        <div
          className="skill-fill"
          style={{ width: inView ? `${level}%` : '0%', transitionDelay: `${delay}ms` }}
        />
      </div>
    </div>
  )
}

function SkillsSection({ innerRef }) {
  const [ref, inView] = useReveal()
  return (
    <div ref={innerRef}>
      <div className={`file${inView ? ' in-view' : ''}`} ref={ref} id="skills">
        <div className="file-tab">
          <span className="file-dot" />
          <span className="fname">skills.py</span>
        </div>
        <div className="skills-body">
          {SKILLS.map((s, i) => (
            <SkillBar key={s.name} name={s.name} level={s.level} delay={i * 90} />
          ))}
        </div>
      </div>
    </div>
  )
}

/* ---------------- Projects ---------------- */
function ProjectRow({ p }) {
  const [open, setOpen] = useState(false)
  return (
    <div className={`proj${open ? ' open' : ''}`}>
      <button
        className="proj-head"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
      >
        <span className="proj-name">
          <span className="kw">def</span> <span className="fn">{p.fn}</span>
          <span className="cm">:</span>
        </span>
        <span className="chevron">▶</span>
      </button>
      <div className="proj-body">
        <div className="proj-inner">
          <p className="proj-desc">
            <span className="cm">&quot;&quot;&quot;</span>
            <br />
            {p.desc}
            <br />
            <span className="cm">&quot;&quot;&quot;</span>
          </p>
          <div className="tags">
            {p.tags.map((t) => (
              <span className={`tag tag-${tagColor(t)}`} key={t}>{t}</span>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function ProjectsSection({ innerRef }) {
  const [ref, inView] = useReveal()
  return (
    <div ref={innerRef}>
      <div className={`file${inView ? ' in-view' : ''}`} ref={ref} id="projects">
        <div className="file-tab">
          <span className="file-dot" />
          <span className="fname">projects/</span>
        </div>
        {PROJECTS.map((p) => (
          <ProjectRow p={p} key={p.id} />
        ))}
      </div>
    </div>
  )
}

/* ---------------- Resume ---------------- */
function ResumeSection({ innerRef }) {
  const [ref, inView] = useReveal()
  return (
    <div ref={innerRef}>
      <div className={`file${inView ? ' in-view' : ''}`} ref={ref} id="resume">
        <div className="file-tab">
          <span className="file-dot" />
          <span className="fname">resume.sh</span>
        </div>
        <div className="resume-body">
          <p className="resume-line">
            <span className="cm">#</span> one-page snapshot of experience, projects &amp; skills
          </p>
          <a className="resume-btn" href="/Manoj_Rugvedi_Resume_v2.pdf" download>
            <span className="resume-btn-icon">⭳</span> Download Resume
          </a>
        </div>
      </div>
    </div>
  )
}

/* ---------------- Contact ---------------- */
function ContactSection({ innerRef }) {
  const [ref, inView] = useReveal()
  return (
    <div ref={innerRef}>
      <div className={`file${inView ? ' in-view' : ''}`} ref={ref} id="contact">
        <div className="file-tab">
          <span className="file-dot" />
          <span className="fname">contact.sh</span>
        </div>
        <div className="contact-grid">
          <div className="contact-row">
            <span className="contact-key">EMAIL</span>
            <a className="contact-val" href="mailto:manojrugvedi99@example.com">manojrugvedi99@example.com</a>
          </div>
          <div className="contact-row">
            <span className="contact-key">GITHUB</span>
            <a className="contact-val" href="https://github.com/manojrugvedi" target="_blank" rel="noreferrer">github.com/manojrugvedi</a>
          </div>
          <div className="contact-row">
            <span className="contact-key">LINKEDIN</span>
            <a className="contact-val" href="https://linkedin.com/in/manoj-rugvedi" target="_blank" rel="noreferrer">linkedin.com/in/manoj-rugvedi</a>
          </div>
          <div className="contact-row">
            <span className="contact-key">PHONE</span>
            <span className="contact-val">+91-8050546637</span>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ---------------- Terminal command nav ---------------- */
const COMMANDS = ['help', 'about', 'skills', 'projects', 'resume', 'contact', 'whoami', 'clear']

function TerminalNav({ sections }) {
  const [value, setValue] = useState('')
  const [log, setLog] = useState([])
  const inputRef = useRef(null)

  const runCommand = useCallback(
    (raw) => {
      const cmd = raw.trim().toLowerCase()
      if (!cmd) return
      let output = ''
      switch (cmd) {
        case 'help':
          output = 'commands: about, skills, projects, resume, contact, whoami, clear'
          break
        case 'about':
          sections.about.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
          output = 'opening about.md'
          break
        case 'skills':
          sections.skills.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
          output = 'opening skills.py'
          break
        case 'projects':
          sections.projects.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
          output = 'opening projects/'
          break
        case 'resume':
          sections.resume.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
          output = 'opening resume.sh'
          break
        case 'contact':
          sections.contact.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
          output = 'opening contact.sh'
          break
        case 'whoami':
          output = 'Manoj Rugvedi — Software Engineer, Python Full Stack Developer. Open to work.'
          break
        case 'clear':
          setLog([])
          setValue('')
          return
        case 'sudo hire-me':
          output = 'permission granted. see contact.sh →'
          sections.contact.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
          break
        default:
          output = `command not found: ${cmd} — try "help"`
      }
      setLog((l) => [...l.slice(-5), { cmd: raw, output }])
      setValue('')
    },
    [sections]
  )

  return (
    <>
      <form
        className="prompt-row"
        onSubmit={(e) => {
          e.preventDefault()
          runCommand(value)
        }}
      >
        <span className="prompt-user">manoj@portfolio</span>
        <span className="prompt-path">~</span>
        <span className="prompt-sym">$</span>
        <input
          ref={inputRef}
          className="prompt-input"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="type a command… try 'help'"
          aria-label="Portfolio command input"
          autoComplete="off"
          spellCheck={false}
        />
      </form>
      <div className="cmd-hints">
        {COMMANDS.map((c) => (
          <button className="cmd-chip" key={c} onClick={() => runCommand(c)} type="button">
            {c}
          </button>
        ))}
      </div>
      {log.length > 0 && (
        <div className="cmd-log">
          {log.map((entry, i) => (
            <div key={i} className="cmd-log-entry">
              <span className="echo">$ {entry.cmd}</span>
              <br />
              {entry.output}
            </div>
          ))}
        </div>
      )}
    </>
  )
}

/* ---------------- App ---------------- */
export default function App() {
  const [stage, setStage] = useState('boot') // boot -> welcome -> live
  const aboutRef = useRef(null)
  const skillsRef = useRef(null)
  const projectsRef = useRef(null)
  const resumeRef = useRef(null)
  const contactRef = useRef(null)
  const promptAnchorRef = useRef(null)

  const sections = {
    about: aboutRef,
    skills: skillsRef,
    projects: projectsRef,
    resume: resumeRef,
    contact: contactRef,
  }

  const handleWelcomeFinished = useCallback(() => {
    setStage('live')
    setTimeout(() => {
      promptAnchorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
    }, 60)
  }, [])

  return (
    <div className="shell">
      <div className="orb orb-cyan" aria-hidden="true" />
      <div className="orb orb-pink" aria-hidden="true" />
      <div className="orb orb-amber" aria-hidden="true" />

      <div className="win">
        <div className="scanlines" aria-hidden="true" />
        <div className="win-titlebar">
          <div className="dots">
            <span className="dot r" />
            <span className="dot y" />
            <span className="dot g" />
          </div>
          <div className="win-title">manoj@portfolio — zsh</div>
        </div>

        {stage === 'boot' && <BootSequence onDone={() => setStage('welcome')} />}
        {stage === 'welcome' && <WelcomeLog onFinished={handleWelcomeFinished} />}
        {stage === 'live' && (
          <>
            <WelcomeLog live onFinished={() => {}} />
            <div ref={promptAnchorRef}>
              <TerminalNav sections={sections} />
            </div>
          </>
        )}
      </div>

      <AboutSection innerRef={aboutRef} />
      <SkillsSection innerRef={skillsRef} />
      <ProjectsSection innerRef={projectsRef} />
      <ResumeSection innerRef={resumeRef} />
      <ContactSection innerRef={contactRef} />

      <div className="footer">
        built by <span className="footer-name">Manoj Rugvedi</span> — rendered with React <span className="blink caret" />
      </div>
    </div>
  )
}
