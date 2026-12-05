/**
 * Ahorro de lecturas de Firestore (cuota diaria: 50 000 en el plan Spark). Sin emulador: un Firestore falso cuenta
 * cuántas lecturas (documentos devueltos) y consultas se hacen.
 *   cd tests && node lecturas.test.mjs
 */
import { state } from '../js/core/state.js';
import * as store from '../js/db/store.js';
import * as G from '../js/game/retos.js';

let ok = 0, mal = 0;
const t = (n, c, extra = '') => { c ? ok++ : mal++; console.log(`  ${c ? '✓' : '✗'} ${n}${c ? '' : '  ' + extra}`); };

/* ── Firestore falso: una "base" por colección; cada getDocs devuelve y cuenta sus documentos ── */
const datos = {};          // 'sessions' → [{id, ...}]
let lecturas = 0, consultas = 0, gets = 0;
const fake = {
  doc: (db, ...p) => ({ ruta: p.join('/') }),
  collection: (db, ...p) => ({ col: p.join('/') }),
  where: (c, o, v) => ({ c, o, v }),
  orderBy: () => ({}), limit: () => ({}),
  query: (col, ...f) => ({ ...col, filtros: f.filter((x) => x.c) }),
  getDocs: async (q) => {
    consultas++;
    const docs = (datos[q.col] || []).filter((d) => q.filtros.every(({ c, o, v }) => (o === '==' ? d[c] === v : o === 'in' ? v.includes(d[c]) : true)));
    lecturas += docs.length;
    return { docs: docs.map((d) => ({ id: d.id, data: () => { const { id, ...r } = d; return r; } })) };
  },
  getDoc: async (r) => { gets++; lecturas++; const [col, id] = [r.ruta.split('/').slice(0, -1).join('/'), r.ruta.split('/').at(-1)]; const d = (datos[col] || []).find((x) => x.id === id); return { exists: () => !!d, id, data: () => d }; },
  setDoc: async (r, v) => { const col = r.ruta.split('/').slice(0, -1).join('/'), id = r.ruta.split('/').at(-1); datos[col] = [...(datos[col] || []).filter((d) => d.id !== id), { id, ...v }]; },
  updateDoc: async () => {}, deleteDoc: async () => {}, addDoc: async () => ({ id: 'x' }),
  writeBatch: () => { const ops = []; return { set: (r, v) => ops.push([r, v]), update() {}, delete() {}, commit: async () => { for (const [r, v] of ops) await fake.setDoc(r, v); } }; },
  serverTimestamp: () => 0, increment: (n) => n, arrayUnion: (...v) => v,
};
store._inyectarFirebase({ db: {}, fs: fake });
state.modo = 'firebase';
state.user = { uid: 'ana' };

const dia = G.retosDelDia('2026-03-02', 4, 'ana').map((r) => r.id);
const sesiones = Array.from({ length: 40 }, (_, i) => ({ id: `s${i}`, uid: 'ana', dia: '2026-03-02' }));
datos.sessions = sesiones;
datos.challenge_progress = [
  ...Array.from({ length: 90 }, (_, i) => ({ id: `ana_vieja${i}`, uid: 'ana', retoId: `2025-12-${String((i % 28) + 1).padStart(2, '0')}-${(i % 3) + 1}`, completado: true })),   // historial de meses
  { id: `ana_${dia[0]}`, uid: 'ana', retoId: dia[0], completado: true },
];

console.log('Caché de lecturas (store.consultar / leer con cacheMs)');
const q = () => store.consultar('sessions', { donde: [['uid', '==', 'ana'], ['dia', '==', '2026-03-02']], cacheMs: 60000 });
lecturas = 0; await q();
t('la primera consulta lee los 40 documentos', lecturas === 40, String(lecturas));
await q(); await q(); await q();
t('repetirla tres veces más NO vuelve a leer', lecturas === 40 && consultas === 1, `${lecturas}/${consultas}`);
const [a, b] = await Promise.all([store.consultar('sessions', { donde: [['uid', '==', 'ana'], ['dia', '==', 'otro']], cacheMs: 60000 }), store.consultar('sessions', { donde: [['uid', '==', 'ana'], ['dia', '==', 'otro']], cacheMs: 60000 })]);
t('dos consultas idénticas a la vez = una sola', consultas === 2 && a.length === 0 && b.length === 0, String(consultas));
const x = await q(); x.pop(); x[0].mutado = true;
t('quien recibe la lista no puede dañar la caché', (await q()).length === 40 && !(await q())[0].mutado);
await store.escribir('sessions/nueva', { uid: 'ana', dia: '2026-03-02' });
lecturas = 0; const tras = await q();
t('al escribir en la colección se invalida y se ve el dato nuevo', tras.length === 41 && lecturas === 41, `${tras.length}/${lecturas}`);
await store.lote([{ tipo: 'set', ruta: 'sessions/otra', datos: { uid: 'ana', dia: '2026-03-02' } }]);
t('un lote también invalida', (await q()).length === 42);
state.user = { uid: 'beto' }; consultas = 0; await q();
t('otro usuario en el mismo equipo no usa la caché de Ana', consultas === 1);
store.limpiarCache(); state.user = { uid: 'ana' }; consultas = 0; await q(); await q();
t('limpiarCache() (al cerrar sesión) olvida todo', consultas === 1);
consultas = 0; await store.consultar('sessions', { donde: [['uid', '==', 'ana'], ['dia', '==', '2026-03-02']] }); await store.consultar('sessions', { donde: [['uid', '==', 'ana'], ['dia', '==', '2026-03-02']] });
t('sin cacheMs el comportamiento no cambia (cada llamada consulta)', consultas === 2);
gets = 0; await store.leer('classes/c1', { cacheMs: 5000 }); await store.leer('classes/c1', { cacheMs: 5000 });
t('leer() con cacheMs también se reutiliza', gets === 1);

console.log('Retos diarios: solo se leen los de hoy');
lecturas = 0; const rec = await G.retosReclamados('ana', '2026-03-02');
t('con 90 reclamados antiguos solo cuesta 1 lectura (el de hoy)', lecturas === 1 && rec.has(dia[0]) && rec.size === 1, `${lecturas} ${[...rec]}`);
lecturas = 0; await G.retosReclamados('ana', '2026-03-02');
t('y repetirlo no cuesta nada', lecturas === 0);

console.log('Escucha en vivo no consulta de más');
const llamadas = []; fake.onSnapshot = (ref, cb) => { llamadas.push(ref); return () => {}; };
const baja = store.escucharColeccion('challenge_entries', { donde: [['challengeId', '==', 'r1']] }, () => {});
await new Promise((r) => setTimeout(r, 20));
t('escucharColeccion usa onSnapshot (no consulta en bucle)', llamadas.length === 1); baja();

console.log(`\n${ok} bien, ${mal} mal`);
process.exit(mal ? 1 : 0);
