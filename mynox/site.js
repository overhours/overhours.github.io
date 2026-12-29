const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)]

// The moon in the bar goes through its phases on the way down.
const moon = $('#phase')
let phase = 2, waiting = false
const turn = () => {
  waiting = false
  const way = scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight), n = Math.min(15, Math.max(1, Math.round(2 + way * 12)))
  if (n !== phase) moon.src = `img/phase-${String(phase = n).padStart(2, '0')}.webp`
}
addEventListener('scroll', () => { if (!waiting) { waiting = true; requestAnimationFrame(turn) } }, { passive: true })
turn()

// What Mynox offers for each kind of find.
const FINDS = {
  email: ['Email', ['Dozens of sites: is it signed up there?', 'Known data leaks it was part of', 'Public profiles and code that name it', 'Your own tools, all in one go']],
  username: ['Username', ['Hundreds of sites: does the name exist there?', 'Photo, bio and join date of the profiles it finds', 'Similar spellings, marked as guesses', 'Your own tools, all in one go']],
  phone: ['Phone number', ['Country and kind of number', 'Is it on WhatsApp?', 'Caller ID and post searches', 'Your own tools, all in one go']],
  ip: ['IP address', ['Where it is, and who runs it', 'Open ports', 'Reports of attacks from it', 'Your own tools, all in one go']],
  domain: ['Domain', ['Who registered it, and when', 'Its records and other names', 'Old copies from the Internet Archive', 'Your own tools, all in one go']],
}
const pick = b => {
  const [kind, list] = FINDS[b.dataset.find]
  $$('[data-find]').forEach(x => x.setAttribute('aria-pressed', x === b))
  $('#find-kind').textContent = kind
  $('#find-value').textContent = b.textContent
  $('#find-list').replaceChildren(...list.map(t => Object.assign(document.createElement('li'), { textContent: t })))
}
$$('[data-find]').forEach(b => b.addEventListener('click', () => pick(b)))
pick($('[data-find=email]'))

// Pictures that change place without a flash.
const swap = async (img, src, alt) => {
  const next = new Image()
  next.src = src
  img.dataset.want = src
  img.classList.add('swap')
  await next.decode().catch(() => {})
  if (img.dataset.want !== src) return
  img.src = src; img.alt = alt
  img.classList.remove('swap')
}
const tabs = $$('[role=tab]')
const show = t => {
  tabs.forEach(x => { x.setAttribute('aria-selected', x === t); x.tabIndex = x === t ? 0 : -1 })
  $('#shot').setAttribute('aria-labelledby', t.id)
  swap($('#shot-img'), `img/${t.dataset.img}.webp`, t.dataset.alt)
}
tabs.forEach((t, i) => {
  t.addEventListener('click', () => show(t))
  t.addEventListener('keydown', e => {
    const to = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key]
    if (to === undefined) return
    e.preventDefault()
    const n = tabs[(to + tabs.length) % tabs.length]
    n.focus(); show(n)
  })
})
$$('[data-look]').forEach(b => b.addEventListener('click', () => {
  $$('[data-look]').forEach(x => x.setAttribute('aria-pressed', x === b))
  swap($('#look-img'), `img/look-${b.dataset.look}.webp`, `A new tab in the ${b.textContent.trim()} look`)
}))

// The newest version. Without an answer the page keeps the one it was made with, which updates itself anyway.
fetch('https://api.github.com/repos/overhours/mynox-releases/releases/latest').then(r => r.ok ? r.json() : null).then(r => {
  const file = r?.assets?.find(a => /^Mynox-Setup-[\d.]+\.exe$/.test(a.name)), hash = /^sha256:([0-9a-f]{64})$/.exec(file?.digest || '')?.[1]
  if (!file || !hash || !file.browser_download_url.startsWith('https://github.com/overhours/mynox-releases/')) return
  $$('[data-version]').forEach(e => { e.textContent = r.tag_name.replace(/^v/, '') })
  $$('[data-size]').forEach(e => { e.textContent = Math.round(file.size / 1e6) + ' MB' })
  $$('[data-download]').forEach(e => { e.href = file.browser_download_url })
  $('[data-hash]').textContent = hash
}).catch(() => {})
