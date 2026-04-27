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

  // ─── Label tipo immobile ─────────────────────────────────────────────────

  const labelTipo = {
    appartamento:     'appartamento',
    villa:            'villa',
    villetta_schiera: 'villetta a schiera',
    casa_corte:       'casa di corte',
  }[tipo] || tipo || 'immobile'

  const isAppartamento = tipo === 'appartamento'

  // ─── Soggetti ────────────────────────────────────────────────────────────

  const venditori = dati.venditori || []
  const acquirenti = dati.acquirenti || []

  const nomiVenditori = venditori
    .map(v => v.tipo === 'societa' ? (v.ragione_sociale || '') : (v.cognome_nome || ''))
    .filter(Boolean).join(' e ')

  const nomiAcquirenti = acquirenti
    .map(a => a.cognome_nome || '')
    .filter(Boolean).join(' e ')

  // Singolare/plurale e genere per acquirenti
  const acqSingolare = acquirenti.length === 1
  const acqFemminile = acqSingolare && acquirenti[0]?.genere === 'F'

  // ─── Descrizione dettagliata venditori ───────────────────────────────────

  function descVenditore(v) {
    let t = ''
    if (v.tipo === 'societa') {
      t = `${vuoto(v.ragione_sociale)}, P.IVA ${vuoto(v.piva)}, REA n. ${vuoto(v.rea)}, con sede in ${vuoto(v.sede_sociale)}, in persona del legale rappresentante ${vuoto(v.legale_rapp)}`
    } else {
      const sesso = v.genere === 'F' ? 'a' : 'o'
      t = `${vuoto(v.cognome_nome)}, nat${sesso} a ${vuoto(v.luogo_nascita)} (${vuoto(v.prov_nascita)}) il ${formattaData(v.data_nascita)}, Cod. Fisc.: ${vuoto(v.codice_fiscale)}, doc. identita' ${vuoto(v.tipo_documento)} n. ${vuoto(v.num_documento)}`
      if (v.tipo === 'erede') t += `, in qualita' di erede di ${vuoto(v.dante_causa)}, giusta dichiarazione di successione n. ${vuoto(v.dichiarazione_successione)}`
      if (v.tipo === 'tutore') t += `, in qualita' di tutore giusta nomina del Tribunale di ${vuoto(v.tribunale)} del ${formattaData(v.data_nomina)}`
    }
    if (v.quota) t += `, per la quota di ${v.quota}`
    if (v.diritto && v.diritto !== 'piena proprieta') t += ` del diritto di ${v.diritto}`
    t += `, residente in ${vuoto(v.via_residenza)} n. ${vuoto(v.civico_residenza)} a ${vuoto(dati.venditori_comune_residenza)} (${vuoto(dati.venditori_prov_residenza)})`
    return t
  }

  // ─── Descrizione dettagliata acquirenti ──────────────────────────────────

  function descAcquirente(a) {
    const sesso = a.genere === 'F' ? 'a' : 'o'
    let t = `${vuoto(a.cognome_nome)}, nat${sesso} a ${vuoto(a.luogo_nascita)} (${vuoto(a.prov_nascita)}) il ${formattaData(a.data_nascita)}, Cod. Fisc.: ${vuoto(a.codice_fiscale)}, doc. identita' ${vuoto(a.tipo_documento)} n. ${vuoto(a.num_documento)}, di stato civile ${vuoto(a.stato_civile)}, residente in ${vuoto(a.via_residenza)} n. ${vuoto(a.civico_residenza)} a ${vuoto(dati.acquirenti_comune_residenza)} (${vuoto(dati.acquirenti_prov_residenza)})`
    if (a.quota) t += `, per la quota di ${a.quota}`
    if (a.diritto && a.diritto !== 'piena proprieta') t += ` del diritto di ${a.diritto}`
    return t
  }

  // ─── Regime patrimoniale venditori ───────────────────────────────────────

  const regimeStr = (dati.venditori_regime_patrimoniale && dati.venditori_regime_patrimoniale !== 'non applicabile')
    ? `, coniugati in regime legale di ${dati.venditori_regime_patrimoniale}`
    : ''

  // ─── Logica diritti venditori per Art. 1 ─────────────────────────────────

  const hasMixedDirittiVenditori = venditori.some(v => v.diritto && v.diritto !== 'piena proprieta')
  const hasUsufruttoVenditori = venditori.some(v => v.diritto === 'usufrutto')
  const hasNudaVenditori = venditori.some(v => v.diritto === 'nuda proprieta')

  let introVenditoriStr
  if (hasMixedDirittiVenditori) {
    if (hasUsufruttoVenditori && hasNudaVenditori) {
      introVenditoriStr = `nelle rispettive qualita' di usufruttuario/a e nudo/a proprietario/a come indicato in premessa, trasferendo nell'insieme la piena proprieta'`
    } else {
      introVenditoriStr = `nelle rispettive qualita' indicate in premessa`
    }
  } else {
    const quote = venditori.map(v => v.quota).filter(Boolean).join(' e ')
    introVenditoriStr = quote
      ? `per la quota di ${quote} e comunque per l'intero`
      : `e comunque per l'intero`
  }

  // ─── Logica diritti acquirenti per Art. 1 ────────────────────────────────

  const hasMixedDirittiAcquirenti = acquirenti.some(a => a.diritto && a.diritto !== 'piena proprieta')
  const introAcquirentiStr = hasMixedDirittiAcquirenti
    ? `nelle rispettive qualita' indicate`
    : `per se'`

  // ─── Descrizione immobile ─────────────────────────────────────────────────

  const descImmobile = isAppartamento
    ? `appartamento sito al piano ${vuoto(dati.immobile_piano)} composto da: ${vuoto(dati.immobile_composizione)}; ${vuoto(dati.immobile_pertinenze)} e comunque come di fatto`
    : `${labelTipo} composta da: ${vuoto(dati.immobile_composizione)}${dati.immobile_pertinenze ? '; con pertinenze: ' + dati.immobile_pertinenze : ''} e comunque come di fatto`

  // ─── Catasto ──────────────────────────────────────────────────────────────

  const unitaCatastali = (dati.nceu || []).map(u =>
    `mappale ${vuoto(u.mappale)}${u.sub ? ', sub. ' + u.sub : ''}, categoria ${vuoto(u.cat)}, classe ${vuoto(u.classe)}, consistenza ${vuoto(u.consistenza)}, rendita catastale Euro ${vuoto(u.rendita)}`
  ).join('; ') || '____________'

  const mappaliNct = (dati.nct || []).map(t =>
    `mappale ${vuoto(t.mappale)}${t.sub ? ', sub. ' + t.sub : ''}, qualita' ${vuoto(t.qualita)}, classe ${vuoto(t.classe)}, superficie mq ${vuoto(t.superficie)}`
  ).join('; ') || '____________'

  // ─── Provenienza ─────────────────────────────────────────────────────────

  const provenienzeTesto = (dati.provenienze || []).filter(Boolean).join('; ') || '____________'

  // ─── Ipoteca ──────────────────────────────────────────────────────────────

  const ipotecaStr = dati.ipoteca_presente
    ? `, ad eccezione di ipoteca ${vuoto(dati.ipoteca_tipo)} a favore ${vuoto(dati.ipoteca_banca)}, la quale la "Parte Promittente Venditrice" si obbliga ad estinguere interamente, anche contestualmente all'atto di vendita`
    : ''

  // ─── Urbanistica ─────────────────────────────────────────────────────────

  const titoliUrb = (dati.titoli || []).filter(Boolean).join('; ') || '____________'

  // ─── Testo agibilita' ─────────────────────────────────────────────────────

  function testoAgibilita() {
    const sit = dati.agibilita_situazione || 'presente'
    if (sit === 'presente') {
      return `La Parte Promittente Venditrice garantisce e dichiara che l'immobile e' dotato di regolare Segnalazione Certificata di Agibilita' (gia' certificato di abitabilita'/agibilita') rilasciata dal Comune di ${vuoto(dati.agibilita_comune)} in data ${formattaData(dati.agibilita_data)}, prot. ${vuoto(dati.agibilita_protocollo)}. Copia di tale documentazione e' stata preventivamente visionata dalla Parte Promissaria Acquirente, che ne da' atto.`
    } else if (sit === 'assente_requisiti') {
      return `La Parte Promittente Venditrice dichiara che l'immobile, pur essendo sprovvisto del formale certificato di agibilita', e' stato realizzato in totale conformita' al titolo edilizio originario e possedeva, all'epoca della costruzione, tutti i requisiti igienico-sanitari previsti dalla normativa allora vigente. La Parte Promissaria Acquirente dichiara di essere stata edotta e informata dall'Agenzia Immobiliare in merito a tale assenza e di accettare l'immobile nello stato di fatto e di diritto in cui si trova, rinunciando a sollevare eccezioni o richieste di danni al riguardo.`
    } else if (sit === 'assente_ottenibile') {
      const carico = dati.agibilita_oneri_carico || 'Venditrice'
      return `Si da' atto che l'immobile non e' attualmente dotato di agibilita'. La Parte Promittente Venditrice dichiara che sussistono i requisiti tecnico-strutturali e la documentazione necessaria per il deposito della SCA (Segnalazione Certificata di Agibilita'). La Parte Promissaria Acquirente, pienamente consapevole di tale mancanza per averne ricevuto previa informativa dall'Agenzia, accetta di procedere all'acquisto, restando inteso che gli oneri per l'ottenimento della stessa saranno a carico della Parte ${carico}.`
    } else {
      return `La Parte Promittente Venditrice dichiara espressamente che l'immobile e' privo di agibilita' e della documentazione tecnica necessaria per richiederla. La Parte Promissaria Acquirente dichiara di averne piena consapevolezza, di averne discusso con l'Agenzia Immobiliare e di aver valutato tale circostanza nella determinazione del prezzo d'acquisto. Pertanto, l'Acquirente accetta il bene rinunciando a ogni futura pretesa, azione o richiesta di risarcimento nei confronti del Venditore e dell'Agenzia Immobiliare per la mancanza di detto titolo.`
    }
  }

  // ─── Assegni ──────────────────────────────────────────────────────────────

  const assegniStr = (dati.assegni || []).length > 0
    ? (dati.assegni || []).map(a =>
        `assegno bancario per Euro ${vuoto(a.importo)} tratto su ${vuoto(a.banca)}`
      ).join('; ')
    : '____________'

  // ─── Condominio / fondo ───────────────────────────────────────────────────

  const condominioTesto = isAppartamento
    ? `La "Parte Promittente Venditrice" garantisce che in relazione alle unita' immobiliari in vendita non sussistono alla data del presente atto debiti per le precedenti gestioni condominiali ed i pagamenti per la gestione in corso sono regolari, impegnandosi a produrre idonea dichiarazione liberatoria sottoscritta dall'amministratore del condominio contestualmente alla data di stipula del rogito. In relazione a quanto scritto in precedenza, si precisa che, in conformita' al consolidato orientamento della giurisprudenza di legittimita' -- da ultimo confermato dalle Sezioni Unite della Suprema Corte di Cassazione con sentenza n. 9148 del 21 aprile 2008, nonche' da Cass. civ., Sez. II, n. 19348 del 5 luglio 2022 --: l'obbligo dei condomini di contribuire al pagamento delle spese condominiali sorge per effetto della delibera dell'assemblea che approva le spese stesse; pertanto, nel caso di alienazione di un appartamento, obbligato al pagamento e' il proprietario nel momento in cui la spesa viene deliberata.`
    : `Sono fatti salvi tutti i diritti e le servitu' attive eventualmente esistenti a favore del fondo.`

  // ─── Convenzione (solo per tipi non-appartamento) ─────────────────────────

  const convenzioneStr = (!isAppartamento && dati.convenzione_presente)
    ? ` Sono fatti salvi tutti i patti contenuti e/o richiamati nel citato atto di provenienza nonche' nella ${vuoto(dati.convenzione_tipo)} stipulata con ${vuoto(dati.convenzione_ente)} con atto in data ${formattaData(dati.convenzione_data)}, n. di repertorio ${vuoto(dati.convenzione_rep)} a rogito Notaio ${vuoto(dati.convenzione_notaio)} di ${vuoto(dati.convenzione_sede_notaio)}, trascritto presso la Conservatoria dei Registri Immobiliari di ${vuoto(dati.convenzione_conservatoria)} in data ${formattaData(dati.convenzione_trascrizione_data)}.`
    : ''

  // ─── Fiscale ──────────────────────────────────────────────────────────────

  const nceuUnits = dati.nceu || []
  const regimeFiscale = dati.regime_fiscale || 'registro'
  const tuttePrimaCasa = nceuUnits.length > 0 && nceuUnits.every(u => (u.tipo_acquisto || 'prima_casa') === 'prima_casa')
  const tutteSecondaCasa = nceuUnits.length === 0 || nceuUnits.every(u => u.tipo_acquisto === 'seconda_casa')

  let testoFiscalePrimaSeconda = ''
  if (regimeFiscale !== 'iva') {
    if (tuttePrimaCasa) {
      testoFiscalePrimaSeconda = `La "Parte Promissaria Acquirente", in ottemperanza alla normativa vigente (Nota II-bis all'art. 1 della Tariffa, Parte Prima, allegata al D.P.R. n. 131/1986; art. 10 del D.L. n. 23/2011, convertito con modificazioni dalla L. n. 111/2011), dichiara di trovarsi nelle condizioni per poter beneficiare delle agevolazioni fiscali previste per l'acquisto della "prima casa" e richiede l'applicazione del sistema cosiddetto "prezzo valore".`
    } else if (tutteSecondaCasa) {
      testoFiscalePrimaSeconda = `La "Parte Promissaria Acquirente" dichiara di non trovarsi nelle condizioni per beneficiare delle agevolazioni fiscali per l'acquisto della "prima casa" ai sensi della Nota II-bis all'art. 1 della Tariffa, Parte Prima, allegata al D.P.R. n. 131/1986 e successive modifiche. Il trasferimento sara' soggetto all'aliquota ordinaria di imposta di registro.`
    } else {
      const righeUnita = nceuUnits.map((u, i) => {
        const qualifica = (u.tipo_acquisto || 'prima_casa') === 'prima_casa' ? 'prima casa' : 'seconda casa'
        const mappale = u.mappale || `unita' ${i + 1}`
        const sub = u.sub ? ` sub. ${u.sub}` : ''
        return `l'unita' mappale ${mappale}${sub} e' qualificata fiscalmente come ${qualifica}`
      })
      testoFiscalePrimaSeconda = `Con riferimento alla qualifica fiscale delle singole unita' immobiliari oggetto del presente preliminare, le parti dichiarano che: ${righeUnita.join('; ')}. Le agevolazioni "prima casa" si applicano esclusivamente alle unita' cosi' qualificate, ai sensi della Nota II-bis all'art. 1 della Tariffa, Parte Prima, allegata al D.P.R. n. 131/1986 e successive modifiche.`
    }
  }

  // ─── Parti comuni: Art. 1 ────────────────────────────────────────────────

  const trasferimentoDiritti = isAppartamento
    ? `Unitamente alle suddette unita' immobiliari vengono trasferiti pro-quota millesimale tutti i corrispondenti diritti che per legge, uso o destinazione sono comuni a tutti i condomini.`
    : `Unitamente alle suddette unita' immobiliari vengono trasferiti tutti i corrispondenti diritti che per legge, uso o destinazione sono comuni, nonche' le servitu' attive eventualmente esistenti a favore del fondo.`

  // ─── Composizione articoli ────────────────────────────────────────────────

  const articoli = [

    // Intestazione e parti
    `CONTRATTO PRELIMINARE DI COMPRAVENDITA\n\nTra i signori:\n${venditori.map(v => descVenditore(v)).join('\ne\n')}${regimeStr}\nche in prosieguo verranno chiamati anche "Parte Promittente Venditrice"\ne\n${acquirenti.map(a => descAcquirente(a)).join('\ne\n')}\nche in prosieguo verr${acqFemminile ? 'a\'' : 'a\''}${!acqSingolare ? 'anno' : ''} chiamat${acqFemminile ? 'a' : 'o'}${!acqSingolare ? 'i' : ''} anche "Parte Promissaria Acquirente".\nDetti comparenti convengono e stipulano quanto segue:`,

    // Art. 1 — Oggetto
    `Art. 1) I signori ${nomiVenditori} ${introVenditoriStr}, promettono di vendere ${acqSingolare ? 'al signor' : 'ai signori'} ${nomiAcquirenti}, che promet${acqSingolare ? 'te' : 'tono'} di acquistare ${introAcquirentiStr}, per eredi, successori ed aventi causa, per persona/e fisiche e/o giuridiche che si riserva di nominare anche ai sensi dell'art. 1401 cod. civ., con atto avente data certa, entro e non oltre ${vuoto(null)}, l'immobile sito in ${vuoto(dati.immobile_comune)}, ${vuoto(dati.immobile_via)} n. ${vuoto(dati.immobile_civico)}, e piu' precisamente ${descImmobile}.\nSono compresi, inoltre, tutte le pertinenze, tutte le finiture e gli accessori stabilmente connessi e presenti all'atto delle visite, come tutti gli impianti esistenti, nella loro completezza e funzionalita', che pertanto non potranno essere rimossi${dati.immobile_eccezioni && dati.immobile_eccezioni !== 'nessuna' ? ', con la sola eccezione di: ' + dati.immobile_eccezioni : ', senza eccezione alcuna'}.\nPer quel che occorrer possa, ai sensi dell'art. 29 L. n. 52/1985 cosi' come modificato dalla L. n. 122/2010, la "Parte Promittente Venditrice" dichiara che le unita' immobiliari compravendute risultano censite al N.C.E.U. del Comune di ${vuoto(dati.cat_comune)} al Foglio ${vuoto(dati.cat_foglio_num)} (${vuoto(dati.cat_foglio_lettere)}): ${unitaCatastali}; ed al Catasto Terreni del Comune di ${vuoto(dati.cat_comune)} al Foglio ${vuoto(dati.cat_foglio_num)}: ${mappaliNct}.\nIl tutto verra' meglio identificato catastalmente dal Notaio rogante in sede di stipula dell'Atto Notarile di trasferimento.\nConfini del lotto in senso orario da nord: ${vuoto(dati.immobile_confini)}.\n${trasferimentoDiritti}\nLa "Parte Promissaria Acquirente" dichiara di aver ricevuto precedentemente alla presente scrittura, senza allegarle alla presente, la seguente documentazione: visure ipo-catastali, schede catastali${isAppartamento ? ', spese condominiali' : ', estratto di mappa'} ed attestato di prestazione energetica.`,

    // Art. 2 — Stato dell'immobile
    `Art. 2) La porzione immobiliare in oggetto verra' venduta a corpo e non a misura per la piena ed esclusiva proprieta', cosi' come vista e piaciuta nelle visite precedentemente effettuate. A tal proposito, la "Parte Promissaria Acquirente" dichiara di aver attentamente valutato le caratteristiche e la qualita' dell'immobile al fine della determinazione del prezzo di vendita e di essere a conoscenza delle condizioni manutentive e di quanto espresso nel presente preliminare, accettandole come tali.`,

    // Art. 3 — Provenienza e garanzie
    `Art. 3) La "Parte Promittente Venditrice" garantisce che l'immobile in oggetto pervenne in forza di: ${provenienzeTesto}; che gli immobili sono di loro piena ed esclusiva proprieta' e saranno al momento dell'atto notarile nella piena disponibilita', liberi da trascrizioni pregiudizievoli e da iscrizioni ipotecarie, liberi da vizi, liti, vincoli ed evizioni${ipotecaStr}.\nLe verifiche ipotecarie effettuate dal Notaio prescelto per la stipula aggiornate alla data del ${formattaData(dati.verifica_ipotecaria_data)}, non rilevano iscrizioni ipotecarie e/o formalita' che possano impedire la regolare e libera compravendita${dati.ipoteca_presente ? ', eccezion fatta per l\'ipoteca di cui sopra' : ''}.\n${condominioTesto}${convenzioneStr}`,

    // Art. 4 — Dichiarazioni fiscali e tributarie
    `Art. 4) Altresi' "Parte Promittente Venditrice": dichiara di essere in regola con il pagamento di qualsiasi onere, tassa o imposta diretta o indiretta comunque relativa a quanto in oggetto e si obbliga a corrispondere quelle eventualmente dovute sino all'atto notarile di trasferimento, anche se accertate, accertabili o iscritte a ruolo in data successiva al presente preliminare; conferma che i beni non hanno formato oggetto di provvedimenti sanzionatori che possano pregiudicarne la commerciabilita' e che rispettano o rispetteranno (entro la data di stipula) pienamente quanto contenuto nell'art. 19 comma 14 del D.L. n. 78/2010 convertito con modificazioni dalla L. n. 122/2010, in ordine alla corretta identificazione catastale; attesta che i beni oggetto del presente preliminare sono stati inseriti nell'ultima dichiarazione dei redditi. Con riferimento alle eventuali detrazioni fiscali di cui all'art. 16-bis del D.P.R. n. 917/1986 e successive modifiche, le parti convengono espressamente che il diritto alla detrazione prevista dalla normativa citata ${vuoto(dati.detrazioni_condizione)} in capo alla "Parte Promissaria Acquirente".`,

    // Art. 5 — Urbanistica e agibilita'
    `Art. 5) Gli immobili oggetto del presente preliminare sono stati costruiti in ottemperanza alle seguenti concessioni edilizie rilasciate dal Sindaco del Comune di ${vuoto(dati.immobile_comune)}: ${titoliUrb}.\n${testoAgibilita()}\nLe parti riconoscono che tra le competenze dell'Agenzia Immobiliare (ImmobilTrade) non rientrano le verifiche della conformita' sostanziale degli immobili in oggetto agli atti urbanistici/edilizi presso l'Ufficio Tecnico del Comune di competenza, ne' la verifica dell'esistenza, validita' o conseguibilita' del certificato di agibilita'/abitabilita', ed in generale la conformita' alla normativa urbanistica, edilizia e igienico-sanitaria vigente. E' sempre facolta' della "Parte Promissaria Acquirente" richiedere tali verifiche tramite proprio tecnico abilitato.\nPer la data di stipula dell'atto notarile di trasferimento, solo se richiesto dal notaio rogante, la "Parte Promittente Venditrice" si impegna fin da ora a fornire una dichiarazione di conformita' urbanistica/catastale, sotto forma di Relazione attestante la regolarita' edilizia delle unita' immobiliari oggetto di compravendita.`,

    // Art. 6 — Impianti e APE
    `Art. 6) La "Parte Promittente Venditrice" riconosce che gli impianti serventi gli immobili sono stati realizzati in conformita' alla normativa in materia di sicurezza vigente al momento della loro realizzazione o del loro ultimo adeguamento obbligatorio. Le parti si danno reciprocamente atto che l'articolo 35 del D.L. n. 112/2008, convertito con modificazioni nella L. n. 133/2008, ha soppresso l'articolo 13 del D.M. n. 37/2008, il quale prevedeva obblighi di documentazioni e certificazioni sugli impianti in caso di trasferimento immobiliare, e la "Parte Promissaria Acquirente" conferma di accettarlo de facto. Le parti si dichiarano edotte delle sanzioni e dell'obbligo posto a carico della parte alienante di consegnare alla parte acquirente la documentazione tecnico-amministrativa e i libretti di uso e manutenzione di tutti gli impianti tecnici.\nIn conformita' alla vigente normativa, la "Parte Promittente Venditrice" fornisce l'attestato di prestazione energetica (APE) con codice n. ${vuoto(dati.ape_codice)}, dichiarando che tale attestato e' pienamente valido ed efficace e non e' scaduto. L'attestato indica la classe energetica "${vuoto(dati.ape_classe)}", valido fino al ${formattaData(dati.ape_scadenza)}.`,

    // Art. 7 — Prezzo e pagamento
    `Art. 7) La vendita verra' effettuata a corpo, al prezzo che viene di comune accordo stabilito ed accettato definitivamente tra le parti in complessivi Euro ${vuoto(dati.prezzo_totale_euro)} (diconsi EURO ${vuoto(dati.prezzo_totale_lettere)}/00), dei quali:\n- Euro ${vuoto(dati.caparra_totale_euro)} (diconsi EURO ${vuoto(dati.caparra_totale_lettere)}/00) vengono corrisposti a titolo di caparra confirmatoria dalla "Parte Promissaria Acquirente" alla "Parte Promittente Venditrice" mediante la consegna di ${assegniStr}. La "Parte Promittente Venditrice" rilascera' alla "Parte Promissaria Acquirente" corrispondente quietanza, salvo il buon esito dell'incasso.\n- Euro ${vuoto(dati.saldo_euro)} (diconsi EURO ${vuoto(dati.saldo_lettere)}/00) verranno corrisposti all'atto notarile definitivo di vendita, in assegni circolari non trasferibili e/o bonifici irrevocabili (bonifico istantaneo, BIR), anche in parte mediante mutuo ipotecario che la "Parte Promissaria Acquirente" chiedera' ad istituto di sua scelta, salvo conguaglio, in base all'effettivo importo che l'istituto a suo tempo erogera'.`,

    // Art. 8 — Rogito
    `Art. 8) L'atto definitivo verra' stipulato entro e non oltre il ${formattaData(dati.rogito_data_limite)}, presso lo studio del Notaio Dott. ${vuoto(dati.notaio_cognome_nome)} con sede in ${vuoto(dati.notaio_comune)}, ${vuoto(dati.notaio_via)}; la mancata presenza alla stipula del Rogito Notarile produrra' la risoluzione del contratto per fatto e colpa dell'inadempiente ai sensi dell'art. 1456 Codice Civile.`,

    // Art. 9 — Possesso e oneri
    `Art. 9) Dalla data del contratto notarile definitivo in avanti saranno a rispettivo favore e carico della "Parte Promissaria Acquirente" le rendite ed i pesi relativi agli immobili.\nQuanto promesso in vendita comprende tutte le inerenti ragioni, azioni, pertinenze, accessioni, servitu' attive e passive${isAppartamento ? ', quote di parti comuni' : ''}, come competono alla "Parte Promittente Venditrice" in forza dei titoli di proprieta'. Il possesso passivo cosi' come la proprieta' verranno trasferiti al momento dell'atto notarile di compravendita, da cui decorreranno vantaggi ed oneri rispettivamente a profitto e carico della "Parte Promissaria Acquirente".\nLe parti dichiarano, con particolare riguardo alla L. n. 147/2013 e successive modifiche, nonche' all'art. 1, commi 63-67 della L. n. 124/2017, di essere state informate della possibilita' del c.d. deposito del prezzo di vendita presso il notaio, facolta' a cui oggi rinunciano; qualora la "Parte Promissaria Acquirente" dovesse optare per il deposito notarile del saldo prezzo, tutte le spese inerenti saranno a suo totale ed esclusivo carico.`,

    // Art. 10 — Caparra e inadempimento
    `Art. 10) Resta inteso che, ai sensi dell'art. 1385 del codice civile, e salvo diverso accordo tra le parti, in caso di inadempimento della "Parte Promissaria Acquirente" l'altra puo' recedere dal contratto, trattenendo la caparra ed in caso di inadempimento della "Parte Promittente Venditrice", l'altra parte puo' recedere dal contratto, richiedendo il doppio della caparra oltre a tutti gli importi versati a titolo di acconto prezzo. Rimane comunque fermo il diritto per la parte non inadempiente di chiedere la risoluzione del contratto ed il risarcimento dei danni effettivamente subiti, come previsto dal Codice Civile e dalle Norme vigenti in materia di compravendite immobiliari.`,

    // Art. 11 — Spese
    `Art. 11) Le spese e le tasse relative al presente preliminare e all'atto notarile definitivo, nonche' quelle dipendenti, saranno a carico della "Parte Promissaria Acquirente", salvo quanto diversamente previsto dalla legge a carico della "Parte Promittente Venditrice".`,

    // Art. 12 — Integralita' del contratto
    `Art. 12) Tutti i patti contenuti nel presente preliminare sono correlati tra loro e tutti i termini sono da considerarsi perentori; la presente scrittura annulla e sostituisce qualsiasi accordo precedente. Qualunque aggiunta o modifica alla presente dovra' essere effettuata per iscritto, in nessun caso varra' la prova testimoniale.`,

    // Art. 13 — Natura del preliminare
    `Art. 13) La presente scrittura costituisce un preliminare di compravendita e non produce effetti traslativi della proprieta', i quali saranno regolati dall'atto notarile definitivo.`,

    // Art. 14 — Rinvio alle norme
    `Art. 14) Per quanto non espressamente contemplato nella presente scrittura, le Parti fanno rinvio alle disposizioni del Codice Civile e alle norme vigenti in materia di contratto preliminare di compravendita immobiliare.`,

    // Art. 15 — Registrazione e imposte
    `Art. 15) Le parti dichiarano di essere a conoscenza che in ottemperanza del D.P.R. n. 131/1986 e L. n. 296/2006 e' obbligatorio registrare i Preliminari di Compravendita Immobiliare di qualsiasi tipo, con a carico della "Parte Promissaria Acquirente": l'imposta fissa di Euro 200,00 e l'importo relativo alle marche da bollo virtuali da Euro 16,00 ogni 100 righe e/o 4 facciate (da moltiplicare per il numero delle copie registrate comunque non inferiori a due), le marche da bollo virtuali da Euro 16,00 o da Euro 1,00 (a seconda del tipo di allegato) per ogni allegato, la percentuale pari allo 0,50% calcolata sull'importo della caparra versata ed al 3% sugli acconti versati. La registrazione deve essere effettuata tassativamente entro 30 giorni dalla data di stesura del preliminare, per non incorrere in sanzioni.`,

    // Art. 16 — Mediazione e antiriciclaggio
    `Art. 16) In virtu' dell'art. 35, comma 22 del D.L. n. 223/2006, convertito nella L. n. 248/2006 e successive modificazioni, in via sostitutiva di atto di notorieta' ai sensi del D.P.R. n. 445/2000, consapevoli delle responsabilita' penali nel caso di dichiarazioni mendaci nonche' dei poteri di accertamento dell'Amministrazione Finanziaria e della sanzione amministrativa applicabile in caso di omessa, incompleta o mendace indicazione dei dati, ai sensi degli artt. 1754 e ss. del Codice Civile e con riferimento al servizio svolto per il presente affare da "DIEFFE IMMOBILIARE di Duro Fausto" -ImmobilTrade- con sede in Galliate, via Matteotti n. 66, codice fiscale DRU FST 66T26 A752Z, Partita IVA 01757780034, REA n. 195268, nella persona del suo titolare Duro Fausto, domiciliato presso la sede sociale in via Matteotti 66 a Galliate (NO), iscritto presso CCIAA Monte Rosa Laghi Alto Piemonte nelle sezioni Agenti di Affari in Mediazione e Agenti con Mandato a Titolo Oneroso, in possesso dei requisiti professionali ed assicurativi richiesti dalla vigente normativa, "Parte Promittente Venditrice" e "Parte Promissaria Acquirente" dichiarano che essa e' l'intermediario della presente operazione e di:\n- aver preso visione e ricevuto completa informativa privacy resa ai sensi degli artt. 13 e 14 del Regolamento UE n. 679/2016 (GDPR) da "DIEFFE IMMOBILIARE di Duro Fausto" -ImmobilTrade-;\n- prendere atto dell'obbligo della "DIEFFE IMMOBILIARE di Duro Fausto" -ImmobilTrade- di rispettare le leggi in materia di antiriciclaggio ai sensi dell'art. 22 del D.Lgs. n. 231/2007 e successive modifiche (in particolare del D.Lgs. n. 90/2017 e del D.Lgs. n. 125/2019 di recepimento della V Direttiva UE 2018/843 in materia di antiriciclaggio);\n- delegare "DIEFFE IMMOBILIARE di Duro Fausto" alla registrazione presso l'Agenzia delle Entrate del presente preliminare di compravendita, tramite invio telematico.`,

    // Art. 17 — Regime fiscale
    `Art. 17) ${regimeFiscale === 'iva'
      ? `Le parti dichiarano che il trasferimento immobiliare dei fabbricati promessi in vendita e' soggetto ad IVA ai sensi della normativa vigente, con oneri a carico della "Parte Promissaria Acquirente".`
      : `Le parti dichiarano che il trasferimento immobiliare dei fabbricati promessi in vendita e' soggetto ad imposta di registro nella misura di legge, con oneri a carico della "Parte Promissaria Acquirente".\n${testoFiscalePrimaSeconda}`
    }\nIn relazione ad eventuali benefici previsti dall'art. 16-bis del D.P.R. n. 917/1986 e successive modifiche, le parti convengono che il diritto alla detrazione prevista dalla normativa citata ${vuoto(dati.detrazioni_condizione)} in capo alla "Parte Promissaria Acquirente".`,

    // Art. 18 — Chiusura e firme
    `Art. 18) La presente scrittura e' stata redatta con strumenti informatici ed e' composta da n. __ pagine tutte firmate dalle parti.\n\nLETTO, CONFERMATO, SOTTOSCRITTO.\n\n${vuoto(dati.preliminare_luogo)}, li' ${formattaData(dati.preliminare_data)}\n\nF.to "Parte Promittente Venditrice"\t\t\tF.to "Parte Promissaria Acquirente"\n\n\n............................................\t\t\t............................................\n\n............................................\t\t\t............................................\n\n\nAi sensi ed agli effetti degli artt. 1341-1342 Cod. Civ. le parti dichiarano di aver ben ponderato, discusso ed accettato specificatamente tutte le clausole: 2) - 3) - 4) - 5) - 6) - 7) - 8) - 9) - 10) - 11) - 12) - 13) - 14) - 15) - 16) - 17) - 18)\n\nF.to "Parte Promittente Venditrice"\t\t\tF.to "Parte Promissaria Acquirente"\n\n\n............................................\t\t\t............................................\n\n............................................\t\t\t............................................`,
  ]

  return articoli.join('\n\n')
}