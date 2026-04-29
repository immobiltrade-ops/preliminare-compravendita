'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { createClient } from '../../lib/supabase'

// ─────────────────────────────────────────────────────────────────────────────
// Factory functions
// ─────────────────────────────────────────────────────────────────────────────

const newVenditore = () => ({
  tipo: 'persona_fisica', cognome_nome: '', genere: 'M',
  luogo_nascita: '', prov_nascita: '', data_nascita: '',
  codice_fiscale: '', tipo_documento: '', num_documento: '',
  via_residenza: '', civico_residenza: '', comune_residenza: '', prov_residenza: '',
  quota: '', diritto: 'piena proprieta',
})

const newAcquirente = () => ({
  cognome_nome: '', genere: 'M',
  luogo_nascita: '', prov_nascita: '', data_nascita: '',
  codice_fiscale: '', tipo_documento: '', num_documento: '',
  via_residenza: '', civico_residenza: '', comune_residenza: '', prov_residenza: '',
  stato_civile: 'celibe/nubile', quota: '', diritto: 'piena proprieta',
})

const newNceu    = () => ({ mappale: '', sub: '', cat: '', classe: '', consistenza: '', rendita: '', tipo_acquisto: 'prima_casa' })
const newNct     = () => ({ mappale: '', sub: '', qualita: '', classe: '', superficie: '' })
const newAssegno = () => ({ banca: '', importo: '' })

// ─────────────────────────────────────────────────────────────────────────────
// Stato iniziale
// ─────────────────────────────────────────────────────────────────────────────

const datiIniziali = {
  // Venditori
  venditori: [], venditori_comune_residenza: '', venditori_prov_residenza: '', venditori_regime_patrimoniale: 'separazione dei beni',
  // Acquirenti
  acquirenti: [], acquirenti_comune_residenza: '', acquirenti_prov_residenza: '',
  // Immobile comune
  immobile_comune: '', immobile_via: '', immobile_civico: '', immobile_piano: '',
  immobile_composizione: '', immobile_pertinenze: '', immobile_confini: '', immobile_eccezioni: '',
  // Immobile commerciale
  in_condominio: false,
  negozio_superficie: '', negozio_destinazione_uso: '',
  ufficio_superficie: '',
  capannone_superficie_coperta: '', capannone_superficie_scoperta: '', capannone_altezza_utile: '',
  magazzino_superficie: '',
  autorimessa_posti_auto: '', autorimessa_superficie: '',
  // Catasto
  cat_comune: '', cat_foglio_num: '', cat_foglio_lettere: '', nceu: [], nct: [],
  // Provenienza
  provenienze: [],
  // Urbanistica
  titoli: [],
  agibilita_situazione: 'presente', agibilita_comune: '', agibilita_data: '', agibilita_protocollo: '', agibilita_oneri_carico: 'Venditrice',
  // APE
  ape_classe: '', ape_codice: '', ape_scadenza: '',
  // Prezzo
  prezzo_totale_euro: '', prezzo_totale_lettere: '',
  caparra_totale_euro: '', caparra_totale_lettere: '',
  saldo_euro: '', saldo_lettere: '', assegni: [],
  // Rogito
  rogito_data_limite: '', notaio_cognome_nome: '', notaio_comune: '', notaio_via: '',
  preliminare_luogo: 'Galliate', preliminare_data: '',
  // Fiscale
  regime_fiscale: 'registro', detrazioni_condizione: 'non si trasmette',
}

// ─────────────────────────────────────────────────────────────────────────────
// Sezioni sidebar
// ─────────────────────────────────────────────────────────────────────────────

const sezioni = [
  { id: 'venditori',   label: 'Venditori'   },
  { id: 'acquirenti',  label: 'Acquirenti'  },
  { id: 'immobile',    label: 'Immobile'    },
  { id: 'catasto',     label: 'Catasto'     },
  { id: 'provenienza', label: 'Provenienza' },
  { id: 'urbanistica', label: 'Urbanistica' },
  { id: 'ape',         label: 'APE'         },
  { id: 'prezzo',      label: 'Prezzo'      },
  { id: 'rogito',      label: 'Rogito'      },
  { id: 'fiscale',     label: 'Fiscale'     },
]

// ─────────────────────────────────────────────────────────────────────────────
// Componenti UI
// ─────────────────────────────────────────────────────────────────────────────

function Input({ label, value, onChange, type = 'text', placeholder = '' }) {
  return (
    <div className="mb-3">
      <label className="block text-xs font-medium text-gray-500 mb-1">{label}</label>
      <input type={type} value={value || ''} onChange={e => onChange(e.target.value)} placeholder={placeholder}
        className="w-full border border-gray-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
    </div>
  )
}

function Select({ label, value, onChange, options }) {
  return (
    <div className="mb-3">
      <label className="block text-xs font-medium text-gray-500 mb-1">{label}</label>
      <select value={value || ''} onChange={e => onChange(e.target.value)}
        className="w-full border border-gray-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
        {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  )
}

function Textarea({ label, value, onChange, rows = 3 }) {
  return (
    <div className="mb-3">
      <label className="block text-xs font-medium text-gray-500 mb-1">{label}</label>
      <textarea value={value || ''} onChange={e => onChange(e.target.value)} rows={rows}
        className="w-full border border-gray-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-vertical" />
    </div>
  )
}

function SezioneTitle({ children }) {
  return <h2 className="text-base font-semibold text-gray-800 mb-4 pb-2 border-b border-gray-200">{children}</h2>
}

function SottotitoloSezione({ children }) {
  return <h3 className="text-sm font-semibold text-gray-600 mb-2 mt-4">{children}</h3>
}

function InfoBox({ color = 'blue', children }) {
  const colors = {
    blue:   'bg-blue-50 border-blue-100 text-blue-800',
    green:  'bg-green-50 border-green-100 text-green-800',
    amber:  'bg-amber-50 border-amber-200 text-amber-800',
    orange: 'bg-orange-50 border-orange-100 text-orange-800',
  }
  return (
    <div className={`border rounded-lg p-3 text-xs mb-3 ${colors[color]}`}>{children}</div>
  )
}

function Grid2({ children }) { return <div className="grid grid-cols-2 gap-3">{children}</div> }
function Grid3({ children }) { return <div className="grid grid-cols-3 gap-3">{children}</div> }

// ─────────────────────────────────────────────────────────────────────────────
// Componente principale
// ─────────────────────────────────────────────────────────────────────────────

export default function DettaglioPreliminarePage() {
  const router   = useRouter()
  const params   = useParams()
  const id       = params.id
  const supabase = createClient()

  const [contratto, setContratto]     = useState(datiIniziali)
  const [tipo, setTipo]               = useState('')
  const [sezioneAttiva, setSezioneAttiva] = useState('venditori')
  const [salvato, setSalvato]         = useState(true)
  const [caricato, setCaricato]       = useState(false)
  const [errore, setErrore]           = useState(null)
  const [generandoPdf, setGenerandoPdf]   = useState(false)
  const [generandoWord, setGenerandoWord] = useState(false)

  const contrattoRef          = useRef(contratto)
  const saveTimerRef          = useRef(null)
  const contrattoPrecedenteRef = useRef(null)

  useEffect(() => { contrattoRef.current = contratto }, [contratto])

  // ── Classificatori tipo (disponibili ovunque nel componente) ──────────────
  const COMMERCIALI = ['negozio', 'ufficio', 'capannone', 'magazzino', 'autorimessa']
  const SENZA_APE   = ['capannone', 'magazzino', 'autorimessa']
  const SENZA_AGIB  = ['capannone', 'magazzino', 'autorimessa']

  const isCommerciale = COMMERCIALI.includes(tipo)
  const hasApe        = !SENZA_APE.includes(tipo)
  const hasAgibilita  = !SENZA_AGIB.includes(tipo)

  // ── Caricamento ──────────────────────────────────────────────────────────

  useEffect(() => {
    async function carica() {
      const { data, error } = await supabase.from('preliminari').select('*').eq('id', id).single()
      if (error) { setErrore('Impossibile caricare il preliminare. Verifica la connessione.'); return }
      const t = data.tipo || ''
      const datiCaricati = { ...datiIniziali, ...(data.dati || {}) }
      // Normalizza regime fiscale per commerciale
      if (COMMERCIALI.includes(t)) {
        if (!datiCaricati.regime_fiscale || datiCaricati.regime_fiscale === 'registro') {
          datiCaricati.regime_fiscale = 'registro_9'
        }
      }
      setTipo(t)
      setContratto(datiCaricati)
      contrattoPrecedenteRef.current = JSON.stringify(datiCaricati)
      setCaricato(true)
    }
    carica()
  }, [id])

  // ── Autosave ─────────────────────────────────────────────────────────────

  useEffect(() => {
    if (!caricato) return
    const corrente = JSON.stringify(contratto)
    if (corrente === contrattoPrecedenteRef.current) return
    setSalvato(false)
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current)
    saveTimerRef.current = setTimeout(() => { salva() }, 2000)
    return () => { if (saveTimerRef.current) clearTimeout(saveTimerRef.current) }
  }, [contratto, caricato])

  async function salva() {
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current)
    const daUsare = contrattoRef.current
    const { error } = await supabase.from('preliminari').update({ dati: daUsare, aggiornato_il: new Date().toISOString() }).eq('id', id)
    if (!error) { contrattoPrecedenteRef.current = JSON.stringify(daUsare); setSalvato(true) }
  }

  // ── Helpers state ─────────────────────────────────────────────────────────

  function aggiorna(campo, valore) { setContratto(prev => ({ ...prev, [campo]: valore })) }

  function aggiornaArray(campo, index, subCampo, valore) {
    setContratto(prev => {
      const arr = [...(prev[campo] || [])]
      arr[index] = { ...arr[index], [subCampo]: valore }
      return { ...prev, [campo]: arr }
    })
  }

  function aggiungiAllaLista(campo, factory) {
    setContratto(prev => ({ ...prev, [campo]: [...(prev[campo] || []), factory()] }))
  }

  function rimuoviDallaLista(campo, index) {
    setContratto(prev => { const arr = [...(prev[campo] || [])]; arr.splice(index, 1); return { ...prev, [campo]: arr } })
  }

  function aggiornaStringaInLista(campo, index, valore) {
    setContratto(prev => { const arr = [...(prev[campo] || [])]; arr[index] = valore; return { ...prev, [campo]: arr } })
  }

  // ── Generazione PDF ───────────────────────────────────────────────────────

  async function generaPdf() {
    setGenerandoPdf(true)
    try {
      const res = await fetch('/api/genera-pdf', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ dati: contratto, tipo }) })
      if (!res.ok) throw new Error(`Errore API genera-pdf: ${res.status}`)
      const { testo } = await res.json()
      const pdfMakeModule  = await import('pdfmake/build/pdfmake')
      const pdfFontsModule = await import('pdfmake/build/vfs_fonts')
      const pdfMake  = pdfMakeModule.default  || pdfMakeModule
      const pdfFonts = pdfFontsModule.default || pdfFontsModule
      pdfMake.vfs = pdfFonts.pdfMake?.vfs || pdfFonts.vfs
      const righe = testo.split('\n')
      const content = righe.map(riga => {
        if (!riga.trim()) return { text: ' ', margin: [0, 3] }
        const isTitolo = riga.startsWith('Art.') || riga.startsWith('CONTRATTO PRELIMINARE') || riga.startsWith('LETTO, CONFERMATO')
        return { text: riga, bold: isTitolo, fontSize: isTitolo ? 10 : 9, margin: [0, isTitolo ? 4 : 1] }
      })
      const nomeV   = contratto.venditori?.[0]?.cognome_nome?.split(' ')[0] || 'Venditore'
      const dataOggi = new Date().toLocaleDateString('it-IT').replace(/\//g, '-')
      const nomiV   = contratto.venditori?.map(v => v.cognome_nome).filter(Boolean).join(' — ') || ''
      const nomiA   = contratto.acquirenti?.map(a => a.cognome_nome).filter(Boolean).join(' — ') || ''
      const docDef  = {
        pageSize: 'A4', pageMargins: [60, 70, 60, 70], defaultStyle: { fontSize: 10 },
        header: (p, t) => ({ columns: [{ text: `Data: ${dataOggi}`, fontSize: 8, color: '#666666', margin: [60, 20, 0, 0] }, { text: `Pag. ${p} / ${t}`, fontSize: 8, color: '#666666', alignment: 'right', margin: [0, 20, 60, 0] }] }),
        footer: () => ({ columns: [{ text: nomiV ? `Venditori: ${nomiV}` : '', fontSize: 7, color: '#999999', margin: [60, 0, 0, 20] }, { text: nomiA ? `Acquirenti: ${nomiA}` : '', fontSize: 7, color: '#999999', alignment: 'right', margin: [0, 0, 60, 20] }] }),
        content,
      }
      pdfMake.createPdf(docDef).download(`preliminare_${nomeV}_${dataOggi}.pdf`)
    } catch (err) { alert('Errore nella generazione del PDF: ' + err.message) }
    finally { setGenerandoPdf(false) }
  }

  // ── Generazione Word ──────────────────────────────────────────────────────

  async function generaWord() {
    setGenerandoWord(true)
    try {
      const res = await fetch('/api/genera-docx', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ formato: 'bollo', dati: contratto, tipo }) })
      if (!res.ok) throw new Error(`Errore API genera-docx: ${res.status}`)
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      const nomeV   = contratto.venditori?.[0]?.cognome_nome?.split(' ')[0] || 'Venditore'
      const dataOggi = new Date().toLocaleDateString('it-IT').replace(/\//g, '-')
      a.download = `preliminare_${nomeV}_${dataOggi}.docx`
      a.click()
      URL.revokeObjectURL(url)
    } catch (err) { alert('Errore nella generazione del documento Word: ' + err.message) }
    finally { setGenerandoWord(false) }
  }

  // ─────────────────────────────────────────────────────────────────────────
  // Render sezioni
  // ─────────────────────────────────────────────────────────────────────────

  function renderVenditori() {
    return (
      <div>
        <SezioneTitle>Venditori</SezioneTitle>
        {(contratto.venditori || []).map((v, i) => (
          <div key={i} className="bg-white border border-gray-200 rounded-lg p-4 mb-4">
            <div className="flex justify-between items-center mb-3">
              <span className="text-sm font-semibold text-gray-700">Venditore {i + 1}</span>
              <button onClick={() => rimuoviDallaLista('venditori', i)} className="text-red-500 text-xs hover:text-red-700 font-medium">Rimuovi</button>
            </div>
            <Select label="Tipo soggetto" value={v.tipo} onChange={val => aggiornaArray('venditori', i, 'tipo', val)}
              options={[{ value: 'persona_fisica', label: 'Persona fisica' }, { value: 'societa', label: 'Società' }, { value: 'erede', label: 'Erede' }, { value: 'tutore', label: 'Tutore' }]} />
            <Grid2>
              <Input label="Cognome e Nome" value={v.cognome_nome} onChange={val => aggiornaArray('venditori', i, 'cognome_nome', val)} />
              <Select label="Genere" value={v.genere} onChange={val => aggiornaArray('venditori', i, 'genere', val)}
                options={[{ value: 'M', label: 'Maschile (M)' }, { value: 'F', label: 'Femminile (F)' }]} />
            </Grid2>
            <Grid3>
              <Input label="Luogo di nascita" value={v.luogo_nascita} onChange={val => aggiornaArray('venditori', i, 'luogo_nascita', val)} />
              <Input label="Prov." value={v.prov_nascita} onChange={val => aggiornaArray('venditori', i, 'prov_nascita', val)} />
              <Input label="Data di nascita" type="date" value={v.data_nascita} onChange={val => aggiornaArray('venditori', i, 'data_nascita', val)} />
            </Grid3>
            <Grid2>
              <Input label="Codice Fiscale" value={v.codice_fiscale} onChange={val => aggiornaArray('venditori', i, 'codice_fiscale', val)} />
              <Input label="Tipo documento" value={v.tipo_documento} placeholder="es. C.I., Passaporto" onChange={val => aggiornaArray('venditori', i, 'tipo_documento', val)} />
            </Grid2>
            <Grid2>
              <Input label="N° documento" value={v.num_documento} onChange={val => aggiornaArray('venditori', i, 'num_documento', val)} />
              <div />
            </Grid2>
            <Grid2>
              <Input label="Via residenza" value={v.via_residenza} onChange={val => aggiornaArray('venditori', i, 'via_residenza', val)} />
              <Input label="Civico" value={v.civico_residenza} onChange={val => aggiornaArray('venditori', i, 'civico_residenza', val)} />
            </Grid2>
            <Grid2>
              <Input label="Comune residenza" value={v.comune_residenza} placeholder="lascia vuoto se comune comune" onChange={val => aggiornaArray('venditori', i, 'comune_residenza', val)} />
              <Input label="Prov. residenza" value={v.prov_residenza} onChange={val => aggiornaArray('venditori', i, 'prov_residenza', val)} />
            </Grid2>
            <Grid2>
              <Input label="Quota (es. 1/2)" value={v.quota} placeholder="es. 1/1, 1/2" onChange={val => aggiornaArray('venditori', i, 'quota', val)} />
              <Select label="Diritto" value={v.diritto} onChange={val => aggiornaArray('venditori', i, 'diritto', val)}
                options={[{ value: 'piena proprieta', label: 'Piena proprietà' }, { value: 'nuda proprieta', label: 'Nuda proprietà' }, { value: 'usufrutto', label: 'Usufrutto' }]} />
            </Grid2>
          </div>
        ))}
        <button onClick={() => aggiungiAllaLista('venditori', newVenditore)} className="w-full py-2 border-2 border-dashed border-gray-300 text-gray-500 text-sm rounded-lg hover:border-gray-400 hover:text-gray-700 transition-colors mb-6">
          + Aggiungi venditore
        </button>
        <SottotitoloSezione>Comune comune — Venditori</SottotitoloSezione>
        <p className="text-xs text-gray-400 mb-3">Usato se il singolo venditore non ha un comune individuale indicato sopra.</p>
        <Grid3>
          <Input label="Comune di residenza" value={contratto.venditori_comune_residenza} onChange={val => aggiorna('venditori_comune_residenza', val)} />
          <Input label="Provincia" value={contratto.venditori_prov_residenza} onChange={val => aggiorna('venditori_prov_residenza', val)} />
          <Select label="Regime patrimoniale" value={contratto.venditori_regime_patrimoniale} onChange={val => aggiorna('venditori_regime_patrimoniale', val)}
            options={[{ value: 'separazione dei beni', label: 'Separazione dei beni' }, { value: 'comunione dei beni', label: 'Comunione dei beni' }, { value: 'non applicabile', label: 'Non applicabile' }]} />
        </Grid3>
      </div>
    )
  }

  function renderAcquirenti() {
    return (
      <div>
        <SezioneTitle>Acquirenti</SezioneTitle>
        {(contratto.acquirenti || []).map((a, i) => (
          <div key={i} className="bg-white border border-gray-200 rounded-lg p-4 mb-4">
            <div className="flex justify-between items-center mb-3">
              <span className="text-sm font-semibold text-gray-700">Acquirente {i + 1}</span>
              <button onClick={() => rimuoviDallaLista('acquirenti', i)} className="text-red-500 text-xs hover:text-red-700 font-medium">Rimuovi</button>
            </div>
            <Grid2>
              <Input label="Cognome e Nome" value={a.cognome_nome} onChange={val => aggiornaArray('acquirenti', i, 'cognome_nome', val)} />
              <Select label="Genere" value={a.genere} onChange={val => aggiornaArray('acquirenti', i, 'genere', val)}
                options={[{ value: 'M', label: 'Maschile (M)' }, { value: 'F', label: 'Femminile (F)' }]} />
            </Grid2>
            <Grid3>
              <Input label="Luogo di nascita" value={a.luogo_nascita} onChange={val => aggiornaArray('acquirenti', i, 'luogo_nascita', val)} />
              <Input label="Prov." value={a.prov_nascita} onChange={val => aggiornaArray('acquirenti', i, 'prov_nascita', val)} />
              <Input label="Data di nascita" type="date" value={a.data_nascita} onChange={val => aggiornaArray('acquirenti', i, 'data_nascita', val)} />
            </Grid3>
            <Grid2>
              <Input label="Codice Fiscale" value={a.codice_fiscale} onChange={val => aggiornaArray('acquirenti', i, 'codice_fiscale', val)} />
              <Input label="Tipo documento" value={a.tipo_documento} placeholder="es. C.I., Passaporto" onChange={val => aggiornaArray('acquirenti', i, 'tipo_documento', val)} />
            </Grid2>
            <Grid2>
              <Input label="N° documento" value={a.num_documento} onChange={val => aggiornaArray('acquirenti', i, 'num_documento', val)} />
              <Select label="Stato civile" value={a.stato_civile} onChange={val => aggiornaArray('acquirenti', i, 'stato_civile', val)}
                options={[{ value: 'celibe/nubile', label: 'Celibe / Nubile' }, { value: 'libero/a', label: 'Libero/a' }, { value: 'coniugato/a', label: 'Coniugato/a' }, { value: 'divorziato/a', label: 'Divorziato/a' }, { value: 'vedovo/a', label: 'Vedovo/a' }]} />
            </Grid2>
            <Grid2>
              <Input label="Via residenza" value={a.via_residenza} onChange={val => aggiornaArray('acquirenti', i, 'via_residenza', val)} />
              <Input label="Civico" value={a.civico_residenza} onChange={val => aggiornaArray('acquirenti', i, 'civico_residenza', val)} />
            </Grid2>
            <Grid2>
              <Input label="Comune residenza" value={a.comune_residenza} placeholder="lascia vuoto se comune comune" onChange={val => aggiornaArray('acquirenti', i, 'comune_residenza', val)} />
              <Input label="Prov. residenza" value={a.prov_residenza} onChange={val => aggiornaArray('acquirenti', i, 'prov_residenza', val)} />
            </Grid2>
            <Grid2>
              <Input label="Quota (es. 1/2)" value={a.quota} placeholder="es. 1/1, 1/2" onChange={val => aggiornaArray('acquirenti', i, 'quota', val)} />
              <Select label="Diritto acquistato" value={a.diritto} onChange={val => aggiornaArray('acquirenti', i, 'diritto', val)}
                options={[{ value: 'piena proprieta', label: 'Piena proprietà' }, { value: 'nuda proprieta', label: 'Nuda proprietà' }, { value: 'usufrutto', label: 'Usufrutto' }]} />
            </Grid2>
          </div>
        ))}
        <button onClick={() => aggiungiAllaLista('acquirenti', newAcquirente)} className="w-full py-2 border-2 border-dashed border-gray-300 text-gray-500 text-sm rounded-lg hover:border-gray-400 hover:text-gray-700 transition-colors mb-6">
          + Aggiungi acquirente
        </button>
        <SottotitoloSezione>Comune comune — Acquirenti</SottotitoloSezione>
        <p className="text-xs text-gray-400 mb-3">Usato se il singolo acquirente non ha un comune individuale indicato sopra.</p>
        <Grid2>
          <Input label="Comune di residenza" value={contratto.acquirenti_comune_residenza} onChange={val => aggiorna('acquirenti_comune_residenza', val)} />
          <Input label="Provincia" value={contratto.acquirenti_prov_residenza} onChange={val => aggiorna('acquirenti_prov_residenza', val)} />
        </Grid2>
      </div>
    )
  }

  function renderImmobile() {
    return (
      <div>
        <SezioneTitle>Immobile</SezioneTitle>
        <Grid3>
          <Input label="Comune" value={contratto.immobile_comune} onChange={val => aggiorna('immobile_comune', val)} />
          <Input label="Via / Indirizzo" value={contratto.immobile_via} onChange={val => aggiorna('immobile_via', val)} />
          <Input label="Civico" value={contratto.immobile_civico} onChange={val => aggiorna('immobile_civico', val)} />
        </Grid3>

        {/* Piano — solo se non autorimessa/capannone/magazzino */}
        {!['capannone', 'magazzino', 'autorimessa'].includes(tipo) && (
          <Grid2>
            <Input label="Piano" value={contratto.immobile_piano} onChange={val => aggiorna('immobile_piano', val)} />
            <div />
          </Grid2>
        )}

        {/* Campi specifici per tipo commerciale */}
        {tipo === 'negozio' && (
          <>
            <SottotitoloSezione>Dati specifici negozio</SottotitoloSezione>
            <Grid2>
              <Input label="Superficie commerciale (mq)" value={contratto.negozio_superficie} onChange={val => aggiorna('negozio_superficie', val)} placeholder="es. 85" />
              <Input label="Destinazione d'uso" value={contratto.negozio_destinazione_uso} onChange={val => aggiorna('negozio_destinazione_uso', val)} placeholder="es. vendita al dettaglio" />
            </Grid2>
          </>
        )}

        {tipo === 'ufficio' && (
          <>
            <SottotitoloSezione>Dati specifici ufficio</SottotitoloSezione>
            <Grid2>
              <Input label="Superficie (mq)" value={contratto.ufficio_superficie} onChange={val => aggiorna('ufficio_superficie', val)} placeholder="es. 120" />
              <div />
            </Grid2>
          </>
        )}

        {tipo === 'capannone' && (
          <>
            <SottotitoloSezione>Dati specifici capannone</SottotitoloSezione>
            <Grid3>
              <Input label="Superficie coperta (mq)" value={contratto.capannone_superficie_coperta} onChange={val => aggiorna('capannone_superficie_coperta', val)} placeholder="es. 500" />
              <Input label="Superficie scoperta/corte (mq)" value={contratto.capannone_superficie_scoperta} onChange={val => aggiorna('capannone_superficie_scoperta', val)} placeholder="es. 200" />
              <Input label="Altezza utile interna (ml)" value={contratto.capannone_altezza_utile} onChange={val => aggiorna('capannone_altezza_utile', val)} placeholder="es. 6.50" />
            </Grid3>
          </>
        )}

        {tipo === 'magazzino' && (
          <>
            <SottotitoloSezione>Dati specifici magazzino</SottotitoloSezione>
            <Grid2>
              <Input label="Superficie (mq)" value={contratto.magazzino_superficie} onChange={val => aggiorna('magazzino_superficie', val)} placeholder="es. 150" />
              <div />
            </Grid2>
          </>
        )}

        {tipo === 'autorimessa' && (
          <>
            <SottotitoloSezione>Dati specifici autorimessa</SottotitoloSezione>
            <Grid2>
              <Input label="N° posti auto" value={contratto.autorimessa_posti_auto} onChange={val => aggiorna('autorimessa_posti_auto', val)} placeholder="es. 1" />
              <Input label="Superficie (mq)" value={contratto.autorimessa_superficie} onChange={val => aggiorna('autorimessa_superficie', val)} placeholder="es. 18" />
            </Grid2>
          </>
        )}

        {/* Composizione e pertinenze — per tutti */}
        <Textarea label="Composizione" value={contratto.immobile_composizione} onChange={val => aggiorna('immobile_composizione', val)} rows={3} />
        <Textarea label="Pertinenze" value={contratto.immobile_pertinenze} onChange={val => aggiorna('immobile_pertinenze', val)} rows={2} />
        <Textarea label="Confini" value={contratto.immobile_confini} onChange={val => aggiorna('immobile_confini', val)} rows={2} />
        <Textarea label="Eccezioni / Note" value={contratto.immobile_eccezioni} onChange={val => aggiorna('immobile_eccezioni', val)} rows={2} />

        {/* Condominio — solo per commerciale */}
        {isCommerciale && (
          <>
            <SottotitoloSezione>Condominio</SottotitoloSezione>
            <div className="mb-3">
              <label className="block text-xs font-medium text-gray-700 mb-1">Immobile in condominio o edificio con parti comuni</label>
              <select
                value={contratto.in_condominio ? 'si' : 'no'}
                onChange={e => aggiorna('in_condominio', e.target.value === 'si')}
                className="w-full border border-gray-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="no">No — immobile autonomo / indipendente</option>
                <option value="si">Sì — in condominio o edificio con parti comuni</option>
              </select>
            </div>
          </>
        )}
      </div>
    )
  }

  function renderCatasto() {
    return (
      <div>
        <SezioneTitle>Catasto</SezioneTitle>
        <Grid3>
          <Input label="Comune catastale" value={contratto.cat_comune} onChange={val => aggiorna('cat_comune', val)} />
          <Input label="Foglio (numero)" value={contratto.cat_foglio_num} onChange={val => aggiorna('cat_foglio_num', val)} />
          <Input label="Foglio (lettere)" value={contratto.cat_foglio_lettere} onChange={val => aggiorna('cat_foglio_lettere', val)} />
        </Grid3>
        <SottotitoloSezione>NCEU — Catasto Urbano</SottotitoloSezione>
        {(contratto.nceu || []).map((n, i) => (
          <div key={i} className="bg-gray-50 border border-gray-200 rounded-lg p-3 mb-3">
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs font-medium text-gray-500">Unità immobiliare {i + 1}</span>
              <button onClick={() => rimuoviDallaLista('nceu', i)} className="text-red-500 text-xs hover:text-red-700">Rimuovi</button>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <Input label="Mappale" value={n.mappale} onChange={val => aggiornaArray('nceu', i, 'mappale', val)} />
              <Input label="Sub" value={n.sub} onChange={val => aggiornaArray('nceu', i, 'sub', val)} />
              <Input label="Categoria" value={n.cat} onChange={val => aggiornaArray('nceu', i, 'cat', val)} />
              <Input label="Classe" value={n.classe} onChange={val => aggiornaArray('nceu', i, 'classe', val)} />
              <Input label="Consistenza" value={n.consistenza} onChange={val => aggiornaArray('nceu', i, 'consistenza', val)} />
              <Input label="Rendita €" value={n.rendita} onChange={val => aggiornaArray('nceu', i, 'rendita', val)} />
            </div>
          </div>
        ))}
        <button onClick={() => aggiungiAllaLista('nceu', newNceu)} className="w-full py-2 border-2 border-dashed border-gray-300 text-gray-500 text-sm rounded-lg hover:border-gray-400 hover:text-gray-700 transition-colors mb-5">
          + Aggiungi NCEU
        </button>
        <SottotitoloSezione>NCT — Catasto Terreni</SottotitoloSezione>
        {(contratto.nct || []).map((n, i) => (
          <div key={i} className="bg-gray-50 border border-gray-200 rounded-lg p-3 mb-3">
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs font-medium text-gray-500">Particella {i + 1}</span>
              <button onClick={() => rimuoviDallaLista('nct', i)} className="text-red-500 text-xs hover:text-red-700">Rimuovi</button>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <Input label="Mappale" value={n.mappale} onChange={val => aggiornaArray('nct', i, 'mappale', val)} />
              <Input label="Sub" value={n.sub} onChange={val => aggiornaArray('nct', i, 'sub', val)} />
              <Input label="Qualità" value={n.qualita} onChange={val => aggiornaArray('nct', i, 'qualita', val)} />
              <Input label="Classe" value={n.classe} onChange={val => aggiornaArray('nct', i, 'classe', val)} />
              <Input label="Superficie (mq)" value={n.superficie} onChange={val => aggiornaArray('nct', i, 'superficie', val)} />
            </div>
          </div>
        ))}
        <button onClick={() => aggiungiAllaLista('nct', newNct)} className="w-full py-2 border-2 border-dashed border-gray-300 text-gray-500 text-sm rounded-lg hover:border-gray-400 hover:text-gray-700 transition-colors">
          + Aggiungi NCT
        </button>
      </div>
    )
  }

  function renderProvenienza() {
    return (
      <div>
        <SezioneTitle>Provenienza</SezioneTitle>
        <p className="text-xs text-gray-500 mb-4">Inserisci ogni titolo di provenienza separatamente.</p>
        {(contratto.provenienze || []).map((p, i) => (
          <div key={i} className="flex gap-2 mb-2 items-center">
            <input type="text" value={p || ''} onChange={e => aggiornaStringaInLista('provenienze', i, e.target.value)} placeholder={`Provenienza ${i + 1}`}
              className="flex-1 border border-gray-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            <button onClick={() => rimuoviDallaLista('provenienze', i)} className="text-red-500 text-sm px-2 hover:text-red-700 flex-shrink-0">✕</button>
          </div>
        ))}
        <button onClick={() => aggiungiAllaLista('provenienze', () => '')} className="w-full py-2 border-2 border-dashed border-gray-300 text-gray-500 text-sm rounded-lg hover:border-gray-400 hover:text-gray-700 transition-colors mt-2">
          + Aggiungi provenienza
        </button>
      </div>
    )
  }

  function renderUrbanistica() {
    const ag = contratto.agibilita_situazione || 'presente'
    return (
      <div>
        <SezioneTitle>Urbanistica</SezioneTitle>
        <p className="text-xs text-gray-500 mb-4">Inserisci ogni titolo abilitativo separatamente (es. permesso di costruire, SCIA, condono).</p>
        {(contratto.titoli || []).map((t, i) => (
          <div key={i} className="flex gap-2 mb-2 items-center">
            <input type="text" value={t || ''} onChange={e => aggiornaStringaInLista('titoli', i, e.target.value)} placeholder={`Titolo abilitativo ${i + 1}`}
              className="flex-1 border border-gray-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            <button onClick={() => rimuoviDallaLista('titoli', i)} className="text-red-500 text-sm px-2 hover:text-red-700 flex-shrink-0">✕</button>
          </div>
        ))}
        <button onClick={() => aggiungiAllaLista('titoli', () => '')} className="w-full py-2 border-2 border-dashed border-gray-300 text-gray-500 text-sm rounded-lg hover:border-gray-400 hover:text-gray-700 transition-colors mt-2 mb-6">
          + Aggiungi titolo abilitativo
        </button>

        <SottotitoloSezione>Agibilità</SottotitoloSezione>
        {!hasAgibilita ? (
          <InfoBox color="amber">Per questo tipo di immobile il certificato di agibilità non è richiesto dalla normativa vigente (D.P.R. n. 380/2001). La sezione non è applicabile.</InfoBox>
        ) : (
          <>
            <div className="mb-4">
              <label className="block text-xs font-medium text-gray-700 mb-1">Situazione agibilità</label>
              <select value={ag} onChange={e => aggiorna('agibilita_situazione', e.target.value)}
                className="w-full border border-gray-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="presente">1 — Agibilità presente</option>
                <option value="assente_requisiti">2 — Agibilità assente (requisiti presenti all'epoca)</option>
                <option value="assente_ottenibile">3 — Agibilità assente (ottenibile con documentazione esistente)</option>
                <option value="assente_mancanza">4 — Agibilità assente e mancanza documentazione (Visto e Piaciuto)</option>
              </select>
            </div>
            {ag === 'presente' && (
              <div className="grid grid-cols-3 gap-2">
                <Input label="Comune rilascio" value={contratto.agibilita_comune} onChange={val => aggiorna('agibilita_comune', val)} />
                <Input label="Data rilascio" value={contratto.agibilita_data} onChange={val => aggiorna('agibilita_data', val)} />
                <Input label="Protocollo n." value={contratto.agibilita_protocollo} onChange={val => aggiorna('agibilita_protocollo', val)} />
              </div>
            )}
            {ag === 'assente_ottenibile' && (
              <div className="mb-3">
                <label className="block text-xs font-medium text-gray-700 mb-1">Oneri SCA a carico di</label>
                <select value={contratto.agibilita_oneri_carico || 'Venditrice'} onChange={e => aggiorna('agibilita_oneri_carico', e.target.value)}
                  className="w-full border border-gray-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="Venditrice">Parte Venditrice</option>
                  <option value="Acquirente">Parte Acquirente</option>
                </select>
              </div>
            )}
          </>
        )}
      </div>
    )
  }

  function renderApe() {
    if (!hasApe) {
      return (
        <div>
          <SezioneTitle>APE — Attestato di Prestazione Energetica</SezioneTitle>
          <InfoBox color="amber">
            Per questo tipo di immobile l'APE non è obbligatoria ai sensi del D.Lgs. n. 192/2005 e successive modifiche. La sezione non è compilabile e nel contratto verrà inserita la relativa dichiarazione di esenzione.
          </InfoBox>
        </div>
      )
    }
    return (
      <div>
        <SezioneTitle>APE — Attestato di Prestazione Energetica</SezioneTitle>
        <Grid3>
          <Select label="Classe energetica" value={contratto.ape_classe} onChange={val => aggiorna('ape_classe', val)}
            options={[{ value: '', label: '— Seleziona —' }, { value: 'A4', label: 'A4' }, { value: 'A3', label: 'A3' }, { value: 'A2', label: 'A2' }, { value: 'A1', label: 'A1' }, { value: 'B', label: 'B' }, { value: 'C', label: 'C' }, { value: 'D', label: 'D' }, { value: 'E', label: 'E' }, { value: 'F', label: 'F' }, { value: 'G', label: 'G' }]} />
          <Input label="Codice APE" value={contratto.ape_codice} onChange={val => aggiorna('ape_codice', val)} />
          <Input label="Scadenza" type="date" value={contratto.ape_scadenza} onChange={val => aggiorna('ape_scadenza', val)} />
        </Grid3>
      </div>
    )
  }

  function renderPrezzo() {
    return (
      <div>
        <SezioneTitle>Prezzo e Pagamento</SezioneTitle>
        <SottotitoloSezione>Prezzo totale</SottotitoloSezione>
        <Grid2>
          <Input label="Importo (€)" value={contratto.prezzo_totale_euro} onChange={val => aggiorna('prezzo_totale_euro', val)} placeholder="es. 250000" />
          <Input label="In lettere" value={contratto.prezzo_totale_lettere} onChange={val => aggiorna('prezzo_totale_lettere', val)} placeholder="es. duecentocinquantamila" />
        </Grid2>
        <SottotitoloSezione>Caparra confirmatoria</SottotitoloSezione>
        <Grid2>
          <Input label="Importo (€)" value={contratto.caparra_totale_euro} onChange={val => aggiorna('caparra_totale_euro', val)} placeholder="es. 25000" />
          <Input label="In lettere" value={contratto.caparra_totale_lettere} onChange={val => aggiorna('caparra_totale_lettere', val)} placeholder="es. venticinquemila" />
        </Grid2>
        <SottotitoloSezione>Saldo al rogito</SottotitoloSezione>
        <Grid2>
          <Input label="Importo (€)" value={contratto.saldo_euro} onChange={val => aggiorna('saldo_euro', val)} placeholder="es. 225000" />
          <Input label="In lettere" value={contratto.saldo_lettere} onChange={val => aggiorna('saldo_lettere', val)} placeholder="es. duecentoventicinquemila" />
        </Grid2>
        <SottotitoloSezione>Assegni</SottotitoloSezione>
        {(contratto.assegni || []).map((a, i) => (
          <div key={i} className="flex gap-2 mb-2 items-end">
            <div className="flex-1"><Input label="Banca" value={a.banca} onChange={val => aggiornaArray('assegni', i, 'banca', val)} /></div>
            <div className="flex-1"><Input label="Importo (€)" value={a.importo} onChange={val => aggiornaArray('assegni', i, 'importo', val)} /></div>
            <button onClick={() => rimuoviDallaLista('assegni', i)} className="text-red-500 text-sm mb-3 px-1 hover:text-red-700 flex-shrink-0">✕</button>
          </div>
        ))}
        <button onClick={() => aggiungiAllaLista('assegni', newAssegno)} className="w-full py-2 border-2 border-dashed border-gray-300 text-gray-500 text-sm rounded-lg hover:border-gray-400 hover:text-gray-700 transition-colors mt-1">
          + Aggiungi assegno
        </button>
      </div>
    )
  }

  function renderRogito() {
    return (
      <div>
        <SezioneTitle>Rogito</SezioneTitle>
        <Grid2>
          <Input label="Data limite rogito" type="date" value={contratto.rogito_data_limite} onChange={val => aggiorna('rogito_data_limite', val)} />
          <div />
        </Grid2>
        <SottotitoloSezione>Notaio</SottotitoloSezione>
        <Grid3>
          <Input label="Cognome e Nome" value={contratto.notaio_cognome_nome} onChange={val => aggiorna('notaio_cognome_nome', val)} />
          <Input label="Comune" value={contratto.notaio_comune} onChange={val => aggiorna('notaio_comune', val)} />
          <Input label="Via / Studio" value={contratto.notaio_via} onChange={val => aggiorna('notaio_via', val)} />
        </Grid3>
        <SottotitoloSezione>Dati preliminare</SottotitoloSezione>
        <Grid2>
          <Input label="Luogo di stipula" value={contratto.preliminare_luogo} onChange={val => aggiorna('preliminare_luogo', val)} />
          <Input label="Data di stipula" type="date" value={contratto.preliminare_data} onChange={val => aggiorna('preliminare_data', val)} />
        </Grid2>
      </div>
    )
  }

  function renderFiscaleCommerciale() {
    const rf = contratto.regime_fiscale || 'registro_9'
    const isAutorimessaTipo = tipo === 'autorimessa'
    return (
      <div>
        <SezioneTitle>Fiscale</SezioneTitle>
        <SottotitoloSezione>Regime fiscale dell'acquisto</SottotitoloSezione>
        <div className="mb-4">
          <label className="block text-xs font-medium text-gray-700 mb-1">Tipo di imposizione</label>
          <select value={rf} onChange={e => aggiorna('regime_fiscale', e.target.value)}
            className="w-full border border-gray-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
            <option value="registro_9">Imposta di registro 9% — tra privati o impresa esente</option>
            {isAutorimessaTipo && <option value="registro_2_pertinenza">Imposta di registro 2% — pertinenza di prima casa</option>}
            <option value="iva">IVA — cedente soggetto IVA</option>
          </select>
        </div>
        {rf === 'registro_9' && (
          <InfoBox color="blue">Aliquota 9% sul valore dichiarato in atto, con un minimo di Euro 1.000,00. Imposte ipotecaria e catastale in misura fissa (Euro 50,00 ciascuna). Si applica ai trasferimenti tra privati e alle imprese esenti da IVA.</InfoBox>
        )}
        {rf === 'registro_2_pertinenza' && (
          <InfoBox color="green">Aliquota 2% sul valore catastale (sistema prezzo-valore). Applicabile solo se l'autorimessa costituisce pertinenza dell'abitazione principale dell'acquirente ai sensi dell'art. 817 c.c. Imposte ipotecaria e catastale in misura fissa.</InfoBox>
        )}
        {rf === 'iva' && (
          <InfoBox color="orange">Il trasferimento è soggetto a IVA secondo l'aliquota applicabile al cedente (ordinariamente 22% per immobili commerciali). Le imposte di registro, ipotecaria e catastale sono dovute in misura fissa.</InfoBox>
        )}
        <SottotitoloSezione>Detrazioni per ristrutturazione</SottotitoloSezione>
        <div className="mb-3">
          <label className="block text-xs font-medium text-gray-700 mb-1">Le detrazioni maturate (art. 16-bis TUIR)</label>
          <select value={contratto.detrazioni_condizione || 'non si trasmette'} onChange={e => aggiorna('detrazioni_condizione', e.target.value)}
            className="w-full border border-gray-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
            <option value="non si trasmette">Non si trasmettono all'acquirente</option>
            <option value="si trasmette">Si trasmettono all'acquirente</option>
          </select>
        </div>
      </div>
    )
  }

  function renderFiscale() {
    if (isCommerciale) return renderFiscaleCommerciale()
    return (
      <div>
        <SezioneTitle>Fiscale</SezioneTitle>
        <SottotitoloSezione>Regime fiscale dell'acquisto</SottotitoloSezione>
        <div className="mb-5">
          <label className="block text-xs font-medium text-gray-700 mb-1">Tipo di imposizione</label>
          <select value={contratto.regime_fiscale || 'registro'} onChange={e => aggiorna('regime_fiscale', e.target.value)}
            className="w-full border border-gray-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
            <option value="registro">Imposta di registro</option>
            <option value="iva">IVA</option>
          </select>
        </div>
        <SottotitoloSezione>Qualifica fiscale per unità immobiliare</SottotitoloSezione>
        <p className="text-xs text-gray-500 mb-3">Assegna la qualifica fiscale a ciascuna unità catastale (NCEU).</p>
        {(contratto.nceu || []).length === 0 && (
          <p className="text-xs text-orange-500 mb-3">Nessuna unità NCEU inserita. Aggiungile nella sezione Catasto.</p>
        )}
        {(contratto.nceu || []).map((n, i) => (
          <div key={i} className="bg-gray-50 border border-gray-200 rounded-lg p-3 mb-3">
            <p className="text-xs font-medium text-gray-600 mb-2">Unità {i + 1} — Mappale {n.mappale || '—'} Sub {n.sub || '—'} Cat. {n.cat || '—'}</p>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Qualifica fiscale</label>
              <select value={n.tipo_acquisto || 'prima_casa'} onChange={e => aggiornaArray('nceu', i, 'tipo_acquisto', e.target.value)}
                className="w-full border border-gray-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="prima_casa">Prima casa</option>
                <option value="seconda_casa">Seconda casa</option>
              </select>
            </div>
          </div>
        ))}
        <SottotitoloSezione>Detrazioni per ristrutturazione</SottotitoloSezione>
        <div className="mb-3">
          <label className="block text-xs font-medium text-gray-700 mb-1">Le detrazioni maturate (art. 16-bis TUIR)</label>
          <select value={contratto.detrazioni_condizione || 'non si trasmette'} onChange={e => aggiorna('detrazioni_condizione', e.target.value)}
            className="w-full border border-gray-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
            <option value="non si trasmette">Non si trasmettono all'acquirente</option>
            <option value="si trasmette">Si trasmettono all'acquirente</option>
          </select>
        </div>
      </div>
    )
  }

  function renderSezione() {
    switch (sezioneAttiva) {
      case 'venditori':   return renderVenditori()
      case 'acquirenti':  return renderAcquirenti()
      case 'immobile':    return renderImmobile()
      case 'catasto':     return renderCatasto()
      case 'provenienza': return renderProvenienza()
      case 'urbanistica': return renderUrbanistica()
      case 'ape':         return renderApe()
      case 'prezzo':      return renderPrezzo()
      case 'rogito':      return renderRogito()
      case 'fiscale':     return renderFiscale()
      default:            return null
    }
  }

  // ─────────────────────────────────────────────────────────────────────────
  // Stati attesa / errore
  // ─────────────────────────────────────────────────────────────────────────

  if (errore) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center max-w-sm">
          <p className="text-red-600 mb-4 text-sm">{errore}</p>
          <button onClick={() => router.push('/dashboard')} className="text-blue-600 underline text-sm">Torna alla dashboard</button>
        </div>
      </div>
    )
  }

  if (!caricato) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <p className="text-gray-500 text-sm">Caricamento in corso…</p>
      </div>
    )
  }

  const tipoLabel = {
    appartamento:    'Appartamento',
    villa:           'Villa / Casa indipendente',
    villetta_schiera:'Villetta a schiera',
    casa_corte:      'Casa di corte',
    negozio:         'Negozio',
    ufficio:         'Ufficio',
    capannone:       'Capannone',
    magazzino:       'Magazzino / Deposito',
    autorimessa:     'Autorimessa / Box',
  }[tipo] || tipo || 'Preliminare'

  // ─────────────────────────────────────────────────────────────────────────
  // Render principale
  // ─────────────────────────────────────────────────────────────────────────

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">

      <header className="sticky top-0 z-10 bg-white border-b border-gray-200 px-4 py-3 flex-shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <button onClick={() => router.push('/dashboard')} className="flex items-center gap-1 text-sm text-gray-600 hover:text-gray-900 whitespace-nowrap">
              ← Dashboard
            </button>
            <span className="text-gray-300 flex-shrink-0">|</span>
            <span className="text-sm font-medium text-gray-800 truncate">{tipoLabel}</span>
            {salvato  && <span className="text-xs text-green-600 font-medium whitespace-nowrap flex-shrink-0">✓ Salvato</span>}
            {!salvato && <span className="text-xs text-amber-500 font-medium whitespace-nowrap flex-shrink-0">● Modificato</span>}
          </div>
          <div className="flex items-center gap-2 flex-shrink-0 ml-4">
            <button onClick={() => salva()} className="px-3 py-1.5 bg-gray-800 text-white text-xs font-medium rounded-md hover:bg-gray-700 transition-colors">Salva ora</button>
            <button onClick={generaWord} disabled={generandoWord} className="px-3 py-1.5 bg-green-600 text-white text-xs font-medium rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
              {generandoWord ? 'Generazione…' : 'Genera Word (Bollo)'}
            </button>
            <button onClick={generaPdf} disabled={generandoPdf} className="px-3 py-1.5 bg-blue-600 text-white text-xs font-medium rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
              {generandoPdf ? 'Generazione…' : 'Genera PDF'}
            </button>
          </div>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <aside className="w-48 bg-white border-r border-gray-200 overflow-y-auto flex-shrink-0">
          <nav className="py-3">
            {sezioni.map((s, idx) => (
              <button key={s.id} onClick={() => setSezioneAttiva(s.id)}
                className={`w-full text-left px-4 py-2.5 text-sm flex items-center gap-2 transition-colors ${
                  sezioneAttiva === s.id ? 'bg-blue-50 text-blue-700 font-semibold border-r-2 border-blue-600' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`}>
                <span className="text-xs text-gray-400 w-4 flex-shrink-0">{idx + 1}</span>
                {s.label}
              </button>
            ))}
          </nav>
        </aside>
        <main className="flex-1 overflow-y-auto p-6">
          <div className="max-w-3xl">{renderSezione()}</div>
        </main>
      </div>
    </div>
  )
}