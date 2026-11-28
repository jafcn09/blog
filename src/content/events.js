import EV1 from '../assets/evento-1.webp'
import EV2 from '../assets/evento-2.webp'
import EV3 from '../assets/evento-3.webp'
import EV4 from '../assets/evento-4.webp'
import EV5 from '../assets/evento-5.webp'
import EV6 from '../assets/evento-6.webp'
import EV7 from '../assets/evento-7.webp'

// El rol es el que consta en cada acreditacion. Decir "ponente" donde pone
// "asistente" destruiria la credibilidad del resto de la pagina.
export const EVENTS = [
  { key: 'aws-security', year: '2024', organizer: 'AWS LATAM', image: EV1 },
  { key: 'gcp-founder', year: '2024', organizer: 'Google Cloud', image: EV2 },
  { key: 'purview', year: '2024', organizer: 'Microsoft LATAM', image: EV3 },
  { key: 'microsoft-transformacion', year: '2024', organizer: 'Microsoft LATAM', image: EV4 },
  { key: 'camp-innovacion', year: '2023', organizer: 'AndA Perú', image: EV5 },
  { key: 'camp-liderazgo', year: '2023', organizer: 'AndA Perú', image: EV6 },
  { key: 'build-colombia', year: '2023', organizer: 'Microsoft + Platzi', image: EV7 },
]
