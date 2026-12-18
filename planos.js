// Datos de los planos de Mantenimiento (carpeta de Matías Videla, 2026).
// dims: superficie construida por planta (m²) y cantidad de plantas, de "Superficie edificada x unid.xlsx".
// add: fechas y puntos nuevos por parada (se suman a los de la ficha, como ampliado.js).
const PLANOS = {
  total: 23389.5,
  dims: {
    kinder: [1380, 1], prep: [1511, 3], admisiones: [100, 2], comedor: [880, 1], boarding: [956, 2],
    pavilion: [114, 1], labs: [656, 1], sanatorio: [409.5, 1], teatro: [1128, 1], sanford: [420, 1],
    humanities: [224, 2], sixth: [356, 1], hmhouse: [283, 2], capilla: [277, 1], guesthouse: [222, 3],
    sanjose: [1295, 1], cricket: [240, 1]
  },
  add: {
    cricket: {
      es: {
        timeline: [[2022, "Se elige dónde va el pabellón nuevo: el lugar con mejor vista a la cancha"], [2023, "Diseño final del pabellón nuevo"], [2025, "Se inaugura el Georgian Cricket Pavilion"]],
        bullets: [["El pabellón nuevo", "Se inauguró en 2025. Se ubicó en la esquina desde donde mejor se ve la cancha de cricket. Tiene planta baja vidriada, terraza con baranda para seguir el partido, una vitrina con los trofeos del colegio y un jardín pensado para el lugar."]]
      },
      en: {
        timeline: [[2022, "The site for the new pavilion is chosen: the spot with the best view of the ground"], [2023, "Final design of the new pavilion"], [2025, "The Georgian Cricket Pavilion opens"]],
        bullets: [["The new pavilion", "It opened in 2025. It stands in the corner with the best view of the cricket ground. It has a glazed ground floor, a railed terrace to follow the match, a cabinet with the school’s trophies and a garden designed for the site."]]
      }
    },
    kinder: {
      es: {
        timeline: [[2027, "Sala de 2 años"]],
        bullets: [["Sala de 2 años", "Para el ciclo 2027 el Kinder suma una sala de 2 años, con su propio cambiador y baño."]]
      },
      en: {
        timeline: [[2027, "Two-year-old class"]],
        bullets: [["A class for two-year-olds", "From the 2027 school year, the Kindergarten adds a class for two-year-olds, with its own changing area and toilets."]]
      }
    }
  }
};
