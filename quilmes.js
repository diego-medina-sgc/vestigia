/* Vestigia Quilmes: datos de la sede Quilmes (Quilmes Campus). Se carga antes del motor (index.html), igual que north.js.
   Paradas, historias, red de caminos y de autos, estacionamientos, portones, hitos y reels. El motor no lleva datos de una sede.
   Contenido ampliado, perfiles e inglés de Quilmes siguen en ampliado.js, perfiles.js e i18n-content.js. */
const QUILMES = (() => {
const IMG = "https://stgeorges.edu.ar/wp-content/uploads/";
const PH = {
  capilla: IMG+"2025/02/2025_STG_DG_WebGalerias_Nosotros_SliderSedesQN_V1-01-600x392.webp",
  tudor:   IMG+"2025/02/2025_STG_DG_WebGalerias_Nosotros_SliderSedesQN_V1-02-600x392.webp",
  aerea:   IMG+"2025/02/2025_STG_DG_WebGalerias_Nosotros_SliderSedesQN_V1-03-600x392.webp",
  estudio: IMG+"2026/05/2026_STG_DG_WebGalerias_Nosotros_GaleriaPrincipal_V1-01.webp",
  cancha:  IMG+"2026/05/2026_STG_DG_WebGalerias_Nosotros_GaleriaPrincipal_V1-02.webp",
  rugby:   IMG+"2026/05/2026_STG_DG_WebGalerias_Nosotros_GaleriaPrincipal_V1-03.webp",
  banderas:IMG+"2026/05/2026_STG_DG_WebGalerias_Nosotros_GaleriaPrincipal_V1-04.webp",
  prep:    IMG+"2026/05/2026_STG_DG_WebGalerias_Nosotros_GaleriaPrincipal_V1-05.webp",
  cricket: IMG+"2026/05/2026_STG_DG_WebGalerias_Nosotros_GaleriaPrincipal_V1-06.webp",
  violin:  IMG+"2026/05/2026_STG_DG_WebGalerias_Nosotros_GaleriaPrincipal_V1-07.webp",
  ukelele: IMG+"2026/05/2026_STG_DG_WebGalerias_Nosotros_GaleriaPrincipal_V1-08.webp",
  kinder:  IMG+"2026/05/2026_STG_DG_WebGalerias_Nosotros_GaleriaPrincipal_V1-09.webp",
  lectura: IMG+"2026/05/2026_STG_DG_WebGalerias_Home_AcercadelStGeorge_V1-01-768x570.webp",
  nena:    IMG+"2026/05/2026_STG_DG_WebGalerias_Home_AcercadelStGeorge_V1-02-768x570.webp",
  houses:  IMG+"2026/05/2026_STG_DG_WebGalerias_Home_AcercadelStGeorge_V1-03-768x570.webp",
  musica:  IMG+"2026/05/2026_STG_DG_WebGalerias_Home_AcercadelStGeorge_V1-04-768x570.webp",
  hockey:  IMG+"2026/05/2026_STG_DG_WebGalerias_Home_AcercadelStGeorge_V1-05-768x570.webp",
  atletismo:IMG+"2026/05/2026_STG_DG_WebGalerias_Home_AcercadelStGeorge_V1-06-768x570.webp",
  teatro:  IMG+"2026/05/2026_STG_DG_WebGalerias_Home_AcercadelStGeorge_V1-07-768x570.webp"
};
const SECTIONS = [["kinder","Kinder"],["prep","Prep"],["college","College"],["boarding","Boarding"],["og","OG Club"]];
const ALL = SECTIONS.map(x => x[0]);
const STOPS = [
{id:"entrada", n:"G", name:"Entrada por Guido", x:712, y:205, year:1898, mins:3, sec:ALL,
 lens:{adm:2,edi:1,leg:2,ley:0,dep:0}, photos:[["assets/fotos/aerea-1.webp","Vista aérea del campus y sus canchas"],["assets/libro/entrada-1.jpg","La entrada original al College desde Guido, con la capilla a la izquierda"],["assets/fotos/entrada-d1.webp","Vista aérea antigua del colegio, rodeado de quintas y campo"]],
 kicker:"El punto de partida",
 intro:"Bienvenido a St George’s College, Quilmes Campus: 22 hectáreas que en 1898 eran quintas, viñedos y la casa de una planta de la Quinta Rooke.",
 more:"Antes del colegio, estas tierras eran de Don Fortunato Cichero, que hacía un champagne llamado “Regina” en honor a su esposa. El colegio fue comprando el terreno en seis etapas, entre 1898 y 1995. Guido fue una calle de tierra hasta mediados de los 80.",
 bullets:[["Seis compras de tierra","1898 la Quinta Rooke, 1917 y 1922 tierras de Cichero, 1935 Brougham, 1943 Massa y 1995 el Sanford y San José. Hoy el campus tiene 22,35 hectáreas."],
  ["Un colegio que se autoabastecía","Molinos para sacar agua de los pozos, chanchos en “el bajo” (famosos por su jamón), unas 30 ovejas que cortaban el pasto y unos 200 eucaliptos plantados durante la Primera Guerra."],
  ["Los portones del OG Club","En el Founders’ Day de 1966 se inauguraron portones nuevos sobre Guido, donados por los ex alumnos."]],
 timeline:[[1898,"Abre el colegio: 8 alumnos el primer mes"],[1900,"Primera compra: la Quinta Rooke"],[1966,"Portones donados por el OG Club"],[1995,"Se suman el Sanford y San José"]],
 fact:"Faltando poco para abrir había 6 inscriptos de los 20 necesarios. Los 19 fundadores decidieron abrir igual, y el Canon Stevenson trabajó sin sueldo."},

{id:"capilla", n:"25", name:"La Capilla", x:1326, y:225, year:1914, mins:8, sec:ALL,
 lens:{adm:3,edi:3,leg:3,ley:2,dep:0}, photos:[["assets/fotos/capilla-d1.webp","La capilla y su torre del reloj, con los jacarandás en flor"],["assets/fotos/capilla-d2.webp","El vitral del Buen Pastor sobre el altar, dedicado en 1907"],["assets/fotos/capilla-d4.webp","El reloj de la torre entre jacarandás"],["assets/fotos/capilla-d3.webp","El altar y el retablo en una postal antigua"],["assets/fotos/capilla-b28.webp","La Capilla"],["assets/fotos/capilla-1.webp","La Capilla y su torre del reloj entre jacarandás"],["assets/libro/capilla-1.jpg","El coro de la capilla en 1946, frente a la capilla"],["assets/libro/capilla-2.jpg","Procesión de la capilla en los años 40, con la torre del reloj"],["assets/libro/capilla-3.jpg","Todo el colegio en la puerta de la capilla, tras su dedicación en 1914"]],
 kicker:"1914 · El corazón del colegio",
 intro:"Se pagó entera con donaciones y se inauguró el día de San Jorge de 1914, bajo la lluvia. El Canon Stevenson la llamaba “the heart of St George’s”.",
 more:"Es gótico inglés temprano, obra de Chambers & Thomas, y desde 2005 es patrimonio histórico de Quilmes. Hoy es ecuménica: hay servicios todos los meses y es un espacio de calma y reflexión, donde todavía se casan exalumnos y se bautizan sus hijos.",
 bullets:[["Buscá la piedra fundacional","Se colocó en el Founders’ Day de 1913. Está en la esquina noreste de la pared exterior, con una cruz y las letras AMDG (en latín, Ad Maiorem Dei Gloriam: “a la mayor gloria de Dios”). Debajo hay un cilindro con los diarios de ese día, The Georgian y el prospecto del colegio."],
  ["La cápsula del tiempo","En 2014, por los 100 años, se enterró en el jardín de enfrente un maletín con 36 objetos de la vida escolar. Se va a abrir en el Founders’ Day de 2114."],
  ["Firmas en la torre","En los años 40 y 50, los alumnos tallaron sus nombres con la fecha en la torre del reloj y en la pared que da a Guido. Todavía se ven. La torre la pagaron los hermanos Agar."],
  ["Los vitrales","Vitrales ingleses de 1931-32 con la vida de Cristo. En la pared oeste, St Peter, St Paul y St George. Los del Buen Pastor recuerdan a Cutts y a Farran, dos de los fundadores."],
  ["El órgano","Hele & Co. de Plymouth, donado por Joseph Drysdale. Freddy Pratt (OG 1955) lo reconstruyó en 2006-07."]],
 timeline:[[1913,"Piedra fundacional"],[1914,"Inauguración, el día de San Jorge"],[1922,"Retablo de mármol en memoria de Philip Stevenson"],[1926,"Primer casamiento"],[1948,"Placa de los 19 fundadores, pared sur"],[1966,"Primer Founders’ Day ecuménico"],[2005,"Patrimonio histórico de Quilmes"],[2014,"Centenario y cápsula del tiempo"]],
 quote:["When you go home, tell them of us and say for your tomorrow, we gave our today.","Placa de los ex alumnos caídos en las guerras mundiales"],
 legend:["El hombre que no murió","En la placa de la Primera Guerra figura Harry D’Abbadie D’Arrast (columna derecha mirando al altar, segundo de la lista). Pero el que murió fue su hermano Antoine. Harry vivió hasta 1968, fue asistente de Chaplin y dirigió películas en Hollywood."],
 fact:"Tenía lugar para 156 personas y en 1936 ya eran 220. La ampliación a 400 se frenó por la guerra y nunca se hizo."},

{id:"boarding", n:"14", name:"Boarding House", x:631, y:338, year:1929, mins:6, sec:["boarding","prep","college"],
 lens:{adm:3,edi:3,leg:2,ley:3,dep:0}, photos:[["assets/fotos/boarding-b2.webp","El Boarding House y su torre del reloj"],["assets/fotos/boarding-b18.webp","El Boarding House desde la cancha"],["assets/fotos/boarding-1.webp","Vista aérea del Boarding House y su jardín"],["assets/libro/boarding-1.jpg","La biblioteca del Prep de 1929 (hoy Boarding House) en los años 40"],["assets/libro/boarding-2.jpg","Docentes y alumnos del Prep a comienzos de los 70, frente al edificio"],["assets/fotos/boarding-d1.webp","El Mixed Common Room del Boarding, con pool y ping-pong"],["assets/fotos/boarding-d2.webp","Un dormitorio de las chicas en el Boarding"],["assets/fotos/boarding-d3.webp","La entrada al Girls Common Room"]],
 kicker:"1929 · Boarding House · El viejo Prep",
 intro:"Se construyó en 1929 como Prep School, sobre lo que era un viñedo. Hoy es el Boarding House, una de las tradiciones de internado más antiguas de Argentina: alumnos residentes, chicos y chicas, junto a los de jornada completa.",
 more:"Lo financió William Haxell, tesorero del colegio. Entre 2016 y 2019 se renovó por completo conservando las fachadas: en 2018 abrió la sección de varones y en 2019 la de mujeres. Hoy también hay flexi-boarding: se puede dormir en el colegio solo algunas noches, de lunes a viernes. Creció después del Covid.",
 bullets:[["Vivir en comunidad","“The heart of the matter is living in a community; and it is the two hundred and forty days spent away from home that does the trick.” (George Cordon)"],
  ["Cómo llegaban los pupilos","Los chicos chilenos cruzaban los Andes en mula. Los de la Patagonia llegaban en barco y, desde 1940, en un Junkers 52: 12 horas y 7 escalas."],
  ["El barco de la entrada","El gran barco a escala de la entrada del boarding lo donó en 1907 la familia Davenport, una de las fundadoras."]],
 timeline:[[1929,"Abre como Prep School"],[1938,"Dormitorio Stevenson"],[1976,"Llegan las chicas pupilas"],[2016,"Empieza la renovación"],[2019,"Boarding mixto completo"]],
 quote:["It’s part of the St George’s DNA, something that cannot be taken away.","Stanley Nash, OG 2008"],
 legend:["El fantasma de Haxell","Es el más visto del colegio, en el segundo piso, cerca de la escalera. Sillas que se mueven, libros que se caen. Roberto Prata, entonces profesor y hoy principal de las dos sedes y headmaster interino de Quilmes, vio una figura de galera y capa y se mudó al día siguiente. El nombre viene del busto de Haxell en el descanso de la escalera, que los pupilos de los 80 daban vuelta contra la pared para culpar al fantasma. Haxell, en realidad, murió en su casa de Belgrano en 1932."]},

{id:"prep", n:"02", name:"Prep School", x:559, y:648, year:1945, mins:5, sec:["prep"],
 lens:{adm:3,edi:2,leg:1,ley:0,dep:0}, photos:[["assets/fotos/prep-b14.webp","La Prep School"],["assets/fotos/prep-b12.webp","La Prep School desde el parque"],["assets/fotos/prep-1.webp","Edificio de ladrillo de la Prep School"],["assets/libro/prep-1.jpg","Nota de diario sobre la inauguración de la Junior School, hoy Prep, 1945"]],
 kicker:"1945 · Field House · Prep School",
 intro:"Desde 2016, todo el Prep vive acá. El edificio nació en 1945 como Junior School, una residencia para chicos de 11 a 13 años.",
 more:"En 1960 pasó a llamarse Field House, con los dormitorios de Lockwood y Cutts. Para hacerle lugar, en los años 30 y 40 los “Pioneers”, alumnos voluntarios, talaron un huerto. En 2012 se sumó la extensión Peggy Robertson.",
 bullets:[["Las Houses del Prep","Haxell y Roberts (desde 1928), Stevenson (1938) y Jackson (2001)."],
  ["Lejos, a propósito","El Prep se ubicó lejos del College para que una epidemia en una parte del colegio no pasara a la otra."]],
 timeline:[[1945,"Junior School"],[1960,"Field House"],[2003,"Infant School (P1 y P2)"],[2012,"Extensión Peggy Robertson"],[2016,"Todo el Prep en un solo lugar"]]},

{id:"schoolhouse", n:"12", name:"School House", x:640, y:770, year:1967, mins:2, sec:["college","boarding","og"],
 lens:{adm:1,edi:2,leg:2,ley:1,dep:1}, photos:[["assets/libro/schoolhouse-1.jpg","School House hacia 1985"]],
 kicker:"1967 · School House",
 intro:"Se inauguró en 1967 como Lockwood House: el plan era hacer cuatro casas separadas para las Houses del College, y la primera iba a ser Lockwood, la House “senior” original.",
 more:"Se pagó en parte con donaciones, y las otras tres casas nunca se hicieron. Ese mismo año se mudaron los chicos de School House, la House que desde 1963 unía a Agar y Farran, y el edificio terminó tomando su nombre. Lo proyectó Arnold Jacobs (OG 1907), el mismo arquitecto de la Junior School (1945) y de los laboratorios de ciencias (1946).",
 bullets:[["Pupilos más chicos", "En 1992 pasó a ser el boarding de los varones más chicos, de todas las Houses."],
  ["Uniformes, música y gimnasio", "En 1998 se abrieron acá la uniform shop (la tienda de uniformes), una sala de aerobics, la sala de música, un gimnasio y las oficinas de Educación Física."],
  ["Un vecino en la terraza", "Juan Salvador, el pingüino que rescató el profesor Michael Thompson, vivía en la terraza de School House."]],
 timeline:[[1961,"Empieza la obra"],[1963,"Agar y Farran se unen en School House"],[1967,"Abre como Lockwood House"],[1992,"Boarding de varones menores"],[1998,"Uniform shop,música y Educación Física"]],
 fact:"Entre School House (1967) y la casa de las chicas pupilas (1988) el colegio no hizo ninguna otra obra grande: había deudas y una inflación muy alta."},

{id:"kinder", n:"01", name:"Kindergarten", x:63, y:523, year:1988, mins:4, sec:["kinder","og"],
 lens:{adm:3,edi:1,leg:1,ley:0,dep:1}, photos:[["assets/fotos/kinder-1.webp","Patio de juegos y edificio del Kindergarten"]],
 kicker:"1988 · Kindergarten",
 intro:"El Kinder está en la punta del campus, con entrada propia por Pringles desde 1990.",
 more:"El edificio nació en 1950 como el pavilion de rugby de los Old Georgians, donde antes había un huerto. En 1988 se convirtió en aulas de Kinder; en 2004 sumó un SUM (salón de usos múltiples) y en 2011 una sala de música y un learning centre (un espacio de apoyo al aprendizaje).",
 bullets:[["Lo más importante se aprende acá","En 2009, durante la gripe H1N1, la directora del Kinder lo resumió así: “the most important things in our lives are learnt in the Kindergarten”."],
  ["Rugby desde chicos","Al lado está la cancha C.5, la de rugby del Kinder."]],
 timeline:[[1950,"Pavilion de rugby de los OGs"],[1988,"Aulas de Kinder"],[1990,"Entrada por Pringles"],[2004,"SUM"],[2011,"Sala de música y learning centre"]]},

{id:"hmhouse", n:"04", name:"Headmaster’s House", x:1475, y:397, year:1902, mins:4, sec:ALL,
 lens:{adm:1,edi:2,leg:3,ley:1,dep:0}, photos:[["assets/fotos/hmhouse-b30.webp","La Headmaster’s House"],["assets/libro/hmhouse-2.jpg","Colville y Jackson en la puerta de la Headmaster's House, 1961"]],
 kicker:"1902 · Headmaster’s House",
 intro:"La casa del Headmaster es de 1902. Durante más de 80 años, el Speech Day de diciembre se hizo al aire libre en sus jardines.",
 more:"La diseñó Walter Bassett Smith, uno de los 19 fundadores, y se amplió en 1906. El primer Speech Day, en 1903, tuvo coro, piano y una comedia en un acto.",
 bullets:[["Invitados ilustres","El explorador Sir Ernest Shackleton fue el invitado del Speech Day de 1917."],
  ["Premios desde Inglaterra","Los premios eran libros encuadernados en cuero con letras doradas, traídos de Inglaterra hasta los años 50."],
  ["Hoy","Desde 1998, el Speech Day se hace en el Centenary Theatre."]],
 timeline:[[1902,"Se construye la casa"],[1903,"Primer Speech Day"],[1906,"Ampliación"],[1926,"Macbeth (y un murciélago)"],[1998,"El Speech Day se muda al teatro"]]},

{id:"sanatorio", n:"22", name:"Sanatorium", x:1242, y:294, year:1910, mins:4, sec:ALL,
 lens:{adm:1,edi:2,leg:2,ley:1,dep:0}, photos:[["assets/fotos/sanatorio-b27.webp","El Sanatorium"]],
 kicker:"1910 · Sanatorium",
 intro:"Uno de los primeros edificios del campus, y todavía en uso. Abrió en marzo de 1910, después de un brote de difteria, con dos salas para atender dos enfermedades a la vez.",
 more:"Stevenson lo ubicó “within easy reach of the school, and yet quite far enough away”. En 1920 sumó dos salas grandes, y en 1963 parte se convirtió en la oficina del Bursar. Hoy el San (así se le dice al sanatorio, la enfermería del colegio) se ocupa de medicina deportiva, nutrición y prevención para cerca de 900 alumnos.",
 bullets:[["Cuatro médicos en 113 años","Entre 1909 y 2022 el colegio tuvo 17 Headmasters y solo 4 médicos. El primero, el Dr Pennington, subía al colegio a caballo."],
  ["El Dr Gwozdz","De chico se escondió con su madre en un altillo en Polonia para evitar la deportación a Siberia. Fue alumno, médico del colegio con diez Headmasters, padre y abuelo."],
  ["Hospital en la pandemia","En 2020 se armó un hospital temporario en el gimnasio San José, dentro del campus, que funcionó como vacunatorio hasta mayo de 2022."],
  ["El dentista en casa","En 1939, el dentista instaló su sillón en el San para que nadie tuviera que ir al centro."]],
 timeline:[[1909,"Primer médico oficial"],[1910,"Abre el San"],[1920,"Dos salas nuevas"],[1963,"Consultorio y oficina del Bursar"],[2022,"Refacción"]],
 quote:["I know of no other school in the Republic where position is so ideal.","Canon Stevenson, Speech Day 1930"],
 fact:"The Georgian de 1911 contaba que el Dr Pennington visitaba el colegio una vez por semana, aunque no hubiera enfermos, “and has a cigarette with the Headmaster”."},

{id:"pavilion", n:"20", name:"Pavilion", x:1184, y:346, year:1911, mins:3, sec:["college"],
 lens:{adm:2,edi:3,leg:2,ley:2,dep:1}, photos:[["assets/fotos/pavilion-b24.webp","El Pavilion"],["assets/fotos/pavilion-b21.webp","El Pavilion entre los árboles"],["assets/fotos/pavilion-1.webp","El Pavilion de madera entre los árboles"]],
 kicker:"1911 · Pavilion",
 intro:"El Pavilion se hizo en 1911 con donaciones, para celebrar la coronación de Jorge V. Con los años fue depósito, vestuario y, desde 1991, centro social.",
 more:"En los años 50 era depósito y vestuario; en 1991 se refaccionó como centro social. Stevenson ya había planificado, años antes, el gimnasio que quedó pegado al pavilion.",
 timeline:[[1911,"Pavilion, por la coronación de Jorge V"],[1991,"Centro social"]],
 legend:["El Mate Club","En los años 10, un grupo de alumnos tenía un escondite secreto debajo del Pavilion: se entraba en cuatro patas por un túnel, y adentro había yerba, azúcar, cerveza y un primus, un calentadorcito a kerosén para el agua. Lo descubrió el profesor de gimnasia, Aimé Tschiffely."]},

{id:"labs", n:"21", name:"Laboratorios de ciencias", x:1126, y:245, year:1946, mins:3, sec:["college"],
 lens:{adm:2,edi:3,leg:1,ley:0,dep:0}, photos:[["assets/fotos/labs-b20.webp","El edificio de Ciencias"]],
 kicker:"1946 · Science block",
 intro:"En 1946 se levantaron los laboratorios de ciencias, donde estaban las primeras canchas de tenis del colegio, de 1901.",
 more:"El bloque de ciencias lo financió en gran parte el Great Southern Railway y se renovó en 1993, 1995 y 2007.",
 bullets:[["Ciencias desde temprano","Desde 1915 se enseñaba ciencia agrícola, con laboratorio desde 1919 y cultivos experimentales."],
  ["Tenis desde 1901","Las primeras canchas del colegio estaban donde hoy están los laboratorios."]],
 timeline:[[1901,"Canchas de tenis"],[1946,"Laboratorios de ciencias"],[1993,"Laboratorios renovados"],[2007,"Laboratorios nuevos"]]},

{id:"biblioteca", n:"19", name:"Library y Museo", x:1165, y:420, year:1920, mins:6, sec:ALL,
 lens:{adm:2,edi:3,leg:3,ley:2,dep:1}, photos:[["assets/fotos/biblioteca-b26.webp","Library y Museo"],["assets/fotos/biblioteca-1.webp","Mostrador y salas de la Jackson Library"],["assets/fotos/biblioteca-2.webp","Libros antiguos de la colección histórica"],["assets/libro/biblioteca-2.jpg","El altar portátil de Frank Gwozdz (1955) para misas en el gimnasio, hoy biblioteca"]],
 kicker:"1920 · Library · Museum",
 intro:"Nació en 1920 como Peace Memorial Gymnasium, en homenaje al esfuerzo británico en la Primera Guerra. Hoy es la Jackson Library y, en el primer piso, el museo del colegio.",
 more:"Fue gimnasio, ring de boxeo, cancha de básquet, capilla católica de los domingos y comedor después del Gran Incendio de 1959. La biblioteca llegó en 1979 y el museo en 2015, a partir del archivo que armó Rick Baylis a fines de los 70.",
 timeline:[[1920,"Peace Memorial Gymnasium"],[1959,"Comedor de emergencia tras el incendio"],[1979,"Jackson Library"],[2015,"Museo del colegio"]],
 legend:["La carta de Darwin","En 1987, la bibliotecaria Nora Luaces encontró una carta de Charles Darwin de 1882 dentro de un libro donado por la familia Leng. Cambridge confirmó que es auténtica. Hoy está en el museo."]},

{id:"maths", n:"08", name:"College Maths", x:1317, y:384, year:1928, mins:3, sec:["college"],
 lens:{adm:1,edi:2,leg:1,ley:3,dep:0}, photos:[["assets/fotos/maths-b32.webp","College Maths"],["assets/fotos/maths-1.webp","Fachada de ladrillo del Maths Block"],["assets/fotos/maths-d1.webp","El edificio en sus comienzos: biblioteca, sala de lectura y sala de arte"]],
 kicker:"1928 · College Maths Department",
 intro:"Hoy son las aulas de Matemática. El edificio se levantó en 1927-28 sobre la pileta original del colegio, que sigue ahí abajo, convertida en depósito.",
 more:"Se pensó como biblioteca, museo de historia natural y sala de arte. Alojó al Prep hasta agosto de 1929 y tuvo arriba el dormitorio Gibson. Fue dormitorio de chicas desde 1975 y aulas de Matemática desde 1989.",
 timeline:[[1928,"Se construye sobre la pileta vieja"],[1975,"Dormitorio de chicas"],[1989,"Aulas de Matemática"]],
 legend:["El fantasma de la pileta","La leyenda dice que un alumno murió en la pileta vieja y que por eso la cerraron. No hay ningún registro: el cambio de pileta estaba planeado desde 1924. Aun así, en los 90 unos mozos de un evento dijeron haberlo visto y se fueron del colegio."]},

{id:"houses", n:"24", name:"Las Houses", x:1356, y:337, year:1917, mins:5, sec:["college","prep","boarding"],
 lens:{adm:3,edi:2,leg:3,ley:0,dep:1}, photos:[["assets/fotos/houses-b29.webp","Arte arriba y oficinas de las Houses abajo"],["assets/fotos/houses-b33.webp","El otro lado: Arte arriba y Lecture Theatre abajo"],[PH.houses,"Los escudos de las Houses"],["assets/libro/houses-1.jpg","El equipo de cinchada de Lockwood con Martin Garvie, 1976"]],
 kicker:"1917 · House offices",
 intro:"Acá están las oficinas de las Houses, en el lugar del viejo School House: una ampliación de la casa original de la Quinta Rooke, donde arrancó el colegio en 1898. El Gran Incendio de 1959 lo destruyó; solo se salvó el ala de 1917, el dormitorio Agar.",
 more:"De los dormitorios con nombres de fundadores salieron las cuatro Houses del College. El sistema formal arrancó en agosto de 1923: Lockwood, Farran, Agar y Cutts, cada una con dos dormitorios y su propia mesa en el comedor. St George’s North usa las mismas Houses desde 1991.",
 bullets:[["Cutts","Charles Cutts, gerente del British Bank y primer Chairman del colegio (1898-1908)."],
  ["Farran","Richard Farran, tesorero y secretario del primer Board en los años más difíciles."],
  ["Lockwood","Charles Lockwood, fundador y Chairman (1909-1916). Armó la figura legal sin fines de lucro con la que el colegio funciona hoy."],
  ["Agar","William y James Agar, grandes benefactores: pagaron la torre del reloj, el Pavilion y el gimnasio."]],
 timeline:[[1898,"Casa de la Quinta Rooke"],[1917,"Dormitorio Agar"],[1923,"Nacen las cuatro Houses"],[1924,"Primer Sports Day por Houses"],[1989,"Sala de computación"]],
 fact:"En el primer Sports Day por Houses, en 1924, ganó Farran con 51 puntos. Agar sacó 33, Cutts 30 y Lockwood 18."},

{id:"teatro", n:"23", name:"Centenary Theatre", x:1244, y:436, year:1998, mins:4, sec:ALL,
 lens:{adm:3,edi:2,leg:2,ley:2,dep:0}, photos:[["assets/fotos/teatro-b25.webp","El Centenary Theatre"],["assets/fotos/teatro-b23.webp","Llegada al Centenary Theatre"],["assets/libro/teatro-1.jpg","El Centenary Theatre en construcción, 1996"]],
 kicker:"1998 · Centenary Hall",
 intro:"El Centenary Theatre se inauguró en 1998, por los 100 años del colegio, y desde entonces acá se hace el Speech Day. Pero este rincón tiene casi un siglo de historia anterior.",
 more:"Hasta 1916 estaban acá las caballerizas del colegio, que después se convirtieron en la sala de los prefectos, los alumnos mayores con tareas de orden y disciplina. Alrededor fueron apareciendo el lavadero del colegio, talleres, oficinas del Colegio Nacional y el famoso Tuck Shop, el kiosco del colegio, que antes había sido la sala de los Scouts. En 1938 llegó la “cabaña antártica” (Antarctic hut), un aula prefabricada de madera traída de Oates College, que también fue el aula de Geografía. Todo se demolió en 1995 para levantar el teatro. En el centenario, el servicio de la capilla se transmitió por circuito cerrado al teatro para los cientos que no entraban.",
 timeline:[[1916,"Las caballerizas pasan a ser la sala de prefectos"],[1938,"Llega la “Antarctic hut”"],[1995,"Se demuele todo para el teatro"],[1998,"Centenary Theatre"]],
 legend:["St George’s y la Antártida","Las aulas de madera que había acá venían de Oates College, que cerró en 1938. Llevaban una placa por el capitán Lawrence Oates, el de la expedición de Scott al Polo Sur: “I am just going outside and may be some time” (“Voy a salir un momento y puede que tarde un rato”). La placa hoy está en el museo. Lo de que las trajo Shackleton es un mito, aunque él sí estuvo en el Speech Day de 1917."]},

{id:"pileta", n:"18", name:"Heated Swimming Pool", x:1161, y:478, year:1928, mins:3, sec:ALL,
 lens:{adm:2,edi:2,leg:1,ley:2,dep:3}, photos:[["assets/fotos/pileta-1.webp","La pileta climatizada, bajo su cubierta"],["assets/fotos/pileta-2.webp","Clase de natación en la pileta climatizada"]],
 kicker:"1928 · Heated Swimming Pool",
 intro:"El colegio tuvo cuatro piletas. Esta es de 1928, y desde 2019 está techada para nadar todo el año.",
 more:"La original (1901) quedó debajo del edificio de Matemática. La del Prep funcionó de 1939 a 2000, y la del Sanford se sumó en 1996. En 1905 había competencias de “Diving for Plates” y en 1908, una carrera de dos largos… vestidos.",
 bullets:[["Récords","Las tablas de récords de natación cuelgan en el comedor, en yardas (la medida inglesa, algo menos de un metro) y en metros."],
  ["Campeonas","Las chicas ganaron el intercolegial de natación de 1980 a 1982."]],
 timeline:[[1901,"Primera pileta"],[1928,"Pileta nueva"],[1996,"Pileta del Sanford"],[2019,"Techada y climatizada"]],
 legend:["Juan Salvador, el pingüino","Michael Thompson, profesor desde 1976, rescató un pingüino empetrolado en Punta del Este. Vivió en la terraza de School House, nadaba en la pileta y miraba los partidos de rugby. Su historia es el libro The Penguin Lessons (2015)."]},

{id:"comedor", n:"13", name:"Dining Room", x:659, y:452, year:1960, mins:3, sec:ALL,
 lens:{adm:1,edi:2,leg:2,ley:2,dep:1}, photos:[["assets/fotos/comedor-b6.webp","El comedor"],["assets/fotos/comedor-b9.webp","El comedor desde la calle interna"],["assets/libro/comedor-1.jpg","La casa original de la Quinta Rooke, donde arrancó el colegio en 1898"],["assets/libro/comedor-3.jpg","Speech Day de 1964 en el comedor"],["assets/libro/comedor-2.jpg","Lo que quedó del viejo School House tras el incendio de 1959"]],
 kicker:"1960 · Dining Room",
 intro:"El comedor se inauguró en diciembre de 1960: en pleno Speech Day, el Headmaster Jackson invitó al público a cruzar las canchas para estrenarlo.",
 more:"Hasta 1987 tuvo una High Table, una tarima para el Headmaster, el staff senior y el School Captain. En las paredes cuelgan las tablas de récords de atletismo, divididas antes y después de 1996.",
 timeline:[[1960,"Se inaugura en Speech Day"],[1987,"Se saca la High Table"],[1998,"Ampliación"]],
 legend:["La bandera del Almirante Brown","Una bandera de seda de la guerra con Brasil (1826-28), donada en 1900 por descendientes, colgó casi 30 años en el comedor del colegio. En 1929 se prestó al Museo de Luján, y así se salvó del incendio de 1959."]},

{id:"collegehoy", n:"11", name:"College", x:1290, y:385, year:1928, mins:3, sec:["college"],
 lens:{adm:3,edi:1,leg:2,ley:0,dep:0}, photos:[],
 kicker:"College · Senior Management",
 intro:"Acá están las oficinas de Senior Management, el equipo que dirige el College: el secundario del colegio, de C1 a C6.",
 more:"Entre 2008 y 2015, los alumnos de último año con diploma IB pasaron del 38% al 85%. Los primeros exámenes internacionales del país se tomaron en este colegio: Oxford Local, en 1902.",
 bullets:[["Dux Board","Desde 2009 honra al alumno con el mejor rendimiento académico de cada promoción."]],
 timeline:[[1902,"Primeros exámenes de Oxford"],[2009,"Dux Board"],[2015,"85% con diploma IB"]],
 quote:["What a boy IS is vastly more important than what he KNOWS.","Canon Stevenson, 1914"]},

{id:"college", n:"06", name:"Primeras aulas", x:1368, y:440, year:1919, mins:2, sec:["college"],
 lens:{adm:1,edi:3,leg:2,ley:0,dep:0}, photos:[["assets/fotos/college-b36.webp","El bloque de Inglés del College"],["assets/fotos/college-1.webp","Aulas del College, bloque de Inglés y Castellano"],["assets/libro/college-2.jpg","La primera promoción del Colegio Nacional, 1944, junto a la capilla"]],
 kicker:"1919 · Las primeras aulas del College",
 intro:"Acá se construyeron las primeras ocho aulas del College, en 1919, con un laboratorio y un aula de demostraciones. Hoy es el bloque de Inglés y Castellano.",
 more:"Las proyectó el estudio Chambers & Thomas, el mismo del Pavilion (1911) y de la Capilla (1914).",
 timeline:[[1919,"Ocho aulas y laboratorio"]]},

{id:"humanities", n:"07", name:"Humanities Block", x:1311, y:447, year:1994, mins:3, sec:["college"],
 lens:{adm:2,edi:2,leg:1,ley:0,dep:0}, photos:[["assets/libro/humanities-1.jpg","El Humanities Block en construcción, 1994"]],
 kicker:"1994 · College · Humanities Block",
 intro:"El Humanities Block se construyó en 1994, con seis aulas financiadas con donaciones. Cada aula lleva el nombre de un ex alumno destacado.",
 more:"Es la parte más nueva de las aulas del College, al lado de las primeras ocho, de 1919.",
 bullets:[["Aulas con nombre","Harold Duggan, Francisco Soldati, Roberto Kirk, Lucio García del Solar, Arturo Goodliffe y Raúl Gómez Alzaga."]],
 timeline:[[1994,"Humanities Block, seis aulas"]]},

{id:"admisiones", n:"03", name:"Admisiones", x:627, y:562, year:1937, mins:3, sec:ALL,
 lens:{adm:3,edi:1,leg:2,ley:0,dep:0}, photos:[["assets/fotos/admisiones-b11.webp","Jackson House: oficinas del Headmaster y de Admisiones"],["assets/fotos/admisiones-b10.webp","Jackson House"],["assets/fotos/admisiones-1.webp","La Central Office"]],
 kicker:"1937 · Headmaster · Admissions Office",
 intro:"Acá funcionan hoy las oficinas de Admisiones y del Headmaster. La casa se hizo en 1937 para el capellán y, entre 1982 y 1994, fue la oficina del Bachillerato Internacional para toda América Latina.",
 more:"Peter Stoyle, primer director regional del IB para América Latina, vivió y trabajó acá, y en 1989 el IB pagó la ampliación. Desde 2016 es la oficina del Headmaster y de Development & Communications, el área de comunicación y relación con la comunidad.",
 timeline:[[1937,"Casa del capellán"],[1982,"Oficina regional del IB"],[1989,"Ampliación"],[2016,"Headmaster y Admisiones"]],
 fact:"El artículo 1 de la constitución de 1898 dice que el colegio se fundó para chicos “in the Argentine and neighbouring Republics”: desde el primer día, pensado para todo el país y la región.",
 cta:true},

{id:"sanjose", n:"30", name:"Gimnasio San José", x:1209, y:557, year:1995, mins:3, sec:ALL,
 lens:{adm:2,edi:2,leg:1,ley:0,dep:2}, photos:[["assets/fotos/sanjose-b41.webp","El Gimnasio San José"],["assets/fotos/sanjose-b40.webp","Adentro del Gimnasio San José"]],
 kicker:"1995 · San José",
 intro:"El gimnasio San José llegó con la compra de 1995, la última del campus. En 2020 se convirtió en hospital temporario para la comunidad de Quilmes, y funcionó como vacunatorio hasta mayo de 2022.",
 more:"Con el Sanford (1996), el colegio sumó gimnasio, pileta y clubhouse, y mudó la administración.",
 timeline:[[1995,"Compra del San José"],[1996,"Compra del Sanford"],[2020,"Hospital temporario"],[2022,"Fin del vacunatorio"]]},

{id:"admin", n:"09", name:"Administración", x:1223, y:622, year:1996, mins:2, sec:ALL,
 lens:{adm:1,edi:1,leg:0,ley:0,dep:0}, photos:[],
 kicker:"1996 · Administración",
 intro:"Las oficinas de la administración del colegio, pegadas al Gimnasio San José. Se mudaron acá en 1996, cuando el colegio compró el Sanford Club.",
 more:"Antes, desde 1979, la administración funcionaba arriba de la Jackson Library.",
 timeline:[[1979,"Administración arriba de la Jackson Library"],[1996,"Se muda al Sanford"]]},

{id:"sanford", n:"17", name:"Sanford", x:1300, y:580, year:1996, mins:3, sec:ALL,
 lens:{adm:1,edi:1,leg:0,ley:1,dep:2}, photos:[["assets/fotos/pileta-3.webp","La Sanford Pool, la pileta descubierta, en el Swimming Gala, el torneo de natación del colegio"],["assets/fotos/pileta-4.webp","Largada en la Sanford Pool"],["assets/fotos/sanford-d1.webp","Un salto en una competencia de natación, hacia 1950"]],
 kicker:"1996 · Sanford Pool y quincho",
 intro:"La Sanford Pool, la pileta descubierta, y al lado el quincho del Sanford. Llegaron en 1996, cuando el colegio compró el Sanford Club: gimnasio, pileta y clubhouse.",
 more:"El nombre viene de Charles Sanford, director de la Anglo-Argentine Tramway Co.: así se conocía la quinta vecina, que la compañía compró en 1917 como colonia de vacaciones para los hijos de sus empleados.",
 timeline:[[1917,"La Tramway compra la quinta vecina"],[1996,"El colegio compra el Sanford Club"]]},

{id:"rugby", n:"C", name:"Canchas de rugby", x:817, y:361, year:1922, mins:4, sec:["college","prep","og"],
 lens:{adm:2,edi:0,leg:2,ley:0,dep:3}, photos:[["assets/fotos/rugby-b15.webp","Las canchas"],["assets/fotos/rugby-1.webp","Haches de rugby en la cancha"]],
 kicker:"1922 · Rugby",
 intro:"El rugby llegó en 1922 y en 1927 ya era el deporte oficial de invierno. El primer partido fue contra los Old Georgians, en 1923: ganaron los OGs 34 a 3.",
 more:"En 1932 se ganaron 18 de 19 partidos. En 1944 se ganó el Torneo Intercolegial y el Presidente de la Nación entregó la copa en River. En 1988, en el primer partido contra un equipo inglés desde Malvinas, se le ganó a Cheltenham College 11 a 6.",
 bullets:[["Giras","Desde 1978: 8 giras al Reino Unido, 4 a Sudáfrica y 6 a Nueva Zelanda y Australia."],
  ["Field Day y la Chaco Cup","Desde 1958, alumnos contra OGs el día de San Jorge. Se juega por la Chaco Cup: según la leyenda, un cuerno que E. Kember le arrancó a una vaca salvaje en el Chaco."],
  ["Oro olímpico","John Miles (OG 1908) ganó la medalla de oro en polo con Argentina en París 1924."]],
 timeline:[[1922,"Llega el rugby"],[1923,"Primer partido, contra los OGs"],[1944,"Campeones intercolegiales"],[1958,"Primer Field Day"],[1988,"Cheltenham College, 11 a 6"]],
 quote:["Teach me to win if I may; if I may not win, then above all teach me to be a good loser.","El lema deportivo de Stevenson"]},

{id:"hockey", n:"A", name:"Canchas de hockey", x:382, y:282, year:1975, mins:3, sec:["college","prep","og"],
 lens:{adm:2,edi:0,leg:2,ley:0,dep:3}, photos:[["assets/fotos/hockey-1.webp","Cancha de hockey de césped sintético"]],
 kicker:"1975 · Hockey",
 intro:"Las chicas llegaron al colegio en 1975 y con ellas el hockey. Al principio perdían por goleada; en 1977 ya jugaban una final.",
 more:"En 1978 hicieron la primera gira, a Chile, y en 1990 la primera intercontinental, al Reino Unido. En el centenario de 1998 ganaron 8 de 8 partidos en Inglaterra. La cancha sintética llegó en 2014 y las luces en 2019.",
 timeline:[[1975,"Llegan las chicas"],[1978,"Primera gira"],[1998,"8 de 8 en el Reino Unido"],[2014,"Cancha sintética"],[2019,"Luces"]],
 fact:"En 1998, el 80% de las chicas del colegio jugaba al hockey."},

{id:"hockeypav", n:"H", name:"Hockey Pavilion", x:573, y:456, year:1938, mins:3, sec:["college","prep","og"],
 lens:{adm:2,edi:2,leg:3,ley:1,dep:3}, photos:[["assets/fotos/hockeypav-1.webp","El Hockey Pavilion, renovado en 2022"],["assets/fotos/hockeypav-2.webp","El pavilion y su patio, frente a las canchas"],["assets/fotos/hockeypav-3.webp","La galería del pavilion, junto a la palmera"]],
 kicker:"1938 · Hockey Pavilion",
 intro:"Este edificio tuvo cuatro vidas. Nació en 1938 como el sanatorio propio del Prep y desde 2022 es el pavilion del hockey, frente a las canchas donde juegan las chicas desde 1975.",
 more:"Lo construyó el Prep de Mr Rattray, que en esos años era casi un colegio aparte: tenía su propio Headmaster, su Speech Day y hasta su Founders’ Day, el 10 de agosto. Ese mismo 1938 se sumó un dormitorio de 27 camas que dio origen a Stevenson, la tercera House del Prep.\n\nCuando el Prep dejó de necesitar enfermería propia, el edificio fue sala de hobbies (1951) y, desde mediados de los 50, casa de docentes. La refacción de 2022 lo convirtió en el punto de encuentro del hockey, con galería y vista a las canchas.",
 bullets:[["Un Prep con vida propia","En los años 30 el Prep tenía Headmaster, staff y Speech Day propios, y celebró su propio Founders’ Day el 10 de agosto hasta 1937."],
  ["1938, un gran año","Además del sanatorio, el Prep estrenó un dormitorio de 27 camas, casi duplicó su comedor y le sumó un escenario. En 1939 llegó su pileta, pagada toda con donaciones."],
  ["Las chicas, desde 1975","Las chicas llegaron en 1975 y con ellas el hockey. La cancha sintética llegó en 2014, las luces en 2019 y el pavilion en 2022."]],
 timeline:[[1938,"Sanatorio del Prep"],[1951,"Sala de hobbies"],[1955,"Casa de docentes"],[2022,"Hockey Pavilion"]],
 fact:"Mr Rattray, el Headmaster del Prep que lo hizo construir, detestaba el jazz y a H.G. Wells. Al volver a Inglaterra se hizo vicario (cura de una parroquia)."},

{id:"cricket", n:"10", name:"Cricket Pavilion", x:175, y:786, year:1898, mins:3, sec:["college","og"],
 lens:{adm:1,edi:1,leg:2,ley:1,dep:3}, photos:[[PH.cricket,"Cricket"],["assets/libro/cricket-1.jpg","Equipo de cricket del colegio en 1929"],["assets/libro/cricket-2.jpg","Canon Stevenson con un equipo de cricket hacia 1917"],["assets/fotos/cricket-d1.webp","El Steeplechase de 1967: troncos, barro y público"],["assets/fotos/cricket-n1.webp","El pabellón nuevo: planta baja vidriada, terraza con baranda, escalera de acero y el anexo"],["assets/fotos/cricket-n2.webp","The Georgian Cricket Pavilion, el nombre del pabellón grabado en el vidrio"]],
 kicker:"Desde 1898 · Cricket",
 intro:"El cricket se juega desde el primer año del colegio. El propio Canon Stevenson, fundador del Quilmes Cricket Club en 1897, seguía bateando pasados los 50.",
 more:"En 1919, Stevenson tuvo el segundo mejor promedio de bateo del equipo. Desde 1903 se juega cricket en el Founders’ Day.",
 bullets:[["Steeplechase","Desde 1937, la carrera más esperada: 1,5 millas (unos 2,4 km), saltos y mucho barro. Un Headmaster la largaba vestido de gaucho; otro la recorría a caballo con su blazer de remo de Cambridge."]],
 timeline:[[1897,"Stevenson funda el Quilmes Cricket Club"],[1903,"Cricket en Founders’ Day"],[1937,"Primera Steeplechase"]],
 fact:"En 1921, en pleno Sports Day, aterrizó en la cancha un biplano piloteado por el pariente de dos alumnos. Al despegar chocó contra el alambrado. Nadie salió herido."},

{id:"guesthouse", n:"26", name:"Guest House", x:1487, y:246, year:1988, mins:2, sec:["boarding"],
 lens:{adm:1,edi:2,leg:1,ley:2,dep:1}, photos:[["assets/fotos/guesthouse-1.webp","Living renovado de la Guest House"],["assets/fotos/guesthouse-2.webp","Exterior de la Guest House entre árboles"]],
 kicker:"1988 · Guest House",
 intro:"Fue la casa de las chicas pupilas desde 1988 hasta 2018. Desde 2019 es la Guest House.",
 more:"En 2012, una parte se convirtió en sala multiuso y después en la sala de música del College.",
 timeline:[[1988,"Casa de chicas pupilas"],[2012,"Sala de música"],[2019,"Guest House"]],
 legend:["El polígono escondido","Debajo hay un polígono de tiro en miniatura de 1942. Hasta 1935, los alumnos podían traer sus propias armas al colegio. El tiro terminó en 2004 y el polígono pasó a ser sala de música."]},

{id:"sixth", n:"05", name:"Sixth Form", x:1425, y:458, year:1918, mins:3, sec:["college"],
 lens:{adm:2,edi:2,leg:2,ley:1,dep:0}, photos:[["assets/fotos/sixth-b37.webp","El antiguo salón de actos, hoy Sixth Form Centre"],["assets/fotos/sixth-b34.webp","La sala de profesores del College"]],
 kicker:"1918 · Sixth Form Centre",
 intro:"Hoy es el Sixth Form Centre y la sala de profesores del College. En 1918 era el salón de actos: conciertos, teatro y, de los años 30 a los 80, el cine de los sábados a la noche.",
 more:"También fue ring de boxeo, aulas y biblioteca. En 2008 se convirtió en el Sixth Form Centre.",
 timeline:[[1918,"Salón de actos"],[1930,"Cine de los sábados"],[2008,"Sixth Form Centre"]],
 fact:"El último sábado de cada mes era Visiting Day: llegaban los autos con hermanos, perro y picnic. A las 6 sonaba una campana, y después, cine."},

{id:"reddragon", n:"D", name:"Red Dragon", x:1805, y:322, year:2026, mins:3, sec:["og"],
 lens:{adm:1,edi:0,leg:1,ley:0,dep:2}, photos:[["assets/fotos/reddragon-1.webp","El Red Dragon iluminado, en su primer año"]],
 kicker:"2026 · Old Georgian Club",
 intro:"El hito más nuevo del campus: en 2026 se inauguró el Red Dragon, el restaurante del Old Georgian Club, junto a las canchas del club.",
 more:"El nombre viene del apodo de los Old Georgians: el Dragón. Es un lugar de encuentro para ex alumnos, familias y equipos después de los partidos.",
 timeline:[[1898,"Se funda el colegio"],[2026,"Se inaugura el Red Dragon"]],
 fact:"El dragón del nombre es el mismo de San Jorge: según Stevenson, el colegio eligió al patrono de Inglaterra, y el dragón representa las tentaciones."}
];
const STORIES = {
  entrada:[["Un error de cifra en un cablegrama","Stevenson llegó a Quilmes en abril de 1895 como capellán de All Saints. Según el obispo Every, por un número mal escrito en un cablegrama (el telegrama que cruzaba el océano por un cable submarino) creía que iba a una parroquia de 2.000 personas y había 200. Buscó en qué usar la energía que le sobraba, y terminó fundando un colegio."],
    ["La inundación de 1940","En 1940 el agua llegó casi a los dos metros en los chiqueros. Un docente anotó: “I had to put four boys in bathing costume to save the pigs”. Cuatro alumnos en traje de baño, rescatando chanchos."]],
  hockeypav:[["Las sillas talladas","En 1931, Mr Rattray copió una idea de Eton, el colegio más famoso de Inglaterra: cada familia donaba una silla con el nombre de su hijo tallado en el respaldo. La primera fue de la familia Eckhard, en 1932; la duodécima y última, en 1940. Casi cien años después siguen en uso, hoy en las oficinas del College."],
    ["Una cena para la House ganadora","En 1930 y 1945, dos familias donaron los escudos que el Prep sigue entregando en el Speech Day. En los 50, los donantes invitaban a cenar a la House ganadora; la de 1957 terminó en una ruidosa cantata, con Mr Burke-Gill al piano."]],
  capilla:[["Ladrones en la capilla","En 1916, dos años después de inaugurada, entraron ladrones por la puerta oeste y se llevaron sotanas y cálices."],
    ["Un himno con música propia","El himno de St George es el número 80 del himnario. Mr Hodgson (1932-48) escribió su propia música. Hasta principios de los 80, a los profesores que volvían a Europa se los despedía cantando “Eternal Father, Strong to Save” (“Padre eterno, poderoso para salvar”), el himno de los marinos ingleses."]],
  boarding:[["Duchas frías, todo el año","Entre 1913 y 1917, según Goodliffe, las duchas eran frías en invierno y en verano. Los domingos, los pupilos salían de paseo vestidos de traje y sombrero de paja, y los chicos del barrio les tiraban piedras."]],
  hmhouse:[["Un murciélago en Macbeth","En 1926 se representó Macbeth completo y, en plena escena de las brujas, apareció un murciélago de verdad."],
    ["Doce taxis","Stevenson nunca aprendió bien castellano. Un día pidió por teléfono un taxi “para las doce” y a la una llegaron doce taxis. La foto colgaba en el comedor del staff."]],
  sanatorio:[["Cuarentena con policía en el portón","En 1909 hubo un brote de difteria con tres casos, y La Plata puso al colegio en cuarentena, con un policía en el portón. Los colchones se “cocinaban” a la mañana y se tendían al sol a la tarde."]],
  houses:[["Operation Night Light","Neville Tate, de la House Cutts (1965-73), dejaba grupos de alumnos de noche en el campo, a 20 km, con una brújula y una linterna. A los 70 años voló en un Cessna del Reino Unido a Australia."]],
  biblioteca:[["Harry Dykes y el incendio","Tras el incendio de 1959, el profesor y árbitro de la AFA Harry Dykes salvó la biblioteca: tiraron los libros por la ventana y él los mudó en un carrito de madera."],
    ["Aimé Tschiffely, jinete de larga distancia","Enseñaba gimnasia y box en este edificio. En 1925 cabalgó de Buenos Aires a Nueva York con los criollos Gato y Mancha: 21.500 km en tres años. Por él, el 20 de septiembre es el Día Nacional del Caballo."]],
  comedor:[["William Proudlock y “The Letter”","Profesor de inglés de 1930 a 1954. En 1911, en Malasia, su esposa mató a un hombre: el caso inspiró a Somerset Maugham para The Letter, que en el cine hizo Bette Davis. Los alumnos le decían “Candado” y “Viejo Mato”."]]
};
const EXTRA = {
  entrada:{
    bullets:[["Por qué “St George”","Stevenson lo explicó así: el colegio quería conservar “the British moral tone and character”, y por eso eligió al santo patrono de Inglaterra. El dragón representa las tentaciones."],
      ["Los primeros alumnos","Ocho el primer mes. John Hopwood fue el primer School Captain, en 1903. De los primeros 150 alumnos, más de 50 eran de la provincia de Buenos Aires, unos 30 de Rosario, Córdoba y Entre Ríos, y había chicos de Uruguay, Mendoza, Misiones y la Patagonia."],
      ["Quilmes en 1898","Una zona de quintas, frutales y vino, donde veraneaban familias porteñas. Quilmes casi fue la capital de la provincia: perdió con La Plata en 1882. La cervecería Bemberg llegó en 1891."]],
    timeline:[[1943,"Compra del “New Field”"]],
    quote:["There are few educational institutions which can boast the glorious garden stretches and woodland surroundings of St George’s College at Quilmes.","Buenos Aires Herald, 1913"]},
  capilla:{
    bullets:[["Antes de la capilla","Hasta 1914, el colegio entero marchaba a la iglesia de All Saints, en la calle San Martín, para los servicios de la mañana y de la tarde. La colecta para tener capilla propia arrancó en 1903."],
      ["El coro","El himno de St George es el número 80 del himnario. Hasta los años 80, a los profesores que volvían a Europa se los despedía cantando “Eternal Father, Strong to Save” (“Padre eterno, poderoso para salvar”), el himno de los marinos ingleses. Las chicas entraron al coro en 1975."],
      ["Capellanes","Después de Stevenson llegaron Jackson (1932), Vivian Ryder, que había sido piloto de la RAF (la fuerza aérea británica) en la Segunda Guerra, y Father Teddy Blades, capellán católico de 1979 a 2008."],
      ["“The hush and feeling of old things”","Así la describía The Georgian en 1915, un año después de inaugurada."]],
    timeline:[[1938,"Busto del Canon Stevenson, pared sur"],[1967,"Misa católica semanal"]]},
  boarding:{
    bullets:[["Fin de trimestre","Un tren especial llevaba a los pupilos hasta Constitución. De ahí, cada uno seguía viaje a su provincia o a su país."],
      ["Duchas frías y paseos","“Duchas frías, invierno y verano”, recordaba un alumno de 1913-17. Los domingos, los pupilos salían a caminar fuera del colegio vestidos de traje y sombrero de paja."],
      ["La lección más valiosa","Para Richard Frazer (OG 1977), lo más valioso que deja el boarding es la self-reliance: arreglárselas solo."]],
    timeline:[[1934,"Biblioteca chica"],[1939,"Pileta del Prep"],[2000,"Cierra la pileta del Prep"],[2018,"Sección de varones del boarding mixto"]]},
  prep:{
    bullets:[["Antes de tener casa propia","Entre 1936 y 1944, el Junior School funcionó en un edificio alquilado del Sanford, la quinta vecina."],
      ["De residencia a escuela","En 1992 fue boarding de varones mayores. En 2003 llegó el Infant School (P1 y P2) y en 2017 fue el último año con pupilos varones en el edificio."]],
    timeline:[[1992,"Boarding de varones mayores"],[2017,"Último año de pupilos varones"]]},
  kinder:{
    bullets:[["Una cancha antes que un aula","Antes del Kinder, acá había un huerto. Después fue el pavilion de rugby de los Old Georgians, que todavía jugaban en esta zona en los años 60."]]},
  hmhouse:{
    bullets:[["Un fundador en el Speech Day","En 1922, el invitado del Speech Day fue Chevalier Boutell, uno de los 19 fundadores."],
      ["Una casa de fundador","Walter Bassett Smith, el arquitecto de la casa, fue uno de los fundadores del colegio."]]},
  sanatorio:{
    bullets:[["La polio de 1936","Durante el brote de polio, el Headmaster Heriz-Smith convenció a los padres de no retirar a los chicos. Se prohibieron las salidas y el San estuvo 14 meses vacío."],
      ["La gripe española","En 1918, el colegio pasó su cuarta temporada seguida sin infecciones. Para los traslados se usaban “special trams and a reserved coach on the train”."],
      ["El enemigo: la tuck","Stevenson les pedía a los padres que no mandaran canastas de golosinas. El colegio tenía su propio Tuck Shop, con galletitas Bagley y mermeladas inglesas."]],
    timeline:[[1936,"Brote de polio"],[1938,"San exclusivo para el Prep"],[2021,"Un incendio destruye una parte"]]},
  pavilion:{
    bullets:[["Box","El box fue muy fuerte entre 1936 y 1949 con Joe Harbord, campeón de Cambridge. Tschiffely también lo enseñaba. Se dejó en 1950."],
      ["Quién lo pagó","Los hermanos Agar, grandes benefactores del colegio, pagaron el Pavilion, el gimnasio y la torre del reloj de la capilla."]],
    timeline:[[1950,"Depósito y vestuario"]]},
  labs:{
    timeline:[[1995,"Laboratorios nuevos"]]},
  biblioteca:{
    bullets:[["Una inauguración con ministro","El Peace Memorial Gymnasium se inauguró en el Founders’ Day de 1920, con el ministro británico."],
      ["El origen del museo","Rick Baylis armó el archivo del colegio a fines de los 70. De ahí salió el museo, que reemplazó en 2015 al de 1998."]],
    timeline:[[1950,"Misa católica de los domingos"]]},
  maths:{
    bullets:[["El dormitorio Gibson","Arriba estaba el dormitorio Gibson, por Sir Herbert Gibson. Durante la Segunda Guerra y después del incendio de 1959 se volvió a usar como dormitorio."]],
    timeline:[[1929,"Hasta agosto, aloja al Prep"],[1959,"Dormitorio tras el incendio"]]},
  houses:{
    bullets:[["R.W. Roberts","Una de las Houses del Prep lleva su nombre: estuvo 40 años seguidos en el Board, de 1907 a 1946."],
      ["Fusión y regreso","Entre 1963 y 2000, Agar y Farran se unieron en School House. En 2000 volvieron las cuatro Houses."],
      ["Antes de las Houses","Desde 1907 hubo cuatro “secciones” informales, por orden alfabético y con un santo nacional cada una."]],
    timeline:[[1963,"Agar y Farran se unen en School House"],[1972,"Laboratorio de idiomas"],[2000,"Vuelven las cuatro Houses"]]},
  teatro:{
    bullets:[["Quién lo diseñó","El arquitecto Jeffrey Berk. Se financió en parte con donaciones de la comunidad."],
      ["El famoso Tuck Shop","Desde los primeros años el colegio tuvo su propio kiosco, con galletitas Bagley y mermeladas inglesas traídas especialmente. Durante años, la última página de la revista The Georgian les recordaba a los padres que ahí se conseguían golosinas."]],
    timeline:[[2020,"Founders’ Day virtual que une las dos sedes"]]},
  pileta:{
    bullets:[["Cruzar el Canal","Damián Wachowicz, Head Boy de North en 2002, cruzó el Canal de la Mancha a nado en 2013."],
      ["La primera pileta","La original, de 1901, sigue debajo del edificio de Matemática, convertida en sótano."]],
    timeline:[[1939,"Pileta del Prep"],[2000,"Cierra la pileta del Prep"]]},
  comedor:{
    bullets:[["Stevenson Dining Hall","El comedor lleva el nombre del fundador. Se estrenó un año después del Gran Incendio de 1959, que destruyó la casa original del colegio."],
      ["Récords en madera","Las tablas de récords de atletismo están divididas antes y después de 1996. Las de natación, en yardas (la medida inglesa, algo menos de un metro) y en metros."]]},
  college:{
    bullets:[["Más aulas","En 1941 se sumaron dos aulas; en 1942, un laboratorio y una sala de conferencias; en 1944, la sala de arte."]],
    timeline:[[1941,"Dos aulas más"],[1944,"Sala de arte"]]},
  collegehoy:{
    bullets:[["Primero el carácter","Stevenson decía: “Better to have second-class brains than second class character”."],
      ["Lo que se aprende acá","“Academic gaps could be filled after leaving school, but what St George’s taught you about life could never have been learned somewhere else.” (Jacqueline Lowndes, OG 1986)"]]},
  admisiones:{
    bullets:[["Una casa con historia","El Rev. Jackson vivió acá hasta 1940. Peter Stoyle, desde 1980 hasta 1994."]],
    quote:["What a boy IS is vastly more important than what he KNOWS.","Canon Stevenson, 1914"]},
  sanjose:{
    bullets:[["El Sanford","La quinta vecina tomó el nombre de Charles Sanford, director de la Anglo-Argentine Tramway Co., que la compró en 1917 como colonia de vacaciones. En 1996 el colegio compró el Sanford Club: gimnasio, pileta y clubhouse, y mudó ahí la administración."],
      ["Saturday Sports Club","Desde 2010, los sábados el campus se llena con el club deportivo ligado al OG Club."]],
    timeline:[[2010,"Saturday Sports Club"]]},
  rugby:{
    bullets:[["Pumas","Hubo Pumas salidos del colegio desde 1949 hasta los años 70, y más cerca, Guido Petti, de North."],
      ["Torneos","El colegio juega en la ADE (Asociación Deportiva Estudiantil) desde 1962 y organiza el Torneo Invitación de rugby de 15 desde 1984. En 2012 se armó el primer equipo conjunto con North."],
      ["Una gira y un partido de exhibición","En 1932 se jugó un partido de exhibición ante los sudafricanos que estaban de gira por el país."]],
    timeline:[[1927,"Deporte oficial de invierno"],[1932,"18 de 19 partidos ganados"],[1962,"Entra a la ADE"],[2012,"Primer equipo conjunto con North"]]},
  hockey:{
    bullets:[["Selección","Verónica Artica, de la promoción 1987, jugó en la selección argentina."],
      ["“Arruinaban la tradición”","Cuando llegaron las chicas, algunos varones sentían que arruinaban la tradición. Dos años después ya jugaban una final."],
      ["Hockey de varones","Los varones jugaron hockey entre 1947 y 1995. Según un profesor, “black eyes and damaged limbs exceeded rugger”."]],
    timeline:[[1977,"Primera final"],[1990,"Primera gira intercontinental"]]},
  cricket:{
    bullets:[["Steeplechase hoy","Desde 1971, todo el recorrido de la carrera es dentro del campus."],
      ["Fútbol desde el principio","El fútbol se juega desde la fundación. Desde 1947, la Copa Ricagno enfrenta a alumnos contra el staff."]],
    timeline:[[1971,"La carrera Steeplechase, toda dentro del campus"]]},
  guesthouse:{
    bullets:[["Tiro","El colegio compitió en tiro desde los años 40: la Haileybury Cup se disputa desde 1941."]],
    timeline:[[1942,"Polígono de tiro debajo"],[2018,"Último año de pupilas"]]},
  sixth:{
    bullets:[["La bandera de cada día","Entre los años 50 y 90, la ceremonia diaria de la bandera del College se hacía en el mástil de al lado, junto al Flagpole Cottage."],
      ["Cine con historia","Quizá en este cine se proyectó The Letter (1940), con Bette Davis, basada en un caso real que involucró a la esposa de un profesor del colegio, William Proudlock."]],
    timeline:[[1924,"Flagpole Cottage, al lado"]]}
};
const NET = {"N":[[699.9,221.3],[690.4,510.3],[1103.7,505.3],[1181.4,507.3],[1784.5,502.9],[1173.4,825.6],[1142.9,366.3],[1158.5,310.7],[1152.3,290.2],[1170.6,236.4],[1205.5,214.2],[1258.3,230.0],[1300.6,258.0],[1291.7,300.1],[1242.4,333.3],[1192.7,312.8],[1342.0,270.2],[1397.4,264.4],[1422.3,263.8],[1443.3,276.1],[1450.6,296.9],[1451.1,328.7],[1442.5,353.2],[1210.5,345.1],[1203.8,370.9],[1178.3,366.1],[1227.9,371.7],[1254.1,384.2],[1288.4,405.5],[1318.7,405.8],[1333.4,399.0],[1374.0,399.3],[1373.3,454.0],[1372.6,484.0],[1371.4,375.3],[1321.7,367.7],[1301.8,358.1],[1272.3,342.2],[1199.0,383.8],[1197.2,429.3],[1201.5,498.4],[1373.1,505.9],[1201.7,507.2],[1456.1,366.3],[1440.8,401.5],[1425.4,397.9],[1384.5,399.9],[1830.2,456.1],[1835.1,396.2],[1836.1,344.8],[1836.6,283.3],[1827.8,247.3],[1794.9,217.3],[1750.3,201.5],[1776.3,233.8],[1780.1,314.6],[1797.5,538.7],[1788.8,574.2],[1785.0,612.8],[1816.9,668.3],[1808.0,717.2],[1814.8,819.2],[1458.1,558.4],[1456.8,505.3],[629.9,506.0],[568.1,504.6],[529.8,513.5],[502.2,522.7],[340.2,511.6],[250.2,524.8],[201.1,533.5],[149.8,554.4],[503.6,555.2],[511.1,634.3],[514.1,677.4],[518.3,722.8],[527.7,746.8],[555.1,755.3],[697.8,593.2],[697.3,665.6],[690.1,711.6],[665.0,733.4],[662.6,519.9],[666.8,704.1],[222.9,520.5],[662.2,508.3],[531.9,512.2],[525.4,483.2],[530.9,464.9],[536.4,435.6],[533.8,322.7],[712.0,205.0],[695.9,343.6],[656.8,342.8],[658.7,342.8],[665.9,488.2],[669.6,488.3],[668.5,508.8],[666.2,431.4],[669.1,428.7],[693.0,430.0],[1128.1,464.3],[1125.9,461.6],[1116.8,458.7],[1234.8,519.8],[1235.5,515.4],[1235.3,506.9],[1282.7,535.6],[1282.7,531.3],[1283.7,511.6],[1283.5,506.6],[1177.7,653.1],[1222.8,650.0],[1224.0,660.4],[1208.0,663.6],[1191.6,656.7],[1168.9,334.9],[1165.7,327.6],[1154.7,324.2],[1104.7,254.7],[1104.1,257.7],[1102.8,280.5],[1126.5,287.9],[1247.8,276.9],[1249.2,275.3],[1272.2,252.6],[1278.1,243.1],[1322.0,242.7],[1320.9,244.8],[1317.2,262.1],[1317.0,262.8],[1332.7,308.3],[1332.8,304.8],[1331.7,274.4],[1333.5,267.7],[1481.0,308.9],[1479.0,309.9],[1453.2,308.4],[1450.8,308.4],[1492.2,396.2],[1494.7,396.0],[1494.2,372.9],[1481.6,362.6],[1365.4,388.8],[1369.8,389.1],[1366.2,440.7],[1368.4,445.2],[1383.7,459.7],[1379.1,461.1],[1286.8,420.3],[1287.7,414.1],[1211.7,387.2],[1213.0,381.1],[1191.9,377.1],[1196.0,377.2],[643.3,569.6],[647.2,569.6],[663.1,570.2],[663.1,570.2],[589.8,596.0],[594.6,599.5],[603.3,602.6],[621.2,602.3],[642.7,602.8],[663.4,603.0],[665.1,747.6],[556.3,471.4],[552.2,470.0],[37.0,721.8],[51.7,722.8],[64.6,690.1],[105.2,590.8],[184.6,772.8],[184.8,765.6],[180.3,748.9],[170.8,720.6],[164.6,685.0],[164.1,648.9],[171.0,617.9],[188.3,590.8],[200.0,565.7],[1786.6,310.4],[1786.9,358.0],[817.0,361.0],[840.4,508.5],[534.4,350.4],[382.0,282.0],[498.5,341.9],[152.8,517.6],[165.3,548.1],[658.2,569.7],[1187.0,369.6],[1187.3,367.8],[1184.2,522.4],[1181.0,522.2],[1477.9,543.8],[1457.7,544.0],[1483.8,296.6],[1489.0,287.4],[1500.8,276.0],[1509.1,270.2],[1507.2,266.9],[1300.8,372.3],[1306.2,360.2]],"E":[[0,92],[1,184],[2,3],[3,42],[3,194],[2,103],[6,118],[7,8],[8,9],[9,10],[10,11],[11,126],[12,13],[13,14],[14,15],[15,8],[12,130],[16,17],[17,18],[18,19],[19,20],[20,138],[21,22],[6,25],[25,192],[24,23],[23,15],[23,14],[24,26,1.15],[26,27,1.15],[27,28,1.15],[28,29,2.2],[29,30,2.2],[30,31,2.2],[31,32,1.1],[32,33,1.1],[31,34,1.6],[34,35,1.6],[36,37,1.6],[37,14,1.6],[24,38,2.4],[38,39,2.4],[39,40,2.4],[41,63],[33,41],[42,106],[40,42],[22,43],[43,44,1.6],[44,45,1.6],[45,46,1.6],[46,31,1.6],[4,47],[47,48],[48,49],[49,50],[50,51],[51,52],[52,53],[52,54],[54,55],[4,56],[56,57],[57,58],[58,59],[59,60],[60,61],[63,4],[62,196],[1,97],[64,65],[65,66],[66,67],[67,68],[68,69],[69,70],[70,189],[67,72],[72,73],[73,74],[74,75],[75,76],[76,77],[1,78],[78,79],[79,80],[80,81],[82,158],[83,81],[85,64],[82,85],[84,70],[66,86],[86,87],[87,88],[88,89],[89,185],[91,0],[92,100],[93,94],[94,92],[95,96],[97,85],[96,97],[98,99],[100,1],[99,100],[101,102],[103,6],[102,103],[104,105],[106,110],[105,106],[107,108],[108,109],[110,41],[109,110],[111,5],[112,113],[113,114],[114,115],[115,111],[116,117],[118,7],[117,118],[119,120],[120,121],[121,122],[122,8],[123,124],[124,125],[126,12],[125,126],[127,128],[128,129],[130,134],[129,130],[131,132],[132,133],[134,16],[133,134],[135,136],[136,137],[138,21],[137,138],[139,140],[140,141],[141,142],[142,43],[143,144],[144,31],[147,148],[148,32],[149,150],[150,28],[151,152],[152,26],[153,154],[154,24],[155,156],[156,157],[158,164],[157,158],[159,160],[160,161],[161,162],[162,163],[164,83],[163,164],[165,81],[166,167],[167,88],[168,169],[169,170],[170,171],[171,71],[172,173],[173,174],[174,175],[175,176],[176,177],[177,178],[178,179],[179,180],[180,70],[181,55],[55,182],[182,48],[183,92,4],[184,2],[183,184,4],[170,175,1.6],[185,90],[186,187],[187,185],[189,71],[188,189],[190,158],[192,24],[191,192],[194,111],[193,194],[196,63],[195,196],[135,197],[197,198],[198,199],[199,200],[200,201],[35,203],[203,36],[202,203],[145,146],[146,32]],"X":[],"D":{"capilla":[[1322.0,242.7]],"boarding":[[656.8,342.8]],"prep":[[589.8,596.0]],"schoolhouse":[[665.1,747.6]],"kinder":[[37.0,721.8]],"hmhouse":[[1492.2,396.2]],"sanatorio":[[1247.8,276.9]],"pavilion":[[1168.9,334.9]],"labs":[[1104.7,254.7]],"biblioteca":[[1191.9,377.1]],"maths":[[1365.4,388.8]],"houses":[[1332.7,308.3]],"teatro":[[1211.7,387.2]],"pileta":[[1128.1,464.3]],"comedor":[[665.9,488.2],[666.2,431.4]],"college":[[1366.2,440.7]],"humanities":[[1286.8,420.3]],"admisiones":[[643.3,569.6]],"sanjose":[[1234.8,519.8]],"admin":[[1222.8,650.0]],"sanford":[[1282.7,535.6]],"hockeypav":[[556.3,471.4]],"cricket":[[184.6,772.8]],"guesthouse":[[1507.2,266.9]],"sixth":[[1383.7,459.7]],"reddragon":[[1786.6,310.4]],"collegehoy":[[1300.8,372.3]]},"S":{"entrada":[91],"boarding":[93],"comedor":[95,98],"pileta":[101],"sanjose":[104],"sanford":[107],"admin":[112],"pavilion":[116],"labs":[119],"sanatorio":[123],"capilla":[127],"houses":[131],"guesthouse":[201],"hmhouse":[139],"maths":[143],"college":[145],"sixth":[147],"humanities":[149],"teatro":[151],"biblioteca":[153],"admisiones":[155],"prep":[159],"schoolhouse":[165],"hockeypav":[166],"kinder":[168],"cricket":[172],"reddragon":[181],"rugby":[183],"hockey":[186],"collegehoy":[202]}};
const VEH = {"N":[[708.0,200.0],[712.0,267.0],[712.0,324.0],[711.0,391.0],[700.0,453.0],[710.0,510.0],[238.0,510.0],[300.0,514.0],[401.0,524.0],[519.0,523.0],[621.0,506.0],[809.0,511.0],[901.0,512.0],[991.0,512.0],[1092.0,510.0],[1178.0,519.0],[1762.0,202.0],[1794.0,222.0],[1827.0,250.0],[1831.0,313.0],[1836.0,411.0],[1833.0,469.0],[1797.0,504.0],[1709.0,509.0],[1602.0,511.0],[1502.0,514.0],[1404.0,520.0],[1294.0,519.0],[1178.0,602.0],[1169.0,691.0],[1174.0,777.0],[1176.0,845.0],[716.0,565.0],[713.0,631.0],[714.0,712.0],[677.7,726.7],[657.1,743.0],[605.9,742.1],[536.0,756.0],[518.0,730.0],[517.0,659.0],[517.0,581.0],[518.0,515.0],[200.0,530.0],[153.0,518.0],[685.0,570.0],[658.0,570.0],[1152.0,500.0],[1150.0,440.0],[1165.0,395.0],[1187.0,370.0],[1184.0,540.0],[1184.0,522.0],[1478.0,544.0],[129.4,525.3],[119.2,538.9],[140.3,558.7],[171.6,564.3],[195.9,556.0],[220.9,533.7],[227.2,486.1]],"E":[[0,1,1],[1,2,1],[2,3,1],[3,4,1],[4,5,1],[7,8,1],[8,9,1],[9,10,1],[10,5,1],[5,11,1],[11,12,1],[12,13,1],[13,14,1],[14,15,1],[16,17,1],[17,18,1],[18,19,1],[19,20,1],[20,21,1],[21,22,1],[22,23,1],[23,24,1],[24,25,1],[25,26,1],[26,27,1],[27,15,1],[15,28,1],[28,29,1],[29,30,1],[30,31,1],[5,32,0],[32,33,0],[33,34,0],[34,35,1],[35,36,1],[36,37,1],[37,38,1],[38,39,1],[39,40,1],[40,41,1],[41,42,1],[6,43,1],[43,44,1],[32,45,0],[45,46,0],[15,47,0],[47,48,0],[48,49,0],[49,50,0],[15,51,0],[51,52,0],[25,53,0],[44,54,1],[54,55,1],[55,56,1],[56,57,1],[57,58,1],[58,59,1],[59,6,1],[60,6,0],[7,6,0]],"P":{"p-kinder":44,"p-admisiones":46,"p-pavilion":50,"p-sanjose":52,"p-sixth":53},"G":{"guido":0,"mozart":16,"belgrano":60}};
const PARKS = [
  {id:"p-kinder", near:"kinder", lon:-58.2451155, lat:-34.7269322},
  {id:"p-admisiones", near:"admisiones", lon:-58.2429577, lat:-34.7260017},
  {id:"p-pavilion", near:"pavilion", lon:-58.2413405, lat:-34.7241891},
  {id:"p-sanjose", near:"sanjose", lon:-58.2409669, lat:-34.7246987},
  {id:"p-sixth", near:"sixth", lon:-58.239735, lat:-34.7241292}
];
const GATES = [{lon:-58.2437506, lat:-34.7247421, brg:56.9, half:2.75, booth:1, sign:1},   // Guido: al final del camino, junto a la garita
               {lon:-58.2402759, lat:-34.7257545, brg:55.7, half:4.6, booth:1, sign:1}];     // Gate 2 sobre Garay
const PART_Y = [[-58.2401831,-34.7232658,1924],[-58.2389029,-34.7240592,1995],[-58.2385632,-34.7243209,1995],[-58.2385285,-34.7247124,1995],[-58.2414907,-34.7237686,1920],[-58.2437162,-34.7251243,1929],[-58.2409129,-34.7237502,2006],[-58.2385138,-34.7245552,1995],[-58.2381353,-34.7238666,1995],[-58.2424821,-34.7266663,1967],[-58.2389843,-34.7249619,1995],[-58.2426796,-34.7266998,1967],[-58.2424492,-34.7266579,1967],[-58.2405375,-34.7242024,1919],[-58.2406675,-34.7240858,1919],[-58.2405425,-34.7240329,1919],[-58.2409049,-34.7239844,1928],[-58.2407995,-34.7236810,1917],[-58.2408802,-34.7237078,1917],[-58.2409406,-34.7237796,2006],[-58.2402293,-34.7239569,1918],[-58.2409004,-34.7242803,1998],[-58.2390000,-34.7249685,1995],[-58.2412110,-34.7245585,2019],[-58.2412358,-34.7244360,1920]];
const DROPS = [
  {sec:"Kindergarten", kind:"auto", ll:[-58.2450808, -34.72692]},
  {sec:"Kindergarten", kind:"combi", ll:[-58.2446118, -34.7265326]},
  {sec:"Prep", kind:"auto", ll:[-58.2427192, -34.7260242]},
  {sec:"Prep", kind:"combi", ll:[-58.2432383, -34.7266988]},
  {sec:"College", kind:"auto", ll:[-58.2404807, -34.7242685]},
  {sec:"College", kind:"combi", ll:[-58.2409726, -34.7248109]}
];
const TODAY = {"entrada":{"es":[["St George’s hoy","Una fundación sin fines de lucro, creada en 1898 por la comunidad inglesa. Dos sedes, Quilmes y North, bajo el modelo One School, dirigidas por una comisión de ex alumnos que trabaja ad honorem."],["Colegio del Mundo IB","Desde Kinder, una propuesta internacional fusionada con la currícula argentina, centrada en la indagación y el pensamiento crítico, con grupos reducidos y acompañamiento personalizado."],["En números","Unos 865 alumnos de 20 nacionalidades y cerca de 180 ingresos nuevos por año, en Kinder, Prep y College."]],"en":[["St George’s today","A not-for-profit foundation created in 1898 by the English community. Two campuses, Quilmes and North, under the One School model, led by a board of Old Georgians who serve on a voluntary basis."],["An IB World School","From Kindergarten, an international programme blended with the Argentine curriculum, focused on inquiry and critical thinking, with small groups and personalised support."],["In numbers","Around 865 pupils from 20 nationalities, and about 180 new pupils each year, joining in Kindergarten, Prep and College."]]},"kinder":{"es":[["Programa internacional","Desde inicial, el Programa de la Escuela Primaria del IB (PEP)."],["Arte desde chicos","Música, Artes Visuales y Teatro desde Kinder, y talleres multiedad."],["Tecnología","Herramientas digitales en el aula desde Kinder."],["Experiencias","Campamentos desde Sala de 5."],["Dos docentes por sala","En cada sala hay una docente de inglés y una de castellano. Horario: de 8 a 15."]],"en":[["International programme","From the early years, the IB Primary Years Programme (PYP)."],["Arts from the start","Music, Visual Arts and Drama from Kindergarten, plus mixed-age workshops."],["Technology","Digital tools in the classroom from Kindergarten."],["Experiences","Camps from age 5."],["Two teachers per class","Every class has an English-speaking and a Spanish-speaking teacher. Hours: 8 am to 3 pm."]]},"prep":{"es":[["Programa internacional","PEP del IB y, en P6, el PET: el primer examen internacional."],["Tecnología","Programa BYOD (cada alumno con su dispositivo) desde P1. Colegio referente de Google for Education desde 2019."],["Arte","Música, Artes Visuales, Teatro y Danza."],["Viajes","Gira internacional de Prep a Uruguay."],["Crecer piso por piso","Prep va de P1 a P6 (6 a 12 años) y, a medida que crecen, los chicos suben de piso. Tiene biblioteca bilingüe y francés como idioma adicional. Horario: de 8 a 16.30."]],"en":[["International programme","The IB PYP and, in P6, the PET: the first international exam."],["Technology","BYOD programme (Bring Your Own Device) from P1. A Google for Education reference school since 2019."],["Arts","Music, Visual Arts, Drama and Dance."],["Trips","The Prep’s international tour to Uruguay."],["Growing up floor by floor","Prep runs from P1 to P6 (ages 6 to 12), and children move up a floor as they grow. There is a bilingual library and French as an additional language. Hours: 8 am to 4.30 pm."]]},"collegehoy":{"es":[["IGCSE","En C3 y C4, exámenes IGCSE. Troncales: English First Language, Spanish First Language, Mathematics, Combined Sciences y Geography o History."],["Camino a IB Continuum","Con el MYP, el colegio va camino a ser un colegio IB Continuum: los programas del IB de punta a punta, de Kinder al Diploma. Mientras dure la transición, conviven el IGCSE y el MYP."],["Lenguas en el Diploma IB","Español: Lengua y Literatura A o Literatura A. Inglés: Language & Literature A, Literature A o English B."],["Del IGCSE al MYP","El colegio está reemplazando el IGCSE por el Middle Years Programme (MYP) del IB, con evaluaciones externas."],["Después del colegio","El 95% sigue en universidades argentinas, como la UBA, la UNLP, la Austral o la UCA, y algunos estudian afuera. Lo más elegido: ingenierías, negocios y economía."],["Olimpíadas","Los alumnos compiten en olimpíadas de química, física y matemática con colegios de todo el país."]],"en":[["IGCSE","In C3 and C4, IGCSE exams. Core subjects: English First Language, Spanish First Language, Mathematics, Combined Sciences and Geography or History."],["Towards IB Continuum","With the MYP, the school is on its way to becoming an IB Continuum school: IB programmes from start to finish, from Kindergarten to the Diploma. During the transition, IGCSE and MYP run side by side."],["Languages in the IB Diploma","Spanish: Lengua y Literatura A or Literatura A. English: Language & Literature A, Literature A or English B."],["From IGCSE to MYP","The school is replacing the IGCSE with the IB Middle Years Programme (MYP), with external eAssessments."],["After school","95% go on to Argentine universities such as UBA, UNLP, Austral or UCA, and some study abroad. The most popular choices: engineering, business and economics."],["Olympiads","Pupils compete in chemistry, physics and maths olympiads against schools from across the country."]]},"sixth":{"es":[["Diploma IB","En 5º y 6º año: seis materias (tres en Higher Level y tres en Standard Level), Extended Essay, Theory of Knowledge (TOK) y Creativity, Activity, Service (CAS)."],["Elegir el camino","Los alumnos eligen sus materias del Diploma entre lenguas, humanidades, ciencias, matemáticas y artes."]],"en":[["IB Diploma","In C5 and C6: six subjects (three at Higher Level and three at Standard Level), the Extended Essay, Theory of Knowledge (TOK) and Creativity, Activity, Service (CAS)."],["Choosing the path","Pupils choose their Diploma subjects across languages, humanities, sciences, mathematics and the arts."]]},"maths":{"es":[["Matemáticas hoy","IGCSE Mathematics, en nivel Core o Extended. En el Diploma IB: Applications and Interpretation o Analysis and Approaches."]],"en":[["Mathematics today","IGCSE Mathematics, at Core or Extended level. In the IB Diploma: Applications and Interpretation or Analysis and Approaches."]]},"labs":{"es":[["Ciencias hoy","IGCSE Combined Sciences. En el Diploma IB: Biology, Chemistry, Physics y Sports, Exercise and Health Sciences."]],"en":[["Sciences today","IGCSE Combined Sciences. In the IB Diploma: Biology, Chemistry, Physics and Sports, Exercise and Health Sciences."]]},"humanities":{"es":[["Humanidades hoy","IGCSE Geography o History, y optativas como Business Studies, Global Perspectives y Environmental Management. En el Diploma IB: Economics, Geography, Global Politics, History y Environmental Systems and Societies."]],"en":[["Humanities today","IGCSE Geography or History, plus options such as Business Studies, Global Perspectives and Environmental Management. In the IB Diploma: Economics, Geography, Global Politics, History and Environmental Systems and Societies."]]},"teatro":{"es":[["Artes hoy","Teatro y producción artística en Secundaria. IGCSE: Art & Design, Music y Drama. Diploma IB: Music, Theatre y Visual Arts."],["En escena todo el año","El Centenary tiene producciones durante todo el año, como Grease y Charlie y la fábrica de chocolate. Quien no actúa se suma al equipo técnico."]],"en":[["The arts today","Drama and artistic production in secondary. IGCSE: Art & Design, Music and Drama. IB Diploma: Music, Theatre and Visual Arts."],["On stage all year","The Centenary hosts productions throughout the year, such as Grease and Charlie and the Chocolate Factory. Those who do not act join the technical crew."]]},"boarding":{"es":[["Una tradición desde 1898","St George’s tiene uno de los internados más antiguos de Argentina, y hoy es uno de los pocos colegios del país que siguen ofreciendo boarding."],["Boarding hoy","La residencia es el alma del colegio. Desde P6, tres modalidades: completo (lunes a domingo), semanal (lunes a viernes) y flexi (días específicos)."],["Una tarde en el Boarding","Cada tarde un profesor tutor acompaña a los alumnos, con rutinas que combinan estudio, recreación y descanso en comunidad."],["Cómo se vive","Desde los 12 años, con alas separadas para chicas y chicos y espacios comunes: sala, biblioteca, cocina y gimnasio. Habitaciones de tres o cuatro, con pupilos de todo el país, de Sudamérica y de otros continentes."],["Probar antes de decidir","Los alumnos de día pueden hacer una prueba de boarding semanal."]],"en":[["A tradition since 1898","St George’s has one of the oldest boarding schools in Argentina, and today it is one of the few schools in the country that still offer boarding."],["Boarding today","Boarding is the heart of the school. From P6, three options: full (Monday to Sunday), weekly (Monday to Friday) and flexi (specific days)."],["An afternoon in Boarding","Every afternoon a teacher acts as tutor, with routines that combine study, recreation and rest as a community."],["Boarding life","From age 12, with separate wings for girls and boys and shared spaces: common room, library, kitchen and gym. Rooms for three or four, with boarders from across Argentina, South America and beyond."],["Try it first","Day pupils can try weekly boarding before deciding."]]},"houses":{"es":[["Las Houses hoy","Cada alumno es asignado a una House al empezar primaria y participa en actividades deportivas, académicas y culturales: vínculos, liderazgo y trabajo en equipo."]],"en":[["Houses today","Every pupil joins a House on starting primary and takes part in sporting, academic and cultural activities: friendships, leadership and teamwork."]]},"pileta":{"es":[["Natación hoy","Natación y clavados forman parte del programa deportivo. El campus tiene dos piletas."]],"en":[["Swimming today","Swimming and diving are part of the sports programme. The campus has two pools."]]},"sanjose":{"es":[["Educación física","Un enfoque progresivo desde jardín hasta secundaria, dentro del programa de Multideporte que cambia por temporada."]],"en":[["Physical education","A progressive approach from Kindergarten to secondary, within a Multisport programme that changes each season."]]},"rugby":{"es":[["Deporte hoy","Multideporte que cambia por temporada: natación, fútbol, atletismo, hockey, rugby, handball, básquet, clavados y cross country."],["Giras","Giras deportivas y académicas a Nueva Zelanda y Europa. En 2026, gira deportiva y cultural al Reino Unido para C4 y C5."]],"en":[["Sport today","A Multisport programme that changes each season: swimming, football, athletics, hockey, rugby, handball, basketball, diving and cross country."],["Tours","Sports and academic tours to New Zealand and Europe. In 2026, a sports and cultural tour to the UK for C4 and C5."]]},"hockey":{"es":[["Deporte hoy","Multideporte que cambia por temporada: natación, fútbol, atletismo, hockey, rugby, handball, básquet, clavados y cross country."],["Giras","Giras deportivas y académicas a Nueva Zelanda y Europa. En 2026, gira deportiva y cultural al Reino Unido para C4 y C5."]],"en":[["Sport today","A Multisport programme that changes each season: swimming, football, athletics, hockey, rugby, handball, basketball, diving and cross country."],["Tours","Sports and academic tours to New Zealand and Europe. In 2026, a sports and cultural tour to the UK for C4 and C5."]]},"cricket":{"es":[["Deporte hoy","Multideporte que cambia por temporada, con canchas de rugby, hockey y cricket en un entorno natural."],["Pioneras","St George’s fue de los primeros colegios del país en tener un equipo femenino de cricket."]],"en":[["Sport today","A Multisport programme that changes each season, with rugby, hockey and cricket pitches in a natural setting."],["Pioneers","St George’s was among the first schools in the country to field a girls’ cricket team."]]},"admisiones":{"es":[["Etapa 1 · Contacto","Completar el formulario de contacto en stgeorges.edu.ar/admisiones; alguien de la Oficina de Admisiones se comunica con la familia."],["Etapa 2 · Documentación y visita","Enviar la documentación solicitada y asistir a la entrevista informativa y al recorrido del campus. Para residentes en el exterior, la entrevista es virtual."],["Etapa 3 · Entrevista y nivelación","Los padres tienen una entrevista con el directivo de la sección y los postulantes, un encuentro de nivelación."],["Etapa 4 · Ingreso","Otorgada la vacante, la familia finaliza el proceso administrativo para el ingreso. Contacto: admisiones.quilmes@stgeorges.edu.ar · +54 (11) 5277-8588, int. 146."],["A tener en cuenta","Participar del proceso no garantiza el ingreso: depende de las vacantes disponibles y de una valoración integral del postulante."],["Prioridades de ingreso","Tienen prioridad los hermanos, las familias de exalumnos (OG), los hijos de staff expatriado y quienes aplican al boarding."]],"en":[["Stage 1 · Contact","Fill in the contact form at stgeorges.edu.ar/admisiones; someone from the Admissions Office will get in touch with the family."],["Stage 2 · Documents and visit","Send the requested documents and attend the information interview and campus tour. Families living abroad have the interview online."],["Stage 3 · Interview and placement","Parents have an interview with the head of the section, and applicants attend a placement session."],["Stage 4 · Enrolment","Once a place is offered, the family completes the administrative process for entry. Contact: admisiones.quilmes@stgeorges.edu.ar · +54 (11) 5277-8588, ext. 146."],["Please note","Taking part in the process does not guarantee a place: it depends on availability and on an overall assessment of the applicant."],["Admission priorities","Priority goes to siblings, Old Georgian families, children of expatriate staff and boarding applicants."]]},"sanatorio":{"es":[["El San hoy","Atiende lesiones y enfermedades, y también es un lugar seguro para quien necesita una palabra amable. El colegio tiene un equipo de orientación y apoyo para distintas necesidades de aprendizaje."]],"en":[["The San today","It treats injuries and illness, and is also a safe place for anyone who needs a kind word. The school has a guidance team that supports a wide range of learning needs."]]}};
const ERAS = [[1898,1913,"Los comienzos","The early years"],[1914,1939,"Crece el campus","The campus grows"],[1940,1961,"Los años del Canon Jackson","The Canon Jackson years"],
  [1962,1974,"Tiempos de cambio","Changing times"],[1975,1989,"Un colegio mixto","A co-educational school"],[1990,2014,"Dos sedes","Two campuses"],[2015,2100,"El colegio de hoy","Today’s school"]];
const HGEN = [[1946,"El colegio entra a la Headmasters’ Conference (HMC), uno de los poquísimos de fuera del Reino Unido","The school joins the Headmasters’ Conference (HMC), one of very few outside the UK"],
  [1990,"Abre St George’s North, en Los Polvorines","St George’s North opens in Los Polvorines"],
  [1991,"Por primera vez hay más externos que pupilos, y se terminan las clases de los sábados","For the first time day pupils outnumber boarders, and Saturday lessons end"]];
const REELS = {
  admisiones:{c:"DUJF-fgkVKj", es:"Cinco razones para elegir St George’s", en:"Five reasons to choose St George’s"},
  boarding:{c:"Decf1EIoIDy", es:"Una forma diferente de vivir St George’s", en:"A different way of living St George’s"},
  collegehoy:{c:"DduKX1WOiRq", es:"Un día en la vida del College", en:"A day in the life of a College student"},
  teatro:{c:"DdRnF9yoSvK", es:"La obra de teatro de College Junior", en:"The College Junior play"},
  prep:{c:"DairYVHJuv4", es:"PYP Exhibition: los proyectos de fin de primaria", en:"The PYP Exhibition"},
  rugby:{c:"DcRB55iIyZ1", es:"Más que deporte: parte de quiénes somos", en:"More than sport: part of who we are"},
  hockey:{c:"DcRB55iIyZ1", es:"Más que deporte: parte de quiénes somos", en:"More than sport: part of who we are"},
  kinder:{c:"Db80FvCpgUF", es:"Así es nuestro Kinder", en:"This is our Kinder"},
  capilla:{c:"De-Bio6BCFY", es:"50 años de las Georgettes, las primeras egresadas", en:"50 years of the Georgettes, the first girls to leave the school", only:"og"}
};
const DEST_ALIAS = {collegehoy:"senior management secundaria secundario direccion", college:"college ingles castellano lenguas nacional", schoolhouse:"school house lockwood uniformes uniform shop educacion fisica", teatro:"teatro auditorio", comedor:"comedor dining", pileta:"pileta natacion piscina", biblioteca:"biblioteca museo", sanatorio:"enfermeria medico", hmhouse:"casa del headmaster rector", labs:"laboratorio ciencias", maths:"matematica", humanities:"humanidades", admin:"administracion tesoreria", sanjose:"gimnasio", guesthouse:"casa de huespedes", houses:"informatica computacion", reddragon:"restaurante og club", cricket:"cricket", sanford:"quincho pileta", hockeypav:"hockey pavilion vestuario"};
const OG_STOPS = ["kinder","prep","collegehoy","boarding","admisiones","sixth"];
const CFG = {geo:"assets/campus.geojson?v=53", base:"assets/campus-base.geojson?v=17", trees:"assets/arboles-base.geojson?v=7", faroles:"assets/faroles.json?v=3", center:null, brg:-32, vista:{center:[-58.2435593,-34.7252693], brg:-122},
  must:"capilla", hstart:1898, contact:{wa:"5491155778040", mail:"admisiones.quilmes@stgeorges.edu.ar"}};
/* 3D nuevo: los edificios modelados (3d/ubicaciones.json) no están exactamente donde estaban los bloques del plano (el College y el
   Sanatorio están girados 180°, el Teatro corrido ~21 m, etc.). El pin de cada parada va al centro de la planta techada del
   edificio modelado y las puertas son las puertas reales de la receta (las que arma puerta() del kit), 1,2 m afuera: la de la
   entrada que mira la cámara "Entrada"/"Frente" de la receta. Elegidas a mano: Dining Room = los dos pórticos de las puntas,
   Kinder = la puerta doble del porche del bloque alto. Teatro (arco del podio) y San José (portón noreste) no usan puerta():
   van en ESPECIALES de 3d/mapa3d.js. School House es un genérico: puerta sobre la fachada más cercana a la de los planos.
   Tabla generada con M3D.paradas({comedor:[0,1], kinder:[9]}) en la consola abriendo la app con ?paradas3d; si cambia
   ubicaciones.json, hay que volver a generarla. [lon, lat] */
const P3D = {capilla:{pin:[-58.2411343,-34.7234241], puertas:[[-58.2411187,-34.7234767]]}, college:{pin:[-58.2405194,-34.7240596], puertas:[[-58.2404427,-34.7240329]]}, collegehoy:{pin:[-58.2409465,-34.7239838], puertas:[[-58.2408772,-34.7239501]]}, prep:{pin:[-58.2430993,-34.7264735], puertas:[[-58.2431655,-34.7262376]]}, biblioteca:{pin:[-58.2413096,-34.7242947], puertas:[[-58.2413022,-34.7242032]]}, comedor:{pin:[-58.2433447,-34.7256841], puertas:[[-58.2431317,-34.7257163], [-58.2432736,-34.7255284]]}, sanatorio:{pin:[-58.2413679,-34.7238166], puertas:[[-58.2413298,-34.7237512]]}, teatro:{pin:[-58.240985,-34.7242733], puertas:[[-58.2411969,-34.7241935]]}, admisiones:{pin:[-58.2430887,-34.7260692], puertas:[[-58.2430175,-34.7260341]]}, pavilion:{pin:[-58.2414586,-34.7240979], puertas:[[-58.2415005,-34.7241144]]}, hmhouse:{pin:[-58.2401166,-34.7236864], puertas:[[-58.2400491,-34.7236114]]}, houses:{pin:[-58.2408383,-34.7236963], puertas:[[-58.2409102,-34.7236695]]}, guesthouse:{pin:[-58.2404549,-34.723175], puertas:[[-58.2403148,-34.7231527]]}, kinder:{pin:[-58.2454195,-34.7274315], puertas:[[-58.2450659,-34.7278576]]}, labs:{pin:[-58.2419503,-34.7239266], puertas:[[-58.2419597,-34.7239901]]}, maths:{pin:[-58.2407308,-34.7239391], puertas:[[-58.2405766,-34.7238634]]}, sixth:{pin:[-58.2401783,-34.7239584], puertas:[[-58.2403247,-34.7240574]]}, humanities:{pin:[-58.2407244,-34.7241613], puertas:[[-58.2408127,-34.7241387]]}, sanford:{pin:[-58.2404854,-34.7245981], puertas:[[-58.2405383,-34.7245276]]}, sanjose:{pin:[-58.2407019,-34.7247754], puertas:[[-58.2407705,-34.72458]]}, hockeypav:{pin:[-58.243599,-34.725903], puertas:[[-58.2436138,-34.7259002]]}, reddragon:{pin:[-58.238982,-34.7226818], puertas:[[-58.2390848,-34.7226866]]}, pileta:{pin:[-58.2412162,-34.7245543], puertas:[[-58.2413384,-34.7246297]]}, boarding:{pin:[-58.2436204,-34.7253614], puertas:[[-58.2435346,-34.725257]]}, cricket:{pin:[-58.2443664,-34.7277962], puertas:[[-58.2443452,-34.7277039]]}, admin:{pin:[-58.2405347,-34.724968], puertas:[[-58.2404908,-34.7250352]]},
  schoolhouse:{pin:[-58.242526,-34.7267015], puertas:[[-58.2424816,-34.7265728]], generico:true}};
const DOORS = {comedor:P3D.comedor.puertas};   // los dos pórticos de las puntas (receta del 3D nuevo)
/* ---- viaje en el tiempo del 3D: etapas y escenas por hito (ver el motor, escenaAnio) ---- */
function historia3d({BY_ID, STOPS, campo}){
// etapas: [[año, escala]]; antes de la primera, 0. Reemplazan al año de la parada
const ETAPAS = {
  houses:[[2001,0.45],[2006,1]],                       // Art Building: planta baja (2001, con las oficinas de las Houses), arriba arte (2006)
  "#rooke":[[1897,0.5],[1908,1],[1960,0]],             // casa de la Quinta Rooke: 1 planta, primer piso con 6 dormitorios (1908), Gran Incendio (1959)
  "#temporal":[[1960,1],[2001,0]],                     // construcción temporaria después del incendio, demolida para el Art Building
  "#caballerizas":[[1897,1],[1995,0]], "#antartida":[[1938,1],[1995,0]],   // demolidas para el Centenary Theatre
  "#tiro":[[1942,1]],                                  // polígono de tiro (1942), hoy depósito detrás de la Guest House
  cricket:[[2025,1]],                                  // Georgian Cricket Pavilion (2025); antes, solo la cancha
  kinder:[[1950,1]],                                   // el edificio original del Kinder fue el pabellón de rugby de los OGs (1950)
};
const ANTES = {kinder:[1950,1988]};                    // en esos años se ve "de antes" (sepia): todavía no es el Kinder
const VIVOS = new Set(["#tiro"]);                      // claves "#" que siguen en pie hoy
const PARTE_DE = {sala2:"kinder"};                     // sectores de una receta sin año propio: siguen al edificio (salvo en su escena)
// lugares del piso (coordenadas de canchas de assets/campus-base.geojson, para elegir la más cercana)
const C_CRICKET = [-58.24257,-34.724814], C_RUG_OG = [-58.23844,-34.722585], C_HOCKEY = [-58.244449,-34.726245];
const A_BROUGHAM = {t:"area", campos:[["hockey",[-58.244111,-34.726829]],["hockey",[-58.243743,-34.727285]],["hockey",C_HOCKEY],["rugby",[-58.244696,-34.727487]]], margen:4, c:"#E9C46A"};
const A_TENIS = {t:"area", id:"labs", c:"#D9824F", op:0.5}, A_PILETA01 = {t:"area", id:"maths", parte:[0.3,0.7,0.25,0.75], c:"#4FB3D9", op:0.6};
const A_PILPREP = {t:"area", centro:[-58.24396,-34.72552], lado:[18,8], c:"#4FB3D9", op:0.6};   // pileta del Prep, detrás del Boarding (ubicación aproximada)
const A_CULTIVO = {t:"area", centro:[-58.2440,-34.7260], lado:[120,90], c:"#A47E3B", op:0.35};  // tierras de Cichero: Boarding y sus canchas (aproximado)
const A_OVALO = {t:"area", centro:C_CRICKET, ovalo:[78,64], c:"#F7E08A", op:0.3};               // la cancha del Quilmes Cricket Club
const A_SANFORD = {t:"area", ids:["sanford","sanjose","admin"], margen:12};
// New Field: 5 ha (224 × 224 m) al norte de Guido, frente a la entrada (ubicación aproximada): del otro lado de la calle,
// lejos del centro del campus
function newField(c){ const m = STOPS.reduce((a, s) => [a[0] + s.lon / STOPS.length, a[1] + s.lat / STOPS.length], [0, 0]);
  return {t:"area", centro:[BY_ID.entrada.lon, BY_ID.entrada.lat], alejar:m, lado:[224,224], c, op:0.3}; }
// escena de cada hito ("año|parada"): p = protagonistas (claves de obra; F: pasó en otro edificio), ver = {clave:[escala, modo]}
// (modo 3 fantasma, 4 incendio/demolición, 5 de antes), capas = dibujos del piso y andamios
const ESC = {
  "1897|cricket":{p:[], capas:[A_OVALO]}, "1898|cricket":{p:[], capas:[A_OVALO]},
  "1898|entrada":{p:["#rooke"]}, "1900|entrada":{p:["#rooke"]}, "1898|houses":{p:["#rooke"]}, "1908|houses":{p:["#rooke"]},
  "1901|labs":{p:[], capas:[A_TENIS, {t:"huella", id:"labs"}]}, "1901|pileta":{p:[], capas:[A_PILETA01, {t:"huella", id:"maths"}]},
  "1902|collegehoy":{p:["#rooke"], capas:[{t:"huella", id:"college"}]}, "1909|sanatorio":{p:["#rooke"], capas:[{t:"huella", id:"sanatorio"}]},
  "1903|sanford":{p:["sanford"], ver:{sanford:[1,5]}, capas:[{t:"area", ids:["sanford"], margen:10, c:"#A8A39A"}]},
  "1917|sanford":{p:[], capas:[Object.assign({}, A_SANFORD, {c:"#A8A39A"})]},
  "1919|sanford":{p:["sanford"], ver:{sanford:[1,5]}}, "1936|sanford":{p:["sanford"], ver:{sanford:[1,5]}}, "1963|sanford":{p:["sanford"], ver:{sanford:[1,5]}},
  "1913|capilla":{p:["capilla"], ver:{capilla:[1,3]}, capas:[{t:"andamio", id:"capilla", h:10}]},
  "1916|teatro":{p:["#caballerizas"]}, "1938|teatro":{p:["#antartida"]},
  "1920|sanatorio":{p:["y1920"]}, "1924|sixth":{p:["y1924"]},
  "1922|labs":{p:[], capas:[A_CULTIVO]}, "1935|entrada":{p:[], capas:[A_BROUGHAM]},
  "1935|reddragon":{p:[], capas:[campo("rugby", C_RUG_OG)]}, "1950|reddragon":{p:[], capas:[campo("rugby", C_RUG_OG)]}, "2011|reddragon":{p:[], capas:[campo("rugby", C_RUG_OG)]},
  "1939|boarding":{p:["boarding"], capas:[A_PILPREP]}, "2000|boarding":{p:["boarding"], capas:[Object.assign({}, A_PILPREP, {c:"#8C6E5A"})]},
  "1942|guesthouse":{p:["#tiro"]},
  "1943|entrada":{p:[], nf:"#F2B544"}, "1996|entrada":{p:[], nf:"#C0504D"},
  "1959|houses":{p:["#rooke"], ver:{"#rooke":[1,4]}}, "1959|comedor":{p:["biblioteca"]},
  "1961|schoolhouse":{p:["schoolhouse"], ver:{schoolhouse:[0.45,3]}, capas:[{t:"andamio", id:"schoolhouse", h:6}]},
  "1963|schoolhouse":{p:["schoolhouse","y1917"], ver:{schoolhouse:[0.8,3]}, capas:[{t:"andamio", id:"schoolhouse", h:10}]},
  "1963|admin":{p:["sanatorio"]}, "1979|admin":{p:["biblioteca"]}, "1972|humanities":{p:["y1919"]},
  "1975|hockey":{p:[], capas:[campo("hockey", C_HOCKEY)]}, "2014|hockey":{p:[], capas:[campo("hockey", [-58.244811,-34.72572], {c:"#5E9CD5"})]},
  "1989|admisiones":{p:["@1989"]}, "2011|kinder":{p:["kinder"]}, "2012|guesthouse":{p:["@2012"]}, "2012|prep":{p:["@2012"]},
  "1966|entrada":{p:["@1966"]},   // los portones del OG Club
  "1995|entrada":{p:["sanjose"], capas:[A_SANFORD]}, "1996|sanjose":{p:["sanford"]},
  "1995|teatro":{p:["teatro"], ver:{"#caballerizas":[1,4], "#antartida":[1,4], teatro:[0.4,3]}, capas:[{t:"andamio", id:"teatro", h:9}]},
  "2021|sanatorio":{p:["sanatorio"], ver:{sanatorio:[1,4]}},
  "2022|cricket":{p:[], capas:[{t:"huella", id:"cricket", lleno:true}]}, "2023|cricket":{p:["cricket"], ver:{cricket:[1,3]}, capas:[{t:"huella", id:"cricket"}]},
  "2027|kinder":{p:["sala2"], ver:{sala2:[1,3]}, capas:[{t:"volumen", obra:"sala2", h:6.4}]},   // Sala de 2 años: proyecto en la sala que hasta 2026 fue K4S (plano de Matías)
};
// dibujos que duran mientras existió lo que muestran: [desde, hasta (sin incluir), capa]
const PERM = [[1901,1928,A_PILETA01], [1939,2000,A_PILPREP]];   // el tenis de 1901-1946 ya está en el piso (campus-base: y/h)
// cancha que se resalta en los hitos de las paradas sin edificio
function campoDe(id, y){ return id === "rugby" ? campo("rugby", [BY_ID.rugby.lon, BY_ID.rugby.lat]) : id === "hockey" ? (y >= 2014 ? campo("hockey", [-58.244811,-34.72572], {c:"#5E9CD5"}) : campo("hockey", C_HOCKEY)) : null; }
const fondoAnio = (y, capas) => y >= 1943 && y < 2003 && !capas.some(c => c.t === "area" && c.lado && c.lado[0] === 224) ? [Object.assign(newField("#E9D9A6"), {op:0.12})] : [];
return {ETAPAS, ANTES, VIVOS, PARTE_DE, ESC, PERM, campoDe, newField, fondoAnio};
}
return {CFG, P3D, historia3d, DOORS, PH, SECTIONS, STOPS, STORIES, EXTRA, NET, VEH, PARKS, GATES, PART_Y, DROPS, TODAY, ERAS, HGEN, REELS, DEST_ALIAS, OG_STOPS};
})();
