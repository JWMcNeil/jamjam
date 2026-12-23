export const RIDER_TEXTURE = '/rider.webp'

const SEEN_KEY = 'riderIntroSeen'

/**
 * Runs inline before the hero paints, so the small-screen opening (see `hero-intro-*` in
 * globals.css) plays once per browser session and later page loads show the text straight away.
 */
export const SKIP_SEEN_INTRO = `try{if(sessionStorage.getItem('${SEEN_KEY}'))document.documentElement.dataset.riderIntro='seen'}catch{}`

export function markIntroSeen() {
  document.documentElement.dataset.riderIntro = 'seen'
  try {
    sessionStorage.setItem(SEEN_KEY, '1')
  } catch {
    // Storage is blocked: the opening plays again on the next full load.
  }
}
