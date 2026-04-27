export function generaTestoContratto(dati, tipo) {
  function formattaData(data) {
    if (!data) return '____________'
    const d = new Date(data)
    return d.toLocaleDateString('it-IT', { day: '2-digit', month: '2-digit', year: 'numeric' })
  }

  function vuoto(val, fallback = '____________') {
    return val && val.toString().trim() ? val : fallback
  }

  function nomeCompleto(soggetto) {
    if (!soggetto) return ''
    if (soggetto.tipo === 'societa') return soggetto.ragione_sociale || ''
    return soggetto.cognome_nome || ''
  }

  const venditori = dati.venditori || []
  const acquirenti = dati.acquirenti || []

  const nomiVenditori = venditori.map(v => nomeCompleto(v)).filter(Boolean).join(' e ')
  const nomiAcquirenti = acquirenti.map(a => a.cognome_nome).filter(Boolean).join(' e ')

  function descVenditore(v) {
    let t = ''
    if (v.tipo === 'societa') {
      t = `${v.ragione_sociale}, P.IVA ${v.piva}, REA n. ${v.rea}, con sede in ${v.sede_sociale}, in persona del legale rappresentante ${v.legale_rapp}`
    } else {
      t = `${v.cognome_nome}, nat${v.genere} a ${v.luogo_nascita} (${v.prov_nascita}) il ${formattaData(v.data_nascita)}, Cod. Fisc.: ${v.codice_fiscale}, doc. identità ${v.tipo_documento} n° ${v.num_documento}`
      if (v.tipo === 'erede') t += `, in qualità di erede di ${v.dante_causa}, giusta dichiarazione di successione n. ${v.dichiarazione_successione}`
      if (v.tipo === 'tutore') t += `, in qualità di tutore giusta nomina del Tribunale di ${v.tribunale} del ${formattaData(v.data_nomina)}`
    }
    t += `, per la quota di ${v.quota} del diritto di ${v.diritto}`
    t += `, residente in ${v.via_residenza} n° ${v.civico_residenza} a ${dati.venditori_comune_residenza} (${dati.venditori_prov_residenza})`
    return t
  }

  function descAcquirente(a) {
    return `${a.cognome_nome}, nat${a.genere} a ${a.luogo_nascita} (${a.prov_nascita}) il ${formattaData(a.data_nascita)}, Cod. Fisc.: ${a.codice_fiscale}, doc. identità ${a.tipo_documento} n° ${a.num_documento}, di stato civile ${a.stato_civile}, residente in ${a.via_residenza} n° ${a.civico_residenza} a ${dati.acquirenti_comune_residenza} (${dati.acquirenti_prov_residenza})`
  }

  const regimeStr = dati.venditori_regime_patrimoniale
    ? `, coniugati in regime legale di ${dati.venditori_regime_patrimoniale}` : ''

  const descImmobile = tipo === 'appartamento'
    ? `appartamento sito al piano ${vuoto(dati.immobile_piano)} composto da: ${vuoto(dati.immobile_composizione)}; ${vuoto(dati.immobile_pertinenze)} e comunque come di fatto`
    : `${vuoto(dati.immobile_tipo)} disposta su ${vuoto(dati.immobile_num_livelli)} livelli${dati.corpo_staccato ? ', con ' + dati.corpo_staccato : ''}, così composta: ${(dati.piani || []).map(p => `${p.nome}: ${p.composizione}`).join('; ')} e comunque come di fatto`

  const unitaCatastali = (dati.nceu || []).map(u =>
    `subalterno ${vuoto(u.sub_num)} (${vuoto(u.sub_lettere)}), ${vuoto(u.indirizzo)}, piano ${vuoto(u.piano)}, categoria ${vuoto(u.categoria)}, classe ${vuoto(u.classe)}, consistenza vani ${vuoto(u.vani)}, superficie catastale mq. ${vuoto(u.sup_mq)}${u.sup_mq_escluse ? ', superficie catastale escluse aree scoperte mq. ' + u.sup_mq_escluse : ''}, Rendita Catastale € ${vuoto(u.rendita_euro)} (${vuoto(u.rendita_lettere)}) – ${vuoto(u.destinazione)}`
  ).join('; ')

  const mappaliNct = (dati.nct || []).map(t =>
    `mappale ${vuoto(t.mappale_num)} (${vuoto(t.mappale_lettere)}) di are ${vuoto(t.are)} e centiare ${vuoto(t.centiare)}`
  ).join('; ')

  const provenienzeTesto = (dati.provenienze || []).map(p =>
    `${vuoto(p.tipo_atto)} del ${formattaData(p.data)}, notaio ${vuoto(p.notaio)} di ${vuoto(p.sede_notaio)}, rep. ${vuoto(p.rep)}, racc. ${vuoto(p.racc)}, registrato a ${vuoto(p.registrazione_luogo)} il ${formattaData(p.registrazione_data)}, n. ${vuoto(p.num_registrazione)}, trascritto il ${formattaData(p.trascrizione_data)} ai numeri ${vuoto(p.num_trascrizione)}`
  ).join('; ')

  const ipotecaStr = dati.ipoteca_presente
    ? `, ad eccezione di ipoteca ${dati.ipoteca_tipo} a favore ${vuoto(dati.ipoteca_banca)}, atto Notaio ${vuoto(dati.ipoteca_notaio)} di ${vuoto(dati.ipoteca_sede_notaio)}, repertorio ${vuoto(dati.ipoteca_rep)} raccolta ${vuoto(dati.ipoteca_racc)} del ${formattaData(dati.ipoteca_data_atto)}, iscrizione contro del ${formattaData(dati.ipoteca_data_iscrizione)}, registro particolare ${vuoto(dati.ipoteca_reg_part)}, registro generale ${vuoto(dati.ipoteca_reg_gen)}, inerente ${vuoto(dati.ipoteca_causale)}, la quale all'uopo la "Parte Promittente Venditrice" si obbliga ad estinguere interamente, anche contestualmente all'atto di vendita`
    : ''

  const titoliUrb = (dati.titoli || []).filter(Boolean).join('; ') || '____________'

  const assegniStr = (dati.assegni || []).map(a =>
    `assegno ${a.tipo} n. ${vuoto(a.numero)} del ${formattaData(a.data)} per € ${vuoto(a.importo_euro)} (${vuoto(a.importo_lettere)}/00) tratto su ${vuoto(a.banca)}${a.intestato ? ' intestato a ' + a.intestato : ''}`
  ).join('; ')

  const nceuUnits = dati.nceu || []
  const tuttePrimaCasa = nceuUnits.length > 0 && nceuUnits.every(u => (u.tipo_acquisto || 'prima_casa') === 'prima_casa')
  const tutteSecondaCasa = nceuUnits.length === 0 || nceuUnits.every(u => (u.tipo_acquisto || 'prima_casa') === 'seconda_casa')
  const regimeFiscale = dati.regime_fiscale || 'registro'

  let primaSecondaCasa = ''
  if (regimeFiscale === 'iva') {
    primaSecondaCasa = `Le parti dichiarano che il trasferimento immobiliare dei fabbricati promessi in vendita è soggetto ad IVA ai sensi della normativa vigente, con oneri a carico della "Parte Promissaria Acquirente".`
  } else if (tuttePrimaCasa) {
    primaSecondaCasa = `La "Parte Promissaria Acquirente", in ottemperanza alla normativa vigente (Nota II-bis all'art. 1 della Tariffa, Parte Prima, allegata al D.P.R. n. 131/1986; art. 10 del D. Legge n. 23/2011, convertito con modificazioni dalla Legge n. 111/2011), dichiara di trovarsi nelle condizioni per poter beneficiare delle agevolazioni fiscali previste per l'acquisto della "prima casa" e richiede l'applicazione del sistema cosiddetto "prezzo valore".`
  } else if (tutteSecondaCasa) {
    primaSecondaCasa = `La "Parte Promissaria Acquirente" dichiara di non trovarsi nelle condizioni per beneficiare delle agevolazioni fiscali per l'acquisto della "prima casa" ai sensi della Nota II-bis all'art. 1 della Tariffa, Parte Prima, allegata al D.P.R. n. 131/1986 e successive modifiche. Il trasferimento sarà soggetto all'aliquota ordinaria di imposta di registro.`
  } else {
    // mix prima/seconda casa: descrizione per ogni unità
    const righeUnita = nceuUnits.map((u, i) => {
      const qualifica = (u.tipo_acquisto || 'prima_casa') === 'prima_casa' ? 'prima casa' : 'seconda casa'
      const mappale = u.mappale || `unità ${i + 1}`
      const sub = u.sub ? ` sub. ${u.sub}` : ''
      return `l'unità mappale ${mappale}${sub} è qualificata fiscalmente come ${qualifica}`
    })
    primaSecondaCasa = `Con riferimento alla qualifica fiscale delle singole unità immobiliari oggetto del presente preliminare, le parti dichiarano che: ${righeUnita.join('; ')}. Le agevolazioni "prima casa" si applicano esclusivamente alle unità così qualificate, ai sensi della Nota II-bis all'art. 1 della Tariffa, Parte Prima, allegata al D.P.R. n. 131/1986 e successive modifiche.`
  }

  const condominioTesto = tipo === 'appartamento'
    ? `La "Parte Promittente Venditrice" garantisce che in relazione alle unità immobiliari in vendita non sussistono alla data del presente atto debiti per le precedenti gestioni condominiali ed i pagamenti per la gestione in corso sono regolari, impegnandosi a produrre idonea dichiarazione liberatoria sottoscritta dall'amministratore del condominio contestualmente alla data di stipula del rogito. In relazione a quanto scritto in precedenza, si precisa che, in conformità al consolidato orientamento della giurisprudenza di legittimità — da ultimo confermato dalle Sezioni Unite della Suprema Corte di Cassazione con sentenza n. 9148 del 21 aprile 2008, nonché da Cass. civ., Sez. II, n. 19348 del 5 luglio 2022 —: l'obbligo dei condomini di contribuire al pagamento delle spese condominiali sorge per effetto della delibera dell'assemblea che approva le spese stesse; pertanto, nel caso di alienazione di un appartamento, obbligato al pagamento è il proprietario nel momento in cui la spesa viene deliberata.`
    : `Sono fatti salvi tutti i diritti e le servitù attive eventualmente esistenti a favore del fondo.`

  const convenzioneStr = (tipo === 'villa' && dati.convenzione_presente)
    ? ` Sono fatti salvi tutti i patti contenuti e/o richiamati nel citato atto di provenienza nonché nella ${vuoto(dati.convenzione_tipo)} stipulata con ${vuoto(dati.convenzione_ente)} con atto in data ${formattaData(dati.convenzione_data)}, n. di repertorio ${vuoto(dati.convenzione_rep)} a rogito Notaio ${vuoto(dati.convenzione_notaio)} di ${vuoto(dati.convenzione_sede_notaio)}, registrato a ${vuoto(dati.convenzione_reg_luogo)} in data ${formattaData(dati.convenzione_reg_data)} al n. ${vuoto(dati.convenzione_num_reg)}, trascritto presso la Conservatoria dei Registri Immobiliari di ${vuoto(dati.convenzione_conservatoria)} in data ${formattaData(dati.convenzione_trascrizione_data)} ai nn. ${vuoto(dati.convenzione_num_trascrizione)}.`
    : ''

  const articoli = [
    `CONTRATTO PRELIMINARE DI COMPRAVENDITA\n\nTra i signori:\n${venditori.map(v => descVenditore(v)).join(' e\n')}${regimeStr}, che in prosieguo verranno chiamati anche "Parte Promittente Venditrice"\ne\n${acquirenti.map(a => descAcquirente(a)).join(' e\n')}, che in prosieguo verrà chiamat${acquirenti.length === 1 && acquirenti[0]?.genere === 'a' ? 'a' : 'o'} anche "Parte Promissaria Acquirente".\nDetti comparenti convengono e stipulano quanto segue:`,

    `Art. 1) I signori ${nomiVenditori} per la quota di ${venditori.map(v => v.quota).join(' e ')} e comunque per l'intero, promettono di vendere ${acquirenti.length === 1 ? 'al signor' : 'ai signori'} ${nomiAcquirenti}, che promet${acquirenti.length === 1 ? 'te' : 'tono'} di acquistare, per sé, eredi, successori ed aventi causa, per persona/e fisiche e/o giuridiche che si riserva di nominare anche ai sensi dell'art. 1401 cod. civ., con atto avente data certa, entro e non oltre ${formattaData(dati.riserva_nomina_data_limite)}, l'immobile sito in ${vuoto(dati.immobile_comune)}, ${vuoto(dati.immobile_via)} n° ${vuoto(dati.immobile_civico)}, e più precisamente ${descImmobile}.\nSono compresi, inoltre, tutte le pertinenze, tutte le finiture e gli accessori stabilmente connessi e presenti all'atto delle visite, come tutti gli impianti esistenti, nella loro completezza e funzionalità, che pertanto non potranno essere rimossi${dati.immobile_eccezioni && dati.immobile_eccezioni !== 'nessuna' ? ', con la sola eccezione di: ' + dati.immobile_eccezioni : ', senza eccezione alcuna'}.\nPer quel che occorrer possa, ai sensi dell'art. 29 Legge n. 52/1985, così come modificato dalla Legge n. 122/2010, la "Parte Promittente Venditrice" dichiara che le unità immobiliari compravendute risultano censite al N.C.E.U. del Comune di ${vuoto(dati.cat_comune)} al Foglio ${vuoto(dati.cat_foglio_num)} (${vuoto(dati.cat_foglio_lettere)}): ${unitaCatastali}; ed al Catasto Terreni del Comune di ${vuoto(dati.cat_comune)} al Foglio ${vuoto(dati.cat_foglio_num)}: ${mappaliNct}.\nIl tutto verrà meglio identificato catastalmente dal Notaio rogante in sede di stipula dell'Atto Notarile di trasferimento.\nConfini del lotto in senso orario da nord: ${vuoto(dati.immobile_confini)}.\n${tipo === 'appartamento' ? 'Unitamente alle suddette unità immobiliari vengono trasferiti pro-quota millesimale, tutti i corrispondenti diritti che per legge, uso o destinazione sono comuni a tutti i condomini.' : 'Unitamente alle suddette unità immobiliari vengono trasferiti tutti i corrispondenti diritti che per legge, uso o destinazione sono comuni, nonché le servitù attive eventualmente esistenti a favore del fondo.'}\nLa "Parte Promissaria Acquirente" dichiara di aver ricevuto precedentemente alla presente scrittura, senza allegarle alla presente, la seguente documentazione: visure ipo-catastali, schede catastali${tipo === 'villa' ? ', estratto di mappa' : ', spese condominiali'} ed attestato di prestazione energetica.`,

    `Art. 2) La porzione immobiliare in oggetto verrà venduta a corpo e non a misura per la piena ed esclusiva proprietà, così come vista e piaciuta nelle visite precedentemente effettuate. A tal proposito, la "Parte Promissaria Acquirente" dichiara di aver attentamente valutato le caratteristiche e la qualità dell'immobile al fine della determinazione del prezzo di vendita e di essere a conoscenza delle condizioni manutentive e di quanto espresso nel presente preliminare, accettandole come tali.`,

    `Art. 3) La "Parte Promittente Venditrice" garantisce che l'immobile in oggetto pervenne in forza di: ${provenienzeTesto}; che gli immobili sono di loro piena ed esclusiva proprietà e saranno al momento dell'atto notarile nella piena disponibilità, liberi da trascrizioni pregiudizievoli e da iscrizioni ipotecarie, liberi da vizi, liti, vincoli ed evizioni${ipotecaStr}.\nLe verifiche ipotecarie effettuate dal Notaio prescelto per la stipula aggiornate alla data del ${formattaData(dati.verifica_ipotecaria_data)}, non rilevano iscrizioni ipotecarie e/o formalità che possano impedire la regolare e libera compravendita${dati.ipoteca_presente ? ', eccezion fatta per l\'ipoteca di cui sopra' : ''}.\n${condominioTesto}${convenzioneStr}`,

    `Art. 4) Altresì "Parte Promittente Venditrice": dichiara di essere in regola con il pagamento di qualsiasi onere, tassa o imposta diretta o indiretta comunque relativa a quanto in oggetto e si obbliga a corrispondere quelle eventualmente dovute sino all'atto notarile di trasferimento, anche se accertate, accertabili o iscritte a ruolo in data successiva al presente preliminare; conferma che i beni non hanno formato oggetto di provvedimenti sanzionatori che possano pregiudicarne la commerciabilità e che rispettano o rispetteranno (entro la data di stipula) pienamente quanto contenuto nell'art. 19 comma 14 del D. Legge n. 78/2010 convertito con modificazioni dalla Legge n. 122/2010, in ordine alla corretta identificazione catastale; attesta che i beni oggetto del presente preliminare sono stati inseriti nell'ultima dichiarazione dei redditi. Con riferimento alle eventuali detrazioni fiscali di cui all'art. 16-bis del D.P.R. n. 917/1986 e successive modifiche, le parti convengono espressamente che il diritto alla detrazione prevista dalla normativa citata ${vuoto(dati.detrazioni_condizione)} in capo alla "Parte Promissaria Acquirente".`,

    `Art. 5) Gli immobili oggetto del presente preliminare sono stati costruiti in ottemperanza alle seguenti concessioni edilizie rilasciate dal Sindaco del Comune di ${vuoto(dati.immobile_comune)}: ${titoliUrb}.\n${(() => {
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
  })()}\nLe parti riconoscono che tra le competenze dell'Agenzia Immobiliare (ImmobilTrade) non rientrano le verifiche della conformità sostanziale degli immobili in oggetto agli atti urbanistici/edilizi presso l'Ufficio Tecnico del Comune di competenza, né la verifica dell'esistenza, validità o conseguibilità del certificato di agibilità/abitabilità, ed in generale la conformità alla normativa urbanistica, edilizia e igienico-sanitaria vigente. È sempre facoltà della "Parte Promissaria Acquirente" richiedere tali verifiche tramite proprio tecnico abilitato.\nPer la data di stipula dell'atto notarile di trasferimento, solo se richiesto dal notaio rogante, la "Parte Promittente Venditrice" si impegna fin da ora a fornire una dichiarazione di conformità urbanistica/catastale, sotto forma di Relazione attestante la regolarità edilizia delle unità immobiliari oggetto di compravendita.`,

    `Art. 6) La "Parte Promittente Venditrice" riconosce che gli impianti serventi gli immobili sono stati realizzati in conformità alla normativa in materia di sicurezza vigente al momento della loro realizzazione o del loro ultimo adeguamento obbligatorio. Le parti si danno reciprocamente atto che l'articolo 35 del D. Legge n. 112/2008, convertito con modificazioni nella Legge n. 133/2008, ha soppresso l'articolo 13 del D.M. n. 37/2008, il quale prevedeva obblighi di documentazioni e certificazioni sugli impianti in caso di trasferimento immobiliare, e la "Parte Promissaria Acquirente" conferma di accettarlo de facto. Le parti si dichiarano edotte delle sanzioni e dell'obbligo posto a carico della parte alienante di consegnare alla parte acquirente la documentazione tecnico-amministrativa e i libretti di uso e manutenzione di tutti gli impianti tecnici.\nIn conformità alla vigente normativa, la "Parte Promittente Venditrice", con riferimento all'unità immobiliare di cui al Foglio ${vuoto(dati.ape_foglio)}, mappale ${vuoto(dati.ape_mappale)}${dati.ape_sub ? ', subalterno ' + dati.ape_sub : ''}, ${vuoto(dati.ape_indirizzo)}, piano ${vuoto(dati.ape_piano)}, categoria ${vuoto(dati.ape_categoria)}, consistenza vani ${vuoto(dati.ape_vani)}, superficie catastale mq. ${vuoto(dati.ape_sup_mq)}${dati.ape_sup_mq_escluse ? ', superficie catastale escluse aree scoperte mq. ' + dati.ape_sup_mq_escluse : ''}, Rendita Catastale € ${vuoto(dati.ape_rendita_euro)} – abitazione, fornisce l'attestato di prestazione energetica, dichiarando che tale attestato è pienamente valido ed efficace, non è scaduto e che non sono stati effettuati interventi che possano incidere sulla sua veridicità. L'attestato di prestazione energetica indica la categoria "${vuoto(dati.ape_classe_energetica)}", Epgl,nren ${vuoto(dati.ape_epgl_valore)} kWh/m² anno ed è stato redatto dal ${vuoto(dati.ape_tecnico_titolo)} ${vuoto(dati.ape_tecnico_cognome_nome)}, iscritto al ruolo di certificatore Regione Piemonte al n. ${vuoto(dati.ape_num_certificatore_regione)}, n. certificato ${vuoto(dati.ape_num_certificato)}, valido fino al ${formattaData(dati.ape_data_scadenza)}.`,

    `Art. 7) La vendita verrà effettuata a corpo, al prezzo che viene di comune accordo stabilito ed accettato definitivamente tra le parti in complessivi € ${vuoto(dati.prezzo_totale_euro)} (diconsi EURO ${vuoto(dati.prezzo_totale_lettere)}/00), dei quali:\n- € ${vuoto(dati.caparra_totale_euro)} (diconsi EURO ${vuoto(dati.caparra_totale_lettere)}/00) vengono corrisposti a titolo di caparra confirmatoria dalla "Parte Promissaria Acquirente" alla "Parte Promittente Venditrice" mediante la consegna di ${assegniStr}. La "Parte Promittente Venditrice" rilascerà alla "Parte Promissaria Acquirente" corrispondente quietanza, salvo il buon esito dell'incasso.\n- € ${vuoto(dati.saldo_euro)} (diconsi EURO ${vuoto(dati.saldo_lettere)}/00) verranno corrisposti all'atto notarile definitivo di vendita, in assegni circolari non trasferibili e/o bonifici irrevocabili (bonifico istantaneo, BIR), anche in parte mediante mutuo ipotecario che la "Parte Promissaria Acquirente" chiederà ad istituto di sua scelta, salvo conguaglio, in base all'effettivo importo che l'istituto a suo tempo erogherà.`,

    `Art. 8) L'atto definitivo verrà stipulato entro e non oltre il ${formattaData(dati.rogito_data_limite)}, presso lo studio del Notaio Dottor ${vuoto(dati.notaio_cognome_nome)} con sede in ${vuoto(dati.notaio_comune)}, ${vuoto(dati.notaio_via)}; la mancata presenza alla stipula del Rogito Notarile produrrà la risoluzione del contratto per fatto e colpa dell'inadempiente ai sensi dell'art. 1456 Codice Civile.`,

    `Art. 9) Dalla data del contratto notarile definitivo in avanti saranno a rispettivo favore e carico della "Parte Promissaria Acquirente" le rendite ed i pesi relativi agli immobili.\nQuanto promesso in vendita comprende tutte le inerenti ragioni, azioni, pertinenze, accessioni, servitù attive e passive${tipo === 'appartamento' ? ', quote di parti comuni' : ''}, come competono alla "Parte Promittente Venditrice" in forza dei titoli di proprietà. Il possesso passivo così come la proprietà verranno trasferiti al momento dell'atto notarile di compravendita, da cui decorreranno vantaggi ed oneri rispettivamente a profitto e carico della "Parte Promissaria Acquirente".\nLe parti dichiarano, con particolare riguardo alla Legge n. 147/2013 e successive modifiche, nonché all'art. 1, commi 63-67 della Legge n. 124/2017, di essere state informate della possibilità del c.d. deposito del prezzo di vendita presso il notaio, facoltà a cui oggi rinunciano; qualora la "Parte Promissaria Acquirente" dovesse optare per il deposito notarile del saldo prezzo, tutte le spese inerenti saranno a suo totale ed esclusivo carico.`,

    `Art. 10) Resta inteso che, ai sensi dell'art. 1385 del codice civile, e salvo diverso accordo tra le parti, in caso di inadempimento della "Parte Promissaria Acquirente" l'altra può recedere dal contratto, trattenendo la caparra ed in caso di inadempimento della "Parte Promittente Venditrice", l'altra parte può recedere dal contratto, richiedendo il doppio della caparra oltre a tutti gli importi versati a titolo di acconto prezzo. Rimane comunque fermo il diritto per la parte non inadempiente di chiedere la risoluzione del contratto ed il risarcimento dei danni effettivamente subiti, come previsto dal Codice Civile e dalle Norme vigenti in materia di compravendite immobiliari.`,

    `Art. 11) Le spese e le tasse relative al presente preliminare e all'atto notarile definitivo, nonché quelle dipendenti, saranno a carico della "Parte Promissaria Acquirente", salvo quanto diversamente previsto dalla legge a carico della "Parte Promittente Venditrice".`,

    `Art. 12) Tutti i patti contenuti nel presente preliminare sono correlati tra loro e tutti i termini sono da considerarsi perentori; la presente scrittura annulla e sostituisce qualsiasi accordo precedente. Qualunque aggiunta o modifica alla presente dovrà essere effettuata per iscritto, in nessun caso varrà la prova testimoniale.`,

    `Art. 13) La presente scrittura costituisce un preliminare di compravendita e non produce effetti traslativi della proprietà, i quali saranno regolati dall'atto notarile definitivo.`,

    `Art. 14) Per quanto non espressamente contemplato nella presente scrittura, le Parti fanno rinvio alle disposizioni del Codice Civile e alle norme vigenti in materia di contratto preliminare di compravendita immobiliare.`,

    `Art. 15) Le parti dichiarano di essere a conoscenza che in ottemperanza del D.P.R. n. 131/1986 e Legge n. 296/2006 è obbligatorio registrare i Preliminari di Compravendita Immobiliare di qualsiasi tipo, con a carico della "Parte Promissaria Acquirente": l'imposta fissa di € 200,00 e l'importo relativo alle marche da bollo virtuali da € 16,00 ogni 100 righe e/o 4 facciate (da moltiplicare per il numero delle copie registrate comunque non inferiori a due), le marche da bollo virtuali da € 16,00 o da € 1,00 (a seconda del tipo di allegato) per ogni allegato, la percentuale pari allo 0,50% calcolata sull'importo della caparra versata ed al 3% sugli acconti versati. La registrazione deve essere effettuata tassativamente entro 30 giorni dalla data di stesura del preliminare, per non incorrere in sanzioni.`,

    `Art. 16) In virtù dell'art. 35, comma 22 del D. Legge n. 223/2006, convertito nella Legge n. 248/2006 e successive modificazioni, in via sostitutiva di atto di notorietà ai sensi del D.P.R. n. 445/2000, consapevoli delle responsabilità penali nel caso di dichiarazioni mendaci nonché dei poteri di accertamento dell'Amministrazione Finanziaria e della sanzione amministrativa applicabile in caso di omessa, incompleta o mendace indicazione dei dati, ai sensi degli artt. 1754 e ss. del Codice Civile e con riferimento al servizio svolto per il presente affare da "DIEFFE IMMOBILIARE di Duro Fausto" -ImmobilTrade- con sede in Galliate, via Matteotti n. 66, codice fiscale DRU FST 66T26 A752Z, Partita IVA 01757780034, REA n. 195268, nella persona del suo titolare Duro Fausto, domiciliato presso la sede sociale in via Matteotti 66 a Galliate (NO), iscritto presso CCIAA Monte Rosa Laghi Alto Piemonte nelle sezioni Agenti di Affari in Mediazione e Agenti con Mandato a Titolo Oneroso, in possesso dei requisiti professionali ed assicurativi richiesti dalla vigente normativa, "Parte Promittente Venditrice" e "Parte Promissaria Acquirente" dichiarano che essa è l'intermediario della presente operazione e di:\n- aver preso visione e ricevuto completa informativa privacy resa ai sensi degli artt. 13 e 14 del Regolamento UE n. 679/2016 (GDPR) da "DIEFFE IMMOBILIARE di Duro Fausto" -ImmobilTrade-;\n- prendere atto dell'obbligo della "DIEFFE IMMOBILIARE di Duro Fausto" -ImmobilTrade- di rispettare le leggi in materia di antiriciclaggio ai sensi dell'art. 22 del D. Lgs. n. 231/2007 e successive modifiche (in particolare del D. Lgs. n. 90/2017 e del D. Lgs. n. 125/2019 di recepimento della V Direttiva UE 2018/843 in materia di antiriciclaggio);\n- delegare "DIEFFE IMMOBILIARE di Duro Fausto" alla registrazione presso l'Agenzia delle Entrate del presente preliminare di compravendita, tramite invio telematico.`,

    `Art. 17) ${regimeFiscale === 'iva'
    ? `Le parti dichiarano che il trasferimento immobiliare dei fabbricati promessi in vendita è soggetto ad IVA ai sensi della normativa vigente, con oneri a carico della "Parte Promissaria Acquirente".\n${primaSecondaCasa}`
    : `Le parti dichiarano che il trasferimento immobiliare dei fabbricati promessi in vendita è soggetto ad imposta di registro nella misura di legge, con oneri a carico della "Parte Promissaria Acquirente".\n${primaSecondaCasa}`
  }\nIn relazione ad eventuali benefici previsti dall'art. 16-bis del D.P.R. n. 917/1986 e successive modifiche, le parti convengono che il diritto alla detrazione prevista dalla normativa citata ${vuoto(dati.detrazioni_condizione)} in capo alla "Parte Promissaria Acquirente".`,

    `Art. 18) La presente scrittura è stata redatta con strumenti informatici ed è composta da n. __ pagine tutte firmate dalle parti.\n\nLETTO, CONFERMATO, SOTTOSCRITTO.\n\n${vuoto(dati.preliminare_luogo)}, lì ${formattaData(dati.preliminare_data)}\n\nF.to "Parte Promittente Venditrice"\t\t\tF.to "Parte Promissaria Acquirente"\n\n\n............................................\t\t\t............................................\n\n............................................\t\t\t............................................\n\n\nAi sensi ed agli effetti degli artt. 1341-1342 Cod. Civ. le parti dichiarano di aver ben ponderato, discusso ed accettato specificatamente tutte le clausole: 2) - 3) - 4) - 5) - 6) - 7) - 8) - 9) - 10) - 11) - 12) - 13) - 14) - 15) – 16) – 17) - 18)\n\nF.to "Parte Promittente Venditrice"\t\t\tF.to "Parte Promissaria Acquirente"\n\n\n............................................\t\t\t............................................\n\n............................................\t\t\t............................................`,
  ]

  return articoli.join('\n\n')
}
