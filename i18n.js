/* =====================================================================
   VESTIGIA · idioma (es / en)
   - LANG: el idioma elegido (null si todavía no eligió: se pregunta al entrar).
   - tr(): traduce textos de la interfaz. Un observador traduce solo lo que la app escribe en pantalla.
   - El contenido de las paradas, mini bios y lentes se reemplaza por su versión (I18N_CONTENT, generado aparte).
   ===================================================================== */
const LANG_KEY = "vestigia.lang";
const LANG = (() => { try { const l = localStorage.getItem(LANG_KEY); return l === "es" || l === "en" ? l : null; } catch(e){ return null; } })();
const LG = LANG || "es";
const LOCALE = LG === "en" ? "en-GB" : "es-AR";
document.documentElement.lang = LG;
function setLang(l){ try { localStorage.setItem(LANG_KEY, l); } catch(e){} if (window.saveLangSnap) window.saveLangSnap(); location.reload(); }

/* Textos fijos de la interfaz: español -> inglés */
const DICT_EN = {
  // inicio y pasos
  "El recorrido por":"The tour of",
  ", armado a tu medida: lo que querés ver, en el tiempo que tenés.":", built around you: what you want to see, in the time you have.",
  "fundado":"founded","hectáreas":"hectares","paradas":"stops",
  "Empezar el recorrido":"Start the tour",
  "Contenido: Derek Pringle,":"Content: Derek Pringle,",
  "Paso 1 de 3":"Step 1 of 3","Paso 2 de 3":"Step 2 of 3","Paso 3 de 3":"Step 3 of 3",
  "Antes de arrancar,":"Before we start,","presentate":"tell us who you are",
  "Así te guardamos el recorrido y, si querés, te contamos más sobre el colegio.":"So we can save your tour and, if you like, tell you more about the school.",
  "Nombre":"First name","Apellido":"Last name","Email":"Email","Teléfono (opcional)":"Phone (optional)","Soy":"I am",
  "Elegí una opción":"Choose an option",
  "Familia interesada en el colegio":"A family interested in the school",
  // perfiles (dic 2026)
  "Registrá tu":"Register your","visita":"visit","Completá tus datos y te llevamos directo al edificio adonde vas.":"Fill in your details and we will take you straight to the building you are visiting.",
  "Familia actual del colegio":"A current St George’s family","Alumno o alumna del colegio":"A St George’s pupil",
  "Exalumno o exalumna (OG)":"An Old Georgian (OG)","Staff o ex staff":"Staff or former staff",
  "Camada (año de egreso)":"Year group (year you left)","Ej.: 1998":"E.g. 1998","Años en el colegio (opcional)":"Years at the school (optional)","Ej.: 1995-2012":"E.g. 1995-2012",
  "Email (opcional)":"Email (optional)","Teléfono":"Phone",
  "Acepto que St George’s College guarde estos datos.":"I agree that St George’s College may keep these details.",
  "¿Qué":"Which","niveles":"sections","te interesan?":"are you interested in?",
  "Marcá uno o varios. El recorrido pasa por esas secciones.":"Choose one or more. The tour will take in those sections.",
  "¿Les interesa el boarding?":"Are you interested in boarding?","Sí":"Yes","No":"No",
  "¿Adónde":"Where are you","vas":"going","Elegí el edificio y te llevamos directo desde la entrada.":"Choose the building and we will take you straight there from the gate.",
  "Elegí el edificio. Primero te llevamos al estacionamiento y después, a pie, hasta la puerta.":"Choose the building. First we take you to the car park, then on foot to the door.",
  "¿Dónde":"Where will you","estacionás":"park","Vine a pie":"I came on foot","Ya estacioné":"I’ve parked",
  "Llegaste al estacionamiento":"You’ve reached the car park","Cuando estaciones, tocá «Ya estacioné»":"Once you’ve parked, tap «I’ve parked»",
  "Primero · estacionamiento":"First · car park",
  "La historia de este recorrido está basada en el libro de":"The history in this tour is based on the book by",
  "Buscar edificio":"Search for a building","No encontramos ese edificio.":"We could not find that building.",
  "Cambiar qué querés ver":"Change what you want to see",
  "Desafío":"Challenge","¡Correcto!":"Correct!","La respuesta:":"The answer:",
  "Anécdotas de la comunidad":"Community stories","Contá tu anécdota de este lugar":"Share your story about this place",
  "Todavía nadie dejó una anécdota de este lugar. ¿Sos el primero?":"Nobody has shared a story about this place yet. Will you be the first?",
  "Contá tu":"Share your","anécdota":"story","¿Qué recordás de este lugar?":"What do you remember about this place?",
  "Sumar fotos (hasta 3)":"Add photos (up to 3)","Enviar":"Send","Enviando…":"Sending…","Reintentar":"Try again",
  "Ver foto":"View photo","Quitar foto":"Remove photo","Anterior":"Previous","Siguiente":"Next",
  "¡Gracias! La vamos a revisar y después se publica.":"Thank you! We will review it and then publish it.",
  "No se pudo enviar. Revisá la conexión y probá de nuevo.":"It could not be sent. Check your connection and try again.",
  "Familia del colegio":"A St George’s family",
  "Alumno o ex alumno (OG)":"A pupil or Old Georgian (OG)",
  "Visitante":"A visitor",
  "Acepto que St George’s College guarde estos datos y me contacte por el recorrido y por admisiones.":"I agree that St George’s College may keep these details and contact me about the tour and admissions.",
  "Volver":"Back","Continuar":"Continue",
  "¿Qué te gustaría":"What would you like to","descubrir":"discover",
  "Elegí uno o varios. Armamos el recorrido mezclando lo que marques.":"Choose one or more. We will build the tour from your choices.",
  "¿Qué sección te interesa?":"Which section are you interested in?",
  "¿Cuánto":"How much","tiempo":"time","tenés?":"do you have?",
  "Con más tiempo, el recorrido se estira y suma paradas.":"The more time you have, the more stops we add.",
  "minutos":"minutes",
  "¿Dónde estás?":"Where are you?",
  "En el colegio":"At the school","Te guiamos con tu ubicación y la brújula del teléfono.":"We guide you with your location and your phone’s compass.",
  "Desde casa":"From home","Recorrido guiado: avanzás parada por parada.":"Guided tour: you move on stop by stop.",
  "Armar mi recorrido":"Build my tour",
  // mapa
  "Herramientas":"Tools","Cargando el campus en 3D…":"Loading the 3D campus…","Inclinar el mapa":"Tilt the map","Ver desde arriba":"View from above","Ver de noche":"See it at night","Ver de día":"See it by day","Capas":"Layers","Pasaporte":"Passport","Mirar con la cámara":"Look through the camera","Cámara":"Camera",
  "Viajar en el tiempo":"Travel in time","Viaje en el tiempo":"Time travel","Idioma":"Language",
  "Mapa":"Map","Satélite":"Satellite","Plano del colegio":"School plan","Edificios en 3D":"3D buildings","Hora":"Time","Hora del día":"Time of day","Pasar el día":"Play the day","Hora real (17 h si ya es de noche)":"Real time (5 pm if it is already dark)","Hora real":"Real time","Auto":"Auto","Árboles":"Trees","Dónde dejar a los chicos":"School drop-off points",
  "Salir del viaje en el tiempo":"Leave time travel","Anterior":"Previous","Siguiente":"Next",
  "Centrar":"Centre","Ver todo el recorrido":"See the whole tour",
  "Próxima parada":"Next stop","Vas a · fuera del orden sugerido":"Heading to · off the suggested order","Tocá el edificio para abrir la ficha":"Tap the building to open its details","Salir":"Exit","Ir hasta acá":"Go here","Caminar hasta acá":"Walk here","Ficha":"Details","Ir":"Go","Abrir":"Open","Caminar":"Walk","Empezar":"Start",
  "Recorrido completo":"Tour complete","Abrí tu pasaporte":"Open your passport",
  "¡Recorrido completo!":"Tour complete!","Buscando tu ubicación…":"Finding your location…",
  "Tocá acá para abrir la ficha":"Tap here to open the details",
  "Del edificio más antiguo al más nuevo":"From the oldest building to the newest",
  "Imágenes © Esri, Maxar · © OpenStreetMap":"Imagery © Esri, Maxar · © OpenStreetMap",
  "pegá la vuelta":"turn around",
  // ficha
  "Cerrar":"Close","Deslizá para leer más":"Scroll to read more","Ver más":"See more","Ver menos":"See less","Para saber más":"Find out more","Línea de tiempo":"Timeline",
  "¿Sabías que…?":"Did you know…?","¿Querés conocer el colegio en persona?":"Would you like to visit the school in person?",
  "Admisiones":"Admissions","Leyendas":"Legends","Historias y leyendas":"Stories and legends","Historia anterior":"Previous story","Historia siguiente":"Next story",
  "¡Sellaste esta parada en tu pasaporte!":"You’ve stamped this stop in your passport!",
  "El sello se estampa cuando llegás a esta parada.":"The stamp is added when you reach this stop.",
  "Parada sellada en tu pasaporte.":"Stop stamped in your passport.",
  "Fuente: D. Pringle, The History of St George’s College, Argentina (2023).":"Source: D. Pringle, The History of St George’s College, Argentina (2023).",
  "Ubicación en el campus":"Location on campus",
  // pasaporte
  "Pasaporte Vestigia":"Vestigia Passport","Tu":"Your","pasaporte":"passport","¡Recorrido":"Tour","completo":"complete",
  "Seguir recorriendo":"Keep exploring","Actualizando tu ubicación…":"Updating your location…","Agendá tu visita":"Book your visit","Compartir":"Share","Armar otro recorrido":"Build another tour",
  // cámara
  "Volver al mapa":"Back to the map","Mirá alrededor":"Look around","Cerrar cámara":"Close camera",
  "Apuntá el teléfono hacia los edificios: las paradas aparecen en su dirección real.":"Point your phone at the buildings: the stops appear in their real direction.",
  "Mové el teléfono en forma de 8 para calibrar la brújula.":"Move your phone in a figure of 8 to calibrate the compass.",
  "Tu navegador no permite usar la cámara.":"Your browser does not allow camera access.",
  "La cámara funciona en el colegio, con tu ubicación. Probala cuando estés en el campus.":"The camera works at the school, using your location. Try it when you are on campus.",
  "Probar igual":"Try anyway","No pudimos abrir la cámara.":"We couldn’t open the camera.",
  // GPS y avisos
  "Estás en el colegio: te guiamos con tu ubicación.":"You’re at the school: we’ll guide you with your location.",
  "Estás en la entrada por Guido. Tocá Caminar para empezar el recorrido.":"You’re at the Guido gate. Tap Walk to start the tour.",
  "Todavía no tenemos tu ubicación. Revisá que el GPS esté activado.":"We don’t have your location yet. Check that GPS is on.",
  "Todavía estamos buscando tu ubicación.":"We’re still finding your location.",
  "Tocá Caminar para empezar.":"Tap Walk to start.",
  "Usar GPS":"Use GPS","Recorrer sin GPS":"Continue without GPS",
  "Tu navegador no comparte la ubicación. Seguimos con el recorrido guiado.":"Your browser doesn’t share your location. We’ll continue with the guided tour.",
  "Seguimos buscando tu ubicación. Si estás bajo techo, salí a un lugar abierto.":"We’re still finding your location. If you’re indoors, step outside.",
  "Listo, seguimos con el recorrido guiado.":"Done, we’ll continue with the guided tour.",
  "Sin permiso de ubicación no podemos guiarte en el campus. Para activarlo: Ajustes › Safari › Ubicación. Mientras, seguimos con el recorrido guiado.":"Without location permission we can’t guide you on campus. To turn it on: Settings › Safari › Location. Meanwhile, we’ll continue with the guided tour."
};

/* Textos con partes variables */
const PATTERNS_EN = [
  [/^Paso (\d) de (\d)$/, (m, a, b) => `Step ${a} of ${b}`],
  [/^Desafíos: (\d+) de (\d+) bien\.$/, (m, a, b) => `Challenges: ${a} of ${b} correct.`],
  [/^Se publica firmada como “(.*)”, solo para exalumnos y staff, después de que el colegio la revise\.$/, (m, n) => `It will be published signed as “${n}”, for Old Georgians and staff only, once the school has reviewed it.`],
  [/^(\d+) paradas$/, (m, n) => `${n} stops`],
  [/^(\d+) parada$/, (m, n) => `${n} stop`],
  [/^· (.+) km · unos (\d+) minutos$/, (m, k, n) => `· ${k} km · about ${n} minutes`],
  [/^(\d+) paradas · unos (\d+) minutos$/, (m, a, n) => `${a} stops · about ${n} minutes`],
  [/^Próxima parada · (\d+) de (\d+)$/, (m, a, b) => `Next stop · ${a} of ${b}`],
  [/^Tu recorrido · (\d+) de (\d+)$/, (m, a, b) => `Your tour · ${a} of ${b}`],
  [/^(\d+) de (\d+)$/, (m, a, b) => `${a} of ${b}`],
  [/^Llegaste a (.+)$/, (m, a) => `You’ve arrived at ${a}`],
  [/^Estacionamiento junto a (.+)$/, (m, a) => `Car park by ${a}`],
  [/^Playa de estacionamiento$/, () => "Main car park"],
  [/^Estacionamiento de la rotonda$/, () => "Roundabout car park"],
  [/^(.+) a pie hasta el edificio · se llega por otra entrada$/, (m, a) => `${a} walk to the building · reached through another gate`],
  [/^Sugerido · (.+) a pie hasta el edificio$/, (m, a) => `Suggested · ${a} walk to the building`],
  [/^(.+) a pie hasta el edificio$/, (m, a) => `${a} walk to the building`],
  [/^Si el personal de la guardia te indica dónde estacionar, seguí su indicación y elegí ese lugar\. Si no, te sugerimos el más cercano a (.+)\.$/, (m, a) => `If the gate staff tell you where to park, follow their directions and choose that spot. Otherwise, we suggest the one closest to ${a}.`],
  [/^Primero, (.+)\. Seguí la línea roja; si la guardia te indica otro lugar, seguí su indicación\.$/, (m, a) => `First, ${tr(a).replace(/^Car park/, "the car park")}. Follow the red line; if the gate staff direct you elsewhere, follow their directions.`],
  [/^Primero, (.+)$/, (m, a) => `First, ${tr(a).replace(/^Car park/, "the car park")}`],
  [/^hacia (.+)$/, (m, a) => `towards ${/^Estacionamiento /.test(a) ? tr(a) : a}`],
  [/^hasta (.+)$/, (m, a) => `to ${/^Estacionamiento /.test(a) ? tr(a) : a}`],
  [/^Seguí (.+)$/, (m, a) => `Continue ${a}`],
  [/^En (.+?), (.+)$/, (m, a, t) => `In ${a}, ${turnEN(t)}`],
  [/^(Girá|Doblá|Pegá) (.+)$/i, (m) => cap(turnEN(m))],
  [/^Vamos a (.+)\. Seguí la línea roja: te avisamos cuando llegues\.$/, (m, a) => `Let’s go to ${a}. Follow the red line: we’ll let you know when you arrive.`],
  [/^Abrir la ficha de (.+)$/, (m, a) => `Open the details for ${a}`],
  [/^Buscando tu ubicación\. Apenas te encontremos, te guiamos a (.+)\.$/, (m, a) => `Finding your location. As soon as we have it, we’ll guide you to ${a}.`],
  [/^Ubicación en el campus · (.+)$/, (m, a) => `Location on campus · ${a}`],
  [/^(.+) · Foto: stgeorges\.edu\.ar$/, (m, a) => `${a} · Photo: stgeorges.edu.ar`],
  [/^(\d+) de (\d+) paradas selladas\. Te faltan (\d+)\.$/, (m, a, b, c) => `${a} of ${b} stops stamped. ${c} to go.`],
  [/^Sellaste las (\d+) paradas\. Vestigia nulla retrorsum: siempre para adelante\.$/, (m, a) => `You stamped all ${a} stops. Vestigia nulla retrorsum: never a step back.`],
  [/^Estás a (.+) km del colegio\. Te mostramos el recorrido guiado\.$/, (m, a) => `You’re ${a} km from the school. Here is the guided tour.`],
  [/^(\d+) min · (.+)$/, (m, a, b) => `${a} min · ${b}`]
];
const cap = t => t ? t[0].toUpperCase() + t.slice(1) : t;
function turnEN(t){
  const s = t.toLowerCase();
  if (s === "pegá la vuelta") return "turn around";
  const side = /derecha/.test(s) ? "right" : "left";
  if (/levemente/.test(s)) return `bear ${side}`;
  return `turn ${side}`;
}
function tr(t){
  if (LG !== "en" || t == null) return t;
  const raw = String(t), k = raw.trim(); if (!k) return raw;
  let out = null;
  if (Object.prototype.hasOwnProperty.call(DICT_EN, k)) out = DICT_EN[k];
  else for (const [re, fn] of PATTERNS_EN){ const m = k.match(re); if (m){ out = fn(...m); break; } }
  if (out === null) return raw;
  return raw.slice(0, raw.indexOf(k)) + out + raw.slice(raw.indexOf(k) + k.length);
}
/* Traducción automática de lo que se escribe en pantalla */
const TR_ATTRS = ["title", "aria-label", "alt", "placeholder"];
function trNode(n){
  if (n.nodeType === 3){
    const p = n.parentElement; if (!p || p.closest("script,style,[data-notr]")) return;
    const v = tr(n.nodeValue); if (v !== n.nodeValue) n.nodeValue = v;
  } else if (n.nodeType === 1){
    if (n.closest("script,style,[data-notr]")) return;
    TR_ATTRS.forEach(a => { if (n.hasAttribute(a)){ const v = tr(n.getAttribute(a)); if (v !== n.getAttribute(a)) n.setAttribute(a, v); } });
    const w = document.createTreeWalker(n, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
    while (w.nextNode()) { const c = w.currentNode; if (c !== n) trNode1(c); }
  }
}
function trNode1(c){
  if (c.nodeType === 3){ const p = c.parentElement; if (!p || p.closest("script,style,[data-notr]")) return; const v = tr(c.nodeValue); if (v !== c.nodeValue) c.nodeValue = v; }
  else TR_ATTRS.forEach(a => { if (c.hasAttribute(a)){ const v = tr(c.getAttribute(a)); if (v !== c.getAttribute(a)) c.setAttribute(a, v); } });
}
function startTranslator(){
  if (LG !== "en") return;
  trNode(document.body);
  new MutationObserver(recs => {
    for (const r of recs){
      try {
        if (r.type === "characterData" || r.type === "attributes") trNode1(r.target);
        else r.addedNodes.forEach(n => { try { n.nodeType === 3 ? trNode1(n) : trNode(n); } catch(e){ console.warn("i18n", e); } });
      } catch(e){ console.warn("i18n", e); }
    }
  }).observe(document.body, {subtree:true, childList:true, characterData:true, attributes:true, attributeFilter:TR_ATTRS});
}
/* Contenido (paradas, mini bios, lentes) en el idioma elegido */
function applyContentLang(STOPS, LENSES){
  const C = typeof I18N_CONTENT !== "undefined" ? I18N_CONTENT : null; if (!C) return;
  for (const s of STOPS){
    const t = C.stops[s.id]; if (!t) continue;
    const v = LG === "en" ? t.en : t.es; if (!v) continue;
    for (const f of ["name","kicker","intro","more","bullets","timeline","quote","fact","stories"]) if (v[f] !== undefined) s[f] = v[f];
    const ph = LG === "en" && C.photos ? C.photos : {};
    const base = (s.photos || []).filter(p => !ph[p[0]]);   // photoCaptions sigue el orden de las fotos originales
    if (v.photoCaptions && s.photos) base.forEach((p, k) => { if (v.photoCaptions[k]) p[1] = v.photoCaptions[k]; });
    if (s.photos) s.photos = s.photos.map(p => [p[0], ph[p[0]] || p[1]]);
  }
  if (LG === "en") for (const l of LENSES){ const t = C.lenses[l.k]; if (t){ l.name = t.name; l.d = t.d; } }
}
function applyGlossLang(GLOSS){
  const C = typeof I18N_CONTENT !== "undefined" ? I18N_CONTENT : null; if (!C) return;
  for (const [k, g] of Object.entries(GLOSS)){
    const t = C.gloss[k] || (g.en ? {en:g.en} : null); if (!t) continue;
    if (LG === "en" && t.en){ g.k = t.en.k; g.n = t.en.n; g.t = t.en.t; try { g.re = new RegExp(t.en.re); } catch(e){} }
    else if (LG === "es" && t.es_t) g.t = t.es_t;
  }
}
