const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const SemanticSearch = require('./lib/semantic-search');
const MaritimeSparqlEngine = require('./lib/sparql-engine');
const { loadDestinationsFromRdf } = require('./lib/rdf-loader');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Load Data Destinasi langsung dari RDF (data/maritim.rdf)
const rdfFile = path.join(__dirname, 'data', 'maritim.rdf');
const searchStatsTtlFile = path.join(__dirname, 'data', 'search-stats.ttl');
const legacySearchStatsJsonFile = path.join(__dirname, 'data', 'search-stats.json');
let destinasiList = [];
let semanticSearch = null;
let sparqlEngine = null;
let lastDataMtime = 0;

// Default seed untuk Paling Sering Dicari (semua query terverifikasi menghasilkan destinasi)
const DEFAULT_SEARCH_SEEDS = [
  { query: 'snorkeling pemula budget 250rb ada alat', label: 'Snorkeling Pemula <= 250rb', count: 18 },
  { query: 'snorkeling di Bali', label: 'Snorkeling di Bali', count: 15 },
  { query: 'wisata murah di Jawa', label: 'Wisata Murah di Jawa', count: 13 },
  { query: 'Raja Ampat', label: 'Raja Ampat', count: 11 },
  { query: 'surfing pemula sewa papan selancar', label: 'Surfing Pemula + Papan', count: 9 },
  { query: 'spot diving mahir sewa bcd dan tabung scuba', label: 'Diving Mahir + Sewa BCD', count: 7 }
];

function normalizeSearchKey(rawQuery) {
  return String(rawQuery || '').trim().replace(/\s+/g, ' ').toLowerCase();
}

function formatSearchLabel(rawQuery) {
  const cleaned = String(rawQuery || '').trim().replace(/\s+/g, ' ');
  if (!cleaned) return '';
  return cleaned.length > 34 ? `${cleaned.slice(0, 32).trim()}...` : cleaned;
}

function escapeTurtleLiteral(str) {
  return String(str || '')
    .replace(/\\/g, '\\\\')
    .replace(/"/g, '\\"')
    .replace(/\r/g, '\\r')
    .replace(/\n/g, '\\n');
}

function unescapeTurtleLiteral(str) {
  return String(str || '')
    .replace(/\\n/g, '\n')
    .replace(/\\r/g, '\r')
    .replace(/\\"/g, '"')
    .replace(/\\\\/g, '\\');
}

function toRdfSlug(key, idx) {
  const slug = String(key || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 48);
  return `Pencarian_${slug || idx}`;
}

function parseSearchStatsTurtle(ttlText) {
  const queries = {};
  let updatedAt = null;
  const blocks = String(ttlText || '').split(/\n\s*\n/);

  for (const block of blocks) {
    if (!/a\s+maritim:StatistikPencarian\b/.test(block)) continue;
    const matchStr = (pred) => {
      const m = block.match(new RegExp(`maritim:${pred}\\s+"((?:[^"\\\\]|\\\\.)*)"`));
      return m ? unescapeTurtleLiteral(m[1]) : '';
    };
    const matchInt = (pred) => {
      const m = block.match(new RegExp(`maritim:${pred}\\s+"?(\\d+)"?(?:\\^\\^xsd:integer)?`));
      return m ? parseInt(m[1], 10) : 0;
    };

    const query = matchStr('kataKunci');
    const key = matchStr('kunciNormalisasi') || normalizeSearchKey(query);
    if (!key || !query) continue;

    const label = matchStr('labelPencarian') || formatSearchLabel(query);
    const count = matchInt('jumlahPencarian');
    const lastResultCount = matchInt('jumlahHasilTerakhir');
    const lastSearchedAt = matchStr('terakhirDicari') || null;
    if (lastSearchedAt && (!updatedAt || lastSearchedAt > updatedAt)) {
      updatedAt = lastSearchedAt;
    }

    queries[key] = {
      key,
      query,
      label,
      count,
      lastResultCount,
      lastSearchedAt
    };
  }

  return { updatedAt, queries };
}

function serializeSearchStatsTurtle(stats) {
  const lines = [
    '# ==============================================================================',
    '# Statistik Pencarian Pengguna (RDF/Turtle - Semantic Web Knowledge Base)',
    '# Disimpan sebagai triple RDF menggunakan ontologi maritim:StatistikPencarian',
    '# ==============================================================================',
    '',
    '@prefix rdf: <http://www.w3.org/1999/02/22-rdf-syntax-ns#> .',
    '@prefix rdfs: <http://www.w3.org/2000/01/rdf-schema#> .',
    '@prefix owl: <http://www.w3.org/2002/07/owl#> .',
    '@prefix xsd: <http://www.w3.org/2001/XMLSchema#> .',
    '@prefix maritim: <http://wisatamaritim.id/ontology#> .',
    '@prefix data: <http://wisatamaritim.id/resource/> .',
    '',
    'maritim:StatistikPencarian a owl:Class ;',
    '    rdfs:label "Statistik Pencarian Pengguna"@id ;',
    '    rdfs:comment "Catatan frekuensi kata kunci yang dicari pengguna pada mesin pencari wisata maritim."@id .',
    ''
  ];

  const entries = Object.values(stats.queries || {})
    .filter((item) => item && item.query && Number(item.count) > 0)
    .sort((a, b) => Number(b.count || 0) - Number(a.count || 0));

  entries.forEach((item, idx) => {
    const uri = `data:${toRdfSlug(item.key, idx + 1)}`;
    const lastAt = item.lastSearchedAt || stats.updatedAt || new Date().toISOString();
    lines.push(`${uri} a maritim:StatistikPencarian ;`);
    lines.push(`    maritim:kunciNormalisasi "${escapeTurtleLiteral(item.key)}"^^xsd:string ;`);
    lines.push(`    maritim:kataKunci "${escapeTurtleLiteral(item.query)}"^^xsd:string ;`);
    lines.push(`    maritim:labelPencarian "${escapeTurtleLiteral(item.label || formatSearchLabel(item.query))}"^^xsd:string ;`);
    lines.push(`    maritim:jumlahPencarian "${Number(item.count || 0)}"^^xsd:integer ;`);
    lines.push(`    maritim:jumlahHasilTerakhir "${Number(item.lastResultCount || 0)}"^^xsd:integer ;`);
    lines.push(`    maritim:terakhirDicari "${escapeTurtleLiteral(lastAt)}"^^xsd:dateTime .`);
    lines.push('');
  });

  return lines.join('\n');
}

function loadSearchStats() {
  try {
    // Hapus file JSON lama jika masih ada
    if (fs.existsSync(legacySearchStatsJsonFile)) {
      fs.unlinkSync(legacySearchStatsJsonFile);
    }
    if (fs.existsSync(searchStatsTtlFile)) {
      const ttlContent = fs.readFileSync(searchStatsTtlFile, 'utf8');
      const parsed = parseSearchStatsTurtle(ttlContent);
      if (Object.keys(parsed.queries).length > 0) {
        return parsed;
      }
    }
  } catch (err) {
    console.error('[STATS ERROR] Gagal membaca search-stats.ttl:', err.message);
  }

  const queries = {};
  const now = new Date().toISOString();
  DEFAULT_SEARCH_SEEDS.forEach((item) => {
    const key = normalizeSearchKey(item.query);
    queries[key] = {
      key,
      query: item.query,
      label: item.label,
      count: item.count,
      lastResultCount: 0,
      lastSearchedAt: now
    };
  });

  const initialData = { updatedAt: now, queries };
  saveSearchStats(initialData);
  return initialData;
}

function saveSearchStats(stats) {
  try {
    fs.writeFileSync(searchStatsTtlFile, serializeSearchStatsTurtle(stats), 'utf8');
  } catch (err) {
    console.error('[STATS ERROR] Gagal menyimpan search-stats.ttl:', err.message);
  }
}

let searchStatsStore = loadSearchStats();

function recordSearchQuery(rawQuery, resultCount = 0) {
  const cleaned = String(rawQuery || '').trim().replace(/\s+/g, ' ');
  const key = normalizeSearchKey(cleaned);
  if (!key || key.length < 2) return null;

  const now = new Date().toISOString();
  const existing = searchStatsStore.queries[key];
  if (existing) {
    existing.count += 1;
    existing.lastSearchedAt = now;
    existing.lastResultCount = resultCount;
  } else {
    searchStatsStore.queries[key] = {
      key,
      query: cleaned,
      label: formatSearchLabel(cleaned),
      count: 1,
      lastResultCount: resultCount,
      lastSearchedAt: now
    };
  }
  searchStatsStore.updatedAt = now;
  saveSearchStats(searchStatsStore);
  return searchStatsStore.queries[key];
}

function getSearchStatsSummary(limit = 6) {
  const entries = Object.values(searchStatsStore.queries || {})
    .filter((item) => item && item.query && Number(item.count) > 0)
    .sort((a, b) => {
      if (b.count !== a.count) return b.count - a.count;
      return String(b.lastSearchedAt || '').localeCompare(String(a.lastSearchedAt || ''));
    });

  const totalSearches = entries.reduce((sum, item) => sum + Number(item.count || 0), 0);
  const withShare = entries.map((item, idx) => ({
    rank: idx + 1,
    key: item.key,
    query: item.query,
    label: item.label || formatSearchLabel(item.query),
    count: Number(item.count || 0),
    percentage: totalSearches > 0 ? Math.round((Number(item.count || 0) / totalSearches) * 1000) / 10 : 0,
    lastSearchedAt: item.lastSearchedAt || null
  }));

  return {
    totalSearches,
    uniqueQueries: withShare.length,
    updatedAt: searchStatsStore.updatedAt || null,
    topSearches: withShare.slice(0, limit),
    distribution: withShare.slice(0, 10)
  };
}

function reloadDataIfNeeded() {
  try {
    if (!fs.existsSync(rdfFile)) {
      require('./scripts/build-data');
    }
    const stat = fs.statSync(rdfFile);
    if (stat.mtimeMs !== lastDataMtime || !semanticSearch) {
      destinasiList = loadDestinationsFromRdf(rdfFile);
      lastDataMtime = stat.mtimeMs;
      semanticSearch = new SemanticSearch(destinasiList);
      sparqlEngine = new MaritimeSparqlEngine(destinasiList);
    }
  } catch (err) {
    console.error('[DATA ERROR] Gagal reload destinasi RDF:', err);
  }
}

// Initial load
reloadDataIfNeeded();

// Middleware: Cegah caching browser pada API
app.use('/api', (req, res, next) => {
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.set('Pragma', 'no-cache');
  res.set('Expires', '0');
  reloadDataIfNeeded();
  next();
});

// Serve static frontend files
app.use(express.static(path.join(__dirname, 'public'), {
  etag: false,
  maxAge: 0
}));

// ==============================================================================
// REST API ENDPOINTS
// ==============================================================================

// 1. API Search (Natural Language & Faceted Search)
app.get('/api/search', (req, res) => {
  try {
    const response = semanticSearch.search(req.query);
    const shouldTrack = req.query.track === '1' || req.query.track === 'true';
    if (shouldTrack && req.query.q && req.query.q.trim().length >= 2) {
      recordSearchQuery(req.query.q, response.total || 0);
    }
    res.json(response);
  } catch (err) {
    res.status(500).json({ error: true, message: err.message });
  }
});

// 1b. API Statistik Paling Sering Dicari & Distribusi Pencarian (berbasis RDF/Turtle)
app.get('/api/search-stats', (req, res) => {
  try {
    const limit = Math.max(1, Math.min(20, parseInt(req.query.limit, 10) || 6));
    res.json(getSearchStatsSummary(limit));
  } catch (err) {
    res.status(500).json({ error: true, message: err.message });
  }
});

// 1b-ttl. API View / Download Statistik Pencarian dalam format RDF Turtle (.ttl)
app.get('/api/search-stats/ttl', (req, res) => {
  if (fs.existsSync(searchStatsTtlFile)) {
    res.setHeader('Content-Type', 'text/turtle; charset=utf-8');
    res.setHeader('Content-Disposition', 'inline; filename="search-stats.ttl"');
    fs.createReadStream(searchStatsTtlFile).pipe(res);
  } else {
    res.status(404).send('File RDF search-stats.ttl belum tersedia.');
  }
});

// 1c. API Rekomendasi Cepat Dinamis & Distribusi Rekomendasi (berbasis RDF)
function buildQuickRecommendationPool() {
  const candidates = [
    { query: 'destinasi wisata gratis di Maluku', label: 'Wisata Gratis Maluku', category: 'Gratis' },
    { query: 'snorkeling di Sulawesi', label: 'Snorkeling Sulawesi', category: 'Aktivitas' },
    { query: 'diving di Papua', label: 'Diving Papua', category: 'Aktivitas' },
    { query: 'surfing di Bali', label: 'Surfing Bali', category: 'Aktivitas' },
    { query: 'wisata murah di Sumatra', label: 'Wisata Murah Sumatra', category: 'Budget Hemat' },
    { query: 'wisata murah di Kalimantan', label: 'Wisata Murah Kalimantan', category: 'Budget Hemat' },
    { query: 'snorkeling pemula di Jawa', label: 'Snorkeling Pemula Jawa', category: 'Pemula' },
    { query: 'diving di Sulawesi', label: 'Diving Sulawesi', category: 'Aktivitas' },
    { query: 'Labuan Bajo', label: 'Labuan Bajo', category: 'Ikonik' },
    { query: 'Bunaken', label: 'Taman Laut Bunaken', category: 'Ikonik' },
    { query: 'Ngurtafur', label: 'Pasir Timbul Ngurtafur', category: 'Hidden Gem' },
    { query: 'Wakatobi', label: 'Taman Nasional Wakatobi', category: 'Ikonik' },
    { query: 'Derawan', label: 'Kepulauan Derawan', category: 'Hidden Gem' },
    { query: 'Karimunjawa', label: 'Karimunjawa', category: 'Ikonik' },
    { query: 'Banda Neira', label: 'Banda Neira Maluku', category: 'Hidden Gem' },
    { query: 'Togean', label: 'Kepulauan Togean', category: 'Hidden Gem' }
  ];

  return candidates
    .map((item) => {
      const res = semanticSearch.search({ q: item.query });
      return {
        ...item,
        resultCount: res.total || 0
      };
    })
    .filter((item) => item.resultCount > 0);
}

app.get('/api/recommendations/quick', (req, res) => {
  try {
    const limit = Math.max(1, Math.min(12, parseInt(req.query.limit, 10) || 4));
    const shouldShuffle = req.query.shuffle === '1' || req.query.shuffle === 'true';

    // Hindari duplikasi dengan 6 kata kunci teratas di Paling Sering Dicari
    const popularKeys = new Set(
      getSearchStatsSummary(6).topSearches.map((item) => item.key)
    );

    let pool = buildQuickRecommendationPool().filter(
      (item) => !popularKeys.has(normalizeSearchKey(item.query))
    );

    if (shouldShuffle) {
      pool = pool.slice();
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
      }
    }

    const items = pool.slice(0, limit);

    // Distribusi destinasi berdasarkan wilayah & aktivitas teratas dari RDF
    const wilayahMap = {};
    const totalDest = destinasiList.length || 1;
    destinasiList.forEach((d) => {
      const w = d.wilayah || 'Lainnya';
      wilayahMap[w] = (wilayahMap[w] || 0) + 1;
    });

    const distribution = Object.entries(wilayahMap)
      .sort((a, b) => b[1] - a[1])
      .map(([wilayah, count], idx) => ({
        rank: idx + 1,
        label: wilayah,
        query: wilayah,
        count,
        percentage: Math.round((count / totalDest) * 1000) / 10
      }));

    res.json({
      totalDestinations: destinasiList.length,
      totalPool: pool.length,
      items,
      distribution
    });
  } catch (err) {
    res.status(500).json({ error: true, message: err.message });
  }
});

// 2. API SPARQL Endpoint (W3C Standard Endpoint)
const handleSparql = (req, res) => {
  const query = req.body.query || req.query.query;
  if (!query) {
    return res.status(400).json({ error: true, message: 'Parameter "query" SPARQL wajib diisi.' });
  }
  const result = sparqlEngine.query(query);
  res.json(result);
};

app.get('/api/sparql', handleSparql);
app.post('/api/sparql', handleSparql);

// 3. API Detail Destinasi & Knowledge Graph Nodes
app.get('/api/destinasi/:id', (req, res) => {
  const dest = destinasiList.find(d => d.id === req.params.id);
  if (!dest) {
    return res.status(404).json({ error: true, message: 'Destinasi tidak ditemukan.' });
  }

  // Hitung rekomendasi semantik serupa (berdasarkan aktivitas, level, wilayah yang sama)
  const recommendations = destinasiList
    .filter(d => d.id !== dest.id)
    .map(d => {
      let score = 0;
      // Aktivitas sama
      const sharedActs = d.aktivitas.filter(a => dest.aktivitas.includes(a)).length;
      score += sharedActs * 3;
      // Level sama
      if (d.level === dest.level) score += 2;
      // Wilayah sama
      if (d.wilayahIdx === dest.wilayahIdx) score += 1;
      // Range harga total sama
      if (d.rangeHargaTotal === dest.rangeHargaTotal) score += 2;
      return { destinasi: d, score };
    })
    .filter(item => item.score > 2)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
    .map(item => item.destinasi);

  // Buat Visual Knowledge Graph Nodes & Links (untuk D3.js / Canvas visualization)
  const graphNodes = [
    { id: dest.id, label: dest.nama, type: 'destinasi', group: 1 }
  ];
  const graphLinks = [];

  // Node Tingkat Keahlian
  graphNodes.push({ id: `level_${dest.level}`, label: `Level: ${dest.level}`, type: 'keahlian', group: 2 });
  graphLinks.push({ source: dest.id, target: `level_${dest.level}`, label: 'cocokUntukTingkat' });

  // Node Range Harga Total & Tiket
  graphNodes.push({ id: `range_${dest.rangeHargaTotal}`, label: `Total: ${dest.rangeHargaTotalLabel}`, type: 'rangeHarga', group: 3 });
  graphLinks.push({ source: dest.id, target: `range_${dest.rangeHargaTotal}`, label: 'kategoriHargaTotal' });

  // Node Provinsi & Wilayah
  graphNodes.push({ id: `prov_${dest.provinsi}`, label: dest.provinsi, type: 'lokasi', group: 4 });
  graphLinks.push({ source: dest.id, target: `prov_${dest.provinsi}`, label: 'beradaDiProvinsi' });

  // Node Aktivitas
  dest.aktivitas.forEach((act, i) => {
    const actId = `act_${dest.id}_${i}`;
    graphNodes.push({ id: actId, label: act, type: 'aktivitas', group: 5 });
    graphLinks.push({ source: dest.id, target: actId, label: 'memilikiAktivitas' });
  });

  // Node Peralatan
  dest.peralatan.forEach((eq, i) => {
    const eqId = `eq_${dest.id}_${i}`;
    graphNodes.push({ 
      id: eqId, 
      label: `${eq.nama} (${eq.hargaSewa ? 'Rp' + eq.hargaSewa.toLocaleString('id-ID') : 'Include'})`, 
      type: 'peralatan', 
      group: 6 
    });
    graphLinks.push({ source: dest.id, target: eqId, label: 'memilikiPenawaranAlat' });
  });

  // Node Fasilitas
  dest.fasilitas.slice(0, 4).forEach((f, i) => {
    const fId = `fac_${dest.id}_${i}`;
    graphNodes.push({ id: fId, label: f, type: 'fasilitas', group: 7 });
    graphLinks.push({ source: dest.id, target: fId, label: 'memilikiFasilitas' });
  });

  res.json({
    destinasi: dest,
    recommendations,
    knowledgeGraph: {
      nodes: graphNodes,
      links: graphLinks
    }
  });
});

// 4. API Facet Data Summary (untuk sidebar filter)
app.get('/api/facets', (req, res) => {
  // Hitung jumlah untuk masing-masing opsi facet
  const jenisCount = {};
  const aktivitasCount = {};
  const levelCount = { Pemula: 0, Menengah: 0, Mahir: 0, 'Semua level': 0 };
  const rangeTotalCount = {
    'di-bawah-100k': 0,
    '100k-250k': 0,
    '250k-500k': 0,
    '500k-1jt': 0,
    'di-atas-1jt': 0
  };
  const rangeTiketCount = {
    'di-bawah-100k': 0,
    '100k-250k': 0,
    '250k-500k': 0,
    '500k-1jt': 0,
    'di-atas-1jt': 0
  };
  const peralatanCount = {};
  const wilayahCount = {};
  const provinsiCount = {};

  destinasiList.forEach(d => {
    // Jenis
    jenisCount[d.jenisWisata] = (jenisCount[d.jenisWisata] || 0) + 1;

    // Aktivitas
    d.aktivitas.forEach(a => {
      aktivitasCount[a] = (aktivitasCount[a] || 0) + 1;
    });

    // Level
    if (levelCount[d.level] !== undefined) levelCount[d.level]++;

    // Range Total
    if (rangeTotalCount[d.rangeHargaTotal] !== undefined) rangeTotalCount[d.rangeHargaTotal]++;

    // Range Tiket
    if (rangeTiketCount[d.rangeHargaTiket] !== undefined) rangeTiketCount[d.rangeHargaTiket]++;

    // Peralatan
    d.peralatan.forEach(eq => {
      peralatanCount[eq.nama] = (peralatanCount[eq.nama] || 0) + 1;
    });

    // Wilayah & Provinsi
    wilayahCount[d.wilayah] = (wilayahCount[d.wilayah] || 0) + 1;
    provinsiCount[d.provinsi] = (provinsiCount[d.provinsi] || 0) + 1;
  });

  res.json({
    totalDestinasi: destinasiList.length,
    jenis: jenisCount,
    aktivitas: aktivitasCount,
    level: levelCount,
    rangeTotal: rangeTotalCount,
    rangeTiket: rangeTiketCount,
    peralatan: peralatanCount,
    wilayah: wilayahCount,
    provinsi: Object.keys(provinsiCount).sort().reduce((acc, k) => {
      acc[k] = provinsiCount[k];
      return acc;
    }, {})
  });
});

// 5. API Download / View Ontologi Turtle
app.get('/api/ontology', (req, res) => {
  const ttlPath = path.join(__dirname, 'data', 'maritim.ttl');
  if (fs.existsSync(ttlPath)) {
    res.setHeader('Content-Type', 'text/turtle; charset=utf-8');
    res.setHeader('Content-Disposition', 'inline; filename="maritim.ttl"');
    fs.createReadStream(ttlPath).pipe(res);
  } else {
    res.status(404).send('File ontologi maritim.ttl belum dibuat.');
  }
});

// 6. API Knowledge Base Stats
app.get('/api/stats', (req, res) => {
  res.json({
    totalDestinasi: destinasiList.length,
    totalTriples: sparqlEngine.triples.length,
    wilayahCount: 7,
    aktivitasCount: 12,
    rangeKategoriCount: 5,
    sparqlEndpoint: '/api/sparql',
    ontologyEndpoint: '/api/ontology'
  });
});

// 7. Fallback untuk Single Page Application
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Jalankan Server
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`=======================================================`);
    console.log(`⛵ Mesin Pencari Wisata Maritim (Web Semantik) Berjalan!`);
    console.log(`🌐 URL Aplikasi    : http://localhost:${PORT}`);
    console.log(`⚡ SPARQL Endpoint : http://localhost:${PORT}/api/sparql`);
    console.log(`📜 Ontologi Turtle : http://localhost:${PORT}/api/ontology`);
    console.log(`📊 Triples Loaded  : ${sparqlEngine.triples.length} triples`);
    console.log(`=======================================================`);
  });
}

module.exports = app;
