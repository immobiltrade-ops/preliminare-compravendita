'use client'

import { useState } from 'react'
import { createClient } from '../lib/supabase'
import { useRouter } from 'next/navigation'

const tipiImmobile = [
  {
    value: 'appartamento',
    emoji: '🏢',
    label: 'Appartamento',
    desc: 'Con parti condominiali, garage, cantina',
    categoria: 'residenziale',
  },
  {
    value: 'villa',
    emoji: '🏡',
    label: 'Villa / Casa indipendente',
    desc: 'Con terreno, più livelli, corpi staccati',
    categoria: 'residenziale',
  },
  {
    value: 'villetta_schiera',
    emoji: '🏘️',
    label: 'Villetta a schiera',
    desc: 'Adiacente ad altre unità, giardino privato',
    categoria: 'residenziale',
  },
  {
    value: 'casa_corte',
    emoji: '🏚️',
    label: 'Casa di corte',
    desc: 'Struttura rurale o di corte, anche rustici',
    categoria: 'residenziale',
  },
  {
    value: 'negozio',
    emoji: '🏪',
    label: 'Negozio',
    desc: 'Locale commerciale al dettaglio o ingrosso',
    categoria: 'commerciale',
  },
  {
    value: 'ufficio',
    emoji: '🏦',
    label: 'Ufficio',
    desc: 'Unità ad uso ufficio, studio professionale',
    categoria: 'commerciale',
  },
  {
    value: 'capannone',
    emoji: '🏭',
    label: 'Capannone',
    desc: 'Fabbricato industriale o artigianale',
    categoria: 'commerciale',
  },
  {
    value: 'magazzino',
    emoji: '📦',
    label: 'Magazzino / Deposito',
    desc: 'Locale ad uso deposito o magazzino',
    categoria: 'commerciale',
  },
  {
    value: 'autorimessa',
    emoji: '🚗',
    label: 'Autorimessa / Box',
    desc: 'Box singolo o plurimo, posto auto coperto',
    categoria: 'commerciale',
  },
]

export default function NuovoPreliminare() {
  const [tipo, setTipo] = useState('')
  const [caricamento, setCaricamento] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  async function handleCrea() {
    if (!tipo) return
    setCaricamento(true)

    const { data: { user } } = await supabase.auth.getUser()

    const { data, error } = await supabase
      .from('preliminari')
      .insert({
        tipo,
        stato: 'bozza',
        dati: {},
        created_by: user.id,
      })
      .select()
      .single()

    if (error) {
      alert('Errore nella creazione. Riprova.')
      setCaricamento(false)
      return
    }

    router.push(`/preliminare/${data.id}`)
  }

  const residenziali = tipiImmobile.filter(t => t.categoria === 'residenziale')
  const commerciali  = tipiImmobile.filter(t => t.categoria === 'commerciale')

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center gap-3">
        <button
          onClick={() => router.push('/dashboard')}
          className="text-sm text-gray-500 hover:text-gray-800"
        >
          ← Dashboard
        </button>
        <span className="text-gray-300">|</span>
        <h1 className="text-sm font-medium text-gray-700">Nuovo Preliminare</h1>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-12">
        <h2 className="text-2xl font-semibold text-gray-800 mb-2">
          Che tipo di immobile?
        </h2>
        <p className="text-gray-500 text-sm mb-8">
          Il template del contratto si adatterà automaticamente.
        </p>

        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Residenziale</p>
        <div className="grid grid-cols-2 gap-3 mb-6">
          {residenziali.map(t => (
            <button
              key={t.value}
              onClick={() => setTipo(t.value)}
              className={`p-5 rounded-xl border-2 text-left transition-all ${
                tipo === t.value
                  ? 'border-blue-600 bg-blue-50'
                  : 'border-gray-200 bg-white hover:border-gray-300'
              }`}
            >
              <div className="text-2xl mb-2">{t.emoji}</div>
              <div className="font-semibold text-gray-800 text-sm">{t.label}</div>
              <div className="text-xs text-gray-500 mt-1">{t.desc}</div>
            </button>
          ))}
        </div>

        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Commerciale / Produttivo</p>
        <div className="grid grid-cols-3 gap-3 mb-8">
          {commerciali.map(t => (
            <button
              key={t.value}
              onClick={() => setTipo(t.value)}
              className={`p-5 rounded-xl border-2 text-left transition-all ${
                tipo === t.value
                  ? 'border-blue-600 bg-blue-50'
                  : 'border-gray-200 bg-white hover:border-gray-300'
              }`}
            >
              <div className="text-2xl mb-2">{t.emoji}</div>
              <div className="font-semibold text-gray-800 text-sm">{t.label}</div>
              <div className="text-xs text-gray-500 mt-1">{t.desc}</div>
            </button>
          ))}
        </div>

        <button
          onClick={handleCrea}
          disabled={!tipo || caricamento}
          className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
        >
          {caricamento ? 'Creazione in corso...' : 'Inizia la compilazione →'}
        </button>
      </main>
    </div>
  )
}