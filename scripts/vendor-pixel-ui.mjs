// Copie le moteur PixelUI des modèles UX Pilot dans le projet, avec quelques correctifs
// ciblés, et expose ses briques internes. Chaque correctif doit viser un texte présent
// exactement une fois, sinon le script s'arrête : une nouvelle version du moteur qui ne
// colle plus se voit tout de suite, au lieu de casser en silence.
//
//   node scripts/vendor-pixel-ui.mjs ~/Desktop/Code/Assets/UXpilot/Bars
//
// Le dossier source est celui qui contient effect.js et THIRD-PARTY-NOTICES.txt ; le
// résultat va dans src/vendor/pixel-ui (voir le README de ce dossier).
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const from = process.argv[2]
const to = process.argv[3] ?? fileURLToPath(new URL('../src/vendor/pixel-ui', import.meta.url))
if (!from) throw new Error('Usage : node scripts/vendor-pixel-ui.mjs <dossier contenant effect.js> [destination]')
let code = readFileSync(join(from, 'effect.js'), 'utf8')

const patches = [
  // Sélecteur de mode : choisir l'option depuis l'extérieur.
  ['R(),Zt(t,[v],{stop:()=>L.disconnect()})', 'R(),Object.assign(Zt(t,[v],{stop:()=>L.disconnect()}),{set:P=>N(P)})'],

  // QR : générer un lien donné et enregistrer l'image sous un nom choisi.
  ['nt.download="qr-code.png"', 'nt.download=(e.file??"qr-code")+".png"'],
  ['Zt(t,[y,k])}', 'Object.assign(Zt(t,[y,k]),{make(F){s.value=F,B()},save(F){F&&(e.file=F),d&&l.click()}})}'],

  // Fusée : les libellés du décollage et de l'arrivée.
  ['going:"Shipping",done:"Shipped"', 'going:e.going??"Shipping",done:e.done??"Shipped"'],

  // Voyant : libellés traduits, états « calmes » sans reflet, et choix de l'état.
  [
    'd.textContent=i,p.toggleAttribute("data-done",i==="Done")',
    'd.textContent=e.words?.[i]??i,p.toggleAttribute("data-done",(e.calm??["Done"]).includes(i))',
  ],
  ['for(let X of Be)d.textContent=X', 'for(let X of e.words?Object.keys(e.words):Be)d.textContent=e.words?.[X]??X'],
  ['Zt(t,[y],{stop(){B?.disconnect(),L(),R()}})', 'Object.assign(Zt(t,[y],{stop(){B?.disconnect(),L(),R()}}),{set:k})'],

  // Lecteur d'étapes : il prévient quand l'étape change, s'arrête au bout si on le
  // demande, et se pilote de l'extérieur.
  [
    'r>=1&&(a=(a+1)%o,r=0,v())',
    'r>=1&&(e.loop===!1&&a>=o-1?(s=!1,r=0,e.play?.(!1)):(a=(a+1)%o,r=0,e.change?.(a)),v())',
  ],
  [
    'function z(L){x=!1,a=Math.min(o-1,Math.max(0,L)),r=0,v()}',
    'function z(L){x=!1;let mbWas=a;a=Math.min(o-1,Math.max(0,L)),r=0,v(),a!==mbWas&&e.change?.(a)}',
  ],
  ['f.addEventListener("click",()=>{x=!1,s=!s,v()})', 'f.addEventListener("click",()=>{x=!1,s=!s,v(),e.play?.(s)})'],
  [
    'v(),Zt(t,[b,M])}',
    'v(),Object.assign(Zt(t,[b,M]),{go(L){L=Math.min(o-1,Math.max(0,L)),L!==a&&(a=L,r=0,v())},play(L){x=!1,s=!!L,v()}})}',
  ],

  // Cartes « lightwave » : des cartes fournies par l'appli, et un repeint à la demande.
  [
    'r=eo.filter(b=>!eo.some(v=>v.name===e.only)||b.name===e.only)',
    'r=(e.cards??eo).filter(b=>!eo.some(v=>v.name===e.only)||b.name===e.only)',
  ],
  ['return A.press=', 'return A.repaint=()=>p.forEach(b=>b.repaint()),A.press='],
  // Le dessin d'une carte a accès au contexte 2D, pour ce que l'API ne prévoit pas.
  ['h={cells:r,text(', 'h={ctx:t,ratio:e,cells:r,text('],

  // Jour / nuit : libellé accessible fourni par l'appli.
  ['o.setAttribute("aria-label","Light theme")', 'o.setAttribute("aria-label",e.label??"Light theme")'],

  // Vague du thème : la photo de la page lit aussi les feuilles de style liées (build de
  // production), pas seulement les balises <style>.
  [
    '[...i.querySelectorAll("style")].map(y=>y.textContent)',
    '[...i.styleSheets].map(y=>{let J;try{J=[...y.cssRules].map(k=>k.cssText).join("\\n")}catch{J=y.ownerNode?.textContent??""}return y.media?.length?`@media ${y.media.mediaText}{${J}}`:J})',
  ],
  // … et elle recopie les images et les vidéos visibles : une image SVG ne charge rien
  // d'extérieur, sans quoi elles disparaîtraient le temps de la vague.
  [
    'let w=[...i.body.querySelectorAll("canvas")],h=[...x.querySelectorAll("canvas")]',
    '{let mbSeen=b=>b.width&&b.height&&b.right>0&&b.bottom>s&&b.left<a&&b.top<s+r,mbFit=(el,b,W,Hh)=>{let q=Math.min(2,devicePixelRatio||1),sc=Math.min(1,Math.max(b.width/W,b.height/Hh)*q),c=i.createElement("canvas");return c.width=Math.max(1,Math.round(W*sc)),c.height=Math.max(1,Math.round(Hh*sc)),c.getContext("2d").drawImage(el,0,0,c.width,c.height),c.toDataURL("image/webp",.86)},mbN=0,mbI=[...x.querySelectorAll("img")];[...i.body.querySelectorAll("img")].forEach((el,n)=>{let k=mbI[n],b=el.getBoundingClientRect();if(!k||mbN>80||!el.complete||!el.naturalWidth||!mbSeen(b))return;try{k.setAttribute("src",mbFit(el,b,el.naturalWidth,el.naturalHeight)),k.removeAttribute("srcset"),k.removeAttribute("loading"),mbN++}catch{}});let mbV=[...x.querySelectorAll("video")];[...i.body.querySelectorAll("video")].forEach((el,n)=>{let k=mbV[n],b=el.getBoundingClientRect();if(!k||el.readyState<2||!el.videoWidth||!mbSeen(b))return;try{let im=i.createElement("img");im.setAttribute("style",el.getAttribute("style")??""),el.className&&(im.className=el.className),im.style.width=`${el.offsetWidth}px`,im.style.height=`${el.offsetHeight}px`,im.style.objectFit=getComputedStyle(el).objectFit,im.src=mbFit(el,b,el.videoWidth,el.videoHeight),k.replaceWith(im)}catch{}})}let w=[...i.body.querySelectorAll("canvas")],h=[...x.querySelectorAll("canvas")]',
  ],
]

for (const [find, replace] of patches) {
  const count = code.split(find).length - 1
  if (count !== 1) throw new Error(`Correctif introuvable ou ambigu (${count}) : ${find.slice(0, 80)}`)
  code = code.replace(find, () => replace)
}

// Les briques internes : composants, thème, peintre de pixels, polices, couleurs.
const internals = {
  components: 'ic',
  setTheme: 'po',
  getTheme: 're',
  onTheme: 'vn',
  matrix: 'qt',
  number: 'Pe',
  icon: 'en',
  icons: 'cn',
  colors: 'bt',
  palettes: 'xe',
  fonts: 'Ee',
  hash: 'Et',
  smooth: 'jt',
  easeOut: 'ae',
  clamp: 'Ot',
  bayer: 'Mr',
  cellsFor: 'ue',
  span: 'Dt',
  scaled: 'oe',
  lightInk: 'tn',
  exact: 'ke',
  reducedMotion: 'ee',
  ratio: 've',
  resample: 'de',
  baseStyles: 'mo',
  lightwave: 'Gs',
}
code = code.replace(/export\{Tn as definition,uc as mount\};\s*$/, (end) => {
  const list = Object.entries(internals).map(([name, local]) => `${local} as ${name}`)
  return `${end}\nexport{${list.join(',')}};\n`
})
if (!code.includes('ic as components')) throw new Error('Export final introuvable')

mkdirSync(to, { recursive: true })
writeFileSync(join(to, 'effect.js'), code)
copyFileSync(join(from, 'THIRD-PARTY-NOTICES.txt'), join(to, 'THIRD-PARTY-NOTICES.txt'))
console.log(`effect.js : ${code.length} octets, ${patches.length} correctifs`)
