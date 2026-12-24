// Une seconde et demie de fête japonaise, puis plus rien. Personne n'en reparle.
import { buste } from "./persos.js";
import { S } from "./son.js";
const dodo = (ms) => new Promise((r) => setTimeout(r, ms));
export async function folie(ids, mot) {
  const d = document.createElement("div"); d.id = "folie"; d.setAttribute("aria-hidden", "true");
  const foule = Array.from({ length: 12 }, (_, i) => `<b style="left:${(i % 4) * 27 - 6}%;top:${Math.floor(i / 4) * 34 - 4}%;animation-delay:${-(i * 0.13).toFixed(2)}s">${buste(ids[(i + Math.floor(i / 4)) % ids.length])}</b>`).join("");
  d.innerHTML = `<div class="rais"></div>${foule}<img class="tete" src="img/tete6.webp" alt=""><p class="tl gros1">大当たり</p><p class="tl gros2">${mot}</p>`;
  document.body.append(d); S.folie(); await dodo(1750); d.remove(); S.coupe(); await dodo(900);
}
