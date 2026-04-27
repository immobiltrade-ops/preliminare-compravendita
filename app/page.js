"use client";
import { useState } from "react";

// LOGICA ELITE: Conversione Cifre in Lettere
function numeroInLettere(num) {
  const unita = ["", "uno", "due", "tre", "quattro", "cinque", "sei", "sette", "otto", "nove"];
  const decine = ["", "dieci", "venti", "trenta", "quaranta", "cinquanta", "sessanta", "settanta", "ottanta", "novanta"];
  const speciali = ["dieci", "undici", "dodici", "tredici", "quattordici", "quindici", "sedici", "diciassette", "diciotto", "diciannove"];

  if (num === 0) return "zero";
  let n = Math.floor(num);
  let txt = "";

  if (n >= 1000000) { txt += "unmilione"; n %= 1000000; }
  if (n >= 1000) {
    if (Math.floor(n / 1000) === 1) txt += "mille";
    else txt += numeroInLettere(Math.floor(n / 1000)) + "mila";
    n %= 1000;
  }
  if (n >= 100) {
    if (Math.floor(n / 100) === 1) txt += "cento";
    else txt += unita[Math.floor(n / 100)] + "cento";
    n %= 100;
  }
  if (n >= 10 && n <= 19) {
    txt += speciali[n - 10];
  } else {
    txt += decine[Math.floor(n / 10)];
    txt += unita[n % 10];
  }
  return txt;
}

export default function GeneratorePreliminare() {
  const [formData, setFormData] = useState({
    formato: "bollo",
    descrizioneImmobile: "",
    prezzoTotale: "",
    pagamenti: [
      { tipo: "Caparra Confirmatoria", metodo: "Bonifico Istantaneo", importo: "", data: "", dettagli: "" }
    ],
    stipulaEntro: "",
    notaioSceltoDa: "Parte Promissaria Acquirente",
    certificatoreApe: "",
    dichiarazioniFiscali: "Le parti richiedono le agevolazioni prima casa per l'abitazione, mentre l'autorimessa seguirà l'aliquota ordinaria.",
  });

  const addPagamento = () => {
    setFormData({
      ...formData,
      pagamenti: [...formData.pagamenti, { tipo: "Acconto", metodo: "Bonifico Ordinario", importo: "", data: "", dettagli: "" }]
    });
  };

  const updateField = (field, value) => setFormData({ ...formData, [field]: value });

  const updatePagamento = (index, field, value) => {
    const np = [...formData.pagamenti];
    np[index][field] = value;
    setFormData({ ...formData, pagamenti: np });
  };

  const handleGenera = async () => {
    const payload = {
      ...formData,
      prezzoLettere: numeroInLettere(parseInt(formData.prezzoTotale || 0))
    };
    
    const res = await fetch("/api/genera-docx", {
      method: "POST",
      body: JSON.stringify(payload),
      headers: { "Content-Type": "application/json" },
    });
    
    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Preliminare_Legale_Elite.docx`;
    a.click();
  };

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        
        {/* HEADER STRATEGICO */}
        <div className="bg-slate-900 rounded-t-2xl p-8 shadow-2xl border-b-4 border-blue-600">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-extrabold text-white tracking-tight">
                MASTER PRELIMINARE <span className="text-blue-500 underline decoration-2 underline-offset-8">ELITE v2.0</span>
              </h1>
              <p className="text-slate-400 mt-2 font-medium">Architettura Legale e Notarile Avanzata</p>
            </div>
            <div className="text-right">
              <span className="bg-blue-600 text-white text-xs px-3 py-1 rounded-full font-bold uppercase tracking-widest">
                Top 1% Professional Tool
              </span>
            </div>
          </div>
        </div>

        <div className="bg-white shadow-xl rounded-b-2xl p-8 space-y-10">
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
            
            {/* COLONNA SINISTRA: DATI IMMOBILE E STRUTTURA */}
            <div className="lg:col-span-2 space-y-8">
              
              <div className="bg-slate-50 p-6 rounded-xl border border-slate-200 shadow-sm">
                <h2 className="text-lg font-bold text-slate-800 mb-4 border-l-4 border-blue-600 pl-3 uppercase tracking-wider">
                  Configurazione Documento
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-black text-slate-500 mb-2 uppercase">Layout Stampa</label>
                    <select 
                      className="w-full bg-white border border-slate-300 p-3 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all font-semibold"
                      value={formData.formato} 
                      onChange={(e) => updateField("formato", e.target.value)}
                    >
                      <option value="bollo">Uso Bollo (Margini Notarili 3cm/2cm)</option>
                      <option value="normale">Standard A4 Professional</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-black text-slate-500 mb-2 uppercase">Prezzo Totale (€)</label>
                    <input 
                      type="number" 
                      placeholder="Esempio: 250000"
                      className="w-full bg-white border border-slate-300 p-3 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none font-bold text-lg"
                      onChange={(e) => updateField("prezzoTotale", e.target.value)}
                    />
                  </div>
                </div>
              </div>

              <div className="bg-slate-50 p-6 rounded-xl border border-slate-200 shadow-sm">
                <h2 className="text-lg font-bold text-slate-800 mb-4 border-l-4 border-blue-600 pl-3 uppercase tracking-wider">
                  Art. 1 - Lotto Immobiliare (Descrizione Completa)
                </h2>
                <textarea 
                  className="w-full bg-white border border-slate-300 p-4 rounded-lg h-56 focus:ring-2 focus:ring-blue-500 outline-none leading-relaxed text-slate-700"
                  placeholder="Inserire indirizzo, piani, vani, dati catastali completi, rendite e confini... Sii spietato nella precisione."
                  onChange={(e) => updateField("descrizioneImmobile", e.target.value)}
                />
              </div>

            </div>

            {/* COLONNA DESTRA: PAGAMENTI E FISCALITÀ */}
            <div className="space-y-8">
              
              <div className="bg-blue-50 p-6 rounded-xl border border-blue-200 shadow-inner">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-sm font-black text-blue-900 uppercase">Tranches Pagamento</h2>
                  <button 
                    onClick={addPagamento}
                    className="bg-blue-600 hover:bg-blue-700 text-white text-[10px] px-4 py-1.5 rounded-full font-bold shadow-md transition-transform active:scale-95"
                  >
                    + AGGIUNGI
                  </button>
                </div>
                
                <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2">
                  {formData.pagamenti.map((p, index) => (
                    <div key={index} className="bg-white p-4 rounded-lg border border-blue-100 shadow-sm space-y-3 relative">
                      <div className="flex gap-2">
                        <select className="w-1/2 p-2 text-xs font-bold border rounded bg-slate-50" onChange={(e) => updatePagamento(index, 'tipo', e.target.value)}>
                          <option>Caparra Confirmatoria</option>
                          <option>Acconto Prezzo</option>
                          <option>Saldo al Rogito</option>
                        </select>
                        <select className="w-1/2 p-2 text-xs border rounded bg-slate-50 font-medium" onChange={(e) => updatePagamento(index, 'metodo', e.target.value)}>
                          <option>Bonifico Istantaneo</option>
                          <option>Bonifico Ordinario</option>
                          <option>Assegno Circolare</option>
                          <option>Assegno Bancario</option>
                        </select>
                      </div>
                      <div className="flex gap-2">
                        <input type="text" placeholder="Importo" className="w-1/2 p-2 text-xs border rounded focus:ring-1 focus:ring-blue-400 outline-none" onChange={(e) => updatePagamento(index, 'importo', e.target.value)} />
                        <input type="text" placeholder="Data" className="w-1/2 p-2 text-xs border rounded focus:ring-1 focus:ring-blue-400 outline-none" onChange={(e) => updatePagamento(index, 'data', e.target.value)} />
                      </div>
                      <input type="text" placeholder="IBAN / CRO / TRN / Numero Assegno" className="w-full p-2 text-xs border rounded italic focus:ring-1 focus:ring-blue-400 outline-none" onChange={(e) => updatePagamento(index, 'dettagli', e.target.value)} />
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-slate-50 p-6 rounded-xl border border-slate-200 shadow-sm">
                <h2 className="text-sm font-black text-slate-800 uppercase mb-4 border-l-4 border-blue-600 pl-3">Tecnico & Fisco</h2>
                <div className="space-y-4">
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase mb-1">Certificatore APE</label>
                    <input 
                      type="text" 
                      placeholder="Nome e Cognome Tecnico"
                      className="w-full p-3 border rounded-lg text-sm font-semibold"
                      onChange={(e) => updateField("certificatoreApe", e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase mb-1">Stipula Rogito Entro</label>
                    <input 
                      type="date" 
                      className="w-full p-3 border rounded-lg text-sm font-semibold"
                      onChange={(e) => updateField("stipulaEntro", e.target.value)}
                    />
                  </div>
                </div>
              </div>

            </div>
          </div>

          {/* AREA FISCALE INTEGRATA */}
          <div className="bg-slate-900 p-8 rounded-2xl shadow-xl">
            <h2 className="text-white font-bold text-lg mb-4 flex items-center gap-3 uppercase tracking-tighter">
              <span className="w-3 h-3 bg-blue-500 rounded-full animate-pulse"></span>
              Art. 9 - Regime Fiscale Ibrido e Detrazioni
            </h2>
            <textarea 
              value={formData.dichiarazioniFiscali}
              className="w-full bg-slate-800 border border-slate-700 text-slate-200 p-4 rounded-xl h-32 focus:ring-2 focus:ring-blue-500 outline-none font-mono text-sm leading-relaxed"
              onChange={(e) => updateField("dichiarazioniFiscali", e.target.value)}
            />
            <p className="text-slate-500 text-[11px] mt-3 italic text-center uppercase tracking-widest">
              Conforme alle direttive antiriciclaggio D.Lgs. 90/2017
            </p>
          </div>

          <button 
            onClick={handleGenera}
            className="w-full bg-blue-600 hover:bg-black text-white p-6 rounded-2xl font-black text-2xl tracking-[0.2em] shadow-2xl transition-all transform hover:-translate-y-1 active:translate-y-0 uppercase"
          >
            Genera Atto Professionale
          </button>
        </div>
      </div>
    </div>
  );
}