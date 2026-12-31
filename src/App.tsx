import Crosshair from './components/Crosshair'
import DitherVeil from './components/DitherVeil'
import FadeContent from './components/FadeContent'
import SplitFlapText from './components/SplitFlapText'
import { profile } from './data/profile'

const { email, github, linkedin } = profile.contact
const links = [
  { label: 'Email', href: email && `mailto:${email}` },
  { label: 'GitHub', href: github },
  { label: 'LinkedIn', href: linkedin },
].filter((l) => l.href)
const year = new Date().getFullYear()
const reveal = { effect: 'mist', duration: 1.8, ease: 'power2.out', stagger: 0.1, threshold: 0.1 } as const

const themes = {
  light: { card: 'bg-white text-neutral-950', bar: 'bg-neutral-100', button: 'bg-neutral-950 text-white' },
  blue: { card: 'bg-blue-700 text-white', bar: 'bg-white/10', button: 'bg-white text-blue-800' },
}

export default function App() {
  return (
    <div className="bg-neutral-100 text-neutral-950">
      {/* no containerRef: the crosshair covers the whole page. "difference" keeps white lines visible on light areas. */}
      <Crosshair
        color="#ffffff"
        targetEffect="lock"
        thickness={1}
        opacity={0.85}
        smoothing={0.35}
        showCoordinates
        lineStyle="solid"
        blendMode="difference"
        gap={0}
        fade={0}
        clickPulse
        hideCursor={false}
      />
      <nav className="fixed inset-x-0 top-4 z-10 mx-auto flex w-fit max-w-[calc(100%-2rem)] gap-5 rounded-full bg-white/90 px-6 py-4 text-sm font-medium whitespace-nowrap shadow-lg backdrop-blur sm:gap-9 sm:px-8">
        <a href="#top" className="max-sm:hidden">{profile.name}</a>
        <a href="#highlights">Highlights</a>
        <a href="#work">Work</a>
        <a href="#skills">Skills</a>
        {links.length > 0 && <a href="#contact">Get in touch</a>}
      </nav>

      <header id="top" className="bg-[#f4f1ea] px-6 pt-32 text-center sm:pt-40">
        <h1 className="wide mx-auto max-w-3xl text-4xl leading-tight font-extrabold tracking-tight text-balance sm:text-6xl">
          {profile.name} is a {profile.role}
        </h1>
        <p lang="lo" className="mt-4 text-xl leading-loose text-neutral-500">{profile.nameLao}</p>
        <p className="mt-2 text-base sm:text-lg">{profile.intro}</p>
        {profile.photo ? (
          <div role="img" aria-label={profile.name} className="relative mx-auto mt-10 aspect-[1201/1600] h-[360px] max-w-full sm:h-[400px]">
            <DitherVeil
              src={profile.photo}
              pattern="floyd"
              pixelSize={2}
              inkColor="#0b0b0c"
              paperColor="#f4f1ea"
              revealRadius={200}
              softness={0.6}
              linger={1}
              fit="contain"
              rimColor="#a78bfa"
              palette="duotone"
              levels={2}
              contrast={1.15}
              brightness={0}
              rim={0}
              reverse={false}
              wander={false}
              clickBurst
            />
          </div>
        ) : (
          <div className="mx-auto mt-10 flex h-72 w-72 max-w-full items-end justify-center rounded-t-full bg-linear-to-b from-neutral-200 to-neutral-300">
            <span className="wide pb-14 text-8xl font-extrabold text-white">VS</span>
          </div>
        )}
      </header>

      <main className="mx-auto max-w-5xl px-4 sm:px-6">
        <FadeContent {...reveal} id="highlights" className="grid gap-10 py-20 sm:grid-cols-2 lg:grid-cols-4">
          {profile.highlights.map((h) => (
            <div key={h.title}>
              <span className="wide flex size-10 items-center justify-center rounded-xl bg-neutral-950 text-sm font-bold text-white">{h.mark}</span>
              <h2 className="wide mt-4 text-xl leading-snug font-extrabold">{h.title}</h2>
              <p className="mt-2 text-sm text-neutral-600">{h.text}</p>
            </div>
          ))}
        </FadeContent>

        <div className="rounded-3xl bg-neutral-950 px-5 py-12 sm:px-10">
          <SplitFlapText words={profile.heroWords} cycleDelay={2400} padTo={12} align="center" />
        </div>

        <div id="work" className="scroll-mt-24 space-y-8 py-8">
          {profile.projects.map((p) => {
            const t = themes[p.theme]
            return (
              <article key={p.name} className={`overflow-hidden rounded-3xl p-5 sm:p-10 ${t.card}`}>
                <FadeContent {...reveal}>
                <div className="px-2 pt-6 pb-10 text-center">
                  <p className="wide text-lg font-extrabold">{p.name}</p>
                  <h2 className="wide mx-auto mt-4 max-w-2xl text-3xl leading-tight font-extrabold text-balance sm:text-5xl">{p.headline}</h2>
                  <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed opacity-80 sm:text-base">{p.summary}</p>
                </div>
                {p.image ? <img src={p.image} alt={`${p.name} screen`} className="mx-auto block w-full rounded-2xl" /> : <Mockup />}
                <div className={`mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 rounded-3xl p-5 text-sm font-medium sm:rounded-full ${t.bar}`}>
                  {p.stack.map((s) => <span key={s}>{s}</span>)}
                  {p.link && <a href={p.link} className={`rounded-full px-6 py-3 font-semibold ${t.button}`}>View project →</a>}
                </div>
                </FadeContent>
              </article>
            )
          })}
        </div>

        <FadeContent {...reveal} id="skills" className="py-20 text-center">
          <h2 className="wide text-3xl font-extrabold sm:text-5xl">Skills</h2>
          <ul className="mt-8 flex flex-wrap justify-center gap-3">
            {profile.skills.map((s) => <li key={s} className="rounded-full bg-white px-5 py-2 text-sm font-medium">{s}</li>)}
          </ul>
        </FadeContent>

        {links.length > 0 && (
          <div id="contact" className="rounded-3xl bg-white px-6 py-16 text-center">
            <h2 className="wide text-3xl font-extrabold sm:text-5xl">Get in touch</h2>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              {links.map((l) => (
                <a key={l.label} href={l.href} className="rounded-full bg-neutral-950 px-7 py-3 font-semibold text-white">{l.label} →</a>
              ))}
            </div>
          </div>
        )}
      </main>

      <footer className="py-10 text-center text-sm text-neutral-500">© {year} {profile.name}</footer>
    </div>
  )
}

// Decorative placeholder until a real screenshot is set in profile.ts
function Mockup() {
  return (
    <div aria-hidden="true" className="mx-auto flex max-w-2xl gap-3 rounded-2xl bg-neutral-200 p-3 shadow-2xl sm:p-4">
      <div className="w-1/5 space-y-2 rounded-xl bg-neutral-900 p-2 sm:p-3">
        {[1, 2, 3, 4, 5].map((i) => <div key={i} className="h-2 rounded bg-white/25" />)}
      </div>
      <div className="flex-1 space-y-3">
        <div className="grid grid-cols-3 gap-3">
          {[1, 2, 3].map((i) => <div key={i} className="h-14 rounded-xl bg-white sm:h-20" />)}
        </div>
        <div className="space-y-3 rounded-xl bg-white p-4">
          {[1, 2, 3, 4].map((i) => <div key={i} className="h-3 rounded bg-neutral-200" />)}
        </div>
      </div>
    </div>
  )
}
