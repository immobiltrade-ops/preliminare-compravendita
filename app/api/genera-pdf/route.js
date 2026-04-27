import { NextResponse } from 'next/server'
import { generaTestoContratto } from '../../lib/generaTestoContratto'

export async function POST(request) {
  const { dati, tipo } = await request.json()
  const testo = generaTestoContratto(dati, tipo)
  return NextResponse.json({ testo })
}
