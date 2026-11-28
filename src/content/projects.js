export const PLACEHOLDER = '[[RELLENAR'

import VT1 from '../assets/videotranscribe-1.webp'
import VT2 from '../assets/videotranscribe-2.webp'
import VT3 from '../assets/videotranscribe-3.webp'
import VT4 from '../assets/videotranscribe-4.webp'
import VT5 from '../assets/videotranscribe-5.webp'
import VT6 from '../assets/videotranscribe-6.webp'
import VT7 from '../assets/videotranscribe-7.webp'
import VT8 from '../assets/videotranscribe-8.webp'
import VT9 from '../assets/videotranscribe-9.webp'
import UPEU1 from '../assets/upeu-1.webp'
import REPOU1 from '../assets/repo-untumbes-1.webp'
import PORTALU1 from '../assets/portal-untumbes-1.webp'
import PORTALU2 from '../assets/portal-untumbes-2.webp'
import USIL1 from '../assets/appusil-1.webp'
import USIL2 from '../assets/appusil-2.webp'
import USIL3 from '../assets/appusil-3.webp'
import INC1 from '../assets/incluye-1.webp'
import INC2 from '../assets/incluye-2.webp'
import INC3 from '../assets/incluye-3.webp'
import INC4 from '../assets/incluye-4.webp'
import INC5 from '../assets/incluye-5.webp'
import GEO1 from '../assets/geoportal-1.webp'
import GEO2 from '../assets/geoportal-2.webp'
import GEO3 from '../assets/geoportal-3.webp'
import GEO4 from '../assets/geoportal-4.webp'
import GEO5 from '../assets/geoportal-5.webp'
import GEO6 from '../assets/geoportal-6.webp'
import WASI1 from '../assets/wasi-1.webp'
import WASI2 from '../assets/wasi-2.webp'
import WASI3 from '../assets/wasi-3.webp'
import WASI4 from '../assets/wasi-4.webp'
import PRISMPR from '../assets/prismpr.jpg'
import APPOINTMENTS from '../assets/appointments.jpg'
import CODERESOLUTIONS from '../assets/coderesolutions.png'
import ROVER from '../assets/portafolio2.jpeg'
import SMILEDU from '../assets/portafolio3.jpg'
import ROSAR from '../assets/portafolio4.jpg'
import CLINICA from '../assets/portafolio5.jpg'
import MUNI from '../assets/portafolio6.png'
import SERVIZI from '../assets/portafolio7.jpg'
import SERVIZI2 from '../assets/portafolio9.jpeg'
import REPOSITORIO from '../assets/portafolio10.jpg'
import UNTUMBES from '../assets/portafolio11.jpg'
import TRAMITE from '../assets/portafolio16.jpg'
import CYBERTESIS from '../assets/portafolio12.jpg'
import APPUSIL from '../assets/portafolio13.jpg'
import SERIOUSGAME from '../assets/seriousgame.jpg'

export const FEATURED = [
  {
    slug: 'geoportal-tumbes',
    featured: true,
    titleKey: 'projects.geoportal-tumbes.title',
    roleKey: 'projects.geoportal-tumbes.role',
    problemKey: 'projects.geoportal-tumbes.problem',
    solutionKey: 'projects.geoportal-tumbes.solution',
    resultKey: 'projects.geoportal-tumbes.result',
    client: 'Gobierno Regional de Tumbes',
    year: '2026',
    stack: ['Angular', 'Java', 'Spring Boot', 'PostGIS', 'PostgreSQL', 'OpenLayers', 'WMS/WFS', 'Azure', 'Python', 'TypeScript'],
    link: 'https://ider.regiontumbes.gob.pe/geoportal/',
    image: GEO4,
    gallery: [GEO4, GEO2, GEO3, GEO1, GEO5, GEO6],
  },
  {
    slug: 'incluye-mas',
    featured: true,
    titleKey: 'projects.incluye-mas.title',
    roleKey: 'projects.incluye-mas.role',
    problemKey: 'projects.incluye-mas.problem',
    solutionKey: 'projects.incluye-mas.solution',
    resultKey: 'projects.incluye-mas.result',
    client: 'Gobierno Regional de Tumbes',
    year: '2026',
    stack: ['Angular', 'Node.js', 'PostgreSQL', 'Docker', 'TypeScript', 'Sass'],
    image: INC1,
    gallery: [INC1, INC2, INC3, INC4, INC5],
  },
  {
    slug: 'wasi',
    featured: true,
    titleKey: 'projects.wasi.title',
    roleKey: 'projects.wasi.role',
    problemKey: 'projects.wasi.problem',
    solutionKey: 'projects.wasi.solution',
    resultKey: 'projects.wasi.result',
    client: 'CodeResolutions',
    year: '2026',
    stack: ['Angular', 'Go', 'Flutter', 'PostgreSQL', 'MapLibre GL', 'Supabase', 'Python', 'WebSockets', 'TypeScript', 'Riverpod'],
    link: 'https://wasi-peru.vercel.app/',
    image: WASI2,
    gallery: [WASI2, WASI3, WASI4, WASI1],
  },
  {
    slug: 'videotranscribe',
    featured: true,
    titleKey: 'projects.videotranscribe.title',
    roleKey: 'projects.videotranscribe.role',
    problemKey: 'projects.videotranscribe.problem',
    solutionKey: 'projects.videotranscribe.solution',
    resultKey: 'projects.videotranscribe.result',
    client: 'Universidad Nacional de Tumbes',
    year: '2025',
    stack: ['Angular', 'Python', 'OpenAI API', 'FastAPI', 'PostgreSQL', 'WebRTC', 'FFmpeg'],
    link: 'https://videotranscribe.untumbes.edu.pe/',
    image: VT1,
    gallery: [VT1, VT2, VT3, VT4, VT5, VT6, VT7, VT8, VT9],
  },
  {
    slug: 'cybertesis-unmsm',
    featured: true,
    titleKey: 'projects.cybertesis-unmsm.title',
    roleKey: 'projects.cybertesis-unmsm.role',
    problemKey: 'projects.cybertesis-unmsm.problem',
    solutionKey: 'projects.cybertesis-unmsm.solution',
    resultKey: 'projects.cybertesis-unmsm.result',
    client: 'Universidad Nacional Mayor de San Marcos',
    year: '2023',
    stack: ['Angular', 'Spring Boot', 'PostgreSQL', 'React'],
    link: 'https://cybertesis.unmsm.edu.pe/',
    image: CYBERTESIS,
  },
  {
    slug: 'prism-pr',
    featured: true,
    titleKey: 'projects.prism-pr.title',
    roleKey: 'projects.prism-pr.role',
    problemKey: 'projects.prism-pr.problem',
    solutionKey: 'projects.prism-pr.solution',
    resultKey: 'projects.prism-pr.result',
    client: 'Producto propio',
    year: '2025',
    stack: ['TypeScript', 'Node.js', 'Express', 'GitHub API', 'PostgreSQL', 'Docker', 'AWS'],
    link: 'https://prisms-app.onrender.com/',
    image: PRISMPR,
  },
  {
    slug: 'code-resolutions',
    featured: true,
    titleKey: 'projects.code-resolutions.title',
    roleKey: 'projects.code-resolutions.role',
    problemKey: 'projects.code-resolutions.problem',
    solutionKey: 'projects.code-resolutions.solution',
    resultKey: 'projects.code-resolutions.result',
    client: 'Cofundador',
    year: '2023—',
    stack: ['React', 'Angular', 'Node.js', 'Golang', 'NestJS', 'Spring Boot', 'AWS', 'Docker', 'Kubernetes', 'Cloudflare'],
    link: 'https://coderesolutions.com/',
    image: CODERESOLUTIONS,
  },
]

export const ARCHIVE = [
  {
    slug: 'sistema-de-citas', titleKey: 'projects.sistema-de-citas.title',
    client: 'Instituto Nacional de Salud del Niño San Borja', year: '2024', featured: false,
    stack: ['React', 'Node.js', 'Golang', 'NestJS', 'PostgreSQL', 'Redis', 'WebSockets'],
    link: 'https://portal.insnsb.gob.pe/', image: APPOINTMENTS,
  },
  {
    slug: 'albergue-canina', titleKey: 'projects.albergue-canina.title',
    client: 'Albergue Canina', year: '2023', featured: false,
    stack: ['React', 'Node.js', 'MongoDB', 'Express', 'Material-UI'],
    link: 'https://www.rover.com/', image: ROVER,
  },
  {
    slug: 'startup-educacion', titleKey: 'projects.startup-educacion.title',
    client: 'Startup Educación', year: '2023', featured: false,
    stack: ['React', 'Golang', 'PostgreSQL', 'Redux', 'Stripe API'],
    link: 'https://smiledu.com/', image: SMILEDU,
  },
  {
    slug: 'gimnasio', titleKey: 'projects.gimnasio.title',
    client: 'Gimnasio', year: '2023', featured: false,
    stack: ['Angular', 'NestJs', 'MySQL', 'Tailwind CSS', 'Chart.js'],
    link: 'https://rosar.netlify.app/', image: ROSAR,
  },
  {
    slug: 'centro-de-salud', titleKey: 'projects.centro-de-salud.title',
    client: 'Clínica Luz de Esperanza', year: '2023', featured: false,
    stack: ['React', 'Node.js', 'PostgreSQL', 'JWT Auth', 'Email API'],
    link: 'https://www.clinicaluzdeesperanza.pe/', image: CLINICA,
  },
  {
    slug: 'muni-tumbes', titleKey: 'projects.muni-tumbes.title',
    client: 'Municipalidad Provincial de Tumbes', year: '2022', featured: false,
    stack: ['Php', 'Java Spring', 'PostgreSQL', 'Bootstrap', 'PDF generation'],
    link: 'https://www.munitumbes.gob.pe/web-mpt/', image: MUNI,
  },
  {
    slug: 'empresa-eolica', titleKey: 'projects.empresa-eolica.title',
    client: 'Servizi Solari', year: '2022', featured: false,
    stack: ['React', 'WebSocket', 'NestJs', 'Golang', 'PostgreSQL'],
    link: 'https://servizisolarisrls.com/', image: SERVIZI,
  },
  {
    slug: 'upeu',
    titleKey: 'projects.upeu.title',
    roleKey: 'projects.upeu.role',
    problemKey: 'projects.upeu.problem',
    solutionKey: 'projects.upeu.solution',
    resultKey: 'projects.upeu.result',
    client: 'Universidad Peruana Unión',
    year: '2023',
    featured: false,
    stack: ['Angular', 'Spring Boot', 'Spring Security', 'Spring Data JPA', 'Thymeleaf', 'MySQL', 'Docker', 'AWS', 'Bootstrap'],
    link: 'https://upeu.edu.pe/',
    image: UPEU1,
  },
  {
    slug: 'repositorio-untumbes',
    titleKey: 'projects.repositorio-untumbes.title',
    roleKey: 'projects.repositorio-untumbes.role',
    problemKey: 'projects.repositorio-untumbes.problem',
    solutionKey: 'projects.repositorio-untumbes.solution',
    resultKey: 'projects.repositorio-untumbes.result',
    client: 'Universidad Nacional de Tumbes',
    year: '2024',
    featured: false,
    stack: ['Angular', 'GraphQL', 'Node.js', 'PostgreSQL'],
    link: 'https://repositorio.untumbes.edu.pe/',
    image: REPOU1,
  },
  {
    slug: 'portal-untumbes',
    titleKey: 'projects.portal-untumbes.title',
    roleKey: 'projects.portal-untumbes.role',
    problemKey: 'projects.portal-untumbes.problem',
    solutionKey: 'projects.portal-untumbes.solution',
    resultKey: 'projects.portal-untumbes.result',
    client: 'Universidad Nacional de Tumbes',
    year: '2024',
    featured: false,
    stack: ['Angular', 'Spring Boot', 'Golang', 'NestJS', 'MySQL', 'Redis'],
    link: 'https://untumbes.edu.pe/',
    image: PORTALU1,
    gallery: [PORTALU1, PORTALU2],
  },
  {
    slug: 'tramite-documentario', titleKey: 'projects.tramite-documentario.title',
    client: 'Entidad pública', year: '2024', featured: false,
    stack: ['Angular', 'MongoDB', 'Express', 'Spring Boot', 'PostgreSQL'],
    link: 'https://tramite-documentario.pages.dev/', image: TRAMITE,
  },
  {
    slug: 'app-usil',
    titleKey: 'projects.app-usil.title',
    roleKey: 'projects.app-usil.role',
    problemKey: 'projects.app-usil.problem',
    solutionKey: 'projects.app-usil.solution',
    resultKey: 'projects.app-usil.result',
    client: 'Universidad San Ignacio de Loyola',
    year: '2023',
    featured: false,
    stack: ['Node.js', 'MongoDB', 'PostgreSQL', 'Firebase', 'Flutter'],
    link: 'https://appusil.com/',
    image: USIL1,
    gallery: [USIL1, USIL2, USIL3],
  },
  {
    slug: 'serious-game-usil', titleKey: 'projects.serious-game-usil.title',
    client: 'Universidad San Ignacio de Loyola', year: '2023', featured: false,
    stack: ['PHP', 'Golang', 'Python', 'Kotlin', 'MySQL', 'WebSocket', 'Redis', 'TensorFlow'],
    link: 'https://serious-game.42web.io/main/views/index.php', image: SERIOUSGAME,
  },
]

export const getProject = (slug) =>
  [...FEATURED, ...ARCHIVE].find((p) => p.slug === slug)
