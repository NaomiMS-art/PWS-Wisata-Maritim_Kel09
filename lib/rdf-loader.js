const fs = require('fs');
const path = require('path');

function unescapeXml(str) {
  return String(str || '')
    .replace(/&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&gt;/g, '>')
    .replace(/&lt;/g, '<')
    .replace(/&amp;/g, '&');
}

const RANGE_META = {
  Range_Under100k: { key: 'di-bawah-100k', label: '< Rp100.000' },
  Range_100k_250k: { key: '100k-250k', label: 'Rp100.000 – Rp250.000' },
  Range_250k_500k: { key: '250k-500k', label: 'Rp250.000 – Rp500.000' },
  Range_500k_1M: { key: '500k-1jt', label: 'Rp500.000 – Rp1.000.000' },
  Range_Above1M: { key: 'di-atas-1jt', label: '> Rp1.000.000' }
};

const LEVEL_META = {
  Tingkat_Pemula: 'Pemula',
  Tingkat_Menengah: 'Menengah',
  Tingkat_Mahir: 'Mahir',
  Tingkat_SemuaLevel: 'Semua level'
};

function getRangeInfo(amount) {
  if (amount === null || amount === undefined || Number.isNaN(amount)) return { key: null, label: null };
  if (amount < 100000) return RANGE_META.Range_Under100k;
  if (amount <= 250000) return RANGE_META.Range_100k_250k;
  if (amount <= 500000) return RANGE_META.Range_250k_500k;
  if (amount <= 1000000) return RANGE_META.Range_500k_1M;
  return RANGE_META.Range_Above1M;
}

function extractLocalName(uri) {
  if (!uri) return '';
  const idx = uri.lastIndexOf('/');
  return idx >= 0 ? uri.slice(idx + 1) : uri;
}

function parseProps(block) {
  const literals = {};
  const resources = {};

  const litRx = /<([\w:]+)(?:\s+[^>]*)?>([^<]*)<\/\1>/g;
  let m;
  while ((m = litRx.exec(block)) !== null) {
    const tag = m[1];
    const val = unescapeXml(m[2]);
    if (!literals[tag]) literals[tag] = [];
    literals[tag].push(val);
  }

  const resRx = /<([\w:]+)\s+[^>]*rdf:resource="([^"]+)"[^>]*\/>/g;
  while ((m = resRx.exec(block)) !== null) {
    const tag = m[1];
    const val = unescapeXml(m[2]);
    if (!resources[tag]) resources[tag] = [];
    resources[tag].push(val);
  }

  return { literals, resources };
}

function loadDestinationsFromRdf(rdfPath) {
  const filePath = rdfPath || path.join(__dirname, '..', 'data', 'maritim.rdf');
  const xml = fs.readFileSync(filePath, 'utf8');

  const labelByResource = {};
  const labelBlockRx = /<maritim:(?:Provinsi|Wilayah|Aktivitas|Fasilitas|Peralatan|TingkatKeahlian|KategoriRangeHarga)\s+rdf:about="([^"]+)">([\s\S]*?)<\/maritim:(?:Provinsi|Wilayah|Aktivitas|Fasilitas|Peralatan|TingkatKeahlian|KategoriRangeHarga)>/g;
  let m;
  while ((m = labelBlockRx.exec(xml)) !== null) {
    const about = unescapeXml(m[1]);
    const { literals } = parseProps(m[2]);
    if (literals['rdfs:label'] && literals['rdfs:label'][0]) {
      labelByResource[about] = literals['rdfs:label'][0];
    }
  }

  const offersByAbout = {};
  const offerRx = /<maritim:PenawaranAlat\s+rdf:about="([^"]+)">([\s\S]*?)<\/maritim:PenawaranAlat>/g;
  while ((m = offerRx.exec(xml)) !== null) {
    const about = unescapeXml(m[1]);
    const { literals, resources } = parseProps(m[2]);
    const alatUri = (resources['maritim:alatTerkait'] || [])[0] || '';
    const alatId = extractLocalName(alatUri).replace(/^alat_/, '');
    const tingkatUri = (resources['maritim:tingkatAlat'] || [])[0] || '';
    const tingkatKey = extractLocalName(tingkatUri);
    const statusSewa = (literals['maritim:statusSewa'] || [])[0] || '';

    offersByAbout[about] = {
      id: alatId,
      nama: (literals['rdfs:label'] || [])[0] || alatId,
      kategoriAktivitas: (literals['maritim:kategoriAktivitas'] || [])[0] || '',
      tersedia: (literals['maritim:tersedia'] || ['true'])[0] !== 'false',
      dapatDisewa: statusSewa === 'Tersedia Disewa',
      hargaSewa: parseInt((literals['maritim:hargaSewa'] || ['0'])[0], 10) || 0,
      tingkatKeahlian: LEVEL_META[tingkatKey] || labelByResource[tingkatUri] || 'Semua level',
      keterangan: (literals['maritim:keterangan'] || [])[0] || ''
    };
  }

  const kulinersByAbout = {};
  const kulinerRx = /<maritim:KulinerSekitar\s+rdf:about="([^"]+)">([\s\S]*?)<\/maritim:KulinerSekitar>/g;
  while ((m = kulinerRx.exec(xml)) !== null) {
    const about = unescapeXml(m[1]);
    const { literals } = parseProps(m[2]);
    kulinersByAbout[about] = {
      nama: (literals['rdfs:label'] || [])[0] || '',
      kategori: (literals['maritim:kategoriKuliner'] || [])[0] || '',
      menuAndalan: (literals['maritim:menuAndalan'] || [])[0] || '',
      estimasiHarga: (literals['maritim:estimasiHarga'] || [])[0] || '',
      rating: parseFloat((literals['maritim:rating'] || ['0'])[0]) || 0,
      jarakKm: parseFloat((literals['maritim:jarakKm'] || ['0'])[0]) || 0,
      latitude: parseFloat((literals['maritim:latitude'] || ['0'])[0]) || 0,
      longitude: parseFloat((literals['maritim:longitude'] || ['0'])[0]) || 0
    };
  }

  const destinations = [];
  const destRx = /<maritim:DestinasiWisata\s+rdf:about="([^"]+)">([\s\S]*?)<\/maritim:DestinasiWisata>/g;
  while ((m = destRx.exec(xml)) !== null) {
    const { literals, resources } = parseProps(m[2]);
    const getLit = (tag, def = '') => (literals[tag] && literals[tag][0] !== undefined ? literals[tag][0] : def);

    const provUri = (resources['maritim:beradaDiProvinsi'] || [])[0] || '';
    const wilUri = (resources['maritim:beradaDiWilayah'] || [])[0] || '';
    const levelUri = (resources['maritim:cocokUntukTingkat'] || [])[0] || '';
    const rangeTiketUri = (resources['maritim:kategoriHargaTiket'] || [])[0] || '';
    const rangeAktUri = (resources['maritim:kategoriHargaAktivitas'] || [])[0] || '';
    const rangeTotalUri = (resources['maritim:kategoriHargaTotal'] || [])[0] || '';

    const hargaTiketMasuk = parseInt(getLit('maritim:hargaTiketMasuk', '0'), 10) || 0;
    const estimasiTotalPerOrang = parseInt(getLit('maritim:estimasiTotalBiaya', '0'), 10) || 0;
    const hargaAktivitasStr = getLit('maritim:hargaAktivitasMulai', '');
    const hargaAktivitasMulai = hargaAktivitasStr !== '' ? parseInt(hargaAktivitasStr, 10) : null;
    const hargaPaketStr = getLit('maritim:hargaPaketWisata', '');
    const hargaPaketWisata = hargaPaketStr !== '' ? parseInt(hargaPaketStr, 10) : null;
    const biayaAlatMin = parseInt(getLit('maritim:biayaAlatMin', '0'), 10) || 0;

    const rTiket = RANGE_META[extractLocalName(rangeTiketUri)] || getRangeInfo(hargaTiketMasuk);
    const rAkt = hargaAktivitasMulai !== null
      ? (RANGE_META[extractLocalName(rangeAktUri)] || getRangeInfo(hargaAktivitasMulai))
      : { key: null, label: null };
    const rTotal = RANGE_META[extractLocalName(rangeTotalUri)] || getRangeInfo(estimasiTotalPerOrang);
    const rPaket = hargaPaketWisata !== null ? getRangeInfo(hargaPaketWisata) : { key: null };

    const aktivitas = (resources['maritim:memilikiAktivitas'] || []).map(u =>
      labelByResource[u] || extractLocalName(u).replace(/^aktivitas_/, '').replace(/_/g, ' ')
    );
    const fasilitas = (resources['maritim:memilikiFasilitas'] || []).map(u =>
      labelByResource[u] || extractLocalName(u).replace(/^fasilitas_/, '').replace(/_/g, ' ')
    );
    const peralatan = (resources['maritim:memilikiPenawaranAlat'] || [])
      .map(u => offersByAbout[u])
      .filter(Boolean);
    const kuliner = (resources['maritim:memilikiKulinerSekitar'] || [])
      .map(u => kulinersByAbout[u])
      .filter(Boolean);

    const creator = getLit('maritim:fotoAtribusiCreator', '');
    const license = getLit('maritim:fotoAtribusiLicense', '');
    const sourceUrl = getLit('maritim:fotoAtribusiSourceUrl', '');
    const licenseUrl = getLit('maritim:fotoAtribusiLicenseUrl', '');
    const fotoAtribusi = (creator || license || sourceUrl || licenseUrl)
      ? { creator, license, sourceUrl, licenseUrl }
      : undefined;

    const item = {
      id: getLit('maritim:kode'),
      nama: getLit('maritim:namaDestinasi') || getLit('rdfs:label'),
      lokasi: getLit('maritim:lokasiLengkap'),
      kabKota: getLit('maritim:kabKota'),
      provinsi: labelByResource[provUri] || extractLocalName(provUri).replace(/^provinsi_/, '').replace(/_/g, ' '),
      wilayah: labelByResource[wilUri] || extractLocalName(wilUri).replace(/^wilayah_/, '').replace(/_/g, ' '),
      wilayahIdx: parseInt(getLit('maritim:wilayahIdx', '0'), 10) || 0,
      jenisWisata: getLit('maritim:jenisWisata'),
      aktivitasStr: getLit('maritim:aktivitasStr') || aktivitas.join(', '),
      aktivitas,
      atraksi: getLit('maritim:atraksi'),
      fasilitasStr: getLit('maritim:fasilitasStr') || fasilitas.join(', '),
      fasilitas,
      teksTiket: getLit('maritim:teksTiket'),
      teksAlat: getLit('maritim:teksAlat'),
      level: LEVEL_META[extractLocalName(levelUri)] || labelByResource[levelUri] || 'Pemula',
      sumber: getLit('maritim:sumber'),
      hargaTiketMasuk,
      rangeHargaTiket: rTiket.key,
      rangeHargaTiketLabel: rTiket.label,
      hargaAktivitasMulai,
      rangeHargaAktivitas: rAkt.key,
      rangeHargaAktivitasLabel: rAkt.label,
      hargaPaketWisata,
      rangeHargaPaket: rPaket.key,
      biayaAlatMin,
      estimasiTotalPerOrang,
      rangeHargaTotal: rTotal.key,
      rangeHargaTotalLabel: rTotal.label,
      peralatan,
      adaAlatDisewa: peralatan.some(e => e.dapatDisewa),
      foto: getLit('schema:image'),
      latitude: parseFloat(getLit('maritim:latitude', '0')) || 0,
      longitude: parseFloat(getLit('maritim:longitude', '0')) || 0,
      kuliner
    };

    const fotoSumber = getLit('maritim:fotoSumber', '');
    if (fotoSumber) item.fotoSumber = fotoSumber;
    if (fotoAtribusi) item.fotoAtribusi = fotoAtribusi;

    destinations.push(item);
  }

  return destinations;
}

module.exports = { loadDestinationsFromRdf };
