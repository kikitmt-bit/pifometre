// Les personnages du plateau : des ustensiles avec un visage peint. Tout est dessiné ici.
let n = 0;
// un visage : p peau, l paupière, i iris, r rouge à lèvres, b sourcils
export function visage(x, y, s, { p, l, i, r, b, larmes }) {
  const k = "v" + ++n;
  const oeil = (dx) => `<g class="oeil" transform="translate(${dx} -5)"><clipPath id="${k}${dx > 0 ? "d" : "g"}"><path d="M-12 1Q-1 -12 12 0Q1 10 -12 1Z"/></clipPath><path d="M-12 1Q-1 -12 12 0Q1 10 -12 1Z" fill="#FFF6EA"/><g clip-path="url(#${k}${dx > 0 ? "d" : "g"})"><g class="iris"><circle r="6.4" fill="${i}"/><circle r="6.4" fill="none" stroke="#1D1015" stroke-width="1.4"/><circle r="3" fill="#120A0D"/><circle cx="-2" cy="-2.4" r="1.6" fill="#fff"/></g><path d="M-14 1Q-1 -13 14 0V-14H-14Z" fill="${l}" transform="translate(0 3.4)"/></g><path d="M-13 2Q-1 -10 13 0" fill="none" stroke="#3A1518" stroke-width="2.2" stroke-linecap="round"/><path d="M-9 8Q0 13 9 7" fill="none" stroke="#5B2420" stroke-width="1.2" opacity=".55"/></g>`;
  return `<g class="visage" transform="translate(${x} ${y}) scale(${s})"><ellipse rx="33" ry="37" cy="3" fill="${p}" opacity=".96"/><ellipse rx="26" ry="30" cx="-4" cy="-1" fill="#fff" opacity=".13"/>
  <g fill="#D8402F" opacity=".28"><ellipse cx="-19" cy="13" rx="8" ry="6"/><ellipse cx="19" cy="13" rx="8" ry="6"/></g>${oeil(-14)}${oeil(14)}
  <g class="sourcils" fill="none" stroke="${b}" stroke-width="3.6" stroke-linecap="round"><path class="sg" d="M-25 -19Q-15 -26 -5 -19"/><path class="sd" d="M25 -19Q15 -26 5 -19"/></g>
  <path d="M-3 -7Q-7 9 -6 11Q-1 15 5 11" fill="none" stroke="#6B2A22" stroke-width="2" stroke-linecap="round" opacity=".75"/>
  <path d="M-12 14Q-17 20 -16 26M13 14Q18 20 17 26" fill="none" stroke="#6B2A22" stroke-width="1.3" opacity=".45"/>
  <g class="bouche" data-r="${r}"></g>${larmes || ""}</g>`;
}
const LEVRES = {
  neutre: (r) => `<path d="M-13 23Q-5 17 0 20Q5 17 13 23Q0 33 -13 23Z" fill="${r}"/><path d="M-13 23Q0 25 13 23" fill="none" stroke="#3A1015" stroke-width="1.8"/>`,
  suspense: (r) => `<ellipse cy="24" rx="8" ry="9" fill="${r}"/><ellipse cy="24" rx="4" ry="5" fill="#2A0A10"/>`,
  joie: (r) => `<path d="M-17 18Q-6 14 0 17Q6 14 17 18Q12 37 0 37Q-12 37 -17 18Z" fill="${r}"/><path d="M-13 20Q0 22 13 20Q9 33 0 33Q-9 33 -13 20Z" fill="#2A0A10"/><path d="M-13 20Q0 22 13 20L11 25Q0 27 -11 25Z" fill="#FFF6E0"/>`,
  triste: (r) => `<path d="M-13 28Q-5 18 0 20Q5 18 13 28Q0 26 -13 28Z" fill="${r}"/><path d="M-13 28Q0 21 13 28" fill="none" stroke="#3A1015" stroke-width="1.8"/>`,
};
export function humeur(el, h) {
  el.querySelectorAll(".bouche").forEach((b) => { b.innerHTML = LEVRES[h](b.dataset.r); });
  const d = { neutre: [-19, -19], suspense: [-25, -25], joie: [-24, -25], triste: [-17, -25] }[h];
  el.querySelectorAll(".sourcils").forEach((s) => { s.children[0].setAttribute("d", `M-25 ${d[0]}Q-15 ${d[1] - 5} -5 ${d[1]}`); s.children[1].setAttribute("d", `M25 ${d[0]}Q15 ${d[1] - 5} 5 ${d[1]}`); });
}
const trous = [[-22, -34], [-9, -37], [9, -37], [22, -34], [-31, 34], [-18, 42], [0, 45], [18, 42], [31, 34], [-30, -14], [30, -14], [-32, 10], [32, 10]];
// Chaque objet est posé sur (0,0), son pied, et monte vers le haut.
export const OBJETS = {
  rape: () => `<path d="M-13 -100V-114Q-13 -124 0 -124Q13 -124 13 -114V-100" fill="none" stroke="#3A1518" stroke-width="11"/><path d="M-13 -100V-114Q-13 -124 0 -124Q13 -124 13 -114V-100" fill="none" stroke="#D8402F" stroke-width="6.5"/>
    <path d="M-24 -101H24L37 0H-37Z" fill="#A9C4C9" stroke="#3A1518" stroke-width="3.5" stroke-linejoin="round"/><path d="M-22 -99H-6L-16 -2H-35Z" fill="#fff" opacity=".4"/><path d="M24 -101L37 0H27L17 -101Z" fill="#4E7480" opacity=".5"/>
    <g transform="translate(0 -52)">${trous.map(([x, y]) => `<g transform="translate(${x * (1 + y / 260) * 0.86} ${y})"><ellipse rx="4" ry="3" fill="#33505A"/><path d="M-4 0Q0 -6 4 0" fill="#E9F4F5"/></g>`).join("")}</g>${visage(0, -53, 0.74, { p: "#E8C3A0", l: "#8FB9C4", i: "#4E9FC4", r: "#C2304A", b: "#5B3A24" })}`,
  tirebouchon: () => `<g class="bras g"><path d="M-10 -58L-34 -8" stroke="#3A1518" stroke-width="12" stroke-linecap="round"/><path d="M-10 -58L-34 -8" stroke="#E8B23C" stroke-width="6" stroke-linecap="round"/><circle cx="-35" cy="-6" r="7.5" fill="#E8B23C" stroke="#3A1518" stroke-width="3"/></g>
    <g class="bras d"><path d="M10 -58L34 -8" stroke="#3A1518" stroke-width="12" stroke-linecap="round"/><path d="M10 -58L34 -8" stroke="#E8B23C" stroke-width="6" stroke-linecap="round"/><circle cx="35" cy="-6" r="7.5" fill="#E8B23C" stroke="#3A1518" stroke-width="3"/></g>
    <path d="M0 -36L-7 -30L7 -24L-7 -18L7 -12L-5 -6L0 3" fill="none" stroke="#3A1518" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/><path d="M0 -36L-7 -30L7 -24L-7 -18L7 -12L-5 -6L0 3" fill="none" stroke="#DDE8EA" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>
    <path d="M-17 -62H17L13 -34H-13Z" fill="#C98A22" stroke="#3A1518" stroke-width="3.5" stroke-linejoin="round"/><path d="M-13 -60H-4L-6 -36H-11Z" fill="#fff" opacity=".35"/>
    <path d="M-30 -90Q-30 -125 0 -125Q30 -125 30 -90Q30 -58 0 -58Q-30 -58 -30 -90Z" fill="#E8B23C" stroke="#3A1518" stroke-width="3.5"/>${visage(0, -92, 0.78, { p: "#EDBE93", l: "#C77B3A", i: "#6E8F2E", r: "#A83A2E", b: "#2B1A16" })}`,
  oeuf: () => `<path d="M-25 -26H25Q23 -10 8 -8L15 0H-15L-8 -8Q-23 -10 -25 -26Z" fill="#2F7FB8" stroke="#3A1518" stroke-width="3.5" stroke-linejoin="round"/><path d="M-20 -21H20" stroke="#fff" stroke-width="3" stroke-dasharray="5 5"/>
    <path d="M-24 -26Q-29 -82 0 -84Q29 -82 24 -26Q0 -18 -24 -26Z" fill="#F6DFC4" stroke="#3A1518" stroke-width="3.5"/><path d="M-13 -78L-8 -71L-2 -77L4 -70L10 -77" fill="none" stroke="#7A4A33" stroke-width="1.8" stroke-linejoin="round"/>${visage(0, -48, 0.6, { p: "#F3D0AE", l: "#D79A86", i: "#7A5230", r: "#D2556A", b: "#B9773D" })}`,
  ail: () => `<path d="M-4 -62Q-5 -80 6 -86L12 -82Q5 -76 6 -62Z" fill="#CDB98E" stroke="#3A1518" stroke-width="3" stroke-linejoin="round"/><path d="M0 -66Q30 -56 33 -26Q34 0 0 0Q-34 0 -33 -26Q-30 -56 0 -66Z" fill="#EADCEB" stroke="#3A1518" stroke-width="3.5"/><path d="M-3 -62Q-26 -40 -20 -3M3 -62Q26 -40 20 -3" fill="none" stroke="#A06A9E" stroke-width="2" opacity=".6"/><path d="M-10 0L-13 6M0 0V7M10 0L13 6" stroke="#3A1518" stroke-width="2"/>${visage(0, -30, 0.6, { p: "#E9CDD3", l: "#A97BA6", i: "#8E5BA8", r: "#7F2E58", b: "#7B5A6B" })}`,
};
export const portrait = (o, cls = "") => `<svg class="portrait ${cls}" viewBox="-46 -132 92 140" aria-hidden="true">${OBJETS[o]()}</svg>`;
