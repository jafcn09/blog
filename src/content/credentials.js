import EV1 from '../assets/evento-1.webp'
import EV2 from '../assets/evento-2.webp'
import EV3 from '../assets/evento-3.webp'
import EV4 from '../assets/evento-4.webp'
import EV5 from '../assets/evento-5.webp'
import EV6 from '../assets/evento-6.webp'
import EV7 from '../assets/evento-7.webp'

// El rol es el que consta en cada acreditacion. Decir "ponente" donde pone
// "asistente" destruiria la credibilidad del resto de la pagina.
// `type` deja entrar estudios ('education') en la misma lista sin tocar el
// componente.
export const CREDENTIALS = [
  { key: 'aws-security', type: 'event', year: '2024', organizer: 'AWS LATAM', image: EV1 },
  { key: 'gcp-founder', type: 'event', year: '2024', organizer: 'Google Cloud', image: EV2 },
  { key: 'purview', type: 'event', year: '2024', organizer: 'Microsoft LATAM', image: EV3 },
  { key: 'microsoft-transformacion', type: 'event', year: '2024', organizer: 'Microsoft LATAM', image: EV4 },
  { key: 'camp-innovacion', type: 'event', year: '2023', organizer: 'AndA Perú', image: EV5 },
  { key: 'camp-liderazgo', type: 'event', year: '2023', organizer: 'AndA Perú', image: EV6 },
  { key: 'build-colombia', type: 'event', year: '2023', organizer: 'Microsoft + Platzi', image: EV7 },
]
