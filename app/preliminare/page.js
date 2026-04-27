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
  },
  {
    value: 'villa',
    emoji: '🏡',
    label: 'Villa / Casa indipendente',
    desc: 'Con terreno, più livelli, corpi staccati',
  },
  {
    value: 'villetta_schiera',
    emoji: '🏘️',
    label: 'Villetta a schiera',
    desc: 'Adiacente ad altre unità, giardino privato',
  },
  {
    value: 'casa_corte',
    emoji: '🏚️',
    label: 'Casa di corte',
    desc: 'Struttura rurale o di corte, anche rustici',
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

      <main className="max-w-2xl mx-auto px-6 py-12">
        <h2 className="text-2xl font-semibold text-gray-800 mb-2">
          Che tipo di immobile?
        </h2>
        <p className="text-gray-500 text-sm mb-8">
          Il template del contratto si adatterà automaticamente.
        </p>

        <div className="grid grid-cols-2 gap-4 mb-8">
          {tipiImmobile.map(t => (
            <button
              key={t.value}
              onClick={() => setTipo(t.value)}
              className={`p-6 rounded-xl border-2 text-left transition-all ${
                tipo === t.value
                  ? 'border-blue-600 bg-blue-50'
                  : 'border-gray-200 bg-white hover:border-gray-300'
              }`}
            >
              <div className="text-3xl mb-3">{t.emoji}</div>
              <div className="font-semibold text-gray-800">{t.label}</div>
              <div className="text-sm text-gray-500 mt-1">{t.desc}</div>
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