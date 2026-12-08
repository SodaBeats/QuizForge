/**
 * QuizForge color tokens — single source of truth.
 * The school theme is the default; the orange theme preserves the existing
 * black-and-orange palette.
 * Flat hex colors only: no gradients, no rgb().
 *
 * Design rule:
 *   ROYAL BLUE = sidebar
 *   DEEP RED = top bar and default accent
 *   ORANGE = alternate theme accent
 *   GREEN / AMBER = score status only
 *
 * Surface tokens:
 *   canvas         — page background
 *   ink            — panel header bands and chart insets
 *   specialsurface — neutral panels and menus
 *   sidebar        — navigation background
 *   topbar         — app header background
 *   surface        — outer wells behind the cards
 *   darkteal       — card and panel bodies
 *   darkslate      — hover rows, bar tracks, avatar chips
 *   chartbackground — score chart plotting area
 *   mutedteal      — hover state for cards
 *
 * Lines and depth:
 *   line   — borders and dividers
 *   shadow — card shadow color
 *
 * Text:
 *   inkondark — primary text on dark backgrounds
 *   muted     — subtitles and placeholders
 *   mutedonlight — secondary text on light backgrounds
 *   logininput — login form fields on the light paper card
 *   logininputborder — borders for login form fields on light backgrounds
 *   logininputoutline — blue outline for login form fields
 *   login* — fixed login-page palette, independent of the selected app theme
 *   white
 *
 * Brand / status:
 *   accent   — default school red; overridden to warmorange in the orange theme
 *   warmorange — warm orange for portal pages
 *   spinner  — loading indicator color, matched to the active theme accent
 *   studentpage / studentcard / studentinput — student portal surfaces
 *   studentinputborder — token input borders
 *   accept   — green: high scores
 *   warn     — amber: middle scores
 *   bad      — destructive action color
 *   ccdiblue — school blue (bright), used for the class ranking bar
 *
 * Scrollbar (red by default; orange in the teacher theme):
 *   scrolltrack / scrollthumb / scrollthumbhover
 *
 * Other:
 *   modalback
 */
export const colors = {
  canvas: "#FFFFFF",
  ink: "#000000",
  specialsurface: "#FFFFFF",
  sidebar: "#1B3478",
  topbar: "#A01412",
  surface: "#FFFFFF",
  darkteal: "#FFFFFF",
  darkslate: "#F1F5F9",
  chartbackground: "#FFFFFF",
  mutedteal: "#E2E8F0",
  line: "#CBD5E1",
  shadow: "#64748B",
  inkondark: "#000000",
  muted: "#64748B",
  mutedonlight: "#52627A",
  coffeewhite: "#FFFDF9",
  logininput: "#FFFDF9",
  logininputfocus: "#000000",
  logininputborder: "#C8B293",
  logininputoutline: "#1B3478",
  loginaccent: "#FF6A00",
  loginboard: "#17161B",
  loginboarddark: "#111014",
  loginbackdrop: "#17161B",
  logintext: "#111014",
  logintextondark: "#F8FAFC",
  loginbad: "#FF6B81",
  loginmuted: "#8FA6CC",
  white: "#FFFFFF",
  accent: "#C8102E",
  warmorange: "#FF6A00",
  spinner: "#C8102E",
  studentpage: "#FFFFFF",
  studentcard: "#FFFFFF",
  studentinput: "#F1F5F9",
  studentinputborder: "#CBD5E1",
  studenttokenpage: "#111014",
  studenttokencard: "#17161B",
  studenttokeninput: "#242328",
  studenttokeninputborder: "#39363E",
  studenttokenaccent: "#FF6A00",
  studenttokentext: "#F8FAFC",
  studenttokenmuted: "#8FA6CC",
  accept: "#22C55E",
  warn: "#F59E0B",
  bad: "#C8102E",
  ccdiblue: "#2F6BFF",
  modalback: "#0B1740",
  scrolltrack: "#F1F5F9",
  scrollthumb: "#A01412",
  clipboard: "#8b5a2b",
  clipboardedge: "#5c3a1a",
  scrollthumbhover: "#E11D48",
};

export const themes = {
  school: colors,
  orange: {
    canvas: "#111014",
    ink: "#111014",
    specialsurface: "#17161B",
    sidebar: "#17161B",
    topbar: "#17161B",
    surface: "#17161B",
    darkteal: "#17161B",
    darkslate: "#242328",
    chartbackground: "#111014",
    mutedteal: "#39363E",
    line: "#39363E",
    shadow: "#02061A",
    inkondark: "#F8FAFC",
    muted: "#8FA6CC",
    mutedonlight: "#52627A",
    coffeewhite: "#FFFDF9",
    logininput: "#FFFDF9",
    logininputfocus: "#000000",
    logininputborder: "#C8B293",
    logininputoutline: "#1B3478",
    loginaccent: "#FF6A00",
    loginboard: "#17161B",
    loginboarddark: "#111014",
    loginbackdrop: "#17161B",
    logintext: "#111014",
    logintextondark: "#F8FAFC",
    loginbad: "#FF6B81",
    loginmuted: "#8FA6CC",
    white: "#FFFFFF",
    accent: "#FF6A00",
    warmorange: "#FF6A00",
    spinner: "#FF6A00",
    studentpage: "#111014",
    studentcard: "#17161B",
    studentinput: "#242328",
    studentinputborder: "#39363E",
    studenttokenpage: "#111014",
    studenttokencard: "#17161B",
    studenttokeninput: "#242328",
    studenttokeninputborder: "#39363E",
    studenttokenaccent: "#FF6A00",
    studenttokentext: "#F8FAFC",
    studenttokenmuted: "#8FA6CC",
    accept: "#22C55E",
    warn: "#F59E0B",
    bad: "#FF6B81",
    ccdiblue: "#2F6BFF",
    modalback: "#111014",
    scrolltrack: "#111014",
    scrollthumb: "#FF6A00",
    clipboard: "#8b5a2b",
    clipboardedge: "#5c3a1a",
    scrollthumbhover: "#FF6A00",
  },
};

export default colors;
