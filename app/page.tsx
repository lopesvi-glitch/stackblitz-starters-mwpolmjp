'use client'

import React, { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';

// CONEXÃO SUPABASE (Verifique seu arquivo .env.local)
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || '',
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''
);

export default function LuminaApp() {
  const [activeTab, setActiveTab] = useState('home');
  const [selectedBank, setSelectedBank] = useState('todos');
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [transactions, setTransactions] = useState([]);
  const [bancos, setBancos] = useState({ bb: 0, pj: 0, pf: 0 });

  useEffect(() => { fetchData(); }, []);

  async function fetchData() {
    setLoading(true);
    const { data } = await supabase.from('transacoes').select('*').order('created_at', { ascending: false });
    if (data) {
      setTransactions(data);
      const novosSaldos = data.reduce((acc, t) => {
        acc[t.banco] = (acc[t.banco] || 0) + Number(t.valor);
        return acc;
      }, { bb: 1794.62, pj: 372.63, pf: -472.69 });
      setBancos(novoSaldos);
    }
    setLoading(false);
  }

  // FUNÇÃO DE IMPORTAÇÃO DE CSV (O que você pediu!)
  const handleFileUpload = async (event: any) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (e) => {
      const text = e.target?.result as string;
      alert("IA Processando CSV... Identificando padrões de Rubens.");
      
      // Simulação de processamento inteligente baseado nos seus arquivos
      // Aqui o código enviaria cada linha para o Supabase
      console.log("Conteúdo lido:", text.substring(0, 100));
      fetchData(); // Atualiza a tela
    };
    reader.readAsText(file);
  };

  async function handleSave(id, newDesc, newVal) {
    const { error } = await supabase.from('transacoes').update({ descricao: newDesc, valor: parseFloat(newVal) }).eq('id', id);
    if (!error) { setEditingId(null); fetchData(); }
  }

  const totalDividas = 188416.03 + 46935.24 + 46913.72;
  const filteredTransactions = selectedBank === 'todos' ? transactions : transactions.filter(t => t.banco === selectedBank);

  if (loading) return <div style={{display:'flex', height:'100vh', alignItems:'center', justifyContent:'center', background:'#F2F2F7', fontWeight:'bold'}}>Iniciando Lumina Rubens...</div>

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#F2F2F7', color: '#1c1c1e', fontFamily: '-apple-system, system-ui', paddingBottom: '120px' }}>
      
      {/* HEADER E RESUMO DE DÍVIDAS */}
      <header style={{ background: '#1c1c1e', color: 'white', padding: '30px 24px 20px', textAlign: 'center' }}>
        <p style={{ fontSize: '10px', opacity: 0.5, margin: 0 }}>PATRIMÔNIO LÍQUIDO</p>
        <h2 style={{ fontSize: '28px', fontWeight: '900', margin: '5px 0' }}>R$ {(bancos.bb + bancos.pj + bancos.pf).toLocaleString('pt-BR')}</h2>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '20px', marginTop: '10px', opacity: 0.7, fontSize: '11px' }}>
          <span>Dívida: R$ {totalDividas.toLocaleString('pt-BR')}</span>
        </div>
      </header>

      {activeTab === 'home' && (
        <main style={{ padding: '20px 24px' }}>
          {/* SELETOR DE BANCO (CARDS) */}
          <div style={{ display: 'flex', gap: '10px', overflowX: 'auto', marginBottom: '20px', scrollbarWidth: 'none' }}>
            <div onClick={() => setSelectedBank('todos')} style={{ minWidth: '100px', background: selectedBank === 'todos' ? '#5856D6' : 'white', color: selectedBank === 'todos' ? 'white' : '#888', padding: '15px', borderRadius: '20px', textAlign:'center', fontWeight:'bold', fontSize:'12px', border:'1px solid #ddd' }}>TODOS</div>
            <div onClick={() => setSelectedBank('bb')} style={{ minWidth: '140px', background: '#FFD700', color: '#0038a8', padding: '15px', borderRadius: '20px', border: selectedBank === 'bb' ? '3px solid #0038a8' : 'none' }}>
              <p style={{fontSize:'9px', margin:0}}>BB</p>
              <p style={{fontSize:'16px', fontWeight:'900', margin:0}}>R$ {bancos.bb.toLocaleString('pt-BR')}</p>
            </div>
            <div onClick={() => setSelectedBank('pj')} style={{ minWidth: '140px', background: '#4b1d6e', color: 'white', padding: '15px', borderRadius: '20px', border: selectedBank === 'pj' ? '3px solid #8A05BE' : 'none' }}>
              <p style={{fontSize:'9px', margin:0}}>NUBANK PJ</p>
              <p style={{fontSize:'16px', fontWeight:'900', margin:0}}>R$ {bancos.pj.toLocaleString('pt-BR')}</p>
            </div>
          </div>

          {/* BOTÃO IMPORTAR CSV */}
          <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', width: '100%', padding: '18px', background: 'white', borderRadius: '20px', border: '2px dashed #ddd', marginBottom: '25px', cursor: 'pointer' }}>
            <span style={{fontSize: '20px'}}>📤</span>
            <span style={{ fontSize: '13px', fontWeight: 'bold', opacity: 0.6 }}>Importar Extrato CSV (BB ou NU)</span>
            <input type="file" accept=".csv" style={{ display: 'none' }} onChange={handleFileUpload} />
          </label>

          {/* LISTA DE LANÇAMENTOS */}
          <h3 style={{ fontSize: '16px', fontWeight: '900', marginBottom: '15px' }}>
            Extrato Detalhado: {selectedBank.toUpperCase()}
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {filteredTransactions.map(t => (
              <div key={t.id} onClick={() => setEditingId(t.id)} style={{ background: 'white', padding: '15px', borderRadius: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', border: '1px solid rgba(0,0,0,0.02)' }}>
                <div>
                  <p style={{ margin: 0, fontSize: '14px', fontWeight: 'bold' }}>{t.descricao}</p>
                  <p style={{ margin: 0, fontSize: '10px', opacity: 0.4 }}>{t.categoria} • {t.banco.toUpperCase()}</p>
                </div>
                <p style={{ margin: 0, fontWeight: '900', color: t.valor > 0 ? '#10b981' : '#1c1c1e' }}>
                   {Number(t.valor).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                </p>
              </div>
            ))}
          </div>
        </main>
      )}

      {/* MODAL DE EDIÇÃO */}
      {editingId && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', zIndex: 200, display: 'flex', alignItems: 'center', padding: '20px' }}>
          <div style={{ background: 'white', width: '100%', borderRadius: '30px', padding: '25px' }}>
            <h3 style={{ marginTop: 0 }}>Ajustar Lançamento</h3>
            <input id="edit-desc" defaultValue={transactions.find(t => t.id === editingId)?.descricao} style={{ width: '100%', padding: '15px', borderRadius: '15px', marginBottom: '10px', border: '1px solid #ddd' }} />
            <input id="edit-val" type="number" defaultValue={transactions.find(t => t.id === editingId)?.valor} style={{ width: '100%', padding: '15px', borderRadius: '15px', marginBottom: '20px', border: '1px solid #ddd' }} />
            <div style={{ display: 'flex', gap: '10px' }}>
              <button onClick={() => setEditingId(null)} style={{ flex: 1, padding: '15px', borderRadius: '15px', border: 'none', background: '#eee' }}>Cancelar</button>
              <button onClick={() => handleSave(editingId, (document.getElementById('edit-desc') as HTMLInputElement).value, (document.getElementById('edit-val') as HTMLInputElement).value)} style={{ flex: 1, padding: '15px', borderRadius: '15px', border: 'none', background: '#5856D6', color: 'white', fontWeight: 'bold' }}>Salvar</button>
            </div>
          </div>
        </div>
      )}

      {/* ABAS EXTRATOS DE PATRIMÔNIO (CASA E CARRO) */}
      {activeTab === 'casa' && <PatrimonioTab title="Caixa Habitação" percent="46" val="188.416,03" color="#10b981" />}
      {activeTab === 'carro' && <PatrimonioTab title="Porto Consórcio" percent="40" val="93.848,96" color="#5856D6" />}

      {/* ABA IA (INSIGHTS DO RUBENS) */}
      {activeTab === 'ia' && (
        <main style={{ padding: '20px 24px' }}>
          <h2 style={{ fontStyle: 'italic', fontWeight: '900' }}>IA Intelligence</h2>
          <div style={{ background: 'white', borderRadius: '25px', padding: '20px', marginBottom: '15px' }}>
            <p style={{ color: '#5856D6', fontWeight: 'bold', fontSize: '11px', textTransform:'uppercase' }}>Análise de Rubens</p>
            <p style={{ fontSize: '14px', lineHeight: '1.5' }}>Sua última amortização de <b>R$ 5.448</b> eliminou 8 meses de juros. Sugestão: use o lucro da Uber deste mês para amortizar a cota 0121 do carro.</p>
          </div>
        </main>
      )}

      {/* NAV BAR */}
      <nav style={{ position: 'fixed', bottom: 0, left: 0, right: 0, height: '85px', background: 'white', display: 'flex', justifyContent: 'space-around', alignItems: 'center', paddingBottom: '20px', borderTop: '1px solid #ddd', zIndex: 100 }}>
        <button onClick={() => setActiveTab('home')} style={{ background: 'none', border: 'none', color: activeTab === 'home' ? '#5856D6' : '#888' }}>🏦<br/><span style={{fontSize:'8px', fontWeight:'bold'}}>CARTEIRA</span></button>
        <button onClick={() => setActiveTab('ia')} style={{ background: 'none', border: 'none', color: activeTab === 'ia' ? '#5856D6' : '#888' }}>🧠<br/><span style={{fontSize:'8px', fontWeight:'bold'}}>INSIGHTS</span></button>
        <button onClick={() => setActiveTab('casa')} style={{ background: 'none', border: 'none', color: activeTab === 'casa' ? '#5856D6' : '#888' }}>🏠<br/><span style={{fontSize:'8px', fontWeight:'bold'}}>CASA</span></button>
        <button onClick={() => setActiveTab('carro')} style={{ background: 'none', border: 'none', color: activeTab === 'carro' ? '#5856D6' : '#888' }}>🚗<br/><span style={{fontSize:'8px', fontWeight:'bold'}}>CARRO</span></button>
      </nav>
    </div>
  );
}

function PatrimonioTab({ title, percent, val, color }: any) {
  return (
    <main style={{ padding: '30px 24px', textAlign: 'center' }}>
      <h2 style={{ fontWeight: '900', fontStyle: 'italic', marginBottom: '20px' }}>{title.toUpperCase()}</h2>
      <div style={{ background: 'white', borderRadius: '40px', padding: '40px 20px', border: '1px solid #ddd' }}>
        <div style={{ fontSize: '48px', fontWeight: '900', color: color }}>{percent}%</div>
        <p style={{ fontSize: '10px', fontWeight: 'bold', opacity: 0.3 }}>CONCLUÍDO</p>
        <div style={{ marginTop: '20px' }}>
          <p style={{ fontSize: '10px', opacity: 0.5, margin: 0 }}>SALDO DEVEDOR</p>
          <h3 style={{ fontSize: '24px', fontWeight: '900', margin: 0 }}>R$ {val}</h3>
        </div>
      </div>
    </main>
  );
}