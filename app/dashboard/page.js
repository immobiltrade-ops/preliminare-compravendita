'use client'

import { useEffect, useState } from 'react'
import { createClient } from '../lib/supabase'
import { useRouter } from 'next/navigation'

export default function Dashboard() {
  const [user, setUser] = useState(null)
  const [preliminari, setPreliminari] = useState([])
  const [caricamento, setCaricamento] = useState(true)
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    async function caricaDati() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { router.push('/login'); return }
      setUser(user)

      const { data } = await supabase
        .from('preliminari')
        .select('*')
        .order('created_at', { ascending: false })

      setPreliminari(data || [])
      setCaricamento(false)
    }
    caricaDati()
  }, [])

  async function handleLogout() {
    await supabase.auth.signOut()
    router.push('/login')
  }

  async function eliminaPreliminate(id) {
    if (!window.confirm("Sei sicuro di voler eliminare questo preliminare? L'operazione è irreversibile.")) return
    const { error } = await supabase.from('preliminari').delete().eq('id', id)
    if (error) { alert('Errore durante l\'eliminazione: ' + error.message); return }
    setPreliminari(prev => prev.filter(p => p.id !== id))
  }

  const badge = (stato) => stato === 'completato'
    ? 'bg-green-100 text-green-800'
    : 'bg-yellow-100 text-yellow-800'

  if (caricamento) return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <p className="text-gray-500 text-sm">Caricamento...</p>
    </div>
  )

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold text-gray-900">ImmobilTrade</h1>
          <p className="text-xs text-gray-500">Preliminari di Compravendita</p>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-600">{user?.email}</span>
          <button
            onClick={handleLogout}
            className="text-sm text-gray-500 hover:text-gray-800 border border-gray-300 rounded px-3 py-1"
          >
            Esci
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-gray-800">I tuoi preliminari</h2>
          <button
            onClick={() => router.push('/nuovo')}
            className="bg-blue-600 text-white text-sm px-4 py-2 rounded-md hover:bg-blue-700"
          >
            + Nuovo preliminare
          </button>
        </div>

        {preliminari.length === 0 ? (
          <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
            <p className="text-gray-500 text-sm mb-4">Nessun preliminare ancora.</p>
            <button
              onClick={() => router.push('/nuovo')}
              className="bg-blue-600 text-white text-sm px-4 py-2 rounded-md hover:bg-blue-700"
            >
              Crea il primo
            </button>
          </div>
        ) : (
          <div className="bg-white rounded-lg border border-gray-200 divide-y divide-gray-100">
            {preliminari.map((p) => (
              <div key={p.id} className="flex items-center justify-between px-6 py-4 hover:bg-gray-50">
                <div>
                  <p className="text-sm font-medium text-gray-800">
                    {p.dati?.venditori_nomi_breve || 'Venditori da definire'}
                    {' → '}
                    {p.dati?.acquirenti_nomi_breve || 'Acquirenti da definire'}
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {p.tipo === 'appartamento' ? 'Appartamento' : 'Villa / Casa indipendente'}
                    {' · '}
                    {new Date(p.created_at).toLocaleDateString('it-IT')}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${badge(p.stato)}`}>
                    {p.stato}
                  </span>
                  <button
                    onClick={() => router.push(`/preliminare/${p.id}`)}
                    className="text-sm text-blue-600 hover:text-blue-800"
                  >
                    Apri →
                  </button>
                  <button
                    onClick={() => eliminaPreliminate(p.id)}
                    className="text-xs bg-red-500 hover:bg-red-600 text-white px-2 py-1 rounded"
                  >
                    Elimina
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}