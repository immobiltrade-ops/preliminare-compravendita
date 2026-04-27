export function generaTestoPreliminarе(dati, tipo) {

  function nomeCompleto(soggetto) {
    if (soggetto.tipo === 'societa') return soggetto.ragione_sociale || ''
    return soggetto.cognome_nome || ''
  }

  function descrizioneVenditore(v) {
    let testo = ''
    if (v.tipo === 'societa') {
      testo = `${v.ragione_sociale}, P.IVA ${v.piva}, REA n. ${v.rea}, con sede in ${v.sede_sociale}, in persona del legale rappresentante ${v.legale_rapp}`
    } else {
      testo = `${v.cognome_nome}, nat${v.genere} a ${v.luogo_nascita} (${v.prov_nascita}) il ${formattaData(v.data_nascita)}, Cod. Fisc.: ${v.codice_fiscale}, doc. identità ${v.tipo_documento} n° ${v.num_documento}`
      if (v.tipo === 'erede') testo += `, in qualità di erede di ${v.dante_causa}, giusta dichiarazione di successione n. ${v.dichiarazione_successione}`
      if (v.tipo === 'tutore') testo += `, in qualità di tutore giusta nomina del Tribunale di ${v.tribunale} del ${formattaData(v.data_nomina)}`
    }
    testo += `, per la quota di ${v.quota} del diritto di ${v.diritto}`
    testo += `, residente in ${v.via_residenza} n° ${v.civico_residenza}`
    return testo
  }

  function formattaData(data) {
    if (!data) return '____________'
    const d = new Date(data)
    return d.toLocaleDateString('it-IT', { day: '2-digit', month: '2-digit', year: 'numeric' })
  }

  function vuoto(val, fallback = '____________') {
    return val && val.toString().trim() ? val : fallback
  }

  const venditori = dati.venditori || []
  const acquirenti = dati.acquirenti || []

  const nomiVenditori = venditori.map(v => nomeCompleto(v)).filter(Boolean).join(' e ')
  const nomiAcquirenti = acquirenti.map(a => a.cognome_nome).filter(Boolean).join(' e ')

  const blocchiVenditori = venditori.map(v => descrizioneVenditore(v)).join(' e\n')

  const blocchiAcquirenti = acquirenti.map(a =>
    `${a.cognome_nome}, nat${a.genere} a ${a.luogo_nascita} (${a.prov_nascita}) il ${formattaData(a.data_nascita)}, Cod. Fisc.: ${a.codice_fiscale}, doc. identità ${a.tipo_documento} n° ${a.num_documento}, di stato civile ${a.stato_civile}, residente in ${a.via_residenza} n° ${a.civico_residenza} a ${dati.acquirenti_comune_residenza} (${dati.acquirenti_prov_residenza})`
  ).join(' e\n')

  const descImmobile = tipo === 'appartamento'
    ? `appartamento sito al piano ${vuoto(dati.immobile_piano)} composto da: ${vuoto(dati.immobile_composizione)}; ${vuoto(dati.immobile_pertinenze)}`
    : `${vuoto(dati.immobile_tipo)} disposta su ${vuoto(dati.immobile_num_livelli)} livelli${dati.corpo_staccato ? ', ' + dati.corpo_staccato : ''}, così composta:\n${(dati.piani || []).map(p => `${p.nome}: ${p.composizione}`).join(';\n')}`

  const unitaCatastali = (dati.nceu || []).map(u =>
    `subalterno ${vuoto(u.sub_num)} (${vuoto(u.sub_lettere)}), ${vuoto(u.indirizzo)}, piano ${vuoto(u.piano)}, categoria ${vuoto(u.categoria)}, classe ${vuoto(u.classe)}, consistenza vani ${vuoto(u.vani)}, superficie catastale mq. ${vuoto(u.sup_mq)}${u.sup_mq_escluse ? ', superficie catastale escluse aree scoperte mq. ' + u.sup_mq_escluse : ''}, Rendita Catastale € ${vuoto(u.rendita_euro)} (${vuoto(u.rendita_lettere)}) – ${vuoto(u.destinazione)}`
  ).join(';\n')

  const mappaliNct = (dati.nct || []).map(t =>
    `mappale ${vuoto(t.mappale_num)} (${vuoto(t.mappale_lettere)}) di are ${vuoto(t.are)} e centiare ${vuoto(t.centiare)}${t.qualita ? ', qualità ' + t.qualita : ''}`
  ).join(';\n')

  const provenienze = (dati.provenienze || []).map(p =>
    `${vuoto(p.tipo_atto)} del ${formattaData(p.data)}, notaio ${vuoto(p.notaio)} di ${vuoto(p.sede_notaio)}, rep. ${vuoto(p.rep)}, racc. ${vuoto(p.racc)}, registrato a ${vuoto(p.registrazione_luogo)} il ${formattaData(p.registrazione_data)}, n. ${vuoto(p.num_registrazione)}, trascritto il ${formattaData(p.trascrizione_data)} ai numeri ${vuoto(p.num_trascrizione)}`
  ).join(';\n')

  const ipotecaTesto = dati.ipoteca_presente
    ? `, ad eccezione di ipoteca ${dati.ipoteca_tipo} a favore ${vuoto(dati.ipoteca_banca)}, atto Notaio ${vuoto(dati.ipoteca_notaio)} di ${vuoto(dati.ipoteca_sede_notaio)}, repertorio ${vuoto(dati.ipoteca_rep)} raccolta ${vuoto(dati.ipoteca_racc)} del ${formattaData(dati.ipoteca_data_atto)}, iscrizione contro del ${formattaData(dati.ipoteca_data_iscrizione)}, registro particolare ${vuoto(dati.ipoteca_reg_part)}, registro generale ${vuoto(dati.ipoteca_reg_gen)}, inerente ${vuoto(dati.ipoteca_causale)}, la quale all'uopo la "Parte Promittente Venditrice" si obbliga ad estinguere interamente, anche contestualmente all'atto di vendita`
    : ''

  const convenzioneТesto = (tipo === 'villa' && dati.convenzione_presente)
    ? `\nSono fatti salvi tutti i patti contenuti e/o richiamati nel citato atto di provenienza nonché nella ${vuoto(dati.convenzione_tipo)} stipulata con ${vuoto(dati.convenzione_ente)} con atto in data ${formattaData(dati.convenzione_data)}, n. di repertorio ${vuoto(dati.convenzione_rep)} a rogito Notaio ${vuoto(dati.convenzione_notaio)} di ${vuoto(dati.convenzione_sede_notaio)}, registrato a ${vuoto(dati.convenzione_reg_luogo)} in data ${formattaData(dati.convenzione_reg_data)} al n. ${vuoto(dati.convenzione_num_reg)}, trascritto presso la Conservatoria dei Registri Immobiliari di ${vuoto(dati.convenzione_conservatoria)} in data ${formattaData(dati.convenzione_trascrizione_data)} ai nn. ${vuoto(dati.convenzione_num_trascrizione)}.`
    : ''

  const titoliUrb = (dati.titoli || []).map(t =>
    `${vuoto(t.tipo)} n. ${vuoto(t.num)}, protocollo ${vuoto(t.prot)} del ${formattaData(t.data)}`
  ).join(';\n')

  const assegniTesto = (dati.assegni || []).map((a, i) =>
    `n. ${vuoto(a.numero)} in data ${formattaData(a.data)}${a.intestato ? ' intestato a ' + a.intestato : ''}`
  ).join(' e\n')

  const primaSecondaCasa = dati.tipo_acquisto === 'prima_casa'
    ? `La "Parte Promissaria Acquirente", in ottemperanza alla normativa vigente (Nota II-bis all'art. 1 della Tariffa, Parte Prima, allegata al D.P.R. n. 131/1986; art. 10 del D. Legge n. 23/2011 come modificato dall'art. 26, comma 1, del D. Legge n. 104/2013 convertito con modificazioni dalla Legge n. 128/2013, e Legge di Stabilità 2014), dichiara di trovarsi nelle condizioni per poter beneficiare delle agevolazioni fiscali previste per l'acquisto della "prima casa" e richiede l'applicazione del sistema cosiddetto "prezzo valore".`
    : `La "Parte Promissaria Acquirente" dichiara di non trovarsi nelle condizioni per beneficiare delle agevolazioni fiscali per l'acquisto della "prima casa" ai sensi della Nota II-bis all'art. 1 della Tariffa, Parte Prima, allegata al D.P.R. n. 131/1986 e successive modifiche. Il trasferimento sarà soggetto all'aliquota ordinaria di imposta di registro prevista dalla normativa vigente.`

  const condominioTesto = tipo === 'appartamento'
    ? `La "Parte Promittente Venditrice" garantisce che in relazione alle unità immobiliari in vendita non sussistono alla data del presente atto debiti per le precedenti gestioni condominiali ed i pagamenti per la gestione in corso sono regolari, impegnandosi a produrre idonea dichiarazione liberatoria sottoscritta dall'amministratore del condominio contestualmente alla data di stipula del rogito.\nIn relazione a quanto scritto in precedenza, si precisa che, in conformità al consolidato orientamento della giurisprudenza di legittimità — da ultimo confermato dalle Sezioni Unite della Suprema Corte di Cassazione con sentenza n. 9148 del 21 aprile 2008, nonché da Cass. civ., Sez. II, n. 19348 del 5 luglio 2022 —: l'obbligo dei condomini di contribuire al pagamento delle spese condominiali sorge per effetto della delibera dell'assemblea che approva le spese stesse, e non a seguito della successiva delibera di ripartizione; pertanto, nel caso di alienazione di un appartamento, obbligato al pagamento è il proprietario nel momento in cui la spesa viene deliberata.`
    : `Sono fatti salvi tutti i diritti e le servitù attive eventualmente esistenti a favore del fondo.`

  return {
    nomiVenditori,
    nomiAcquirenti,
    blocchiVenditori,
    blocchiAcquirenti,
    descImmobile,
    unitaCatastali,
    mappaliNct,
    provenienze,
    ipotecaTesto,
    convenzioneТesto,
    titoliUrb,
    assegniTesto,
    primaSecondaCasa,
    condominioTesto,
    formattaData,
    vuoto,
  }
}