export function generaTestoContratto(dati, tipo) {

  // ─── Utility ────────────────────────────────────────────────────────────

  function formattaData(data) {
    if (!data) return '____________'
    const d = new Date(data)
    if (isNaN(d.getTime())) return '____________'
    return d.toLocaleDateString('it-IT', { day: '2-digit', month: '2-digit', year: 'numeric' })
  }

  function vuoto(val, fallback = '____________') {
    return val && val.toString().trim() ? val : fallback
  }

  // ─── Classificazione tipo ─────────────────────────────────────────────────

  const RESIDENZIALI  = ['appartamento', 'villa', 'villetta_schiera', 'casa_corte']
  const COMMERCIALI   = ['negozio', 'ufficio', 'capannone', 'magazzino', 'autorimessa']
  const SENZA_APE     = ['capannone', 'magazzino', 'autorimessa']
  const SENZA_AGIB    = ['capannone', 'magazzino', 'autorimessa']

  const isAppartamento  = tipo === 'appartamento'
  const isCommerciale   = COMMERCIALI.includes(tipo)
  const hasApe          = !SENZA_APE.includes(tipo)
  const hasAgibilita    = !SENZA_AGIB.includes(tipo)
  const hasCondo        = isAppartamento || (isCommerciale && dati.in_condominio === true)

  // ─── Label tipo ───────────────────────────────────────────────────────────

  const labelTipo = {
    appartamento:     'appartamento',
    villa:            'villa',
    villetta_schiera: 'villetta a schiera',
    casa_corte:       'casa di corte',
    negozio:          'negozio',
    ufficio:          'ufficio',
    capannone:        'capannone',
    magazzino:        'magazzino',
    autorimessa:      'autorimessa/box',
  }[tipo] || tipo || 'immobile'

  // ─── Soggetti ────────────────────────────────────────────────────────────

  const venditori  = dati.venditori  || []
  const acquirenti = dati.acquirenti || []

  const nomiVenditori  = venditori.map(v => v.tipo === 'societa' ? (v.ragione_sociale || '') : (v.cognome_nome || '')).filter(Boolean).join(' e ')
  const nomiAcquirenti = acquirenti.map(a => a.cognome_nome || '').filter(Boolean).join(' e ')

  const acqSingolare = acquirenti.length === 1
  const acqFemminile = acqSingolare && acquirenti[0]?.genere === 'F'

  // ─── Descrizione venditori ────────────────────────────────────────────────

  function descVenditore(v) {
    const comuneV = (v.comune_residenza && v.comune_residenza.trim()) ? v.comune_residenza : dati.venditori_comune_residenza
    const provV   = (v.prov_residenza   && v.prov_residenza.trim())   ? v.prov_residenza   : dati.venditori_prov_residenza
    let t = ''
    if (v.tipo === 'societa') {
      t = `${vuoto(v.ragione_sociale)}, P.IVA ${vuoto(v.piva)}, REA n. ${vuoto(v.rea)}, con sede in ${vuoto(v.sede_sociale)}, in persona del legale rappresentante ${vuoto(v.legale_rapp)}`
    } else {
      const s = v.genere === 'F' ? 'a' : 'o'
      t = `${vuoto(v.cognome_nome)}, nat${s} a ${vuoto(v.luogo_nascita)} (${vuoto(v.prov_nascita)}) il ${formattaData(v.data_nascita)}, Cod. Fisc.: ${vuoto(v.codice_fiscale)}, doc. identità ${vuoto(v.tipo_documento)} n. ${vuoto(v.num_documento)}`
      if (v.tipo === 'erede')  t += `, in qualità di erede di ${vuoto(v.dante_causa)}, giusta dichiarazione di successione n. ${vuoto(v.dichiarazione_successione)}`
      if (v.tipo === 'tutore') t += `, in qualità di tutore giusta nomina del Tribunale di ${vuoto(v.tribunale)} del ${formattaData(v.data_nomina)}`
    }
    if (v.quota)                              t += `, per la quota di ${v.quota}`
    if (v.diritto && v.diritto !== 'piena proprieta') t += ` del diritto di ${v.diritto}`
    t += `, residente in ${vuoto(v.via_residenza)} n. ${vuoto(v.civico_residenza)} a ${vuoto(comuneV)} (${vuoto(provV)})`
    return t
  }

  // ─── Descrizione acquirenti ───────────────────────────────────────────────

  function descAcquirente(a) {
    const comuneA = (a.comune_residenza && a.comune_residenza.trim()) ? a.comune_residenza : dati.acquirenti_comune_residenza
    const provA   = (a.prov_residenza   && a.prov_residenza.trim())   ? a.prov_residenza   : dati.acquirenti_prov_residenza
    const s = a.genere === 'F' ? 'a' : 'o'
    let t = `${vuoto(a.cognome_nome)}, nat${s} a ${vuoto(a.luogo_nascita)} (${vuoto(a.prov_nascita)}) il ${formattaData(a.data_nascita)}, Cod. Fisc.: ${vuoto(a.codice_fiscale)}, doc. identità ${vuoto(a.tipo_documento)} n. ${vuoto(a.num_documento)}, di stato civile ${vuoto(a.stato_civile)}, residente in ${vuoto(a.via_residenza)} n. ${vuoto(a.civico_residenza)} a ${vuoto(comuneA)} (${vuoto(provA)})`
    if (a.quota)                              t += `, per la quota di ${a.quota}`
    if (a.diritto && a.diritto !== 'piena proprieta') t += ` del diritto di ${a.diritto}`
    return t
  }

  // ─── Regime patrimoniale ──────────────────────────────────────────────────

  const regimeStr = (dati.venditori_regime_patrimoniale && dati.venditori_regime_patrimoniale !== 'non applicabile')
    ? `, coniugati in regime legale di ${dati.venditori_regime_patrimoniale}`
    : ''

  // ─── Diritti venditori/acquirenti ─────────────────────────────────────────

  const hasMixedVenditori  = venditori.some(v => v.diritto && v.diritto !== 'piena proprieta')
  const hasUsufruttoV      = venditori.some(v => v.diritto === 'usufrutto')
  const hasNudaV           = venditori.some(v => v.diritto === 'nuda proprieta')
  const hasMixedAcquirenti = acquirenti.some(a => a.diritto && a.diritto !== 'piena proprieta')

  let introVenditoriStr
  if (hasMixedVenditori) {
    introVenditoriStr = (hasUsufruttoV && hasNudaV)
      ? `nelle rispettive qualità di usufruttuario/a e nudo/a proprietario/a come indicato in premessa, trasferendo nell'insieme la piena proprietà`
      : `nelle rispettive qualità indicate in premessa`
  } else {
    const quote = venditori.map(v => v.quota).filter(Boolean).join(' e ')
    introVenditoriStr = quote ? `per la quota di ${quote} e comunque per l'intero` : `e comunque per l'intero`
  }

  const introAcquirentiStr = hasMixedAcquirenti ? `nelle rispettive qualità indicate` : `per sé`

  // ─── Descrizione immobile per tipo ───────────────────────────────────────

  function getDescImmobile() {
    switch (tipo) {
      case 'appartamento':
        return `appartamento sito al piano ${vuoto(dati.immobile_piano)} composto da: ${vuoto(dati.immobile_composizione)}; ${vuoto(dati.immobile_pertinenze)} e comunque come di fatto`
      case 'villa':
      case 'villetta_schiera':
      case 'casa_corte':
        return `${labelTipo} composta da: ${vuoto(dati.immobile_composizione)}${dati.immobile_pertinenze ? '; con pertinenze: ' + dati.immobile_pertinenze : ''} e comunque come di fatto`
      case 'negozio':
        return `locale ad uso commerciale (negozio) sito al piano ${vuoto(dati.immobile_piano)}, con superficie commerciale di mq ${vuoto(dati.negozio_superficie)}, destinazione d'uso: ${vuoto(dati.negozio_destinazione_uso)}, composto da: ${vuoto(dati.immobile_composizione)}${dati.immobile_pertinenze ? '; con pertinenze: ' + dati.immobile_pertinenze : ''}, con accesso da ${vuoto(dati.immobile_via)} e comunque come di fatto`
      case 'ufficio':
        return `unità immobiliare ad uso ufficio sita al piano ${vuoto(dati.immobile_piano)}, con superficie di mq ${vuoto(dati.ufficio_superficie)}, composta da: ${vuoto(dati.immobile_composizione)}${dati.immobile_pertinenze ? '; con pertinenze: ' + dati.immobile_pertinenze : ''} e comunque come di fatto`
      case 'capannone':
        return `fabbricato ad uso industriale/artigianale (capannone) con superficie coperta di mq ${vuoto(dati.capannone_superficie_coperta)}, superficie scoperta/corte di mq ${vuoto(dati.capannone_superficie_scoperta)}, altezza utile interna di ml ${vuoto(dati.capannone_altezza_utile)}, composto da: ${vuoto(dati.immobile_composizione)}${dati.immobile_pertinenze ? '; con pertinenze: ' + dati.immobile_pertinenze : ''} e comunque come di fatto`
      case 'magazzino':
        return `locale ad uso magazzino/deposito con superficie di mq ${vuoto(dati.magazzino_superficie)}, composto da: ${vuoto(dati.immobile_composizione)}${dati.immobile_pertinenze ? '; con pertinenze: ' + dati.immobile_pertinenze : ''} e comunque come di fatto`
      case 'autorimessa':
        return `autorimessa/box per n. ${vuoto(dati.autorimessa_posti_auto)} posto/i auto, con superficie di mq ${vuoto(dati.autorimessa_superficie)}${dati.immobile_pertinenze ? '; con pertinenze: ' + dati.immobile_pertinenze : ''} e comunque come di fatto`
      default:
        return `immobile composto da: ${vuoto(dati.immobile_composizione)} e comunque come di fatto`
    }
  }

  const descImmobile = getDescImmobile()

  // ─── Catasto ──────────────────────────────────────────────────────────────

  const unitaCatastali = (dati.nceu || []).map(u =>
    `mappale ${vuoto(u.mappale)}${u.sub ? ', sub. ' + u.sub : ''}, categoria ${vuoto(u.cat)}, classe ${vuoto(u.classe)}, consistenza ${vuoto(u.consistenza)}, rendita catastale Euro ${vuoto(u.rendita)}`
  ).join('; ') || '____________'

  const mappaliNct = (dati.nct || []).map(t =>
    `mappale ${vuoto(t.mappale)}${t.sub ? ', sub. ' + t.sub : ''}, qualità ${vuoto(t.qualita)}, classe ${vuoto(t.classe)}, superficie mq ${vuoto(t.superficie)}`
  ).join('; ') || '____________'

  // ─── Provenienza ─────────────────────────────────────────────────────────

  const provenienzeTesto = (dati.provenienze || []).filter(Boolean).join('; ') || '____________'

  // ─── Ipoteca ──────────────────────────────────────────────────────────────

  const ipotecaStr = dati.ipoteca_presente
    ? `, ad eccezione di ipoteca ${vuoto(dati.ipoteca_tipo)} a favore ${vuoto(dati.ipoteca_banca)}, la quale la "Parte Promittente Venditrice" si obbliga ad estinguere interamente, anche contestualmente all'atto di vendita`
    : ''

  // ─── Urbanistica ─────────────────────────────────────────────────────────

  const titoliUrb = (dati.titoli || []).filter(Boolean).join('; ') || '____________'

  // ─── Agibilità ────────────────────────────────────────────────────────────

  function testoAgibilita() {
    const sit = dati.agibilita_situazione || 'presente'
    if (sit === 'presente') {
      return `La Parte Promittente Venditrice garantisce e dichiara che l'immobile è dotato di regolare Segnalazione Certificata di Agibilità (già certificato di abitabilità/agibilità) rilasciata dal Comune di ${vuoto(dati.agibilita_comune)} in data ${formattaData(dati.agibilita_data)}, prot. ${vuoto(dati.agibilita_protocollo)}. Copia di tale documentazione è stata preventivamente visionata dalla Parte Promissaria Acquirente, che ne dà atto.`
    } else if (sit === 'assente_requisiti') {
      return `La Parte Promittente Venditrice dichiara che l'immobile, pur essendo sprovvisto del formale certificato di agibilità, è stato realizzato in totale conformità al titolo edilizio originario e possedeva, all'epoca della costruzione, tutti i requisiti igienico-sanitari previsti dalla normativa allora vigente. La Parte Promissaria Acquirente dichiara di essere stata edotta e informata dall'Agenzia Immobiliare in merito a tale assenza e di accettare l'immobile nello stato di fatto e di diritto in cui si trova, rinunciando a sollevare eccezioni o richieste di danni al riguardo.`
    } else if (sit === 'assente_ottenibile') {
      const carico = dati.agibilita_oneri_carico || 'Venditrice'
      return `Si dà atto che l'immobile non è attualmente dotato di agibilità. La Parte Promittente Venditrice dichiara che sussistono i requisiti tecnico-strutturali e la documentazione necessaria per il deposito della SCA (Segnalazione Certificata di Agibilità). La Parte Promissaria Acquirente, pienamente consapevole di tale mancanza per averne ricevuto previa informativa dall'Agenzia, accetta di procedere all'acquisto, restando inteso che gli oneri per l'ottenimento della stessa saranno a carico della Parte ${carico}.`
    } else {
      return `La Parte Promittente Venditrice dichiara espressamente che l'immobile è privo di agibilità e della documentazione tecnica necessaria per richiederla. La Parte Promissaria Acquirente dichiara di averne piena consapevolezza, di averne discusso con l'Agenzia Immobiliare e di aver valutato tale circostanza nella determinazione del prezzo d'acquisto. Pertanto, l'Acquirente accetta il bene rinunciando a ogni futura pretesa, azione o richiesta di risarcimento nei confronti del Venditore e dell'Agenzia Immobiliare per la mancanza di detto titolo.`
    }
  }

  // ─── APE ──────────────────────────────────────────────────────────────────

  const testoApe = hasApe
    ? `In conformità alla vigente normativa, la "Parte Promittente Venditrice" fornisce l'attestato di prestazione energetica (APE) con codice n. ${vuoto(dati.ape_codice)}, dichiarando che tale attestato è pienamente valido ed efficace e non è scaduto. L'attestato indica la classe energetica "${vuoto(dati.ape_classe)}", valido fino al ${formattaData(dati.ape_scadenza)}.`
    : `Le parti danno atto che per l'immobile oggetto del presente preliminare l'attestato di prestazione energetica (APE) non è obbligatorio ai sensi del D.Lgs. n. 192/2005 e successive modifiche, trattandosi di immobile per il quale tale obbligo è escluso dalla normativa vigente.`

  // ─── Assegni ──────────────────────────────────────────────────────────────

  const assegniStr = (dati.assegni || []).length > 0
    ? (dati.assegni || []).map(a => `assegno bancario per Euro ${vuoto(a.importo)} tratto su ${vuoto(a.banca)}`).join('; ')
    : '____________'

  // ─── Condominio / fondo ───────────────────────────────────────────────────

  const condominioTesto = hasCondo
    ? `La "Parte Promittente Venditrice" garantisce che in relazione alle unità immobiliari in vendita non sussistono alla data del presente atto debiti per le precedenti gestioni condominiali ed i pagamenti per la gestione in corso sono regolari, impegnandosi a produrre idonea dichiarazione liberatoria sottoscritta dall'amministratore del condominio contestualmente alla data di stipula del rogito. In relazione a quanto scritto in precedenza, si precisa che, in conformità al consolidato orientamento della giurisprudenza di legittimità -- da ultimo confermato dalle Sezioni Unite della Suprema Corte di Cassazione con sentenza n. 9148 del 21 aprile 2008, nonché da Cass. civ., Sez. II, n. 19348 del 5 luglio 2022 --: l'obbligo dei condomini di contribuire al pagamento delle spese condominiali sorge per effetto della delibera dell'assemblea che approva le spese stesse; pertanto, nel caso di alienazione di un'unità immobiliare, obbligato al pagamento è il proprietario nel momento in cui la spesa viene deliberata.`
    : `Sono fatti salvi tutti i diritti e le servitù attive eventualmente esistenti a favore del fondo.`

  const convenzioneStr = (!isAppartamento && !isCommerciale && dati.convenzione_presente)
    ? ` Sono fatti salvi tutti i patti contenuti e/o richiamati nel citato atto di provenienza nonché nella ${vuoto(dati.convenzione_tipo)} stipulata con ${vuoto(dati.convenzione_ente)} con atto in data ${formattaData(dati.convenzione_data)}, n. di repertorio ${vuoto(dati.convenzione_rep)} a rogito Notaio ${vuoto(dati.convenzione_notaio)} di ${vuoto(dati.convenzione_sede_notaio)}, trascritto presso la Conservatoria dei Registri Immobiliari di ${vuoto(dati.convenzione_conservatoria)} in data ${formattaData(dati.convenzione_trascrizione_data)}.`
    : ''

  // ─── Parti comuni Art. 1 ─────────────────────────────────────────────────

  const trasferimentoDiritti = hasCondo
    ? `Unitamente alle suddette unità immobiliari vengono trasferiti pro-quota millesimale tutti i corrispondenti diritti che per legge, uso o destinazione sono comuni a tutti i condomini.`
    : `Unitamente alle suddette unità immobiliari vengono trasferiti tutti i corrispondenti diritti che per legge, uso o destinazione sono comuni, nonché le servitù attive eventualmente esistenti a favore del fondo.`

  // ─── Documentazione consegnata (Art. 1) ──────────────────────────────────

  const docConsegnata = isAppartamento
    ? `visure ipo-catastali, schede catastali, spese condominiali ed attestato di prestazione energetica`
    : isCommerciale && !hasApe
      ? `visure ipo-catastali, schede catastali ed estratto di mappa`
      : `visure ipo-catastali, schede catastali, estratto di mappa ed attestato di prestazione energetica`

  // ─── Fiscale ──────────────────────────────────────────────────────────────

  const nceuUnits     = dati.nceu || []
  const regimeFiscale = dati.regime_fiscale || (isCommerciale ? 'registro_9' : 'registro')

  function testoFiscaleResidenziale() {
    const tuttePrimaCasa   = nceuUnits.length > 0 && nceuUnits.every(u => (u.tipo_acquisto || 'prima_casa') === 'prima_casa')
    const tutteSecondaCasa = nceuUnits.length === 0 || nceuUnits.every(u => u.tipo_acquisto === 'seconda_casa')
    if (regimeFiscale === 'iva') {
      return `Le parti dichiarano che il trasferimento immobiliare dei fabbricati promessi in vendita è soggetto ad IVA ai sensi della normativa vigente, con oneri a carico della "Parte Promissaria Acquirente".`
    }
    let testo = `Le parti dichiarano che il trasferimento immobiliare dei fabbricati promessi in vendita è soggetto ad imposta di registro nella misura di legge, con oneri a carico della "Parte Promissaria Acquirente".\n`
    if (tuttePrimaCasa) {
      testo += `La "Parte Promissaria Acquirente", in ottemperanza alla normativa vigente (Nota II-bis all'art. 1 della Tariffa, Parte Prima, allegata al D.P.R. n. 131/1986; art. 10 del D.L. n. 23/2011, convertito con modificazioni dalla L. n. 111/2011), dichiara di trovarsi nelle condizioni per poter beneficiare delle agevolazioni fiscali previste per l'acquisto della "prima casa" e richiede l'applicazione del sistema cosiddetto "prezzo valore".`
    } else if (tutteSecondaCasa) {
      testo += `La "Parte Promissaria Acquirente" dichiara di non trovarsi nelle condizioni per beneficiare delle agevolazioni fiscali per l'acquisto della "prima casa" ai sensi della Nota II-bis all'art. 1 della Tariffa, Parte Prima, allegata al D.P.R. n. 131/1986 e successive modifiche. Il trasferimento sarà soggetto all'aliquota ordinaria di imposta di registro.`
    } else {
      const righe = nceuUnits.map((u, i) => {
        const q = (u.tipo_acquisto || 'prima_casa') === 'prima_casa' ? 'prima casa' : 'seconda casa'
        const m = u.mappale || `unità ${i + 1}`
        const s = u.sub ? ` sub. ${u.sub}` : ''
        return `l'unità mappale ${m}${s} è qualificata fiscalmente come ${q}`
      })
      testo += `Con riferimento alla qualifica fiscale delle singole unità immobiliari oggetto del presente preliminare, le parti dichiarano che: ${righe.join('; ')}. Le agevolazioni "prima casa" si applicano esclusivamente alle unità così qualificate, ai sensi della Nota II-bis all'art. 1 della Tariffa, Parte Prima, allegata al D.P.R. n. 131/1986 e successive modifiche.`
    }
    return testo
  }

  function testoFiscaleCommerciale() {
    if (regimeFiscale === 'registro_9' || regimeFiscale === 'registro') {
      return `Le parti dichiarano che il trasferimento immobiliare è soggetto ad imposta di registro nella misura del 9% ai sensi dell'art. 1 della Tariffa, Parte Prima, allegata al D.P.R. n. 131/1986, con un minimo di Euro 1.000,00. Le imposte ipotecaria e catastale sono dovute in misura fissa pari a Euro 50,00 ciascuna. Gli oneri fiscali sono a carico della "Parte Promissaria Acquirente".`
    } else if (regimeFiscale === 'registro_2_pertinenza') {
      return `L'autorimessa oggetto del presente preliminare viene acquistata quale pertinenza dell'abitazione principale della "Parte Promissaria Acquirente" ai sensi dell'art. 817 cod. civ. Il trasferimento è pertanto soggetto ad imposta di registro nella misura del 2% sul valore catastale, ai sensi della Nota II-bis, punto 3, dell'art. 1 della Tariffa, Parte Prima, allegata al D.P.R. n. 131/1986, con applicazione del sistema "prezzo valore". Le imposte ipotecaria e catastale sono dovute in misura fissa pari a Euro 50,00 ciascuna. Gli oneri fiscali sono a carico della "Parte Promissaria Acquirente".`
    } else {
      return `Il cedente è soggetto IVA e il trasferimento immobiliare è soggetto ad imposta sul valore aggiunto ai sensi del D.P.R. n. 633/1972 e successive modifiche, con oneri a carico della "Parte Promissaria Acquirente". Le imposte di registro, ipotecaria e catastale sono dovute nella misura fissa prevista dalla legge.`
    }
  }

  const testoFiscale17 = isCommerciale ? testoFiscaleCommerciale() : testoFiscaleResidenziale()

  // ─── Art. 5 corpo ─────────────────────────────────────────────────────────

  const corpoAgibilita = hasAgibilita
    ? `\n${testoAgibilita()}\n`
    : `\nLe parti danno atto che per il tipo di immobile oggetto del presente preliminare il certificato di agibilità non costituisce requisito obbligatorio ai sensi del D.P.R. n. 380/2001 e successive modifiche.\n`

  // ─── Composizione articoli ────────────────────────────────────────────────

  const articoli = [

    `CONTRATTO PRELIMINARE DI COMPRAVENDITA\n\nTra i signori:\n${venditori.map(v => descVenditore(v)).join('\ne\n')}${regimeStr}\nche in prosieguo verranno chiamati anche "Parte Promittente Venditrice"\ne\n${acquirenti.map(a => descAcquirente(a)).join('\ne\n')}\nche in prosieguo verrà${!acqSingolare ? 'nno' : ''} chiamat${acqFemminile ? 'a' : 'o'}${!acqSingolare ? 'i' : ''} anche "Parte Promissaria Acquirente".\nDetti comparenti convengono e stipulano quanto segue:`,

    `Art. 1) I signori ${nomiVenditori} ${introVenditoriStr}, promettono di vendere ${acqSingolare ? 'al signor' : 'ai signori'} ${nomiAcquirenti}, che promet${acqSingolare ? 'te' : 'tono'} di acquistare ${introAcquirentiStr}, per eredi, successori ed aventi causa, per persona/e fisiche e/o giuridiche che si riserva di nominare anche ai sensi dell'art. 1401 cod. civ., con atto avente data certa, entro e non oltre ____________, l'immobile sito in ${vuoto(dati.immobile_comune)}, ${vuoto(dati.immobile_via)} n. ${vuoto(dati.immobile_civico)}, e più precisamente ${descImmobile}.\nSono compresi, inoltre, tutte le pertinenze, tutte le finiture e gli accessori stabilmente connessi e presenti all'atto delle visite, come tutti gli impianti esistenti, nella loro completezza e funzionalità, che pertanto non potranno essere rimossi${dati.immobile_eccezioni && dati.immobile_eccezioni !== 'nessuna' ? ', con la sola eccezione di: ' + dati.immobile_eccezioni : ', senza eccezione alcuna'}.\nPer quel che occorrer possa, ai sensi dell'art. 29 L. n. 52/1985 così come modificato dalla L. n. 122/2010, la "Parte Promittente Venditrice" dichiara che le unità immobiliari compravendute risultano censite al N.C.E.U. del Comune di ${vuoto(dati.cat_comune)} al Foglio ${vuoto(dati.cat_foglio_num)} (${vuoto(dati.cat_foglio_lettere)}): ${unitaCatastali}; ed al Catasto Terreni del Comune di ${vuoto(dati.cat_comune)} al Foglio ${vuoto(dati.cat_foglio_num)}: ${mappaliNct}.\nIl tutto verrà meglio identificato catastalmente dal Notaio rogante in sede di stipula dell'Atto Notarile di trasferimento.\nConfini del lotto in senso orario da nord: ${vuoto(dati.immobile_confini)}.\n${trasferimentoDiritti}\nLa "Parte Promissaria Acquirente" dichiara di aver ricevuto precedentemente alla presente scrittura, senza allegarle alla presente, la seguente documentazione: ${docConsegnata}.`,

    `Art. 2) La porzione immobiliare in oggetto verrà venduta a corpo e non a misura per la piena ed esclusiva proprietà, così come vista e piaciuta nelle visite precedentemente effettuate. A tal proposito, la "Parte Promissaria Acquirente" dichiara di aver attentamente valutato le caratteristiche e la qualità dell'immobile al fine della determinazione del prezzo di vendita e di essere a conoscenza delle condizioni manutentive e di quanto espresso nel presente preliminare, accettandole come tali.`,

    `Art. 3) La "Parte Promittente Venditrice" garantisce che l'immobile in oggetto pervenne in forza di: ${provenienzeTesto}; che gli immobili sono di loro piena ed esclusiva proprietà e saranno al momento dell'atto notarile nella piena disponibilità, liberi da trascrizioni pregiudizievoli e da iscrizioni ipotecarie, liberi da vizi, liti, vincoli ed evizioni${ipotecaStr}.\nLe verifiche ipotecarie effettuate dal Notaio prescelto per la stipula aggiornate alla data del ${formattaData(dati.verifica_ipotecaria_data)}, non rilevano iscrizioni ipotecarie e/o formalità che possano impedire la regolare e libera compravendita${dati.ipoteca_presente ? ', eccezion fatta per l\'ipoteca di cui sopra' : ''}.\n${condominioTesto}${convenzioneStr}`,

    `Art. 4) Altresì "Parte Promittente Venditrice": dichiara di essere in regola con il pagamento di qualsiasi onere, tassa o imposta diretta o indiretta comunque relativa a quanto in oggetto e si obbliga a corrispondere quelle eventualmente dovute sino all'atto notarile di trasferimento, anche se accertate, accertabili o iscritte a ruolo in data successiva al presente preliminare; conferma che i beni non hanno formato oggetto di provvedimenti sanzionatori che possano pregiudicarne la commerciabilità e che rispettano o rispetteranno (entro la data di stipula) pienamente quanto contenuto nell'art. 19 comma 14 del D.L. n. 78/2010 convertito con modificazioni dalla L. n. 122/2010, in ordine alla corretta identificazione catastale; attesta che i beni oggetto del presente preliminare sono stati inseriti nell'ultima dichiarazione dei redditi. Con riferimento alle eventuali detrazioni fiscali di cui all'art. 16-bis del D.P.R. n. 917/1986 e successive modifiche, le parti convengono espressamente che il diritto alla detrazione prevista dalla normativa citata ${vuoto(dati.detrazioni_condizione)} in capo alla "Parte Promissaria Acquirente".`,

    `Art. 5) Gli immobili oggetto del presente preliminare sono stati costruiti in ottemperanza alle seguenti concessioni edilizie rilasciate dal Sindaco del Comune di ${vuoto(dati.immobile_comune)}: ${titoliUrb}.${corpoAgibilita}Le parti riconoscono che tra le competenze dell'Agenzia Immobiliare (ImmobilTrade) non rientrano le verifiche della conformità sostanziale degli immobili in oggetto agli atti urbanistici/edilizi presso l'Ufficio Tecnico del Comune di competenza, né la verifica dell'esistenza, validità o conseguibilità del certificato di agibilità/abitabilità, ed in generale la conformità alla normativa urbanistica, edilizia e igienico-sanitaria vigente. È sempre facoltà della "Parte Promissaria Acquirente" richiedere tali verifiche tramite proprio tecnico abilitato.\nPer la data di stipula dell'atto notarile di trasferimento, solo se richiesto dal notaio rogante, la "Parte Promittente Venditrice" si impegna fin da ora a fornire una dichiarazione di conformità urbanistica/catastale, sotto forma di Relazione attestante la regolarità edilizia delle unità immobiliari oggetto di compravendita.`,

    `Art. 6) La "Parte Promittente Venditrice" riconosce che gli impianti serventi gli immobili sono stati realizzati in conformità alla normativa in materia di sicurezza vigente al momento della loro realizzazione o del loro ultimo adeguamento obbligatorio. Le parti si danno reciprocamente atto che l'articolo 35 del D.L. n. 112/2008, convertito con modificazioni nella L. n. 133/2008, ha soppresso l'articolo 13 del D.M. n. 37/2008, il quale prevedeva obblighi di documentazioni e certificazioni sugli impianti in caso di trasferimento immobiliare, e la "Parte Promissaria Acquirente" conferma di accettarlo de facto. Le parti si dichiarano edotte delle sanzioni e dell'obbligo posto a carico della parte alienante di consegnare alla parte acquirente la documentazione tecnico-amministrativa e i libretti di uso e manutenzione di tutti gli impianti tecnici.\n${testoApe}`,

    `Art. 7) La vendita verrà effettuata a corpo, al prezzo che viene di comune accordo stabilito ed accettato definitivamente tra le parti in complessivi Euro ${vuoto(dati.prezzo_totale_euro)} (diconsi EURO ${vuoto(dati.prezzo_totale_lettere)}/00), dei quali:\n- Euro ${vuoto(dati.caparra_totale_euro)} (diconsi EURO ${vuoto(dati.caparra_totale_lettere)}/00) vengono corrisposti a titolo di caparra confirmatoria dalla "Parte Promissaria Acquirente" alla "Parte Promittente Venditrice" mediante la consegna di ${assegniStr}. La "Parte Promittente Venditrice" rilascerà alla "Parte Promissaria Acquirente" corrispondente quietanza, salvo il buon esito dell'incasso.\n- Euro ${vuoto(dati.saldo_euro)} (diconsi EURO ${vuoto(dati.saldo_lettere)}/00) verranno corrisposti all'atto notarile definitivo di vendita, in assegni circolari non trasferibili e/o bonifici irrevocabili (bonifico istantaneo, BIR), anche in parte mediante mutuo ipotecario che la "Parte Promissaria Acquirente" chiederà ad istituto di sua scelta, salvo conguaglio, in base all'effettivo importo che l'istituto a suo tempo erogherà.`,

    `Art. 8) L'atto definitivo verrà stipulato entro e non oltre il ${formattaData(dati.rogito_data_limite)}, presso lo studio del Notaio Dott. ${vuoto(dati.notaio_cognome_nome)} con sede in ${vuoto(dati.notaio_comune)}, ${vuoto(dati.notaio_via)}; la mancata presenza alla stipula del Rogito Notarile produrrà la risoluzione del contratto per fatto e colpa dell'inadempiente ai sensi dell'art. 1456 Codice Civile.`,

    `Art. 9) Dalla data del contratto notarile definitivo in avanti saranno a rispettivo favore e carico della "Parte Promissaria Acquirente" le rendite ed i pesi relativi agli immobili.\nQuanto promesso in vendita comprende tutte le inerenti ragioni, azioni, pertinenze, accessioni, servitù attive e passive${hasCondo ? ', quote di parti comuni' : ''}, come competono alla "Parte Promittente Venditrice" in forza dei titoli di proprietà. Il possesso passivo così come la proprietà verranno trasferiti al momento dell'atto notarile di compravendita, da cui decorreranno vantaggi ed oneri rispettivamente a profitto e carico della "Parte Promissaria Acquirente".\nLe parti dichiarano, con particolare riguardo alla L. n. 147/2013 e successive modifiche, nonché all'art. 1, commi 63-67 della L. n. 124/2017, di essere state informate della possibilità del c.d. deposito del prezzo di vendita presso il notaio, facoltà a cui oggi rinunciano; qualora la "Parte Promissaria Acquirente" dovesse optare per il deposito notarile del saldo prezzo, tutte le spese inerenti saranno a suo totale ed esclusivo carico.`,

    `Art. 10) Resta inteso che, ai sensi dell'art. 1385 del codice civile, e salvo diverso accordo tra le parti, in caso di inadempimento della "Parte Promissaria Acquirente" l'altra può recedere dal contratto, trattenendo la caparra ed in caso di inadempimento della "Parte Promittente Venditrice", l'altra parte può recedere dal contratto, richiedendo il doppio della caparra oltre a tutti gli importi versati a titolo di acconto prezzo. Rimane comunque fermo il diritto per la parte non inadempiente di chiedere la risoluzione del contratto ed il risarcimento dei danni effettivamente subiti, come previsto dal Codice Civile e dalle Norme vigenti in materia di compravendite immobiliari.`,

    `Art. 11) Le spese e le tasse relative al presente preliminare e all'atto notarile definitivo, nonché quelle dipendenti, saranno a carico della "Parte Promissaria Acquirente", salvo quanto diversamente previsto dalla legge a carico della "Parte Promittente Venditrice".`,

    `Art. 12) Tutti i patti contenuti nel presente preliminare sono correlati tra loro e tutti i termini sono da considerarsi perentori; la presente scrittura annulla e sostituisce qualsiasi accordo precedente. Qualunque aggiunta o modifica alla presente dovrà essere effettuata per iscritto, in nessun caso varrà la prova testimoniale.`,

    `Art. 13) La presente scrittura costituisce un preliminare di compravendita e non produce effetti traslativi della proprietà, i quali saranno regolati dall'atto notarile definitivo.`,

    `Art. 14) Per quanto non espressamente contemplato nella presente scrittura, le Parti fanno rinvio alle disposizioni del Codice Civile e alle norme vigenti in materia di contratto preliminare di compravendita immobiliare.`,

    `Art. 15) Le parti dichiarano di essere a conoscenza che in ottemperanza del D.P.R. n. 131/1986 e L. n. 296/2006 è obbligatorio registrare i Preliminari di Compravendita Immobiliare di qualsiasi tipo, con a carico della "Parte Promissaria Acquirente": l'imposta fissa di Euro 200,00 e l'importo relativo alle marche da bollo virtuali da Euro 16,00 ogni 100 righe e/o 4 facciate (da moltiplicare per il numero delle copie registrate comunque non inferiori a due), le marche da bollo virtuali da Euro 16,00 o da Euro 1,00 (a seconda del tipo di allegato) per ogni allegato, la percentuale pari allo 0,50% calcolata sull'importo della caparra versata ed al 3% sugli acconti versati. La registrazione deve essere effettuata tassativamente entro 30 giorni dalla data di stesura del preliminare, per non incorrere in sanzioni.`,

    `Art. 16) In virtù dell'art. 35, comma 22 del D.L. n. 223/2006, convertito nella L. n. 248/2006 e successive modificazioni, in via sostitutiva di atto di notorietà ai sensi del D.P.R. n. 445/2000, consapevoli delle responsabilità penali nel caso di dichiarazioni mendaci nonché dei poteri di accertamento dell'Amministrazione Finanziaria e della sanzione amministrativa applicabile in caso di omessa, incompleta o mendace indicazione dei dati, ai sensi degli artt. 1754 e ss. del Codice Civile e con riferimento al servizio svolto per il presente affare da "DIEFFE IMMOBILIARE di Duro Fausto" -ImmobilTrade- con sede in Galliate, via Matteotti n. 66, codice fiscale DRU FST 66T26 A752Z, Partita IVA 01757780034, REA n. 195268, nella persona del suo titolare Duro Fausto, domiciliato presso la sede sociale in via Matteotti 66 a Galliate (NO), iscritto presso CCIAA Monte Rosa Laghi Alto Piemonte nelle sezioni Agenti di Affari in Mediazione e Agenti con Mandato a Titolo Oneroso, in possesso dei requisiti professionali ed assicurativi richiesti dalla vigente normativa, "Parte Promittente Venditrice" e "Parte Promissaria Acquirente" dichiarano che essa è l'intermediario della presente operazione e di:\n- aver preso visione e ricevuto completa informativa privacy resa ai sensi degli artt. 13 e 14 del Regolamento UE n. 679/2016 (GDPR) da "DIEFFE IMMOBILIARE di Duro Fausto" -ImmobilTrade-;\n- prendere atto dell'obbligo della "DIEFFE IMMOBILIARE di Duro Fausto" -ImmobilTrade- di rispettare le leggi in materia di antiriciclaggio ai sensi dell'art. 22 del D.Lgs. n. 231/2007 e successive modifiche (in particolare del D.Lgs. n. 90/2017 e del D.Lgs. n. 125/2019 di recepimento della V Direttiva UE 2018/843 in materia di antiriciclaggio);\n- delegare "DIEFFE IMMOBILIARE di Duro Fausto" alla registrazione presso l'Agenzia delle Entrate del presente preliminare di compravendita, tramite invio telematico.`,

    `Art. 17) ${testoFiscale17}\nIn relazione ad eventuali benefici previsti dall'art. 16-bis del D.P.R. n. 917/1986 e successive modifiche, le parti convengono che il diritto alla detrazione prevista dalla normativa citata ${vuoto(dati.detrazioni_condizione)} in capo alla "Parte Promissaria Acquirente".`,

    `Art. 18) La presente scrittura è stata redatta con strumenti informatici ed è composta da n. __ pagine tutte firmate dalle parti.\n\nLETTO, CONFERMATO, SOTTOSCRITTO.\n\n${vuoto(dati.preliminare_luogo)}, lì ${formattaData(dati.preliminare_data)}\n\nF.to "Parte Promittente Venditrice"\t\t\tF.to "Parte Promissaria Acquirente"\n\n\n............................................\t\t\t............................................\n\n............................................\t\t\t............................................\n\n\nAi sensi ed agli effetti degli artt. 1341-1342 Cod. Civ. le parti dichiarano di aver ben ponderato, discusso ed accettato specificatamente tutte le clausole: 2) - 3) - 4) - 5) - 6) - 7) - 8) - 9) - 10) - 11) - 12) - 13) - 14) - 15) - 16) - 17) - 18)\n\nF.to "Parte Promittente Venditrice"\t\t\tF.to "Parte Promissaria Acquirente"\n\n\n............................................\t\t\t............................................\n\n............................................\t\t\t............................................`,
  ]

  return articoli.join('\n\n')
}