export const RIDER_TEXTURE = '/rider.webp'

const SEEN_KEY = 'riderIntroSeen'

/**
 * Runs inline in the layout's head, before anything paints, so the small-screen opening (see `hero-intro-*` in
 * globals.css) plays once per browser session and later page loads show the text straight away.
 * It lives in the layout because React can't run a script it renders during client navigation.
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
