// ==============================================================================
// INDONESIA MARITIME JOURNEY - CLIENT CONTROLLER (CLEAN ENTERPRISE)

// Mesin Pencari Wisata Maritim Semantik & Knowledge Graph W3C
// ==============================================================================

const APP_STATE = {
  currentTab: 'home', // 'home' | 'explorer' | 'map' | 'favorites'
  query: '',
  filters: {
    rangeHarga: '',
    priceType: 'total', // 'total' | 'tiket' | 'aktivitas'
    level: '',
    aktivitas: '',
    alat: '',
    statusSewa: false,
    jenis: '',
    fasilitas: '',
    provinsi: '',
    wilayah: ''
  },
  sortBy: 'rekomendasi', // 'rekomendasi' | 'termurah' | 'termahal' | 'nama'
  currentPage: 1,
  pageSize: 12, // 12 item per slide/halaman (tidak scroll panjang)
  results: [],
  totalResults: 0,
  reasoningSteps: [],
  sparqlQuery: '',
  facets: null,
  activeDestDetail: null,
  allDestinations: [],
  favorites: JSON.parse(localStorage.getItem('imj_fav') || '[]'),
  history: JSON.parse(localStorage.getItem('imj_his') || '[]')
};

// Koleksi Foto Realistis & Akurat Sesuai Karakter Tempat Wisata Bahari Indonesia (100% Foto Pantai & Laut)
const DEST_PHOTO_MAP = [
  // SUMATRA
  { match: /carocok|cingkuak|painan/i, url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80' },
  { match: /pandan|sibolga/i, url: 'https://images.unsplash.com/photo-1519046904884-53103b34b206?auto=format&fit=crop&w=800&q=80' },
  { match: /mentawai|macaronis/i, url: 'https://images.unsplash.com/photo-1502680390469-be75c86b636f?auto=format&fit=crop&w=800&q=80' },
  { match: /lagundri|sorake|nias/i, url: 'https://images.unsplash.com/photo-1502680390469-be75c86b636f?auto=format&fit=crop&w=800&q=80' },
  { match: /mursala/i, url: 'https://images.unsplash.com/photo-1516690561799-46d8f74f9abf?auto=format&fit=crop&w=800&q=80' },
  { match: /pasumpahan|sikuai/i, url: 'https://images.unsplash.com/photo-1505118380757-91f5f5632de0?auto=format&fit=crop&w=800&q=80' },
  { match: /air manis|malin kundang/i, url: 'https://images.unsplash.com/photo-1519046904884-53103b34b206?auto=format&fit=crop&w=800&q=80' },
  { match: /pantai gapang|SMT-02/i, url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/61/Gapang_Beach%2C_Sabang%2C_Aceh.jpg/960px-Gapang_Beach%2C_Sabang%2C_Aceh.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail' },
  { match: /rubiah|iboih|gapang|sumur tiga/i, url: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=800&q=80' },
  { match: /titik nol|sabang/i, url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80' },
  { match: /lampuuk/i, url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80' },
  { match: /pantai pasir putih lhoknga|SMT-47/i, url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cd/Lhoknga_beach%2C_Aceh_20140912_113920.jpg/960px-Lhoknga_beach%2C_Aceh_20140912_113920.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail' },
  { match: /pltd apung/i, url: 'https://images.unsplash.com/photo-1510414842594-a61c69b5ae57?auto=format&fit=crop&w=800&q=80' },
  { match: /pulau banyak/i, url: 'https://images.unsplash.com/photo-1516690561799-46d8f74f9abf?auto=format&fit=crop&w=800&q=80' },
  { match: /pantai cermin|berhala/i, url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80' },
  { match: /lagoi|bintan|trikora/i, url: 'https://images.unsplash.com/photo-1519046904884-53103b34b206?auto=format&fit=crop&w=800&q=80' },
  { match: /anambas|padang melang/i, url: 'https://images.unsplash.com/photo-1516690561799-46d8f74f9abf?auto=format&fit=crop&w=800&q=80' },
  { match: /barelang/i, url: 'https://images.unsplash.com/photo-1730178988919-0d7fe97bc499?auto=format&fit=crop&w=800&q=80' },
  { match: /batam|nongsa/i, url: 'https://images.unsplash.com/photo-1519046904884-53103b34b206?auto=format&fit=crop&w=800&q=80' },
  { match: /penyengat/i, url: 'https://images.unsplash.com/photo-1510414842594-a61c69b5ae57?auto=format&fit=crop&w=800&q=80' },
  { match: /marlborough|benteng/i, url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80' },
  { match: /pantai panjang bengkulu/i, url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80' },
  { match: /tanjung tinggi|belitung|laskar pelangi/i, url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80' },
  { match: /lengkuas|mercusuar/i, url: 'https://images.unsplash.com/photo-1510414842594-a61c69b5ae57?auto=format&fit=crop&w=800&q=80' },
  { match: /parai tenggiri|matras|kepayang|batu berlayar/i, url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80' },
  { match: /pahawang|kelagian|tegal mas/i, url: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=800&q=80' },
  { match: /kiluan|lumba|dolphin/i, url: 'https://images.unsplash.com/photo-1607153333879-c174d265f1d2?auto=format&fit=crop&w=800&q=80' },
  { match: /krakatau|anak krakatau/i, url: 'https://images.unsplash.com/photo-1505118380757-91f5f5632de0?auto=format&fit=crop&w=800&q=80' },
  { match: /tanjung setia/i, url: 'https://images.unsplash.com/photo-1502680390469-be75c86b636f?auto=format&fit=crop&w=800&q=80' },

  // JAWA
  { match: /sawarna|tanjung layar/i, url: 'https://images.unsplash.com/photo-1509233725247-49e657c54213?auto=format&fit=crop&w=800&q=80' },
  { match: /anyer|tanjung lesung/i, url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80' },
  { match: /tidung|jembatan cinta/i, url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80' },
  { match: /pramuka|penyu/i, url: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=800&q=80' },
  { match: /pari|pantai perawan|harapan/i, url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80' },
  { match: /sunda kelapa/i, url: 'https://images.unsplash.com/photo-1510414842594-a61c69b5ae57?auto=format&fit=crop&w=800&q=80' },
  { match: /ancol/i, url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80' },
  { match: /pangandaran|batu karas/i, url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80' },
  { match: /pelabuhan ratu|ujung genteng|santolo/i, url: 'https://images.unsplash.com/photo-1502680390469-be75c86b636f?auto=format&fit=crop&w=800&q=80' },
  { match: /karimunjawa/i, url: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=800&q=80' },
  { match: /parangtritis/i, url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80' },
  { match: /indrayanti|siung|gunungkidul/i, url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80' },
  { match: /papuma/i, url: 'https://images.unsplash.com/photo-1509233725247-49e657c54213?auto=format&fit=crop&w=800&q=80' },
  { match: /pulau merah/i, url: 'https://images.unsplash.com/photo-1502680390469-be75c86b636f?auto=format&fit=crop&w=800&q=80' },
  { match: /tiga warna|teluk hijau/i, url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80' },
  { match: /klayar/i, url: 'https://images.unsplash.com/photo-1509233725247-49e657c54213?auto=format&fit=crop&w=800&q=80' },
  { match: /gili labak|bawean/i, url: 'https://images.unsplash.com/photo-1516690561799-46d8f74f9abf?auto=format&fit=crop&w=800&q=80' },

  // KALIMANTAN
  { match: /derawan|maratua/i, url: 'https://images.unsplash.com/photo-1505118380757-91f5f5632de0?auto=format&fit=crop&w=800&q=80' },
  { match: /kakaban/i, url: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=800&q=80' },
  { match: /sangalaki/i, url: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=800&q=80' },
  { match: /karimata|randayan|temajuk/i, url: 'https://images.unsplash.com/photo-1516690561799-46d8f74f9abf?auto=format&fit=crop&w=800&q=80' },

  // BALI & NUSA TENGGARA
  { match: /kuta|seminyak|legian/i, url: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=800&q=80' },
  { match: /kelingking/i, url: 'https://images.unsplash.com/photo-1510414842594-a61c69b5ae57?auto=format&fit=crop&w=800&q=80' },
  { match: /crystal bay|ceningan|lembongan/i, url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80' },
  { match: /tulamben|liberty/i, url: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=800&q=80' },
  { match: /menjangan|amed/i, url: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=800&q=80' },
  { match: /sanur/i, url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80' },
  { match: /uluwatu/i, url: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=800&q=80' },
  { match: /tanjung benoa/i, url: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=800&q=80' },
  { match: /lovina/i, url: 'https://images.unsplash.com/photo-1607153333879-c174d265f1d2?auto=format&fit=crop&w=800&q=80' },
  { match: /tanah lot/i, url: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=800&q=80' },
  { match: /melasti|pandawa/i, url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80' },
  { match: /padang padang/i, url: 'https://images.unsplash.com/photo-1502680390469-be75c86b636f?auto=format&fit=crop&w=800&q=80' },
  { match: /gili trawangan/i, url: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=800&q=80' },
  { match: /gili meno|gili air|gili nanggu/i, url: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=800&q=80' },
  { match: /mandalika|selong belanak/i, url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80' },
  { match: /pantai mawun|BNT-31/i, url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/dd/Mawun_Beach_1.JPG/960px-Mawun_Beach_1.JPG?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail' },
  { match: /pink beach/i, url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80' },
  { match: /padar/i, url: 'https://images.unsplash.com/photo-1516690561799-46d8f74f9abf?auto=format&fit=crop&w=800&q=80' },
  { match: /komodo|rinca/i, url: 'https://images.unsplash.com/photo-1516690561799-46d8f74f9abf?auto=format&fit=crop&w=800&q=80' },
  { match: /kanawa|kelor|taka makassar/i, url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80' },
  { match: /pantai nemberala|BNT-45/i, url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/39/Road_infrastructures_Oeseli_Beach%2C_Boa%2C_Nemberala_-_panoramio.jpg/960px-Road_infrastructures_Oeseli_Beach%2C_Boa%2C_Nemberala_-_panoramio.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail' },
  { match: /nihiwatu|nemberala/i, url: 'https://images.unsplash.com/photo-1502680390469-be75c86b636f?auto=format&fit=crop&w=800&q=80' },

  // SULAWESI
  { match: /wakatobi|hoga|tomia/i, url: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=800&q=80' },
  { match: /taka bonerate/i, url: 'https://images.unsplash.com/photo-1516690561799-46d8f74f9abf?auto=format&fit=crop&w=800&q=80' },
  { match: /bira|bulukumba/i, url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80' },
  { match: /losari|makassar/i, url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80' },
  { match: /togean|kadidiri/i, url: 'https://images.unsplash.com/photo-1505118380757-91f5f5632de0?auto=format&fit=crop&w=800&q=80' },
  { match: /botubarani|hiu paus/i, url: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=800&q=80' },
  { match: /bunaken|siladen/i, url: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=800&q=80' },
  { match: /lembeh/i, url: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=800&q=80' },

  // MALUKU
  { match: /morotai|dodola/i, url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80' },
  { match: /banda neira/i, url: 'https://images.unsplash.com/photo-1510414842594-a61c69b5ae57?auto=format&fit=crop&w=800&q=80' },
  { match: /pantai ora/i, url: 'https://images.unsplash.com/photo-1505118380757-91f5f5632de0?auto=format&fit=crop&w=800&q=80' },
  { match: /ngurbloat|kei/i, url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80' },

  // PAPUA
  { match: /wayag/i, url: 'https://images.unsplash.com/photo-1516690561799-46d8f74f9abf?auto=format&fit=crop&w=800&q=80' },
  { match: /piaynemo/i, url: 'https://images.unsplash.com/photo-1516690561799-46d8f74f9abf?auto=format&fit=crop&w=800&q=80' },
  { match: /misool/i, url: 'https://images.unsplash.com/photo-1516690561799-46d8f74f9abf?auto=format&fit=crop&w=800&q=80' },
  { match: /raja ampat|kri|arborek/i, url: 'https://images.unsplash.com/photo-1516690561799-46d8f74f9abf?auto=format&fit=crop&w=800&q=80' },
  { match: /cenderawasih|kwatisore/i, url: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=800&q=80' }
];

function getPhotoForDestination(dest) {
  for (const item of DEST_PHOTO_MAP) {
    if (item.match.test(dest.nama) || item.match.test(dest.lokasi) || (dest.id && item.match.test(dest.id))) {
      return item.url;
    }
  }
  if (dest.aktivitas && dest.aktivitas.includes('Surfing')) {
    return 'https://images.unsplash.com/photo-1502680390469-be75c86b636f?auto=format&fit=crop&w=800&q=80';
  }
  if (dest.aktivitas && dest.aktivitas.includes('Diving')) {
    return 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=800&q=80';
  }
  if (dest.aktivitas && dest.aktivitas.includes('Snorkeling')) {
    return 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=800&q=80';
  }
  if (dest.aktivitas && (dest.aktivitas.includes('Satwa Laut') || dest.aktivitas.includes('Penyu') || dest.aktivitas.includes('Lumba-lumba'))) {
    return 'https://images.unsplash.com/photo-1607153333879-c174d265f1d2?auto=format&fit=crop&w=800&q=80';
  }
  if (dest.jenisWisata && (dest.jenisWisata.includes('Sejarah') || dest.jenisWisata.includes('Budaya'))) {
    return 'https://images.unsplash.com/photo-1510414842594-a61c69b5ae57?auto=format&fit=crop&w=800&q=80';
  }
  if (dest.jenisWisata && (dest.jenisWisata.includes('Pulau') || dest.jenisWisata.includes('Karst') || dest.jenisWisata.includes('Laguna'))) {
    return 'https://images.unsplash.com/photo-1516690561799-46d8f74f9abf?auto=format&fit=crop&w=800&q=80';
  }
  return 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80';
}

const formatRupiah = (num) => {
  if (num === null || num === undefined) return '-';
  if (num === 0) return 'Gratis';
  return 'Rp' + Number(num).toLocaleString('id-ID');
};

function getAffordabilityCategory(amount) {
  if (amount === null || amount === undefined || amount === '') {
    return { key: 'unknown', label: 'Belum ada data' };
  }
  const cost = Number(amount);
  if (!Number.isFinite(cost) || cost < 0) return { key: 'unknown', label: 'Belum ada data' };
  if (cost === 0) return { key: 'gratis', label: 'Gratis' };
  if (cost < 100000) return { key: 'murah', label: 'Murah' };
  if (cost <= 250000) return { key: 'terjangkau', label: 'Terjangkau' };
  if (cost <= 500000) return { key: 'standar', label: 'Standar' };
  if (cost <= 1000000) return { key: 'mahal', label: 'Mahal' };
  return { key: 'premium', label: 'Premium' };
}

const escapeHtml = (str) => {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
};

function renderPhotoAttribution(dest) {
  const attribution = dest && dest.fotoAtribusi;
  if (!attribution || !attribution.creator || !attribution.license || !attribution.sourceUrl || !attribution.licenseUrl) {
    return '';
  }

  return `
    <span class="photo-attribution">
      <a href="${escapeHtml(attribution.sourceUrl)}" target="_blank" rel="noopener noreferrer">Foto: ${escapeHtml(attribution.creator)}</a>
      <span aria-hidden="true">·</span>
      <a href="${escapeHtml(attribution.licenseUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(attribution.license)}</a>
    </span>
  `;
}

// ==============================================================================
// INITIALIZATION
// ==============================================================================
document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  initThemeToggle();
  initSearchForms();
  initFacetedFilterEvents();
  initSortingEvents();
  initModalEvents();
  updateFavoriteBadge();
  loadFacets();
  loadPopularSearches();
  loadQuickRecommendations();
  loadAllDestinations().then(() => {
    initHeroShowcase();
    initNearbyRecommendations();
    renderIndonesiaMapView();
    renderFavoritesView();
  });
  executeSearch();
});

let heroShowcaseIndex = 0;
let heroShowcaseTimer = null;

function initHeroShowcase() {
  const allDests = APP_STATE.allDestinations || [];
  if (allDests.length === 0) return;

  const featuredIds = ['PPA-01', 'SLW-21', 'BNT-03', 'KLM-09', 'MLK-05'];
  const featured = featuredIds
    .map(id => allDests.find(d => d.id === id))
    .filter(Boolean);

  if (featured.length < 5) {
    for (const d of allDests) {
      if (featured.length >= 5) break;
      if (!featured.some(f => f.id === d.id)) featured.push(d);
    }
  }

  const tabsEl = document.getElementById('hero-sc-tabs');
  const prevBtn = document.getElementById('hero-sc-prev');
  const nextBtn = document.getElementById('hero-sc-next');
  const bgEl = document.getElementById('hero-showcase-bg');

  const renderSlide = (idx) => {
    heroShowcaseIndex = (idx + featured.length) % featured.length;
    const d = featured[heroShowcaseIndex];
    const photoUrl = d.foto || getPhotoForDestination(d);

    if (bgEl) {
      bgEl.style.backgroundImage = `linear-gradient(to right, var(--ocean-abyss) 0%, rgba(7, 21, 38, 0.92) 38%, rgba(7, 21, 38, 0.68) 72%, rgba(7, 21, 38, 0.78) 100%), linear-gradient(to bottom, rgba(7, 21, 38, 0.15) 60%, var(--ocean-abyss) 100%), url('${photoUrl}')`;
      bgEl.style.backgroundSize = 'cover';
      bgEl.style.backgroundPosition = 'center';
    }

    const catsEl = document.getElementById('hero-sc-cats');
    const regEl = document.getElementById('hero-sc-region');
    const titleEl = document.getElementById('hero-sc-title');
    const descEl = document.getElementById('hero-sc-desc');
    const imgEl = document.getElementById('hero-sc-img');
    const lvlEl = document.getElementById('hero-sc-level-badge');
    const eyeEl = document.getElementById('hero-sc-eyebrow');
    const cardTitleEl = document.getElementById('hero-sc-card-title');
    const metaEl = document.getElementById('hero-sc-meta');
    const chipEl = document.getElementById('hero-sc-chip');
    const detailBtn = document.getElementById('hero-sc-detail-btn');
    const mediaTrigger = document.getElementById('hero-sc-media-trigger');
    const mapBtn = document.getElementById('hero-sc-map-btn');

    if (catsEl) catsEl.textContent = (d.aktivitas && d.aktivitas.length ? d.aktivitas.slice(0, 3).join(' / ') : d.jenisWisata || 'WISATA BAHARI').toUpperCase();
    if (regEl) regEl.textContent = (d.provinsi || d.wilayah || 'NUSANTARA').toUpperCase();
    if (titleEl) titleEl.textContent = d.nama;
    if (descEl) {
      const snippet = d.atraksi ? `${d.atraksi}. ` : '';
      descEl.textContent = `${snippet}Berlokasi di ${d.lokasi} (${d.wilayah}). Cocok untuk tingkat ${d.level} dengan estimasi biaya ${formatRupiah(d.estimasiTotalPerOrang)} per orang.`;
    }
    if (imgEl) {
      imgEl.src = photoUrl;
      imgEl.alt = d.nama;
    }
    if (lvlEl) lvlEl.textContent = `★ ${d.level || 'Pemula'}`;
    if (eyeEl) eyeEl.textContent = `${(d.wilayah || '').toUpperCase()} · ${(d.provinsi || '').toUpperCase()}`;
    if (cardTitleEl) cardTitleEl.textContent = d.nama;
    if (metaEl) metaEl.textContent = `${formatRupiah(d.estimasiTotalPerOrang)} · ${(d.aktivitas && d.aktivitas[0]) || 'Bahari'}`;
    if (chipEl) chipEl.textContent = d.jenisWisata || 'Wisata Maritim';

    const openDetail = () => openDestinationModal(d.id);
    if (detailBtn) detailBtn.onclick = openDetail;
    if (mediaTrigger) mediaTrigger.onclick = openDetail;
    if (mapBtn) {
      mapBtn.onclick = () => {
        switchTab('map');
        setTimeout(() => {
          if (indonesiaMapInstance && d.latitude && d.longitude) {
            indonesiaMapInstance.flyTo([d.latitude, d.longitude], 11, { duration: 1.2 });
          }
        }, 400);
      };
    }

    if (tabsEl) {
      tabsEl.innerHTML = featured.map((item, i) => {
        const num = String(i + 1).padStart(2, '0');
        const shortName = item.nama.replace(/^(Pantai|Pulau|Taman Nasional)\s+/i, '').split(/[(,]/)[0].trim();
        return `<button type="button" class="hero-sc-tab ${i === heroShowcaseIndex ? 'active' : ''}" data-slide="${i}">${num} ${escapeHtml(shortName)}</button>`;
      }).join('');

      tabsEl.querySelectorAll('.hero-sc-tab').forEach(btn => {
        btn.addEventListener('click', () => {
          renderSlide(Number(btn.dataset.slide));
          resetAutoRotate();
        });
      });
    }
  };

  const resetAutoRotate = () => {
    if (heroShowcaseTimer) clearInterval(heroShowcaseTimer);
    heroShowcaseTimer = setInterval(() => renderSlide(heroShowcaseIndex + 1), 7000);
  };

  if (prevBtn) prevBtn.addEventListener('click', () => { renderSlide(heroShowcaseIndex - 1); resetAutoRotate(); });
  if (nextBtn) nextBtn.addEventListener('click', () => { renderSlide(heroShowcaseIndex + 1); resetAutoRotate(); });

  renderSlide(0);
  resetAutoRotate();
}

function initThemeToggle() {
  const savedTheme = localStorage.getItem('imj_theme') ||
    (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');

  applyTheme(savedTheme);

  const themeBtn = document.getElementById('btn-theme-toggle');
  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      toggleTheme();
    });
  }
}

function toggleTheme() {
  const currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
  const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
  applyTheme(newTheme);
  try {
    localStorage.setItem('imj_theme', newTheme);
  } catch (e) {
    console.warn('Gagal menyimpan tema ke localStorage:', e);
  }
}
window.toggleTheme = toggleTheme;

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  const themeBtn = document.getElementById('btn-theme-toggle');
  if (themeBtn) {
    const isDark = theme === 'dark';
    themeBtn.innerHTML = isDark
      ? '<svg class="svg-icon"><use href="#icon-sun"/></svg>'
      : '<svg class="svg-icon"><use href="#icon-moon"/></svg>';
    themeBtn.title = isDark ? 'Beralih ke Mode Terang' : 'Beralih ke Mode Gelap';
    themeBtn.setAttribute('aria-label', themeBtn.title);
  }
}

function initNavigation() {
  const allNavBtns = document.querySelectorAll('.nav-link-btn[data-tab], .bottom-bar-btn[data-tab]');
  allNavBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      switchTab(btn.dataset.tab);
    });
  });

  initScrollSpy();
}

let isManualScroll = false;
function switchTab(tabName) {
  APP_STATE.currentTab = tabName;
  document.querySelectorAll('.nav-link-btn[data-tab]').forEach(b => {
    b.classList.toggle('active', b.dataset.tab === tabName);
  });
  document.querySelectorAll('.bottom-bar-btn[data-tab]').forEach(b => {
    b.classList.toggle('active', b.dataset.tab === tabName);
  });

  const targetEl = document.getElementById(`view-${tabName}`);
  if (targetEl) {
    isManualScroll = true;
    const navOffset = 74;
    const elementPos = targetEl.getBoundingClientRect().top + window.pageYOffset;
    const offsetPos = Math.max(0, elementPos - navOffset);
    window.scrollTo({
      top: offsetPos,
      behavior: 'smooth'
    });
    setTimeout(() => {
      isManualScroll = false;
    }, 850);
  }

  if (tabName === 'favorites') renderFavoritesView();
  if (tabName === 'map') {
    renderIndonesiaMapView();
    setTimeout(() => {
      if (indonesiaMapInstance) indonesiaMapInstance.invalidateSize();
    }, 350);
  }
}

function initScrollSpy() {
  const sectionIds = ['home', 'explorer', 'map', 'favorites'];
  const sections = sectionIds
    .map(name => document.getElementById(`view-${name}`))
    .filter(Boolean);

  if ('IntersectionObserver' in window && sections.length > 0) {
    const observer = new IntersectionObserver((entries) => {
      if (isManualScroll) return;
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const tabName = entry.target.id.replace('view-', '');
          APP_STATE.currentTab = tabName;
          document.querySelectorAll('.nav-link-btn[data-tab]').forEach(b => {
            b.classList.toggle('active', b.dataset.tab === tabName);
          });
          document.querySelectorAll('.bottom-bar-btn[data-tab]').forEach(b => {
            b.classList.toggle('active', b.dataset.tab === tabName);
          });
          if (tabName === 'map' && indonesiaMapInstance) {
            indonesiaMapInstance.invalidateSize();
          }
        }
      });
    }, {
      rootMargin: '-25% 0px -55% 0px',
      threshold: 0.05
    });

    sections.forEach(sec => observer.observe(sec));
  }
}

// Quick Category Filtering from Category Cards
window.filterByCategory = function (categoryKeyword) {
  APP_STATE.filters.jenis = categoryKeyword;
  APP_STATE.currentPage = 1;
  const sel = document.getElementById('filter-jenis');
  if (sel) sel.value = categoryKeyword;
  switchTab('explorer');
  executeSearch();
};

// Quick Region Filtering from Region Cards & Pills
window.filterByRegion = function (regionName) {
  APP_STATE.filters.wilayah = regionName;
  APP_STATE.filters.provinsi = '';
  APP_STATE.currentPage = 1;
  const provSel = document.getElementById('filter-provinsi');
  if (provSel) provSel.value = '';

  document.querySelectorAll('#explorer-wilayah-pills .filter-pill-opt').forEach(btn => {
    const isMatch = (btn.dataset.wil === regionName && !btn.dataset.prov);
    btn.classList.toggle('active', isMatch);
    if (isMatch) {
      const islandActiveCount = document.getElementById('island-active-count');
      if (islandActiveCount) {
        const name = btn.querySelector('.island-pill-name')?.textContent || regionName;
        const count = btn.querySelector('.island-pill-count')?.textContent || '';
        islandActiveCount.textContent = `${name} (${count})`;
      }
      btn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  });
  switchTab('explorer');
  executeSearch();
};

// DAFTAR PENCARIAN PALING SERING DICARI & REKOMENDASI PENCARIAN
let LIVE_SEARCH_STATS = null;

const POPULAR_SEARCH_PRESETS = [
  {
    query: "snorkeling pemula budget 250rb ada alat",
    title: "Snorkeling Pemula ≤ 250rb (Sewa Alat)",
    category: "Paling Populer",
    icon: "",
    sub: "Inferensi otomatis tingkat pemula, filter budget, dan kelengkapan alat"
  },
  {
    query: "snorkeling di Bali",
    title: "Snorkeling di Bali",
    category: "Paling Populer",
    icon: "",
    sub: "Spot snorkeling & pantai populer di perairan Bali"
  },
  {
    query: "wisata murah di Jawa",
    title: "Wisata Maritim Murah di Jawa",
    category: "Paling Populer",
    icon: "",
    sub: "Destinasi bahari hemat di bawah 100rb di wilayah Jawa"
  },
  {
    query: "Raja Ampat",
    title: "Pulau Eksotis Raja Ampat",
    category: "Paling Populer",
    icon: "",
    sub: "Gugusan pulau karst, laguna & perairan jernih Papua"
  },
  {
    query: "surfing pemula sewa papan selancar",
    title: "Surfing Pemula + Sewa Papan",
    category: "Paling Populer",
    icon: "",
    sub: "Ombak ramah pemula dan penyewaan papan surfing"
  },
  {
    query: "spot diving mahir sewa bcd dan tabung scuba",
    title: "Diving Mahir + Sewa BCD & Tabung Scuba",
    category: "Paling Populer",
    icon: "",
    sub: "Spot laut dalam dengan sertifikasi & peralatan lengkap"
  },
  {
    query: "Labuan Bajo",
    title: "Labuan Bajo & Sekitarnya",
    category: "Rekomendasi",
    icon: "",
    sub: "Gerbang wisata maritim ikonik Nusa Tenggara Timur"
  },
  {
    query: "Bunaken",
    title: "Taman Laut Bunaken",
    category: "Rekomendasi",
    icon: "",
    sub: "Taman laut legendaris dengan keanekaragaman biota laut"
  },
  {
    query: "Ngurtafur",
    title: "Pantai Pasir Timbul Ngurtafur",
    category: "Hidden Gem",
    icon: "",
    sub: "Hamparan pasir putih memanjang 2 km membelah lautan"
  },
  {
    query: "destinasi wisata gratis di Maluku",
    title: "Wisata Bahari Gratis di Maluku",
    category: "Budget Hemat",
    icon: "",
    sub: "Tiket masuk Rp0 tanpa biaya retribusi"
  }
];

async function loadPopularSearches() {
  try {
    const res = await fetch(`/api/search-stats?limit=6&_v=${Date.now()}`);
    const ct = (res.headers.get('content-type') || '').toLowerCase();
    if (!res.ok || !ct.includes('application/json')) {
      throw new Error('Endpoint /api/search-stats belum mengembalikan JSON');
    }
    const stats = await res.json();
    LIVE_SEARCH_STATS = stats;
    renderPopularSearches(stats);
  } catch (err) {
    console.warn('Gagal memuat statistik pencarian populer, memakai data lokal:', err.message);
    if (!LIVE_SEARCH_STATS) {
      const seedCounts = [18, 15, 13, 11, 9, 7];
      const total = seedCounts.reduce((a, b) => a + b, 0);
      const items = POPULAR_SEARCH_PRESETS.slice(0, 6).map((p, idx) => ({
        rank: idx + 1,
        key: p.query.toLowerCase(),
        query: p.query,
        label: p.title,
        count: seedCounts[idx] || 5,
        percentage: Math.round(((seedCounts[idx] || 5) / total) * 1000) / 10
      }));
      LIVE_SEARCH_STATS = {
        totalSearches: total,
        uniqueQueries: items.length,
        topSearches: items,
        distribution: items
      };
    }
    renderPopularSearches(LIVE_SEARCH_STATS);
  }
}

function renderPopularSearches(stats) {
  if (!stats) return;
  const listEl = document.getElementById('popular-searches-list');
  const distBarsEl = document.getElementById('search-dist-bars');
  const distTotalEl = document.getElementById('search-dist-total');

  const topItems = Array.isArray(stats.topSearches) ? stats.topSearches : [];
  if (listEl && topItems.length > 0) {
    listEl.innerHTML = topItems.map((item) => `
      <button type="button" class="trending-tag popular-badge" data-q="${escapeHtml(item.query)}" title="${escapeHtml(item.query)} (${item.count}x dicari · ${item.percentage}%)">
        <span class="popular-tag-label">${escapeHtml(item.label || item.query)}</span>
        <span class="popular-count-pill">${item.count}x</span>
      </button>
    `).join('');

    listEl.querySelectorAll('.trending-tag[data-q]').forEach((tag) => {
      tag.addEventListener('click', () => {
        applySearchQuery(tag.dataset.q);
      });
    });
  }

  if (distTotalEl) {
    distTotalEl.textContent = `${Number(stats.totalSearches || 0).toLocaleString('id-ID')} total pencarian · ${stats.uniqueQueries || 0} kata kunci`;
  }

  const distItems = Array.isArray(stats.distribution) ? stats.distribution.slice(0, 8) : [];
  if (distBarsEl) {
    if (distItems.length === 0) {
      distBarsEl.innerHTML = '<div class="search-dist-empty">Belum ada data pencarian tercatat.</div>';
    } else {
      const maxCount = Math.max(...distItems.map((i) => Number(i.count || 0)), 1);
      distBarsEl.innerHTML = distItems.map((item) => {
        const barWidth = Math.max(8, Math.round((Number(item.count || 0) / maxCount) * 100));
        return `
          <button type="button" class="search-dist-row" data-q="${escapeHtml(item.query)}" title="Cari: ${escapeHtml(item.query)}">
            <div class="search-dist-row-top">
              <span class="search-dist-rank">#${item.rank}</span>
              <span class="search-dist-query">${escapeHtml(item.label || item.query)}</span>
              <span class="search-dist-meta">${item.count}x (${item.percentage}%)</span>
            </div>
            <div class="search-dist-track">
              <div class="search-dist-fill" style="width:${barWidth}%"></div>
            </div>
          </button>
        `;
      }).join('');

      distBarsEl.querySelectorAll('.search-dist-row[data-q]').forEach((row) => {
        row.addEventListener('click', () => {
          applySearchQuery(row.dataset.q);
        });
      });
    }
  }
}

const CLIENT_QUICK_REC_POOL = [
  { query: 'destinasi wisata gratis di Maluku', label: 'Wisata Gratis Maluku', category: 'Gratis', fallbackCount: 2 },
  { query: 'snorkeling di Sulawesi', label: 'Snorkeling Sulawesi', category: 'Aktivitas', fallbackCount: 32 },
  { query: 'diving di Papua', label: 'Diving Papua', category: 'Aktivitas', fallbackCount: 7 },
  { query: 'surfing di Bali', label: 'Surfing Bali', category: 'Aktivitas', fallbackCount: 15 },
  { query: 'wisata murah di Sumatra', label: 'Wisata Murah Sumatra', category: 'Budget Hemat', fallbackCount: 40 },
  { query: 'wisata murah di Kalimantan', label: 'Wisata Murah Kalimantan', category: 'Budget Hemat', fallbackCount: 26 },
  { query: 'snorkeling pemula di Jawa', label: 'Snorkeling Pemula Jawa', category: 'Pemula', fallbackCount: 14 },
  { query: 'diving di Sulawesi', label: 'Diving Sulawesi', category: 'Aktivitas', fallbackCount: 13 },
  { query: 'Labuan Bajo', label: 'Labuan Bajo', category: 'Ikonik', fallbackCount: 1 },
  { query: 'Bunaken', label: 'Taman Laut Bunaken', category: 'Ikonik', fallbackCount: 2 },
  { query: 'Ngurtafur', label: 'Pasir Timbul Ngurtafur', category: 'Hidden Gem', fallbackCount: 1 },
  { query: 'Wakatobi', label: 'Taman Nasional Wakatobi', category: 'Ikonik', fallbackCount: 3 },
  { query: 'Derawan', label: 'Kepulauan Derawan', category: 'Hidden Gem', fallbackCount: 1 },
  { query: 'Karimunjawa', label: 'Karimunjawa', category: 'Ikonik', fallbackCount: 1 },
  { query: 'Banda Neira', label: 'Banda Neira Maluku', category: 'Hidden Gem', fallbackCount: 1 },
  { query: 'Togean', label: 'Kepulauan Togean', category: 'Hidden Gem', fallbackCount: 3 }
];

async function buildClientQuickRecFallback(shuffle = false) {
  let allDests = APP_STATE.allDestinations || [];
  if (allDests.length === 0) {
    try { allDests = await loadAllDestinations(); } catch (_) { allDests = []; }
  }

  let pool = CLIENT_QUICK_REC_POOL.map((item) => ({
    query: item.query,
    label: item.label,
    category: item.category,
    resultCount: item.fallbackCount
  }));

  if (shuffle) {
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
  }

  const wilayahMap = {};
  allDests.forEach((d) => {
    const w = d.wilayah || 'Lainnya';
    wilayahMap[w] = (wilayahMap[w] || 0) + 1;
  });

  const totalDest = allDests.length || 1;
  const distribution = Object.entries(wilayahMap)
    .sort((a, b) => b[1] - a[1])
    .map(([wilayah, count], idx) => ({
      rank: idx + 1,
      label: wilayah,
      query: wilayah,
      count,
      percentage: Math.round((count / totalDest) * 1000) / 10
    }));

  return {
    totalDestinations: allDests.length,
    totalPool: pool.length,
    items: pool.slice(0, 5),
    distribution
  };
}

async function loadQuickRecommendations({ shuffle = false } = {}) {
  try {
    const shuffleParam = shuffle ? '&shuffle=1' : '';
    const res = await fetch(`/api/recommendations/quick?limit=5${shuffleParam}&_v=${Date.now()}`);
    const ct = (res.headers.get('content-type') || '').toLowerCase();
    if (!res.ok || !ct.includes('application/json')) {
      throw new Error('Endpoint /api/recommendations/quick belum mengembalikan JSON');
    }
    const data = await res.json();
    renderQuickRecommendations(data);
  } catch (err) {
    console.warn('Memakai fallback lokal untuk rekomendasi cepat:', err.message);
    const fallbackData = await buildClientQuickRecFallback(shuffle);
    renderQuickRecommendations(fallbackData);
  }
}

function renderQuickRecommendations(data) {
  if (!data) return;
  const listEl = document.getElementById('quick-recommendations-list');
  const distBarsEl = document.getElementById('quick-dist-bars');
  const distTotalEl = document.getElementById('quick-dist-total');

  const items = Array.isArray(data.items) ? data.items : [];
  if (listEl && items.length > 0) {
    listEl.innerHTML = items.map((item) => `
      <button type="button" class="trending-tag quick-rec-tag" data-q="${escapeHtml(item.query)}" title="${escapeHtml(item.query)} · ${item.resultCount} destinasi (${escapeHtml(item.category)})">
        <span class="popular-tag-label">${escapeHtml(item.label || item.query)}</span>
        <span class="quick-count-pill">${item.resultCount}</span>
      </button>
    `).join('');

    listEl.querySelectorAll('.trending-tag[data-q]').forEach((tag) => {
      tag.addEventListener('click', () => {
        applySearchQuery(tag.dataset.q);
      });
    });
  }

  if (distTotalEl) {
    distTotalEl.textContent = `${Number(data.totalDestinations || 0).toLocaleString('id-ID')} destinasi · ${(data.distribution || []).length} wilayah`;
  }

  const distItems = Array.isArray(data.distribution) ? data.distribution : [];
  if (distBarsEl) {
    if (distItems.length === 0) {
      distBarsEl.innerHTML = '<div class="search-dist-empty">Belum ada data distribusi wilayah.</div>';
    } else {
      const maxCount = Math.max(...distItems.map((i) => Number(i.count || 0)), 1);
      distBarsEl.innerHTML = distItems.map((item) => {
        const barWidth = Math.max(8, Math.round((Number(item.count || 0) / maxCount) * 100));
        return `
          <button type="button" class="search-dist-row quick-dist-row" data-q="${escapeHtml(item.query)}" title="Jelajahi destinasi di ${escapeHtml(item.label)}">
            <div class="search-dist-row-top">
              <span class="search-dist-rank quick-dist-rank">#${item.rank}</span>
              <span class="search-dist-query">${escapeHtml(item.label)}</span>
              <span class="search-dist-meta">${item.count} spot (${item.percentage}%)</span>
            </div>
            <div class="search-dist-track">
              <div class="search-dist-fill quick-dist-fill" style="width:${barWidth}%"></div>
            </div>
          </button>
        `;
      }).join('');

      distBarsEl.querySelectorAll('.search-dist-row[data-q]').forEach((row) => {
        row.addEventListener('click', () => {
          applySearchQuery(row.dataset.q);
        });
      });
    }
  }
}

function parsePriceFilterClient(rawText) {
  let txt = (rawText || '').trim();
  if (!txt) return null;
  const parseMoney = (numStr, unit) => {
    if (!numStr) return null;
    let cleaned = String(numStr).trim();
    const u = (unit || '').toLowerCase();
    if (u) cleaned = cleaned.replace(',', '.');
    else cleaned = cleaned.replace(/[.,]/g, '');
    const n = parseFloat(cleaned);
    if (Number.isNaN(n)) return null;
    if (u === 'rb' || u === 'ribu' || u === 'k') return Math.round(n * 1000);
    if (u === 'jt' || u === 'juta') return Math.round(n * 1000000);
    return Math.round(n);
  };

  let constraint = null;
  const rangeRx = /(?:antara|dari)?\s*(?:rp\.?\s*)?(\d[\d.,]*)\s*(rb|ribu|k|jt|juta)?\s*(?:-|–|—|sampai|s\/d|hingga|sd|to)\s*(?:rp\.?\s*)?(\d[\d.,]*)\s*(rb|ribu|k|jt|juta)?/i;
  const gteRx = /(?:>=|≥|minimal|min|paling sedikit|setidaknya)\s*(?:rp\.?\s*)?(\d[\d.,]*)\s*(rb|ribu|k|jt|juta)?/i;
  const gtRx = /(?:>|lebih dari|di ?atas|above|over)\s*(?:rp\.?\s*)?(\d[\d.,]*)\s*(rb|ribu|k|jt|juta)?/i;
  const lteRx = /(?:<=|≤|budget|bujet|biaya|maksimal|maks|max)\s*(?:rp\.?\s*)?(\d[\d.,]*)\s*(rb|ribu|k|jt|juta)?/i;
  const ltRx = /(?:<|kurang dari|di ?bawah|under|below)\s*(?:rp\.?\s*)?(\d[\d.,]*)\s*(rb|ribu|k|jt|juta)?/i;
  const eqRx = /(?:=|==|pas|tepat|seharga)\s*(?:rp\.?\s*)?(\d[\d.,]*)\s*(rb|ribu|k|jt|juta)?|(?:harga\s*)?(?:rp\.?\s*)?(\d[\d.,]*)\s*(rb|ribu|k|jt|juta)\b|(?:harga|rp\.?)\s*(\d[\d.,]{4,})\b|\b(\d{4,})\b/i;

  let m;
  if ((m = txt.match(rangeRx)) && (m[2] || m[4] || m[1].length >= 4)) {
    const a = parseMoney(m[1], m[2] || m[4]);
    const b = parseMoney(m[3], m[4] || m[2]);
    if (a !== null && b !== null) {
      constraint = { op: 'between', min: Math.min(a, b), max: Math.max(a, b) };
      txt = txt.replace(m[0], ' ');
    }
  } else if ((m = txt.match(gteRx))) {
    const v = parseMoney(m[1], m[2]);
    if (v !== null) { constraint = { op: 'gte', value: v }; txt = txt.replace(m[0], ' '); }
  } else if ((m = txt.match(gtRx))) {
    const v = parseMoney(m[1], m[2]);
    if (v !== null) { constraint = { op: 'gt', value: v }; txt = txt.replace(m[0], ' '); }
  } else if ((m = txt.match(lteRx))) {
    const v = parseMoney(m[1], m[2]);
    if (v !== null) { constraint = { op: 'lte', value: v }; txt = txt.replace(m[0], ' '); }
  } else if ((m = txt.match(ltRx))) {
    const v = parseMoney(m[1], m[2]);
    if (v !== null) { constraint = { op: 'lt', value: v }; txt = txt.replace(m[0], ' '); }
  } else if ((m = txt.match(eqRx))) {
    const v = parseMoney(m[1] || m[3] || m[5] || m[6], m[2] || m[4] || null);
    if (v !== null) { constraint = { op: 'eq', value: v }; txt = txt.replace(m[0], ' '); }
  } else if (/\bgratis\b|\btanpa biaya\b/i.test(txt)) {
    constraint = { op: 'eq', value: 0 };
    txt = txt.replace(/\bgratis\b|\btanpa biaya\b/ig, ' ');
  }

  const catMap = [
    { rx: /\b(?:murah|hemat|ekonomis|ramah di kantong|ramah kantong|budget friendly|low budget)\b/i, range: 'di-bawah-100k' },
    { rx: /\b(?:terjangkau|affordable)\b/i, range: '100k-250k' },
    { rx: /\b(?:standar|standard|mid[- ]range)\b/i, range: '250k-500k' },
    { rx: /\b(?:sangat mahal|premium|mewah|luxury|high[- ]end)\b/i, range: 'di-atas-1jt' },
    { rx: /\b(?:mahal|expensive)\b/i, range: '500k-1jt' }
  ];
  const cat = catMap.find(c => c.rx.test(txt));
  if (cat) txt = txt.replace(new RegExp(cat.rx.source, 'ig'), ' ');

  if (!constraint && !cat) return null;
  return { constraint, range: cat ? cat.range : null, rest: txt.trim().toLowerCase() };
}

function matchesPriceFilterClient(d, priceFilter, priceType = 'total') {
  const total = Number(d.estimasiTotalPerOrang);
  const tiket = Number(d.hargaTiketMasuk);
  const akt = Number(d.hargaAktivitasMulai);
  const targetVal = priceType === 'tiket' ? tiket : total;

  if (priceFilter.range && d.rangeHargaTotal !== priceFilter.range) return false;
  if (priceFilter.constraint) {
    const pc = priceFilter.constraint;
    if (pc.op === 'gt' && !(targetVal > pc.value)) return false;
    if (pc.op === 'gte' && !(targetVal >= pc.value)) return false;
    if (pc.op === 'lt' && !(targetVal < pc.value)) return false;
    if (pc.op === 'lte' && !(targetVal <= pc.value)) return false;
    if (pc.op === 'between' && !(targetVal >= pc.min && targetVal <= pc.max)) return false;
    if (pc.op === 'eq' && !(targetVal === pc.value)) return false;
  }
  if (priceFilter.rest && priceFilter.rest.length >= 2) {
    const clientStopWords = new Set([
      'untuk', 'dengan', 'dan', 'di', 'yang', 'ke', 'dari', 'tersedia', 'wisata', 'tempat',
      'cari', 'saya', 'mau', 'ada', 'atau', 'dgn', 'buat', 'yg', 'lokasi', 'destinasi',
      'rekomendasi', 'tolong', 'carikan', 'butuh', 'ingin', 'dong', 'apakah', 'spot',
      'menyediakan', 'harga', 'biaya', 'range', 'kategori', 'budget', 'bujet', 'alat', 'sewa'
    ]);
    const blob = `${d.id} ${d.nama} ${d.lokasi} ${d.provinsi} ${d.wilayah} ${d.level || ''} ${d.jenisWisata || ''} ${(d.aktivitas || []).join(' ')} ${(d.kuliner || []).map(c => `${c.nama} ${c.menuAndalan}`).join(' ')} ${(d.peralatan || []).map(e => e.nama).join(' ')} ${(d.fasilitas || []).join(' ')}`.toLowerCase();
    const tokens = priceFilter.rest
      .split(/\s+/)
      .filter(t => t.length >= 2 && !clientStopWords.has(t));
    if (tokens.length > 0 && !tokens.every(t => blob.includes(t))) return false;
  }
  return true;
}

function setupSearchAutocomplete(inputId, dropdownId) {
  const inputEl = document.getElementById(inputId);
  const dropEl = document.getElementById(dropdownId);
  if (!inputEl || !dropEl) return;

  const showSuggestions = async (val) => {
    const q = (val || '').trim();
    let matches = [];

    if (!q) {
      // Saat kosong / klik input, tampilkan pencarian paling sering dicari secara live
      if (LIVE_SEARCH_STATS && Array.isArray(LIVE_SEARCH_STATS.topSearches) && LIVE_SEARCH_STATS.topSearches.length > 0) {
        matches = LIVE_SEARCH_STATS.topSearches.slice(0, 7).map((item) => ({
          query: item.query,
          title: item.label || item.query,
          category: `${item.count}x (${item.percentage}%)`,
          icon: "",
          sub: `Peringkat #${item.rank} paling sering dicari · Klik untuk langsung mencari`
        }));
      } else {
        matches = POPULAR_SEARCH_PRESETS.slice(0, 7);
      }
    } else {
      let allDests = APP_STATE.allDestinations || [];
      if (allDests.length === 0) allDests = await loadAllDestinations();
      if (inputEl.value.trim() !== q) return;

      const normalizedQuery = normalizeNameToken(q);

      // 1. Cari dari daftar populer
      const fromPresets = POPULAR_SEARCH_PRESETS.filter(p =>
        normalizeNameToken(p.query).includes(normalizedQuery) ||
        normalizeNameToken(p.title).includes(normalizedQuery) ||
        normalizeNameToken(p.sub).includes(normalizedQuery)
      );

      // 2. Cari dari destinasi spesifik dengan smart matching (substring nama, leetspeak, & typo tolerance)
      const normQ = q
        .replace(/3/g, 'e').replace(/4|@/g, 'a').replace(/1|!|\|/g, 'i')
        .replace(/0/g, 'o').replace(/5|\$/g, 's').replace(/6|9/g, 'g')
        .replace(/8/g, 'b').replace(/7/g, 't').replace(/2/g, 'z')
        .replace(/([a-z])\1{2,}/g, '$1');

      const isSubseq = (s, w) => {
        if (s.length < 3 || w.length < 3 || s[0] !== w[0] || s.length / w.length < 0.48) return false;
        let i = 0;
        for (let j = 0; j < w.length && i < s.length; j++) if (s[i] === w[j]) i++;
        return i === s.length;
      };

      const scoredDests = allDests
        .map(d => {
          const namaLow = (d.nama || '').toLowerCase();
          const namaWords = namaLow.split(/[^a-z0-9]+/).filter(Boolean);
          let score = 0;
          if (namaWords.includes(normQ)) score = 120;
          else if (namaWords.some(w => w.startsWith(normQ))) score = 100;
          else if (namaLow.includes(normQ)) score = 75;
          else if (normQ.length >= 4 && namaWords.some(w => isSubseq(normQ, w))) score = 55;
          else if (normQ.length >= 4 && (
            (d.lokasi || '').toLowerCase().includes(normQ) ||
            (d.aktivitas || []).some(a => a.toLowerCase().includes(normQ)) ||
            (d.kuliner || []).some(c => `${c.nama} ${c.menuAndalan} ${c.kategori}`.toLowerCase().includes(normQ)) ||
            (d.peralatan || []).some(e => (e.nama || '').toLowerCase().includes(normQ)) ||
            (d.fasilitas || []).some(f => f.toLowerCase().includes(normQ))
          )) score = 30;
          return { d, score };
        })
        .filter(item => item.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, 6)
        .map(({ d }) => ({
          query: d.nama,
          title: d.nama,
          category: d.wilayah,
          icon: "",
          sub: `${d.lokasi} · Level ${d.level} · ${d.jenisWisata || 'Wisata Bahari'}`
        }));

      const fromDests = scoredDests;

      const priceFilter = parsePriceFilterClient(q);
      if (priceFilter) {
        const priceFiltered = allDests.filter(d => matchesPriceFilterClient(d, priceFilter, APP_STATE.filters.priceType));

        if (priceFiltered.length > 0) {
          matches = [
            {
              query: q,
              title: `Filter Harga: ${q}`,
              category: `${priceFiltered.length} Destinasi`,
              icon: "",
              sub: `Klik atau tekan Enter untuk menampilkan semua ${priceFiltered.length} destinasi sesuai harga`
            },
            ...priceFiltered.slice(0, 6).map(d => ({
              query: d.nama,
              title: d.nama,
              category: formatRupiah(d.estimasiTotalPerOrang),
              icon: "",
              sub: `${d.lokasi} · ${d.wilayah} · Level ${d.level}`
            }))
          ];
        } else {
          matches = [];
        }
      } else {
        matches = [...fromPresets, ...fromDests].slice(0, 8);
      }
    }

    if (matches.length === 0) {
      dropEl.innerHTML = `
        <div style="padding:1rem;font-size:0.84rem;color:var(--text-muted);text-align:center">
          Data yang ingin Anda cari tidak ada.
        </div>
      `;
      dropEl.style.display = 'block';
      return;
    }

    const headerTitle = !q ? " Pencarian Paling Sering & Rekomendasi" : " Saran & Rekomendasi Pencarian";

    dropEl.innerHTML = `
      <div class="suggestion-section-title">${headerTitle}</div>
      ${matches.map(m => `
        <div class="suggestion-item" data-q="${escapeHtml(m.query)}">
          <div class="suggestion-item-main">
            <span class="suggestion-icon">${m.icon}</span>
            <div class="suggestion-text-wrap">
              <span class="suggestion-query-text">${escapeHtml(m.title)}</span>
              <span class="suggestion-sub-text">${escapeHtml(m.sub)}</span>
            </div>
          </div>
          <span class="suggestion-tag-chip">${escapeHtml(m.category)}</span>
        </div>
      `).join('')}
    `;

    dropEl.querySelectorAll('.suggestion-item').forEach(item => {
      item.addEventListener('click', (e) => {
        e.stopPropagation();
        const selectedQuery = item.dataset.q;
        inputEl.value = selectedQuery;
        dropEl.style.display = 'none';
        applySearchQuery(selectedQuery);
      });
    });

    dropEl.style.display = 'block';
  };

  inputEl.addEventListener('focus', () => {
    showSuggestions(inputEl.value);
  });

  inputEl.addEventListener('input', () => {
    showSuggestions(inputEl.value);
  });

  // Tutup dropdown saat klik di luar
  document.addEventListener('click', (e) => {
    if (!inputEl.contains(e.target) && !dropEl.contains(e.target)) {
      dropEl.style.display = 'none';
    }
  });

  // Navigasi keyboard Escape untuk menutup
  inputEl.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      dropEl.style.display = 'none';
    }
  });
}

function normalizeNameToken(value) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function getEditDistance(left, right) {
  const previous = Array.from({ length: right.length + 1 }, (_, index) => index);
  for (let i = 1; i <= left.length; i++) {
    let diagonal = previous[0];
    previous[0] = i;
    for (let j = 1; j <= right.length; j++) {
      const above = previous[j];
      previous[j] = Math.min(
        previous[j] + 1,
        previous[j - 1] + 1,
        diagonal + (left[i - 1] === right[j - 1] ? 0 : 1)
      );
      diagonal = above;
    }
  }
  return previous[right.length];
}

function getNameSuggestionScore(query, destinationName) {
  const normalizedQuery = normalizeNameToken(query);
  const normalizedName = normalizeNameToken(destinationName);
  if (!normalizedQuery || !normalizedName) return 0;
  if (normalizedName.includes(normalizedQuery)) return 1000 + normalizedQuery.length;

  const ignoredWords = new Set(['cari', 'carikan', 'destinasi', 'di', 'ke', 'mana', 'tempat', 'wisata', 'yang']);
  const queryTokens = normalizedQuery.split(' ')
    .filter(token => token.length >= 3 && !ignoredWords.has(token));
  const nameTokens = normalizedName.split(' ').filter(Boolean);
  if (queryTokens.length === 0) return 0;

  let matches = 0;
  let score = 0;
  queryTokens.forEach(queryToken => {
    let bestScore = 0;
    nameTokens.forEach(nameToken => {
      let tokenScore = 0;
      if (nameToken === queryToken) {
        tokenScore = 100;
      } else if (nameToken.startsWith(queryToken)) {
        tokenScore = 90 + queryToken.length / nameToken.length;
      } else if (nameToken.includes(queryToken)) {
        tokenScore = 80 + queryToken.length / nameToken.length;
      } else if (queryToken.length >= 4) {
        const queryConsonants = queryToken.replace(/[aeiou]/g, '');
        const nameConsonants = nameToken.replace(/[aeiou]/g, '');
        if (queryConsonants.length >= 3 && nameConsonants.startsWith(queryConsonants)) {
          tokenScore = 75 + queryConsonants.length / nameConsonants.length;
        } else {
          const distance = getEditDistance(queryToken, nameToken);
          const maxDistance = queryToken.length >= 7 ? 2 : 1;
          const similarity = 1 - distance / Math.max(queryToken.length, nameToken.length);
          if (distance > 0 && distance <= maxDistance && similarity >= 0.65) {
            tokenScore = 65 + similarity * 10;
          }
        }
      }
      bestScore = Math.max(bestScore, tokenScore);
    });

    if (bestScore > 0) {
      matches += 1;
      score += bestScore;
    }
  });

  return matches ? score / queryTokens.length + matches * 20 : 0;
}

function getLocationNameSuggestion(query, locationName) {
  const queryTokens = normalizeNameToken(query).split(' ').filter(token => token.length >= 3);
  const locationTokens = normalizeNameToken(locationName).split(' ').filter(Boolean);
  if (!queryTokens.length || !locationTokens.length) return null;

  const matches = queryTokens.flatMap(queryToken => {
    const tokenMatches = locationTokens.map(locationToken => {
      if (queryToken === locationToken) return { score: 100, isExact: true };

      const maxDistance = queryToken.length >= 7 ? 2 : 1;
      const distance = getEditDistance(queryToken, locationToken);
      const similarity = 1 - distance / Math.max(queryToken.length, locationToken.length);
      return distance > 0 && distance <= maxDistance && similarity >= 0.7
        ? { score: similarity * 100, isExact: false }
        : null;
    }).filter(Boolean);
    return tokenMatches.sort((left, right) => right.score - left.score).slice(0, 1);
  });

  if (!matches.length) return null;
  return matches.sort((left, right) => right.score - left.score)[0];
}

function applySearchQuery(query) {
  APP_STATE.query = query.trim();
  APP_STATE.currentPage = 1;
  if (/[<>≤≥=]|\d+\s*(rb|ribu|k|jt|juta)\b|\d{4,}/i.test(APP_STATE.query)) {
    APP_STATE.filters.rangeHarga = '';
  }

  const heroInput = document.getElementById('hero-search-input');
  const explorerInput = document.getElementById('explorer-search-input');
  if (heroInput) heroInput.value = APP_STATE.query;
  if (explorerInput) explorerInput.value = APP_STATE.query;

  switchTab('explorer');
  executeSearch({ scrollToResults: true, trackSearch: true });
}

// Search Forms (Hero Search & Explorer Search)
function initSearchForms() {
  // 1. Hero Search Form
  const heroForm = document.getElementById('hero-search-form');
  const heroInput = document.getElementById('hero-search-input');
  const heroLevel = document.getElementById('hero-level-select');
  const heroRange = document.getElementById('hero-range-select');
  const explorerInput = document.getElementById('explorer-search-input');

  // Setup Autocomplete & Rekomendasi di Hero & Explorer
  setupSearchAutocomplete('hero-search-input', 'hero-search-suggestions');
  setupSearchAutocomplete('explorer-search-input', 'explorer-search-suggestions');

  let liveSearchTimer = null;
  const resetToInitialIfCleared = (rawValue) => {
    if (rawValue.trim() === '' && APP_STATE.query !== '') {
      clearTimeout(liveSearchTimer);
      APP_STATE.query = '';
      APP_STATE.currentPage = 1;
      executeSearch();
      return true;
    }
    return false;
  };

  if (heroInput && explorerInput) {
    heroInput.addEventListener('input', () => {
      explorerInput.value = heroInput.value;
      resetToInitialIfCleared(heroInput.value);
    });
    heroInput.addEventListener('search', () => {
      explorerInput.value = heroInput.value;
      resetToInitialIfCleared(heroInput.value);
    });
    explorerInput.addEventListener('input', () => {
      heroInput.value = explorerInput.value;
      if (resetToInitialIfCleared(explorerInput.value)) return;
      clearTimeout(liveSearchTimer);
      liveSearchTimer = setTimeout(() => {
        const nextQ = explorerInput.value.trim();
        if (APP_STATE.query !== nextQ) {
          APP_STATE.query = nextQ;
          if (/[<>≤≥=]|\d+\s*(rb|ribu|k|jt|juta)\b|\d{4,}/i.test(APP_STATE.query)) {
            APP_STATE.filters.rangeHarga = '';
          }
          APP_STATE.currentPage = 1;
          executeSearch();
        }
      }, 280);
    });
    explorerInput.addEventListener('search', () => {
      heroInput.value = explorerInput.value;
      resetToInitialIfCleared(explorerInput.value);
    });
  }

  if (heroForm) {
    heroForm.addEventListener('submit', (e) => {
      e.preventDefault();
      APP_STATE.query = heroInput.value.trim();
      heroInput.value = APP_STATE.query;
      if (heroLevel && heroLevel.value) APP_STATE.filters.level = heroLevel.value;
      if (heroRange && heroRange.value) APP_STATE.filters.rangeHarga = heroRange.value;
      else if (/[<>≤≥=]|\d+\s*(rb|ribu|k|jt|juta)\b|\d{4,}/i.test(APP_STATE.query)) APP_STATE.filters.rangeHarga = '';
      APP_STATE.currentPage = 1;

      // Sync to Explorer input
      if (explorerInput) explorerInput.value = APP_STATE.query;

      switchTab('explorer');
      executeSearch({ scrollToResults: true, trackSearch: true });
    });
  }

  // 2. Explorer Search Form
  const explorerForm = document.getElementById('explorer-search-form');

  if (explorerForm) {
    explorerForm.addEventListener('submit', (e) => {
      e.preventDefault();
      APP_STATE.query = explorerInput.value.trim();
      explorerInput.value = APP_STATE.query;
      if (heroInput) heroInput.value = APP_STATE.query;
      if (/[<>≤≥=]|\d+\s*(rb|ribu|k|jt|juta)\b|\d{4,}/i.test(APP_STATE.query)) {
        APP_STATE.filters.rangeHarga = '';
      }
      APP_STATE.currentPage = 1;
      executeSearch({ scrollToResults: true, trackSearch: true });
    });
  }

  // 3. Trending & Popular Chips
  document.querySelectorAll('.trending-tag[data-q]').forEach(tag => {
    tag.addEventListener('click', () => {
      const q = tag.dataset.q;
      applySearchQuery(q);
    });
  });

  // 4. Toggle Panel Distribusi Pencarian
  const toggleDistBtn = document.getElementById('toggle-search-dist-btn');
  const distPanel = document.getElementById('search-distribution-panel');
  if (toggleDistBtn && distPanel) {
    toggleDistBtn.addEventListener('click', () => {
      const isHidden = distPanel.hidden;
      distPanel.hidden = !isHidden;
      toggleDistBtn.setAttribute('aria-expanded', String(isHidden));
      toggleDistBtn.classList.toggle('active', isHidden);
      if (isHidden) {
        loadPopularSearches();
      }
    });
  }

  // 5. Rekomendasi Cepat: Acak & Toggle Distribusi
  const refreshQuickBtn = document.getElementById('refresh-quick-recs-btn');
  if (refreshQuickBtn) {
    refreshQuickBtn.addEventListener('click', () => {
      loadQuickRecommendations({ shuffle: true });
    });
  }

  const toggleQuickDistBtn = document.getElementById('toggle-quick-dist-btn');
  const quickDistPanel = document.getElementById('quick-distribution-panel');
  if (toggleQuickDistBtn && quickDistPanel) {
    toggleQuickDistBtn.addEventListener('click', () => {
      const isHidden = quickDistPanel.hidden;
      quickDistPanel.hidden = !isHidden;
      toggleQuickDistBtn.setAttribute('aria-expanded', String(isHidden));
      toggleQuickDistBtn.classList.toggle('active', isHidden);
      if (isHidden) {
        loadQuickRecommendations();
      }
    });
  }
}

// Faceted Filter Events
function getActivityIcon(activity) {
  if (/foto|fotografi/i.test(activity)) return 'icon-camera';
  if (/camping/i.test(activity)) return 'icon-tent';
  if (/snorkeling|selam|diving/i.test(activity)) return 'icon-mask';
  if (/berenang|wahana|surfing|pantai/i.test(activity)) return 'icon-waves';
  if (/pulau|island|kano|kayak/i.test(activity)) return 'icon-boat';
  if (/kuliner|memancing|satwa/i.test(activity)) return 'icon-fish';
  if (/sejarah|budaya/i.test(activity)) return 'icon-landmark';
  if (/trekking|panjat/i.test(activity)) return 'icon-mountain';
  return 'icon-compass';
}

function renderFilterFacetOptions(facets) {
  const activityGrid = document.getElementById('activity-choice-grid');
  if (activityGrid && facets.aktivitas) {
    activityGrid.replaceChildren();
    const activities = [['', 'Semua Aktivitas', null]]
      .concat(Object.entries(facets.aktivitas)
        .sort(([a], [b]) => a.localeCompare(b, 'id'))
        .map(([activity, count]) => [activity, activity, count]));

    activities.forEach(([value, label, count]) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'activity-choice';
      button.dataset.activity = value;
      button.setAttribute('aria-pressed', String(APP_STATE.filters.aktivitas === value));

      const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      icon.classList.add('svg-icon');
      icon.setAttribute('aria-hidden', 'true');
      const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
      use.setAttribute('href', `#${value ? getActivityIcon(value) : 'icon-compass'}`);
      icon.appendChild(use);

      const text = document.createElement('span');
      text.className = 'activity-choice-label';
      text.textContent = label;
      button.append(icon, text);

      if (count !== null) {
        const countLabel = document.createElement('span');
        countLabel.className = 'activity-choice-count';
        countLabel.textContent = count;
        button.appendChild(countLabel);
      }

      activityGrid.appendChild(button);
    });
  }

  const provinceGrid = document.getElementById('province-filter-options');
  if (provinceGrid && facets.provinsi) {
    const allButton = provinceGrid.querySelector('[data-province=""]');
    provinceGrid.replaceChildren(allButton);
    Object.entries(facets.provinsi)
      .sort(([a], [b]) => a.localeCompare(b, 'id'))
      .forEach(([province]) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'filter-choice-chip';
        button.dataset.province = province;
        button.textContent = province;
        button.setAttribute('aria-pressed', String(APP_STATE.filters.provinsi === province));
        provinceGrid.appendChild(button);
      });
  }

  updateFilterBarState();
}

function updateFilterBarState() {
  const activeCount = [
    APP_STATE.filters.alat,
    APP_STATE.filters.statusSewa,
    APP_STATE.filters.jenis,
    APP_STATE.filters.provinsi,
    APP_STATE.filters.fasilitas
  ].filter(Boolean).length;
  const badge = document.getElementById('filter-advanced-count');
  if (badge) {
    badge.textContent = String(activeCount);
    badge.setAttribute('aria-label', `${activeCount} filter lanjutan aktif`);
    badge.hidden = activeCount === 0;
  }

  const resetButton = document.getElementById('btn-reset-filter');
  if (resetButton) {
    resetButton.hidden = ![
      APP_STATE.filters.rangeHarga,
      APP_STATE.filters.aktivitas,
      APP_STATE.filters.level,
      APP_STATE.filters.alat,
      APP_STATE.filters.statusSewa,
      APP_STATE.filters.jenis,
      APP_STATE.filters.fasilitas,
      APP_STATE.filters.provinsi,
      APP_STATE.filters.wilayah
    ].some(Boolean);
  }

  const activityValue = document.getElementById('activity-filter-value');
  if (activityValue) activityValue.textContent = APP_STATE.filters.aktivitas || 'Semua Aktivitas';
  document.querySelectorAll('.activity-choice').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.activity === APP_STATE.filters.aktivitas));
  });

  const rangeLabels = {
    'di-bawah-100k': '< 100rb',
    '100k-250k': '100rb - 250rb',
    '250k-500k': '250rb - 500rb',
    '500k-1jt': '500rb - 1jt',
    'di-atas-1jt': '> 1jt'
  };
  const costValue = document.getElementById('cost-filter-value');
  if (costValue) costValue.textContent = rangeLabels[APP_STATE.filters.rangeHarga] || 'Semua Harga';
  document.querySelectorAll('.cost-choice').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.range === APP_STATE.filters.rangeHarga));
  });

  document.querySelectorAll('.level-choice').forEach(button => {
    const selected = button.dataset.level === APP_STATE.filters.level;
    button.classList.toggle('active', selected);
    button.setAttribute('aria-pressed', String(selected));
  });
  document.querySelectorAll('[data-equipment]').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.equipment === APP_STATE.filters.alat));
  });
  document.querySelectorAll('[data-type]').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.type === APP_STATE.filters.jenis));
  });
  document.querySelectorAll('[data-province]').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.province === APP_STATE.filters.provinsi));
  });
}

function initFacetedFilterEvents() {
  const regionGrid = document.getElementById('explorer-wilayah-pills');
  if (regionGrid) {
    regionGrid.addEventListener('click', event => {
      const button = event.target.closest('.filter-pill-opt');
      if (!button) return;

      const wilayah = button.dataset.wil || '';
      const provinsi = button.dataset.prov || '';

      APP_STATE.filters.wilayah = wilayah;
      APP_STATE.filters.provinsi = provinsi;
      APP_STATE.currentPage = 1;

      regionGrid.querySelectorAll('.filter-pill-opt').forEach(card => {
        card.classList.toggle('active', card === button);
      });

      const activeCount = document.getElementById('island-active-count');
      if (activeCount) {
        const name = button.querySelector('.island-pill-name')?.textContent || 'Semua Wilayah';
        const count = button.querySelector('.island-pill-count')?.textContent || '';
        activeCount.textContent = name === 'Semua Wilayah'
          ? `(${APP_STATE.allDestinations.length || 336} Destinasi)`
          : `(${count || name})`;
        activeCount.title = name;
      }

      executeSearch();
    });
  }

  const activityTrigger = document.getElementById('activity-filter-trigger');
  const activityPopover = document.getElementById('activity-filter-popover');
  const costTrigger = document.getElementById('cost-filter-trigger');
  const costPopover = document.getElementById('cost-filter-popover');
  const popoverPairs = [[activityTrigger, activityPopover], [costTrigger, costPopover]];

  const closeFilterPopovers = () => {
    popoverPairs.forEach(([trigger, popover]) => {
      if (trigger) trigger.setAttribute('aria-expanded', 'false');
      if (popover) popover.hidden = true;
    });
  };

  popoverPairs.forEach(([trigger, popover]) => {
    if (!trigger || !popover) return;
    trigger.addEventListener('click', () => {
      const shouldOpen = trigger.getAttribute('aria-expanded') !== 'true';
      closeFilterPopovers();
      trigger.setAttribute('aria-expanded', String(shouldOpen));
      popover.hidden = !shouldOpen;
    });
  });

  document.addEventListener('click', event => {
    if (!event.target.closest('.filter-segment-anchor')) closeFilterPopovers();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') closeFilterPopovers();
  });

  const activityGrid = document.getElementById('activity-choice-grid');
  if (activityGrid) {
    activityGrid.addEventListener('click', event => {
      const button = event.target.closest('.activity-choice');
      if (!button) return;
      APP_STATE.filters.aktivitas = button.dataset.activity;
      APP_STATE.currentPage = 1;
      closeFilterPopovers();
      executeSearch();
    });
  }

  document.querySelectorAll('.cost-choice').forEach(button => {
    button.addEventListener('click', () => {
      APP_STATE.filters.rangeHarga = button.dataset.range;
      APP_STATE.filters.priceType = 'total';
      APP_STATE.currentPage = 1;
      closeFilterPopovers();
      executeSearch();
    });
  });

  document.querySelectorAll('.level-choice').forEach(button => {
    button.addEventListener('click', () => {
      APP_STATE.filters.level = button.dataset.level;
      APP_STATE.currentPage = 1;
      executeSearch();
    });
  });

  document.querySelectorAll('[data-equipment]').forEach(button => {
    button.addEventListener('click', () => {
      const value = button.dataset.equipment;
      APP_STATE.filters.alat = APP_STATE.filters.alat === value ? '' : value;
      APP_STATE.currentPage = 1;
      executeSearch();
    });
  });

  document.querySelectorAll('[data-type]').forEach(button => {
    button.addEventListener('click', () => {
      const value = button.dataset.type;
      APP_STATE.filters.jenis = APP_STATE.filters.jenis === value ? '' : value;
      APP_STATE.currentPage = 1;
      executeSearch();
    });
  });

  const provinceGrid = document.getElementById('province-filter-options');
  if (provinceGrid) {
    provinceGrid.addEventListener('click', event => {
      const button = event.target.closest('[data-province]');
      if (!button) return;
      const value = button.dataset.province;
      APP_STATE.filters.provinsi = APP_STATE.filters.provinsi === value ? '' : value;
      APP_STATE.currentPage = 1;
      executeSearch();
    });
  }

  const sewaCb = document.getElementById('filter-sewa');
  if (sewaCb) {
    sewaCb.addEventListener('change', () => {
      APP_STATE.filters.statusSewa = sewaCb.checked;
      APP_STATE.currentPage = 1;
      executeSearch();
    });
  }

  const filterModal = document.getElementById('filter-advanced-modal');
  const openFilterModal = document.getElementById('btn-open-filter-modal');
  const closeFilterModal = () => {
    if (filterModal && filterModal.open) filterModal.close();
  };
  if (filterModal && openFilterModal) {
    openFilterModal.addEventListener('click', () => filterModal.showModal());
    filterModal.addEventListener('click', event => {
      if (event.target === filterModal) closeFilterModal();
    });
  }
  ['btn-close-filter-modal', 'btn-done-filter-modal'].forEach(id => {
    const button = document.getElementById(id);
    if (button) button.addEventListener('click', closeFilterModal);
  });

  const resetBtn = document.getElementById('btn-reset-filter');
  if (resetBtn) resetBtn.addEventListener('click', resetAllFilters);

  // Mobile Filter Drawer Toggle, Close & Apply
  const toggleMobileBtn = document.getElementById('btn-toggle-mobile-filter');
  const filterPanel = document.getElementById('filter-sidebar-panel');
  const filterBtnText = document.getElementById('mobile-filter-btn-text');
  const closeFilterBtn = document.getElementById('btn-close-filter-mobile');
  const applyFilterBtn = document.getElementById('btn-apply-mobile-filter');

  const closeMobileDrawer = () => {
    if (filterPanel) filterPanel.classList.remove('mobile-expanded');
    if (filterBtnText) filterBtnText.textContent = 'Buka Filter & Kategori (6 Dimensi)';
    document.body.style.overflow = '';
  };

  if (toggleMobileBtn && filterPanel) {
    toggleMobileBtn.addEventListener('click', () => {
      const isExpanded = filterPanel.classList.toggle('mobile-expanded');
      if (filterBtnText) {
        filterBtnText.textContent = isExpanded ? 'Tutup Filter & Kategori' : 'Buka Filter & Kategori (6 Dimensi)';
      }
      document.body.style.overflow = isExpanded ? 'hidden' : '';
    });
  }

  if (closeFilterBtn) {
    closeFilterBtn.addEventListener('click', closeMobileDrawer);
  }

  if (applyFilterBtn) {
    applyFilterBtn.addEventListener('click', () => {
      closeMobileDrawer();
      const grid = document.getElementById('destinations-grid');
      if (grid) grid.scrollIntoView({ behavior: 'smooth' });
    });
  }
}

function initSortingEvents() {
  const sortSelect = document.getElementById('sort-select');
  if (sortSelect) {
    sortSelect.addEventListener('change', (e) => {
      APP_STATE.sortBy = e.target.value;
      APP_STATE.currentPage = 1;
      sortAndRenderResults();
    });
  }
}

function resetAllFilters() {
  APP_STATE.filters = {
    rangeHarga: '',
    priceType: 'total',
    level: '',
    aktivitas: '',
    alat: '',
    statusSewa: false,
    jenis: '',
    fasilitas: '',
    provinsi: '',
    wilayah: ''
  };
  APP_STATE.query = '';
  APP_STATE.currentPage = 1;

  const heroInput = document.getElementById('hero-search-input');
  if (heroInput) heroInput.value = '';
  const explorerInput = document.getElementById('explorer-search-input');
  if (explorerInput) explorerInput.value = '';

  document.querySelectorAll('#explorer-wilayah-pills .filter-pill-opt').forEach(b => {
    const isAll = (b.dataset.wil === '' && !b.dataset.prov);
    b.classList.toggle('active', isAll);
  });
  const islandActiveCount = document.getElementById('island-active-count');
  if (islandActiveCount) {
    islandActiveCount.textContent = APP_STATE.allDestinations.length
      ? `(${APP_STATE.allDestinations.length} Destinasi)`
      : '(336 Destinasi)';
  }
  const sewaCb = document.getElementById('filter-sewa');
  if (sewaCb) sewaCb.checked = false;
  document.querySelectorAll('.filter-popover').forEach(popover => {
    popover.hidden = true;
  });
  document.querySelectorAll('.filter-segment-trigger').forEach(trigger => {
    trigger.setAttribute('aria-expanded', 'false');
  });
  const filterModal = document.getElementById('filter-advanced-modal');
  if (filterModal && filterModal.open) filterModal.close();
  updateFilterBarState();

  const heroLevel = document.getElementById('hero-level-select');
  const heroRange = document.getElementById('hero-range-select');
  if (heroLevel) heroLevel.value = '';
  if (heroRange) heroRange.value = '';

  executeSearch();
}

// ==============================================================================
// SEARCH CLIENT & PAGINATION ENGINE (SLIDE SELANJUTNYA)
// ==============================================================================
async function executeSearch({ scrollToResults = false, trackSearch = false } = {}) {
  updateFilterBarState();
  const grid = document.getElementById('destinations-grid');
  const countLabel = document.getElementById('results-count-label');
  const relatedSection = document.getElementById('related-recommendations');

  if (grid) {
    grid.innerHTML = '<div style="grid-column:1/-1;padding:3rem 1rem;text-align:center;color:var(--text-muted)">Menelusuri relasi semantik...</div>';
  }
  if (relatedSection) {
    relatedSection.hidden = true;
    const relatedGrid = document.getElementById('related-recommendations-grid');
    if (relatedGrid) relatedGrid.innerHTML = '';
  }

  const params = new URLSearchParams();
  if (APP_STATE.query) params.set('q', APP_STATE.query);
  if (trackSearch && APP_STATE.query && APP_STATE.query.trim().length >= 2) {
    params.set('track', '1');
  }
  if (APP_STATE.filters.rangeHarga) params.set('rangeHarga', APP_STATE.filters.rangeHarga);
  if (APP_STATE.filters.priceType) params.set('priceType', APP_STATE.filters.priceType);
  if (APP_STATE.filters.level) params.set('level', APP_STATE.filters.level);
  if (APP_STATE.filters.aktivitas) params.set('aktivitas', APP_STATE.filters.aktivitas);
  if (APP_STATE.filters.alat) params.set('alat', APP_STATE.filters.alat);
  if (APP_STATE.filters.statusSewa) params.set('statusSewa', 'true');
  if (APP_STATE.filters.jenis) params.set('jenis', APP_STATE.filters.jenis);
  if (APP_STATE.filters.fasilitas) params.set('fasilitas', APP_STATE.filters.fasilitas);
  if (APP_STATE.filters.wilayah) params.set('wilayah', APP_STATE.filters.wilayah);
  if (APP_STATE.filters.provinsi) params.set('provinsi', APP_STATE.filters.provinsi);

  try {
    params.set('_v', Date.now());
    const res = await fetch(`/api/search?${params.toString()}`);
    const data = await res.json();

    let finalResults = data.results || [];
    const clientPriceFilter = APP_STATE.query ? parsePriceFilterClient(APP_STATE.query) : null;
    if (clientPriceFilter && clientPriceFilter.constraint && !(data.parsedQuery && data.parsedQuery.priceConstraint)) {
      if ((APP_STATE.allDestinations || []).length > 0) {
        finalResults = APP_STATE.allDestinations.filter(d => matchesPriceFilterClient(d, clientPriceFilter, APP_STATE.filters.priceType));
      } else {
        finalResults = finalResults.filter(d => matchesPriceFilterClient(d, clientPriceFilter, APP_STATE.filters.priceType));
      }
    }

    APP_STATE.results = finalResults;
    APP_STATE.totalResults = finalResults.length;
    APP_STATE.reasoningSteps = data.reasoningSteps || [];
    APP_STATE.sparqlQuery = data.sparqlQuery || '';

    renderSemanticReasoning(data.reasoningSteps);

    if (countLabel) {
      countLabel.textContent = `Ditemukan ${APP_STATE.totalResults} destinasi maritim`;
    }

    const mobileQuickCount = document.getElementById('mobile-results-quick-count');
    if (mobileQuickCount) {
      mobileQuickCount.textContent = `${APP_STATE.totalResults} spot`;
    }

    sortAndRenderResults();
    await renderRelatedRecommendations(data);
    if (trackSearch && APP_STATE.query && APP_STATE.query.trim().length >= 2) {
      loadPopularSearches();
    }
    if (scrollToResults && countLabel) {
      countLabel.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  } catch (err) {
    console.error("Search error:", err);
    if (grid) {
      grid.innerHTML = `<div style="grid-column:1/-1;padding:2rem;text-align:center;color:red">Error: ${err.message}</div>`;
    }
  }
}

async function renderRelatedRecommendations(searchData) {
  const section = document.getElementById('related-recommendations');
  const title = document.getElementById('related-recommendations-title');
  const description = document.getElementById('related-recommendations-description');
  const grid = document.getElementById('related-recommendations-grid');
  if (!section || !description || !grid) return;

  const parsed = searchData.parsedQuery || {};
  const keywordTokens = parsed.keywords || [];
  if (APP_STATE.totalResults > 3 && keywordTokens.length === 0) return;

  const destinations = APP_STATE.allDestinations.length
    ? APP_STATE.allDestinations
    : await loadAllDestinations();
  const filters = searchData.appliedFilters || {};
  const primaryIds = new Set(APP_STATE.results.map(destination => destination.id));
  const cityMatches = [...new Set(destinations.map(destination => destination.kabKota).filter(Boolean))]
    .map(cityName => {
      const match = keywordTokens
        .map(keyword => getLocationNameSuggestion(keyword, cityName))
        .filter(Boolean)
        .sort((left, right) => right.score - left.score)[0];
      return match && match.score >= 78 ? { cityName, ...match } : null;
    })
    .filter(Boolean)
    .sort((left, right) => right.score - left.score);
  if (APP_STATE.totalResults > 3 && cityMatches.length === 0) return;

  const matchedCityNames = new Set(cityMatches.map(match => normalizeNameToken(match.cityName)));
  const cityAnchorResults = destinations.filter(destination =>
    matchedCityNames.has(normalizeNameToken(destination.kabKota || '')) && destination.latitude != null && destination.longitude != null
  );
  const hasCoordinates = destination =>
    destination.latitude !== null && destination.latitude !== undefined &&
    destination.longitude !== null && destination.longitude !== undefined &&
    Number.isFinite(Number(destination.latitude)) &&
    Number.isFinite(Number(destination.longitude));
  const anchorCandidates = cityMatches.length ? cityAnchorResults : APP_STATE.results;
  const anchorResults = [...new Map(
    anchorCandidates.filter(hasCoordinates).map(destination => [destination.id, destination])
  ).values()];
  const nearbyRadiusKm = 100;
  const activities = filters.aktivitas
    ? [filters.aktivitas]
    : (parsed.aktivitas || []);
  const level = filters.level || parsed.tingkatKeahlian;
  const province = filters.provinsi || parsed.provinsi;
  const region = filters.wilayah || parsed.wilayah;
  const equipment = filters.alat || (parsed.peralatan || [])[0];
  const facility = filters.fasilitas || (parsed.fasilitas || [])[0];
  const budgetValue = filters.maxBudget !== null && filters.maxBudget !== undefined
    ? Number(filters.maxBudget)
    : parsed.maxBudget;
  const hasBudget = budgetValue !== null && budgetValue !== undefined && Number.isFinite(Number(budgetValue));
  const range = filters.rangeHarga || parsed.rangeHarga;
  const priceType = filters.priceType || 'total';
  const rangeOrder = ['di-bawah-100k', '100k-250k', '250k-500k', '500k-1jt', 'di-atas-1jt'];

  const recommendations = destinations.map(destination => {
    if (primaryIds.has(destination.id)) return null;

    let score = 0;
    let relatedSignals = 0;
    const reasons = [];
    const differences = [];
    const addReason = (points, text) => {
      score += points;
      relatedSignals += 1;
      reasons.push(text);
    };

    const nearestAnchor = hasCoordinates(destination)
      ? anchorResults
        .map(anchor => ({
          anchor,
          distanceKm: haversineDistKm(
            anchor.latitude,
            anchor.longitude,
            destination.latitude,
            destination.longitude
          )
        }))
        .filter(item => item.distanceKm <= nearbyRadiusKm)
        .sort((left, right) => left.distanceKm - right.distanceKm)[0]
      : null;
    if (nearestAnchor) {
      const proximityScore = 10 + Math.round((nearbyRadiusKm - nearestAnchor.distanceKm) / 10);
      addReason(
        proximityScore,
        `Dekat dengan ${nearestAnchor.anchor.nama} (±${Math.round(nearestAnchor.distanceKm)} km)`
      );
    }

    const destinationActivities = destination.aktivitas || [];
    const sharedActivities = activities.filter(activity =>
      destinationActivities.some(destinationActivity =>
        normalizeNameToken(destinationActivity).includes(normalizeNameToken(activity))
      )
    );
    if (sharedActivities.length) {
      addReason(6 + sharedActivities.length, `Aktivitas sama: ${sharedActivities.join(', ')}`);
    }

    const type = filters.jenis || '';
    if (type && normalizeNameToken(destination.jenisWisata || '').includes(normalizeNameToken(type))) {
      addReason(4, `Jenis wisata sesuai: ${destination.jenisWisata}`);
    } else if (type) {
      differences.push(`jenis wisata berbeda: ${destination.jenisWisata}`);
    }

    const destinationEquipment = destination.peralatan || [];
    if (equipment) {
      const matchingEquipment = destinationEquipment.find(item =>
        item.id === equipment ||
        normalizeNameToken(item.nama || '').includes(normalizeNameToken(equipment))
      );
      if (matchingEquipment) {
        addReason(4, `Peralatan tersedia: ${matchingEquipment.nama}`);
      } else {
        differences.push('peralatan yang dipilih tidak tersedia');
      }
    }

    if (filters.statusSewa) {
      if (destinationEquipment.some(item => item.dapatDisewa)) {
        addReason(2, 'Peralatan dapat disewa');
      } else {
        differences.push('tidak tersedia persewaan alat');
      }
    }

    if (level && level !== 'Semua level' && level !== 'Semua') {
      if (destination.level === level) {
        addReason(2, `Level sesuai: ${destination.level}`);
      } else if (destination.level === 'Semua level') {
        addReason(1, 'Cocok untuk semua level');
      } else {
        differences.push(`level ${destination.level}`);
      }
    }

    if (province) {
      const matchingProvince = province.split(',').map(value => value.trim().toLowerCase())
        .some(value => (destination.provinsi || '').toLowerCase().includes(value));
      if (matchingProvince) {
        addReason(3, `Provinsi sama: ${destination.provinsi}`);
      } else {
        differences.push(`lokasi berbeda: ${destination.provinsi}`);
      }
    }

    if (region) {
      if (normalizeNameToken(destination.wilayah || '').includes(normalizeNameToken(region))) {
        addReason(2, `Wilayah sama: ${destination.wilayah}`);
      } else {
        differences.push(`wilayah berbeda: ${destination.wilayah}`);
      }
    }

    if (facility) {
      const matchingFacility = (destination.fasilitas || []).find(item =>
        normalizeNameToken(item).includes(normalizeNameToken(facility))
      );
      if (matchingFacility) {
        addReason(2, `Fasilitas tersedia: ${matchingFacility}`);
      } else {
        differences.push('fasilitas yang dipilih tidak tersedia');
      }
    }

    const searchableText = normalizeNameToken([
      destination.nama,
      destination.lokasi,
      destination.jenisWisata,
      destination.aktivitasStr,
      destination.atraksi,
      destination.fasilitasStr
    ].filter(Boolean).join(' '));
    const cityName = destination.kabKota || '';
    const matchingCity = cityMatches.find(match =>
      normalizeNameToken(match.cityName) === normalizeNameToken(cityName)
    );
    if (matchingCity) {
      addReason(
        matchingCity.isExact ? 14 : 12,
        matchingCity.isExact
          ? `Lokasi di ${cityName}`
          : `Lokasi di ${cityName}, nama kota mirip dengan pencarian`
      );
    }

    const matchingKeywords = keywordTokens.filter(keyword =>
      searchableText.includes(normalizeNameToken(keyword)) ||
      getNameSuggestionScore(keyword, destination.nama) > 0
    );
    if (matchingKeywords.length) {
      addReason(3, `Kata pencarian terkait: ${matchingKeywords.join(', ')}`);
    }

    const rangeField = priceType === 'tiket'
      ? 'rangeHargaTiket'
      : priceType === 'aktivitas'
        ? 'rangeHargaAktivitas'
        : 'rangeHargaTotal';
    const destinationRange = destination[rangeField];
    if (range) {
      const targetIndex = rangeOrder.indexOf(range);
      const destinationIndex = rangeOrder.indexOf(destinationRange);
      if (destinationRange === range) {
        addReason(2, `Rentang harga sama: ${destination[`${rangeField}Label`] || destinationRange}`);
      } else if (targetIndex >= 0 && destinationIndex >= 0 && Math.abs(targetIndex - destinationIndex) === 1) {
        score += 1;
        differences.push(`rentang harga berdekatan: ${destination[`${rangeField}Label`] || destinationRange}`);
      } else {
        differences.push(`rentang harga berbeda: ${destination[`${rangeField}Label`] || destinationRange}`);
      }
    }

    const cost = Number(destination.estimasiTotalPerOrang);
    if (hasBudget && Number.isFinite(cost)) {
      if (cost <= Number(budgetValue)) {
        addReason(2, `Sesuai budget ${formatRupiah(Number(budgetValue))}`);
      } else {
        score -= 2;
        differences.push(`biaya ${formatRupiah(cost)} melebihi budget ${formatRupiah(Number(budgetValue))}`);
      }
    }

    if (relatedSignals === 0 && APP_STATE.results.length > 0) {
      const nearestResult = APP_STATE.results.map(result => {
        const sharedActivities = destinationActivities.filter(activity =>
          (result.aktivitas || []).some(resultActivity =>
            normalizeNameToken(resultActivity) === normalizeNameToken(activity)
          )
        );
        const sameType = normalizeNameToken(destination.jenisWisata || '') ===
          normalizeNameToken(result.jenisWisata || '');
        const sameRegion = normalizeNameToken(destination.wilayah || '') ===
          normalizeNameToken(result.wilayah || '');
        const relationScore = sharedActivities.length * 4 + (sameType ? 2 : 0) + (sameRegion ? 1 : 0);
        const reason = sharedActivities.length
          ? `Aktivitas serupa dengan ${result.nama}: ${sharedActivities.slice(0, 2).join(', ')}`
          : sameType
            ? `Jenis wisata serupa dengan ${result.nama}: ${destination.jenisWisata}`
            : '';
        return { relationScore, reason };
      }).sort((left, right) => right.relationScore - left.relationScore)[0];

      if (nearestResult && nearestResult.relationScore >= 2 && nearestResult.reason) {
        addReason(nearestResult.relationScore, nearestResult.reason);
      }
    }

    if (relatedSignals === 0) return null;
    const importantDifferences = [
      ...differences.filter(difference => difference.startsWith('biaya ')),
      ...differences.filter(difference => !difference.startsWith('biaya ')).slice(0, 1)
    ];
    const reason = [...reasons.slice(0, 2), ...importantDifferences].join(' · ');
    return { destination, score, reason, isNearby: Boolean(nearestAnchor) };
  })
    .filter(Boolean)
    .sort((left, right) => right.score - left.score || left.destination.estimasiTotalPerOrang - right.destination.estimasiTotalPerOrang)
    .slice(0, 4);

  if (recommendations.length === 0) return;

  const hasNearbyRecommendations = recommendations.some(item => item.isNearby);
  if (title) {
    title.textContent = cityMatches.length
      ? `Rekomendasi di ${cityMatches[0].cityName} & sekitarnya`
      : hasNearbyRecommendations
      ? 'Rekomendasi sekitar & terkait'
      : 'Rekomendasi terkait';
  }
  description.textContent = cityMatches.length
    ? `Nama pencarian mirip dengan kota ${cityMatches[0].cityName}. Destinasi di kota tersebut dan sekitarnya ditampilkan di sini.`
    : hasNearbyRecommendations
    ? `Destinasi sekitar dalam radius ${nearbyRadiusKm} km dari hasil pencarian, serta alternatif lain yang terkait.`
    : APP_STATE.totalResults === 0
      ? 'Belum ada hasil yang cocok. Berikut beberapa alternatif yang masih terkait dengan pencarian Anda.'
      : 'Hasil yang cocok masih sedikit. Berikut beberapa alternatif terkait untuk dipertimbangkan.';
  const reasonsById = Object.fromEntries(recommendations.map(item => [item.destination.id, item.reason]));
  section.hidden = false;
  renderDestinationCards(
    recommendations.map(item => item.destination),
    'related-recommendations-grid',
    reasonsById
  );
}

function sortAndRenderResults() {
  const sorted = [...APP_STATE.results];

  if (APP_STATE.sortBy === 'termurah') {
    sorted.sort((a, b) => a.estimasiTotalPerOrang - b.estimasiTotalPerOrang);
  } else if (APP_STATE.sortBy === 'termahal') {
    sorted.sort((a, b) => b.estimasiTotalPerOrang - a.estimasiTotalPerOrang);
  } else if (APP_STATE.sortBy === 'nama') {
    sorted.sort((a, b) => a.nama.localeCompare(b.nama, 'id'));
  }

  // Hitung slide pagination (12 item per halaman)
  const totalItems = sorted.length;
  const totalPages = Math.ceil(totalItems / APP_STATE.pageSize) || 1;
  if (APP_STATE.currentPage > totalPages) APP_STATE.currentPage = 1;

  const startIndex = (APP_STATE.currentPage - 1) * APP_STATE.pageSize;
  const endIndex = Math.min(startIndex + APP_STATE.pageSize, totalItems);
  const pagedItems = sorted.slice(startIndex, endIndex);

  // Update pagination info label
  const pagedLabel = document.getElementById('results-paged-label');
  if (pagedLabel) {
    pagedLabel.textContent = `Halaman ${APP_STATE.currentPage} dari ${totalPages}`;
  }

  const paginationInfo = document.getElementById('pagination-info-text');
  if (paginationInfo) {
    paginationInfo.textContent = totalItems === 0
      ? 'Tidak ada destinasi yang cocok'
      : `Menampilkan ${startIndex + 1} - ${endIndex} dari ${totalItems} destinasi`;
  }

  renderDestinationCards(pagedItems);
  renderPaginationControls(totalPages);
}

// Render Tombol Pagination (Previous, Next, Numbered Pages)
function renderPaginationControls(totalPages) {
  const container = document.getElementById('pagination-pages-list');
  if (!container) return;

  if (totalPages <= 1) {
    container.innerHTML = '';
    return;
  }

  let html = `
    <button type="button" class="page-nav-btn" ${APP_STATE.currentPage === 1 ? 'disabled' : ''} onclick="changePage(${APP_STATE.currentPage - 1})">
      <svg class="svg-icon svg-icon-sm"><use href="#icon-arrow-left"/></svg>
      <span>Sebelumnya</span>
    </button>
  `;

  // Pagination dengan ellipsis agar selalu menampilkan halaman awal & akhir (misal: 1, 2, 3, 4, 5, ..., 15)
  const cur = APP_STATE.currentPage;
  const pages = [];
  if (totalPages <= 7) {
    for (let p = 1; p <= totalPages; p++) pages.push(p);
  } else if (cur <= 4) {
    pages.push(1, 2, 3, 4, 5, '...', totalPages);
  } else if (cur >= totalPages - 3) {
    pages.push(1, '...', totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages);
  } else {
    pages.push(1, '...', cur - 1, cur, cur + 1, '...', totalPages);
  }

  for (const p of pages) {
    if (p === '...') {
      html += `<span class="page-ellipsis" aria-hidden="true">...</span>`;
    } else {
      html += `
        <button type="button" class="page-num-btn ${p === cur ? 'active' : ''}" onclick="changePage(${p})">
          ${p}
        </button>
      `;
    }
  }

  html += `
    <button type="button" class="page-nav-btn" ${APP_STATE.currentPage === totalPages ? 'disabled' : ''} onclick="changePage(${APP_STATE.currentPage + 1})">
      <span>Selanjutnya</span>
      <svg class="svg-icon svg-icon-sm"><use href="#icon-arrow-right"/></svg>
    </button>
  `;

  container.innerHTML = html;
}

window.changePage = function (newPage) {
  APP_STATE.currentPage = newPage;
  sortAndRenderResults();
  const explorerEl = document.getElementById('destinasi-explorer');
  if (explorerEl) explorerEl.scrollIntoView({ behavior: 'smooth' });
};

// Render Semantic Reasoning
function renderSemanticReasoning(steps) {
  const container = document.getElementById('semantic-reasoning-container');
  const chainEl = document.getElementById('reasoning-chain');
  if (!container || !chainEl) return;

  if (!steps || steps.length === 0) {
    container.style.display = 'none';
    return;
  }

  container.style.display = 'block';
  chainEl.innerHTML = steps.map((step, idx) => {
    return `
      <div class="pipeline-step" title="Relasi Ontologi: ${step.relation}">
        <div>
          <small>${step.title}</small>
          <strong>${escapeHtml(step.value)}</strong>
        </div>
      </div>
      ${idx < steps.length - 1 ? '<span class="pipeline-separator"><svg class="svg-icon svg-icon-sm"><use href="#icon-arrow-right"/></svg></span>' : ''}
    `;
  }).join('');
}

// Render Destination Cards (Bersih, Realistis, Bebas Emoji)
function renderDestinationCards(destList, targetGridId = 'destinations-grid', recommendationReasons = {}) {
  const grid = document.getElementById(targetGridId);
  if (!grid) return;

  if (!destList || destList.length === 0) {
    if (targetGridId === 'favorites-cards-grid') {
      grid.innerHTML = `
        <div style="grid-column: 1 / -1; background:var(--bg-surface); border:1px dashed var(--border-subtle); border-radius:var(--radius-lg); padding:3.5rem 1.5rem; text-align:center;">
          <svg class="svg-icon" style="width:48px;height:48px;color:var(--text-muted);margin-bottom:1rem;stroke-width:1.5"><use href="#icon-heart"/></svg>
          <h4 style="font-family:var(--font-display);font-size:1.25rem;font-weight:800;color:var(--text-main);margin-bottom:0.5rem">
            Belum ada destinasi favorit tersimpan
          </h4>
          <p style="color:var(--text-muted);font-size:0.88rem;max-width:480px;margin:0 auto 1.5rem">
            Tandai destinasi bahari favorit Anda dengan menekan ikon hati pada kartu wisata untuk menyimpannya di sini.
          </p>
          <button type="button" class="btn-search-exec" style="margin:0 auto" onclick="switchTab('explorer')">
            <span>Jelajahi Destinasi</span>
          </button>
        </div>
      `;
    } else {
      grid.innerHTML = `
        <div style="grid-column: 1 / -1; background:var(--bg-surface); border:1px dashed var(--border-subtle); border-radius:var(--radius-lg); padding:3.5rem 1.5rem; text-align:center;">
          <h4 style="font-family:var(--font-display);font-size:1.2rem;font-weight:800;color:var(--text-main);margin:0">
            Data yang ingin Anda cari tidak ada
          </h4>
        </div>
      `;
    }
    return;
  }

  grid.innerHTML = destList.map((d, idx) => {
    const isFav = APP_STATE.favorites.includes(d.id);
    const photoUrl = d.foto || getPhotoForDestination(d);
    const skillClass = `skill-${(d.level || 'pemula').toLowerCase().split(' ')[0]}`;
    const recommendationReason = recommendationReasons[d.id];
    const activitiesText = (d.aktivitas || []).slice(0, 3).join(', ') || d.aktivitasStr || 'Belum ada data aktivitas';
    const affordability = getAffordabilityCategory(d.estimasiTotalPerOrang);

    // Nomor urut mengikuti posisi destinasi pada seluruh hasil pencarian.
    const absoluteIndex = (APP_STATE.currentPage - 1) * APP_STATE.pageSize + idx + 1;
    const numBadge = `<span class="badge-tag-clean" style="background:rgba(7,21,38,0.75);color:#fff;font-weight:700;font-size:0.68rem;padding:2px 6px">#${absoluteIndex}</span>`;

    // Tag peralatan
    const eqChips = (d.peralatan || []).slice(0, 3).map(eq => {
      const priceText = eq.hargaSewa ? formatRupiah(eq.hargaSewa) : 'Include';
      return `<span class="mini-gear-tag">${escapeHtml(eq.nama.split(' ')[0])} (${priceText})</span>`;
    }).join('');

    return `
      <article class="card-destination-pro" data-id="${d.id}">
        <div class="card-photo-banner">
          <img src="${photoUrl}" alt="${escapeHtml(d.nama)}" loading="lazy">
          <div class="card-photo-overlay">
            <div class="card-badge-row">
              <div style="display:flex;gap:0.35rem;align-items:center">
                <span class="badge-tag-clean">${escapeHtml(d.jenisWisata)}</span>
                ${numBadge}
              </div>
              <button type="button" class="btn-card-bookmark ${isFav ? 'active' : ''}" data-fav="${d.id}" title="Simpan Destinasi">
                <svg class="svg-icon svg-icon-sm"><use href="#icon-heart"/></svg>
              </button>
            </div>
            <div class="card-header-titles">
              <span class="card-code-tag">${d.id} · ${escapeHtml(d.wilayah)}</span>
              <h3 class="card-dest-name">${escapeHtml(d.nama)}</h3>
              <a class="card-dest-location" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(d.nama + ' ' + d.lokasi)}" target="_blank" rel="noopener noreferrer" title="Buka lokasi ${escapeHtml(d.lokasi)} di Google Maps" onclick="event.stopPropagation()">
                <svg class="svg-icon svg-icon-sm"><use href="#icon-pin"/></svg>
                ${escapeHtml(d.lokasi)}
              </a>
              ${renderPhotoAttribution(d)}
            </div>
          </div>
        </div>

        <div class="card-body-pro">
          <div class="card-pills-row">
            <span class="pill-info-chip ${skillClass}">
              Level: ${escapeHtml(d.level)}
            </span>
            <span class="pill-info-chip price-badge">
              Range: ${escapeHtml(d.rangeHargaTotalLabel)}
            </span>
            <span class="pill-info-chip affordability-badge affordability-${affordability.key}" title="Kategori dari estimasi total biaya per orang">
              ${affordability.label}
            </span>
          </div>

          ${recommendationReason ? `
            <div class="related-card-context">
              <p><strong>Aktivitas:</strong> ${escapeHtml(activitiesText)}</p>
              <p>${escapeHtml(recommendationReason)}</p>
            </div>
          ` : ''}

          <div class="equipment-section-preview">
            <div class="equipment-preview-head">
              <span>Peralatan &amp; Persewaan</span>
              <small>${d.peralatan.length} Macam Alat</small>
            </div>
            <div class="equipment-chips-wrap">
              ${eqChips || '<span class="mini-gear-tag">Tersedia di lokasi</span>'}
            </div>
          </div>

          <div class="card-action-footer">
            <div class="price-display-unit">
              <span>Estimasi Total / Orang</span>
              <strong>${formatRupiah(d.estimasiTotalPerOrang)}</strong>
            </div>
            <button type="button" class="btn-open-detail-pro" data-open="${d.id}">
              <span>Detail &amp; Budget</span>
              <svg class="svg-icon svg-icon-sm"><use href="#icon-arrow-right"/></svg>
            </button>
          </div>
        </div>
      </article>
    `;
  }).join('');

  // Klik seluruh kotak kartu untuk langsung membuka modal detail
  grid.querySelectorAll('.card-destination-pro').forEach(card => {
    card.addEventListener('click', (e) => {
      // Abaikan jika klik tombol bookmark agar aksi simpan favorit tidak tertimpa
      if (e.target.closest('.btn-card-bookmark, .photo-attribution')) return;
      openDestinationModal(card.dataset.id);
    });
  });

  grid.querySelectorAll('.btn-card-bookmark').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleFavorite(btn.dataset.fav);
    });
  });
}

// Facets Data Loading
async function loadFacets() {
  try {
    const res = await fetch('/api/facets');
    const facets = await res.json();
    APP_STATE.facets = facets;
    renderFilterFacetOptions(facets);

    // Populate Peralatan
    const eqList = document.getElementById('filter-equipment-list');
    if (eqList) {
      const topEquipments = [
        { id: 'masker-snorkel', name: 'Masker & Snorkel' },
        { id: 'fins-snorkeling', name: 'Fins (Kaki Katak)' },
        { id: 'life-jacket', name: 'Pelampung / Life Jacket' },
        { id: 'bcd-regulator', name: 'BCD & Regulator Selam' },
        { id: 'tabung-scuba', name: 'Tabung Scuba (Oksigen)' },
        { id: 'wetsuit-diving', name: 'Wetsuit Selam' },
        { id: 'papan-selancar', name: 'Papan Selancar (Surfboard)' },
        { id: 'kano-kayak', name: 'Perahu Kano / Kayak' },
        { id: 'sewa-perahu', name: 'Sewa Perahu Wisata' }
      ];

      eqList.innerHTML = topEquipments.map(eq => `
        <label class="custom-radio-item">
          <input type="radio" name="filter_eq" value="${eq.id}">
          <span>${eq.name}</span>
        </label>
      `).join('');

      eqList.querySelectorAll('input[name="filter_eq"]').forEach(radio => {
        radio.addEventListener('change', () => {
          APP_STATE.filters.alat = radio.checked ? radio.value : '';
          APP_STATE.currentPage = 1;
          executeSearch();
        });
      });
    }
  } catch (err) {
    console.error("Gagal load facets:", err);
  }
}

// ==============================================================================
// MODAL DETAIL, KALKULATOR & GRAF SEMANTIK
// ==============================================================================
function initModalEvents() {
  const modal = document.getElementById('dest-detail-modal');
  const closeBtn = document.getElementById('modal-close-btn');

  if (closeBtn && modal) {
    closeBtn.addEventListener('click', () => modal.close());
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.close();
    });
  }
}

async function openDestinationModal(destId) {
  const modal = document.getElementById('dest-detail-modal');
  const body = document.getElementById('tab-dest-info');
  if (!modal) return;

  modal.showModal();

  // 1. Cari data lokal secara sinkron untuk render instan tanpa jeda/flicker
  let localDest = null;
  if (destId && APP_STATE.allDestinations && APP_STATE.allDestinations.length > 0) {
    const cleanId = String(destId).trim().toLowerCase();
    localDest = APP_STATE.allDestinations.find(x =>
      (x.id && x.id.toLowerCase() === cleanId) ||
      (x.nama && x.nama.toLowerCase() === cleanId) ||
      (x.nama && x.nama.toLowerCase().includes(cleanId))
    );
  }

  if (localDest) {
    const photo = localDest.foto || getPhotoForDestination(localDest);
    const headerImg = document.getElementById('modal-header-img');
    if (headerImg) headerImg.src = photo;
    const destCode = document.getElementById('modal-dest-code');
    if (destCode) destCode.textContent = `${localDest.id} · ${localDest.wilayah}`;
    const destTitle = document.getElementById('modal-dest-title');
    if (destTitle) destTitle.textContent = localDest.nama;
    const destLoc = document.getElementById('modal-dest-loc');
    if (destLoc) destLoc.textContent = localDest.lokasi;
    const photoAttribution = document.getElementById('modal-photo-attribution');
    if (photoAttribution) photoAttribution.innerHTML = renderPhotoAttribution(localDest);
  }

  body.innerHTML = '<div style="padding:2.5rem;text-align:center;color:var(--text-muted)">Memuat detail semantik &amp; kalkulator...</div>';

  try {
    const fetchId = localDest ? localDest.id : destId;
    let data = null;
    if (fetchId && fetchId !== 'undefined') {
      try {
        const res = await fetch(`/api/destinasi/${encodeURIComponent(fetchId)}`);
        if (res.ok) data = await res.json();
      } catch (_) { }
    }

    const d = (data && data.destinasi) ? data.destinasi : localDest;
    if (!d) {
      body.innerHTML = `
        <div style="padding:3rem 1.5rem;text-align:center;color:var(--text-muted)">
          <p style="font-size:1.15rem;font-weight:700;color:var(--text-main);margin-bottom:0.5rem">Destinasi Tidak Ditemukan</p>
          <p style="font-size:0.85rem">Silakan pilih destinasi wisata bahari lainnya dari katalog jelajah.</p>
        </div>
      `;
      return;
    }

    APP_STATE.activeDestDetail = data || { destinasi: d, semanticRecommendations: [] };
    const affordability = getAffordabilityCategory(d.estimasiTotalPerOrang);

    const photo = d.foto || getPhotoForDestination(d);
    const headerImg = document.getElementById('modal-header-img');
    if (headerImg) headerImg.src = photo;
    const destCode = document.getElementById('modal-dest-code');
    if (destCode) destCode.textContent = `${d.id} · ${d.wilayah}`;
    const destTitle = document.getElementById('modal-dest-title');
    if (destTitle) destTitle.textContent = d.nama;
    const destLoc = document.getElementById('modal-dest-loc');
    if (destLoc) destLoc.textContent = d.lokasi;
    const photoAttribution = document.getElementById('modal-photo-attribution');
    if (photoAttribution) photoAttribution.innerHTML = renderPhotoAttribution(d);

    const modalFavBtn = document.getElementById('modal-dest-fav-btn');
    if (modalFavBtn) {
      modalFavBtn.dataset.fav = d.id;
      modalFavBtn.classList.toggle('active', APP_STATE.favorites.includes(d.id));
      modalFavBtn.onclick = (e) => {
        e.stopPropagation();
        toggleFavorite(d.id);
      };
    }

    body.innerHTML = `
      <!-- 4 HIGHLIGHT BUDGET KPI CARDS (PILIHAN DOKUMEN BUDGETING CEPAT) -->
      <div class="modal-budget-kpi-grid">
        <div class="modal-budget-kpi-card">
          <span class="modal-budget-kpi-label">
            <svg class="svg-icon svg-icon-sm" style="color:#059669"><use href="#icon-wallet"/></svg>
            Tiket Masuk
          </span>
          <strong class="modal-budget-kpi-val" style="color:#059669">${d.hargaTiketMasuk === 0 ? 'Gratis' : formatRupiah(d.hargaTiketMasuk)}</strong>
          <span class="modal-budget-kpi-sub">Kategori: ${escapeHtml(d.rangeHargaTiketLabel)}</span>
        </div>

        <div class="modal-budget-kpi-card">
          <span class="modal-budget-kpi-label">
            <svg class="svg-icon svg-icon-sm" style="color:var(--sea-blue)"><use href="#icon-compass"/></svg>
            Aktivitas Bahari
          </span>
          <strong class="modal-budget-kpi-val">${d.hargaAktivitasMulai ? formatRupiah(d.hargaAktivitasMulai) : 'Sesuai Sewa Alat'}</strong>
          <span class="modal-budget-kpi-sub">${escapeHtml(d.rangeHargaAktivitasLabel || 'Aktivitas Bebas / Mandiri')}</span>
        </div>

        <div class="modal-budget-kpi-card">
          <span class="modal-budget-kpi-label">
            <svg class="svg-icon svg-icon-sm" style="color:#f59e0b"><use href="#icon-tool"/></svg>
            Sewa Alat Min.
          </span>
          <strong class="modal-budget-kpi-val">${d.biayaAlatMin ? formatRupiah(d.biayaAlatMin) : 'Termasuk'}</strong>
          <span class="modal-budget-kpi-sub">${d.hargaPaketWisata ? 'Paket: ' + formatRupiah(d.hargaPaketWisata) : 'Tersedia di Lokasi'}</span>
        </div>

        <div class="modal-budget-kpi-card highlight">
          <span class="modal-budget-kpi-label">
            <svg class="svg-icon svg-icon-sm" style="color:var(--sea-blue)"><use href="#icon-target"/></svg>
            Estimasi Total / Orang
          </span>
          <strong class="modal-budget-kpi-val">${formatRupiah(d.estimasiTotalPerOrang)}</strong>
          <span class="modal-budget-kpi-sub">
            <span class="pill-info-chip affordability-badge affordability-${affordability.key}">${affordability.label}</span>
            <span class="badge-tag-clean" style="font-size:0.68rem;padding:0.15rem 0.5rem;background:var(--sea-blue);color:white">${escapeHtml(d.rangeHargaTotalLabel)}</span>
          </span>
        </div>
      </div>

      <div style="display:grid;grid-template-columns:1fr 1fr;gap:1.5rem">
        <div>
          <h4 style="font-weight:700;color:var(--text-main);margin-bottom:0.6rem">Informasi Umum Destinasi</h4>
          <table class="data-table">
            <tr><th>Kabupaten / Kota</th><td>${escapeHtml(d.kabKota)}</td></tr>
            <tr><th>Provinsi / Wilayah</th><td>${escapeHtml(d.provinsi)} (${escapeHtml(d.wilayah)})</td></tr>
            <tr><th>Jenis Wisata</th><td>${escapeHtml(d.jenisWisata)}</td></tr>
            <tr><th>Tingkat Keahlian</th><td><strong style="color:var(--sea-blue)">${escapeHtml(d.level)}</strong></td></tr>
            <tr><th>Atraksi Unggulan</th><td>${escapeHtml(d.atraksi)}</td></tr>
            <tr><th>Fasilitas Pendukung</th><td>${escapeHtml(d.fasilitasStr)}</td></tr>
          </table>
        </div>
        <div>
          <h4 style="font-weight:700;color:var(--text-main);margin-bottom:0.6rem">Rincian Komponen Biaya</h4>
          <table class="data-table">
            <tr><th>Harga Tiket Masuk</th><td><strong style="color:#059669">${formatRupiah(d.hargaTiketMasuk)}</strong></td></tr>
            <tr><th>Kategori Range Tiket</th><td>${escapeHtml(d.rangeHargaTiketLabel)}</td></tr>
            <tr><th>Biaya Aktivitas Mulai</th><td>${d.hargaAktivitasMulai ? formatRupiah(d.hargaAktivitasMulai) : 'Sesuai sewa alat'}</td></tr>
            <tr><th>Paket Wisata / Kapal</th><td>${d.hargaPaketWisata ? formatRupiah(d.hargaPaketWisata) : '-'}</td></tr>
            <tr><th>Estimasi Total / Orang</th><td><strong style="color:var(--sea-blue);font-size:1.1rem">${formatRupiah(d.estimasiTotalPerOrang)}</strong></td></tr>
            <tr><th>Kategori Range Total</th><td><span class="badge-tag-clean">${escapeHtml(d.rangeHargaTotalLabel)}</span></td></tr>
          </table>
        </div>
      </div>

      <!-- Equipment Table -->
      <div style="margin-top:1.75rem">
        <h4 style="font-weight:700;color:var(--text-main);margin-bottom:0.6rem">Daftar Peralatan &amp; Ketentuan Sewa</h4>
        <div style="overflow-x:auto">
          <table class="data-table">
            <thead>
              <tr>
                <th>Peralatan</th>
                <th>Aktivitas</th>
                <th>Status Sewa</th>
                <th>Harga Sewa</th>
                <th>Rekomendasi Level</th>
                <th>Keterangan Teknis</th>
              </tr>
            </thead>
            <tbody>
              ${d.peralatan.map(eq => `
                <tr>
                  <td><strong>${escapeHtml(eq.nama)}</strong></td>
                  <td>${escapeHtml(eq.kategoriAktivitas)}</td>
                  <td><span class="pill-info-chip" style="background:#ecfdf5;color:#065f46">${escapeHtml(eq.dapatDisewa ? 'Tersedia Disewa' : 'Termasuk Tiket')}</span></td>
                  <td><strong>${eq.hargaSewa ? formatRupiah(eq.hargaSewa) : 'Include'}</strong></td>
                  <td>${escapeHtml(eq.tingkatKeahlian)}</td>
                  <td style="font-size:0.75rem;color:var(--text-muted)">${escapeHtml(eq.keterangan)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <!-- Interactive Calculator -->
      <div class="calc-widget-box">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.75rem;margin-bottom:1rem">
          <div>
            <h4 style="font-weight:800;color:var(--text-main);font-size:1.05rem;margin:0 0 0.25rem 0">Simulasi Budget Rombongan &amp; Sewa Alat</h4>
            <p style="font-size:0.8rem;color:var(--text-muted);margin:0">Hitung estimasi pengeluaran secara real-time berdasarkan jumlah orang dan alat yang dipilih.</p>
          </div>
          <div style="display:flex;align-items:center;gap:0.5rem">
            <label for="calc-people" style="font-size:0.85rem;font-weight:700;color:var(--text-main)">Jumlah Orang:</label>
            <input type="number" id="calc-people" class="calc-people-input" min="1" max="50" value="2">
          </div>
        </div>

        <div class="calc-grid-row">
          <div class="calc-card-block">
            <strong class="calc-card-title">Centang Alat yang Ingin Disewa:</strong>
            <div id="calc-eq-checkboxes" style="display:flex;flex-direction:column;gap:0.45rem;max-height:160px;overflow-y:auto;padding-right:0.25rem">
              ${d.peralatan.filter(eq => eq.hargaSewa > 0).map(eq => `
                <label class="custom-radio-item" style="font-size:0.82rem">
                  <input type="checkbox" class="calc-cb-item" data-price="${eq.hargaSewa}" checked>
                  <span style="color:var(--text-main);font-weight:600">${escapeHtml(eq.nama)} <small style="color:var(--text-muted);font-weight:normal">(+${formatRupiah(eq.hargaSewa)})</small></span>
                </label>
              `).join('') || '<span style="font-size:0.78rem;color:var(--text-muted)">Semua alat sudah termasuk dalam tiket.</span>'}
            </div>
          </div>

          <div class="calc-card-block" style="display:flex;flex-direction:column;justify-content:center">
            <span style="font-size:0.75rem;color:var(--text-muted);font-weight:600;text-transform:uppercase;letter-spacing:0.04em">Total Estimasi Pengeluaran:</span>
            <strong id="calc-total-amount" style="font-family:var(--font-display);font-size:1.85rem;color:var(--accent-coral);font-weight:900;margin:0.25rem 0">Rp 0</strong>
            <span id="calc-per-person-text" style="font-size:0.82rem;color:var(--text-secondary);font-weight:500">Rp 0 / orang</span>
            <div id="calc-range-result" style="margin-top:0.75rem"></div>
          </div>
        </div>
      </div>

      <!-- SEKSI WISATA MARITIM TERDEKAT & PETA LOKASI -->
      <div style="margin-top:1.75rem">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.5rem;margin-bottom:0.75rem">
          <div>
            <div style="display:flex;align-items:center;gap:0.5rem">
              <span style="font-size:1.15rem"></span>
              <h4 style="font-weight:800;color:var(--text-main);font-size:1.05rem;margin:0">
                Peta &amp; Wisata Maritim Terdekat di Sekitar Sini
              </h4>
            </div>
            <p style="font-size:0.8rem;color:var(--text-muted);margin:0.25rem 0 0 0">
              Jelajahi destinasi bahari, pantai, dan pulau lain yang berjarak paling dekat dari <strong>${escapeHtml(d.nama)}</strong>.
            </p>
          </div>
          <span class="badge-tag-clean" style="font-size:0.75rem;background:rgba(2,132,199,0.1);color:var(--sea-blue)" id="modal-nearby-count-badge">
            Wisata Bahari Sekitar
          </span>
        </div>

        <!-- PETA LEAFLET INTERAKTIF DESTINASI & WISATA BAHARI TERDEKAT -->
        <div id="modal-map-${d.id}" style="width:100%;height:320px;border-radius:var(--radius-md);border:1px solid var(--border-subtle);margin-bottom:0.75rem;background:var(--bg-subtle)"></div>

        <!-- LEGENDA MINI PETA MODAL -->
        <div style="display:flex;gap:1.25rem;align-items:center;margin-bottom:0.85rem;padding:0.55rem 0.95rem;background:var(--bg-subtle);border:1px solid var(--border-subtle);border-radius:var(--radius-md);font-size:0.76rem;flex-wrap:wrap">
          <div style="display:flex;align-items:center;gap:0.4rem">
            <span style="display:inline-block;width:14px;height:14px;background:#ef4444;border-radius:50%;border:2px solid white;box-shadow:0 0 8px rgba(239,68,68,0.9)"></span>
            <strong>Lokasi Pilihan: ${escapeHtml(d.nama)}</strong>
          </div>
          <div style="display:flex;align-items:center;gap:0.4rem">
            <span style="display:inline-block;width:14px;height:14px;background:#0284c7;border-radius:50%;border:2px solid white;box-shadow:0 0 8px rgba(2,132,199,0.9)"></span>
            <strong>Spot Wisata Bahari Sekitar</strong>
          </div>
          <div style="margin-left:auto;color:var(--text-muted);font-size:0.72rem">
            <em> Garis biru menunjukkan jarak langsung (Haversine Formula)</em>
          </div>
        </div>

        <!-- SUBJUDUL DAFTAR KARTU WISATA TERDEKAT -->
        <div style="margin:0.85rem 0 0.6rem 0;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.4rem">
          <div style="display:flex;align-items:center;gap:0.45rem">
            <span style="font-size:1rem">🏖️</span>
            <h5 style="font-size:0.92rem;font-weight:700;color:var(--text-main);margin:0">
              Daftar Destinasi Bahari Terdekat yang Bisa Dikunjungi:
            </h5>
          </div>
          <span style="font-size:0.75rem;color:var(--text-muted);font-style:italic">
            💡 Urut dari jarak terdekat • Klik kartu untuk melihat detail
          </span>
        </div>

        <!-- DAFTAR KARTU WISATA MARITIM TERDEKAT -->
        <div class="nearby-spots-grid" id="modal-nearby-spots-list" style="display:grid;grid-template-columns:repeat(auto-fit, minmax(240px, 1fr));gap:0.85rem">
          <!-- Populated by initModalMap -->
        </div>
      </div>

      <!-- KULINER SEKITAR DESTINASI -->
      ${d.kuliner && d.kuliner.length ? `
        <div class="culinary-section-wrap">
          <div class="culinary-section-head">
            <div>
              <h4 class="culinary-section-title">Kuliner &amp; Seafood Sekitar ${escapeHtml(d.nama)}</h4>
              <p class="culinary-section-sub">Rekomendasi tempat makan pesisir terdekat dari lokasi wisata.</p>
            </div>
            <span class="culinary-count-pill">${d.kuliner.length} Tempat Kuliner</span>
          </div>
          <div class="culinary-cards-grid">
            ${d.kuliner.map(c => `
              <div class="culinary-spot-card">
                <div class="culinary-card-top">
                  <strong class="culinary-card-name">${escapeHtml(c.nama)}</strong>
                  <span class="culinary-rating-badge">
                    <svg viewBox="0 0 24 24" fill="currentColor" width="12" height="12" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                    ${c.rating || '4.5'}
                  </span>
                </div>
                <span class="culinary-category-label">${escapeHtml(c.kategori || 'Kuliner Pesisir')}</span>
                <div class="culinary-menu-box">
                  <span class="culinary-menu-label">Menu Andalan</span>
                  <span class="culinary-menu-text">${escapeHtml(c.menuAndalan || '-')}</span>
                </div>
                <div class="culinary-card-footer">
                  <span class="culinary-price-text">
                    <svg class="svg-icon svg-icon-xs" aria-hidden="true"><use href="#icon-wallet"/></svg>
                    ${escapeHtml(c.estimasiHarga || '-')}
                  </span>
                  <span class="culinary-dist-pill">
                    <svg class="svg-icon svg-icon-xs" aria-hidden="true"><use href="#icon-pin"/></svg>
                    ${c.jarakKm || '-'} km
                  </span>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}
    `;

    initModalCalculator(d);
    initModalMap(d);
  } catch (err) {
    console.error("Gagal open modal:", err);
    if (body) {
      body.innerHTML = `
        <div style="padding:2.5rem;text-align:center;color:var(--text-muted)">
          <p style="font-weight:700;color:var(--text-main);margin-bottom:0.4rem">Terjadi Kendala Memuat Detail</p>
          <p style="font-size:0.85rem">Silakan coba buka kembali atau pilih destinasi lainnya.</p>
        </div>
      `;
    }
  }
}

function initModalMap(dest) {
  const mapDivId = `modal-map-${dest.id}`;
  const mapEl = document.getElementById(mapDivId);
  if (!mapEl || typeof L === 'undefined') return;

  if (window._modalMapInstance) {
    window._modalMapInstance.remove();
    window._modalMapInstance = null;
  }

  const lat = dest.latitude || -2.5;
  const lon = dest.longitude || 118.0;

  const map = L.map(mapDivId, {
    zoomControl: true,
    scrollWheelZoom: false
  }).setView([lat, lon], 12);

  window._modalMapInstance = map;

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors'
  }).addTo(map);

  // Marker Destinasi Utama (Warna Merah dengan denyut pin)
  const currentPinIcon = L.divIcon({
    className: 'current-modal-pin',
    html: `
      <div style="background:#ef4444;color:white;width:32px;height:32px;border-radius:50%;display:grid;place-items:center;font-size:15px;box-shadow:0 0 16px rgba(239,68,68,0.95);border:3px solid white;font-weight:bold">
        
      </div>
    `,
    iconSize: [32, 32],
    iconAnchor: [16, 16]
  });

  const destMarker = L.marker([lat, lon], {
    icon: currentPinIcon,
    title: dest.nama,
    zIndexOffset: 1000
  }).addTo(map);

  destMarker.bindPopup(`
    <div style="font-size:0.85rem;min-width:190px">
      <div style="color:#ef4444;font-size:0.7rem;font-weight:800;text-transform:uppercase;margin-bottom:2px"> Destinasi Saat Ini</div>
      <strong style="color:var(--text-main);font-size:0.95rem;display:block;margin-bottom:2px">${escapeHtml(dest.nama)}</strong>
      <span style="color:#64748b;font-size:0.75rem;display:block"> ${escapeHtml(dest.lokasi)}</span>
      <div style="margin-top:0.4rem;font-size:0.72rem;background:#fef2f2;color:#b91c1c;padding:3px 6px;border-radius:4px;font-weight:700">
        Kategori: ${escapeHtml(dest.jenisWisata || 'Wisata Bahari')}
      </div>
    </div>
  `).openPopup();

  // Hitung jarak ke seluruh destinasi maritim lainnya dan ambil 5 terdekat
  const all = APP_STATE.allDestinations || [];
  const nearbySpots = all
    .filter(other => other.id !== dest.id && typeof other.latitude === 'number' && typeof other.longitude === 'number')
    .map(other => {
      const dist = haversineDistKm(lat, lon, other.latitude, other.longitude);
      return { ...other, distanceKm: dist };
    })
    .sort((a, b) => a.distanceKm - b.distanceKm)
    .slice(0, 5); // 5 destinasi bahari terdekat

  const bounds = L.latLngBounds([[lat, lon]]);

  // Pin untuk Destinasi Terdekat (Biru Bahari)
  nearbySpots.forEach((spot, idx) => {
    bounds.extend([spot.latitude, spot.longitude]);

    const spotIcon = L.divIcon({
      className: 'nearby-spot-pin',
      html: `
        <div style="background:#0284c7;color:white;width:28px;height:28px;border-radius:50%;display:grid;place-items:center;font-size:12px;box-shadow:0 3px 10px rgba(2,132,199,0.5);border:2px solid white;font-weight:800">
          ${idx + 1}
        </div>
      `,
      iconSize: [28, 28],
      iconAnchor: [14, 14]
    });

    const spotMarker = L.marker([spot.latitude, spot.longitude], { icon: spotIcon }).addTo(map);

    spotMarker.bindPopup(`
      <div style="font-size:0.84rem;min-width:210px">
        <span style="color:#0284c7;font-size:0.7rem;font-weight:800;text-transform:uppercase">#${idx + 1} Terdekat ( ${spot.distanceKm} km)</span>
        <strong style="color:var(--text-main);font-size:0.95rem;display:block;margin:3px 0">${escapeHtml(spot.nama)}</strong>
        <span style="color:#64748b;font-size:0.74rem;display:block;margin-bottom:6px"> ${escapeHtml(spot.lokasi)}</span>
        <div style="display:flex;gap:4px;margin-bottom:8px">
          <span style="background:#e0f2fe;color:#0284c7;font-size:0.68rem;padding:2px 6px;border-radius:4px;font-weight:700">${escapeHtml(spot.level)}</span>
          <span style="background:#ecfdf5;color:#059669;font-size:0.68rem;padding:2px 6px;border-radius:4px;font-weight:700">${formatRupiah(spot.estimasiTotalPerOrang)}</span>
        </div>
        <button type="button" class="btn-search-exec" style="width:100%;height:32px;font-size:0.78rem;padding:0" onclick="openDestinationModal('${spot.id}')">
          Buka Wisata Ini →
        </button>
      </div>
    `);

    // Tambahkan garis putus-putus penghubung
    L.polyline([[lat, lon], [spot.latitude, spot.longitude]], {
      color: '#0ea5e9',
      weight: 2.5,
      opacity: 0.7,
      dashArray: '6, 8'
    }).addTo(map);
  });

  // Render kartu destinasi bahari terdekat di bawah peta modal
  const containerList = document.getElementById('modal-nearby-spots-list');
  const badgeCount = document.getElementById('modal-nearby-count-badge');
  if (badgeCount) {
    badgeCount.textContent = `${nearbySpots.length} Destinasi Bahari Terdekat`;
  }

  if (containerList) {
    if (nearbySpots.length === 0) {
      containerList.innerHTML = '<div style="padding:1rem;color:var(--text-muted);font-size:0.85rem">Tidak ada destinasi bahari terdekat lainnya yang terdaftar di area ini.</div>';
    } else {
      containerList.innerHTML = nearbySpots.map((spot, idx) => {
        const photoUrl = spot.foto || getPhotoForDestination(spot);
        return `
          <div class="nearby-spot-modal-card" style="background:var(--bg-subtle);border:1px solid var(--border-subtle);border-radius:var(--radius-md);padding:0.85rem;display:flex;flex-direction:column;gap:0.45rem;cursor:pointer;transition:transform 0.2s ease, box-shadow 0.2s ease" onclick="if (!event.target.closest('.photo-attribution')) openDestinationModal('${spot.id}')" title="Klik untuk membuka detail wisata ini">
            <div style="display:flex;gap:0.75rem;align-items:center">
              <img src="${photoUrl}" style="width:58px;height:58px;border-radius:8px;object-fit:cover;flex-shrink:0" alt="${escapeHtml(spot.nama)}" loading="lazy">
              <div style="overflow:hidden">
                <div style="display:flex;align-items:center;gap:0.35rem">
                  <span style="background:var(--sea-blue);color:white;width:20px;height:20px;border-radius:50%;display:grid;place-items:center;font-size:0.68rem;font-weight:800;flex-shrink:0">${idx + 1}</span>
                  <strong style="color:var(--text-main);font-size:0.88rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block">${escapeHtml(spot.nama)}</strong>
                </div>
                <span style="font-size:0.74rem;color:var(--text-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block"> ${escapeHtml(spot.lokasi)}</span>
                <span style="font-size:0.7rem;color:var(--sea-blue);font-weight:600">${escapeHtml(spot.jenisWisata)}</span>
              </div>
            </div>
            ${renderPhotoAttribution(spot)}
            <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.74rem;padding-top:0.4rem;border-top:1px dashed var(--border-subtle)">
              <span style="color:#059669;font-weight:700">${formatRupiah(spot.estimasiTotalPerOrang)}</span>
              <span class="badge-tag-clean" style="font-size:0.7rem;background:rgba(2,132,199,0.12);color:var(--sea-blue);font-weight:800">
                 ${spot.distanceKm} km
              </span>
            </div>
          </div>
        `;
      }).join('');
    }
  }

  if (nearbySpots.length > 0) {
    map.fitBounds(bounds, { padding: [40, 40] });
  }

  setTimeout(() => {
    map.invalidateSize();
  }, 250);
}

function initModalCalculator(d) {
  const peopleInput = document.getElementById('calc-people');
  const totalAmount = document.getElementById('calc-total-amount');
  const perPersonText = document.getElementById('calc-per-person-text');
  const rangeResult = document.getElementById('calc-range-result');

  function calculate() {
    const people = Math.max(1, parseInt(peopleInput.value, 10) || 1);
    let eqCost = 0;

    document.querySelectorAll('.calc-cb-item').forEach(cb => {
      if (cb.checked) {
        eqCost += parseInt(cb.dataset.price, 10);
      }
    });

    const perPerson = d.hargaTiketMasuk + eqCost;
    const grandTotal = perPerson * people;

    totalAmount.textContent = formatRupiah(grandTotal);
    perPersonText.textContent = `${formatRupiah(perPerson)} per orang (Tiket ${formatRupiah(d.hargaTiketMasuk)} + Sewa Alat ${formatRupiah(eqCost)})`;

    let rangeLabel = '< Rp100.000';
    if (perPerson <= 100000) rangeLabel = '< Rp100.000';
    else if (perPerson <= 250000) rangeLabel = 'Rp100.000 – Rp250.000';
    else if (perPerson <= 500000) rangeLabel = 'Rp250.000 – Rp500.000';
    else if (perPerson <= 1000000) rangeLabel = 'Rp500.000 – Rp1.000.000';
    else rangeLabel = '> Rp1.000.000';

    rangeResult.innerHTML = `<span class="badge-tag-clean" style="background:#0284c7;color:white">Kategori Range: ${rangeLabel}</span>`;
  }

  peopleInput.addEventListener('input', calculate);
  document.querySelectorAll('.calc-cb-item').forEach(cb => cb.addEventListener('change', calculate));
  calculate();
}

function generateTurtleForDest(d) {
  return `@prefix maritim: <http://wisatamaritim.id/ontology#> .
@prefix data: <http://wisatamaritim.id/resource/> .
@prefix xsd: <http://www.w3.org/2001/XMLSchema#> .

data:destinasi_${d.id} a maritim:DestinasiWisata ;
    maritim:kode "${d.id}" ;
    maritim:namaDestinasi "${d.nama}" ;
    maritim:lokasiLengkap "${d.lokasi}" ;
    maritim:provinsi "${d.provinsi}" ;
    maritim:wilayah "${d.wilayah}" ;
    maritim:cocokUntukTingkat data:Tingkat_${d.level.replace(/\s+/g, '')} ;
    maritim:hargaTiketMasuk "${d.hargaTiketMasuk}"^^xsd:integer ;
    maritim:kategoriHargaTiket data:Range_${d.rangeHargaTiket} ;
    maritim:estimasiTotalBiaya "${d.estimasiTotalPerOrang}"^^xsd:integer ;
    maritim:kategoriHargaTotal data:Range_${d.rangeHargaTotal} ;
    ${d.aktivitas.map(a => `maritim:memilikiAktivitas data:aktivitas_${a.replace(/\s+/g, '_')}`).join(' ;\n    ')} ;
    ${d.peralatan.map((eq, i) => `maritim:memilikiPenawaranAlat data:offer_${d.id}_${i}`).join(' ;\n    ')} .`;
}

// ==============================================================================
// KNOWLEDGE GRAPH CANVAS (SMOOTH & INTERACTIVE)
// ==============================================================================
function renderKnowledgeGraph(graphData) {
  const canvas = document.getElementById('kg-canvas');
  if (!canvas || !graphData) return;

  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  canvas.width = rect.width * dpr;
  canvas.height = rect.height * dpr;
  ctx.scale(dpr, dpr);

  const width = rect.width;
  const height = rect.height;

  const nodes = graphData.nodes.map((n, i) => {
    const isRoot = n.type === 'destinasi';
    const angle = (i / graphData.nodes.length) * Math.PI * 2;
    const radius = isRoot ? 0 : 140 + (i % 3) * 25;
    return {
      ...n,
      x: isRoot ? width / 2 : width / 2 + Math.cos(angle) * radius,
      y: isRoot ? height / 2 : height / 2 + Math.sin(angle) * radius,
      radius: isRoot ? 26 : 14
    };
  });

  const nodeMap = {};
  nodes.forEach(n => nodeMap[n.id] = n);

  const links = graphData.links.map(l => ({
    source: nodeMap[l.source] || nodes[0],
    target: nodeMap[l.target] || nodes[0],
    label: l.label
  }));

  const colors = {
    destinasi: '#0284c7',
    keahlian: '#10b981',
    rangeHarga: '#f59e0b',
    lokasi: '#14b8a6',
    aktivitas: '#3b82f6',
    peralatan: '#ec4899',
    fasilitas: '#8b5cf6'
  };

  function draw() {
    ctx.clearRect(0, 0, width, height);

    // Links
    links.forEach(link => {
      ctx.beginPath();
      ctx.moveTo(link.source.x, link.source.y);
      ctx.lineTo(link.target.x, link.target.y);
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      const midX = (link.source.x + link.target.x) / 2;
      const midY = (link.source.y + link.target.y) / 2;
      ctx.fillStyle = '#94a3b8';
      ctx.font = '9px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(link.label, midX, midY - 2);
    });

    // Nodes
    nodes.forEach(node => {
      ctx.beginPath();
      ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
      ctx.fillStyle = colors[node.type] || '#64748b';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();

      ctx.fillStyle = '#f8fafc';
      ctx.font = node.type === 'destinasi' ? 'bold 11px "Plus Jakarta Sans", sans-serif' : '10px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(node.label, node.x, node.y + node.radius + 12);
    });
  }

  draw();

  let dragged = null;
  canvas.onmousedown = (e) => {
    const mx = e.offsetX;
    const my = e.offsetY;
    dragged = nodes.find(n => Math.hypot(n.x - mx, n.y - my) < n.radius + 6);
  };
  canvas.onmousemove = (e) => {
    if (dragged) {
      dragged.x = e.offsetX;
      dragged.y = e.offsetY;
      draw();
    }
  };
  window.onmouseup = () => { dragged = null; };
}

// ==============================================================================
// ALL DESTINATIONS LOADER & FAVORITES CONTROLLER
// ==============================================================================
async function loadAllDestinations() {
  if (APP_STATE.allDestinations && APP_STATE.allDestinations.length > 0) {
    updateIslandDestinationCounts(APP_STATE.allDestinations);
    return APP_STATE.allDestinations;
  }
  try {
    const res = await fetch(`/api/search?_v=${Date.now()}`);
    const data = await res.json();
    APP_STATE.allDestinations = data.results || [];
    updateIslandDestinationCounts(APP_STATE.allDestinations);
    return APP_STATE.allDestinations;
  } catch (err) {
    console.error('Gagal memuat seluruh destinasi:', err);
    return [];
  }
}

function updateIslandDestinationCounts(destinations) {
  if (!Array.isArray(destinations) || destinations.length === 0) return;

  document.querySelectorAll('#explorer-wilayah-pills .filter-pill-opt').forEach(btn => {
    const wilayah = btn.dataset.wil || '';
    const provinsi = btn.dataset.prov || '';
    let count;

    if (!wilayah) {
      count = destinations.length;
    } else if (provinsi) {
      const provinces = provinsi.split(',').map(value => value.trim());
      count = destinations.filter(dest =>
        dest.wilayah === wilayah &&
        provinces.includes(dest.provinsi)
      ).length;
    } else {
      count = destinations.filter(dest => dest.wilayah === wilayah).length;
    }

    const countElement = btn.querySelector('.island-pill-count');
    if (countElement) countElement.textContent = `${count} Wisata`;
  });

  const activeCount = document.getElementById('island-active-count');
  if (activeCount) {
    const activeButton = document.querySelector('#explorer-wilayah-pills .filter-pill-opt.active');
    const name = activeButton?.querySelector('.island-pill-name')?.textContent;
    const count = activeButton?.querySelector('.island-pill-count')?.textContent;
    activeCount.textContent = name && count ? `(${count})` : `(${destinations.length} Destinasi)`;
  }
}

function updateFavoriteBadge() {
  const count = (APP_STATE.favorites || []).length;
  const deskBadge = document.getElementById('desktop-fav-count');
  const mobBadge = document.getElementById('mobile-fav-count');

  if (deskBadge) {
    deskBadge.textContent = count;
    deskBadge.style.display = count > 0 ? 'inline-flex' : 'none';
  }
  if (mobBadge) {
    mobBadge.textContent = count;
    mobBadge.style.display = count > 0 ? 'inline-flex' : 'none';
  }
}

function toggleFavorite(id) {
  if (!id) return;
  if (APP_STATE.favorites.includes(id)) {
    APP_STATE.favorites = APP_STATE.favorites.filter(x => x !== id);
  } else {
    APP_STATE.favorites.push(id);
  }
  localStorage.setItem('imj_fav', JSON.stringify(APP_STATE.favorites));

  // Sinkronkan seluruh tombol bookmark di kartu
  document.querySelectorAll(`.btn-card-bookmark[data-fav="${id}"]`).forEach(btn => {
    const isFav = APP_STATE.favorites.includes(id);
    btn.classList.toggle('active', isFav);
  });

  // Sinkronkan bookmark di modal jika sedang terbuka
  const modalFavBtn = document.getElementById('modal-dest-fav-btn');
  if (modalFavBtn && modalFavBtn.dataset.fav === id) {
    modalFavBtn.classList.toggle('active', APP_STATE.favorites.includes(id));
  }

  updateFavoriteBadge();
  renderFavoritesView();
}

async function renderFavoritesView() {
  const grid = document.getElementById('favorites-cards-grid');
  if (!grid) return;

  updateFavoriteBadge();

  if (!APP_STATE.favorites || APP_STATE.favorites.length === 0) {
    renderDestinationCards([], 'favorites-cards-grid');
    return;
  }

  // Muat semua destinasi jika belum ada
  const all = await loadAllDestinations();
  const favItems = all.filter(d => APP_STATE.favorites.includes(d.id));
  renderDestinationCards(favItems, 'favorites-cards-grid');
}

// ==============================================================================
// REKOMENDASI TERDEKAT (GEOLOCATION API & FALLBACK KOTA)
// ==============================================================================
const CITY_PRESETS = {
  jakarta: { name: 'Jakarta / Jabodetabek', lat: -6.2088, lon: 106.8456 },
  medan: { name: 'Medan (Sumut)', lat: 3.5952, lon: 98.6722 },
  padang: { name: 'Padang (Sumbar)', lat: -0.9471, lon: 100.4172 },
  semarang: { name: 'Semarang (Jateng)', lat: -6.9667, lon: 110.4167 },
  surabaya: { name: 'Surabaya (Jatim)', lat: -7.2575, lon: 112.7521 },
  denpasar: { name: 'Denpasar (Bali)', lat: -8.6705, lon: 115.2126 },
  mataram: { name: 'Mataram (Lombok)', lat: -8.5833, lon: 116.1167 },
  balikpapan: { name: 'Balikpapan (Kaltim)', lat: -1.2379, lon: 116.8289 },
  makassar: { name: 'Makassar (Sulsel)', lat: -5.1477, lon: 119.4069 },
  manado: { name: 'Manado (Sulut)', lat: 1.4748, lon: 124.8428 },
  ambon: { name: 'Ambon (Maluku)', lat: -3.6547, lon: 128.1906 },
  jayapura: { name: 'Jayapura (Papua)', lat: -2.5337, lon: 140.7181 }
};

let userLocationCoords = null;
let homeNearbyMapInstance = null;

function haversineDistKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const toRad = d => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

// Menghitung bearing derajat dan arah mata angin kompas (Utara, Timur Laut, dst.)
function calculateBearing(lat1, lon1, lat2, lon2) {
  const toRad = d => (d * Math.PI) / 180;
  const toDeg = r => (r * 180) / Math.PI;
  const phi1 = toRad(lat1);
  const phi2 = toRad(lat2);
  const dLambda = toRad(lon2 - lon1);

  const y = Math.sin(dLambda) * Math.cos(phi2);
  const x = Math.cos(phi1) * Math.sin(phi2) - Math.sin(phi1) * Math.cos(phi2) * Math.cos(dLambda);
  let brng = (toDeg(Math.atan2(y, x)) + 360) % 360;

  const points = ['Utara', 'Timur Laut', 'Timur', 'Tenggara', 'Selatan', 'Barat Daya', 'Barat', 'Barat Laut'];
  const arrows = ['↑', '↗', '→', '↘', '↓', '↙', '←', '↖'];
  const idx = Math.round(brng / 45) % 8;

  return {
    degrees: Math.round(brng),
    direction: points[idx],
    arrow: arrows[idx]
  };
}

function initHomeNearbyMap(refLat, refLon, sourceLabel, topSpots) {
  const mapEl = document.getElementById('home-nearby-map');
  if (!mapEl || typeof L === 'undefined') return;

  if (homeNearbyMapInstance) {
    homeNearbyMapInstance.remove();
    homeNearbyMapInstance = null;
  }

  const map = L.map('home-nearby-map', {
    center: [refLat, refLon],
    zoom: 8,
    scrollWheelZoom: false
  });
  homeNearbyMapInstance = map;

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors'
  }).addTo(map);

  // Pin Titik Acuan / GPS Pengguna (Merah dengan Efek Radar Berdenyut)
  const userPinIcon = L.divIcon({
    className: 'home-user-pin',
    html: `
      <div style="position:relative;width:34px;height:34px;display:grid;place-items:center">
        <div style="position:absolute;width:34px;height:34px;border-radius:50%;background:rgba(239,68,68,0.35);animation:pulse-ring 2s infinite"></div>
        <div style="background:#ef4444;color:white;width:24px;height:24px;border-radius:50%;display:grid;place-items:center;font-size:12px;box-shadow:0 0 10px rgba(239,68,68,0.8);border:2.5px solid white;font-weight:900;z-index:2">
          
        </div>
      </div>
    `,
    iconSize: [34, 34],
    iconAnchor: [17, 17]
  });

  const userMarker = L.marker([refLat, refLon], { icon: userPinIcon }).addTo(map);
  userMarker.bindPopup(`
    <div style="font-size:0.84rem;min-width:200px">
      <span style="color:#ef4444;font-size:0.7rem;font-weight:800;text-transform:uppercase">Titik Acuan Anda</span>
      <strong style="color:var(--text-main);font-size:0.95rem;display:block;margin:3px 0">${escapeHtml(sourceLabel)}</strong>
      <span style="color:#64748b;font-size:0.74rem">Koordinat: ${refLat.toFixed(4)}, ${refLon.toFixed(4)}</span>
    </div>
  `).openPopup();

  const bounds = L.latLngBounds([[refLat, refLon]]);

  topSpots.forEach((spot, idx) => {
    if (typeof spot.latitude !== 'number' || typeof spot.longitude !== 'number') return;
    bounds.extend([spot.latitude, spot.longitude]);

    const bearing = calculateBearing(refLat, refLon, spot.latitude, spot.longitude);

    // Marker Peringkat 1 s/d 6 dengan nomor dan warna kontras
    const spotIcon = L.divIcon({
      className: 'home-spot-pin',
      html: `
        <div style="background:#0284c7;color:white;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;font-size:13px;box-shadow:0 3px 10px rgba(2,132,199,0.5);border:2.5px solid white;font-weight:800;cursor:pointer">
          ${idx + 1}
        </div>
      `,
      iconSize: [30, 30],
      iconAnchor: [15, 15]
    });

    const marker = L.marker([spot.latitude, spot.longitude], { icon: spotIcon }).addTo(map);
    marker.bindPopup(`
      <div style="font-size:0.84rem;min-width:220px;max-width:250px">
        <span style="color:#0284c7;font-size:0.7rem;font-weight:800;text-transform:uppercase">#${idx + 1} Terdekat ·  ${bearing.arrow} ${spot.distanceKm} km (${bearing.direction})</span>
        <strong style="color:var(--text-main);font-size:0.95rem;display:block;margin:4px 0 2px 0">${escapeHtml(spot.nama)}</strong>
        <span style="color:#64748b;font-size:0.75rem;display:block;margin-bottom:6px"> ${escapeHtml(spot.lokasi)}</span>
        <div style="display:flex;gap:4px;margin-bottom:8px">
          <span style="background:#e0f2fe;color:#0284c7;font-size:0.68rem;padding:2px 6px;border-radius:4px;font-weight:700">${escapeHtml(spot.level)}</span>
          <span style="background:#ecfdf5;color:#059669;font-size:0.68rem;padding:2px 6px;border-radius:4px;font-weight:700">${formatRupiah(spot.estimasiTotalPerOrang)}</span>
        </div>
        <button type="button" class="btn-search-exec" style="width:100%;height:32px;font-size:0.78rem;padding:0" onclick="openDestinationModal('${spot.id}')">
          Buka Detail Wisata →
        </button>
      </div>
    `);

    // Garis putus-putus dengan panah/garis langsung dari user ke destinasi
    L.polyline([[refLat, refLon], [spot.latitude, spot.longitude]], {
      color: '#0ea5e9',
      weight: 2.5,
      opacity: 0.75,
      dashArray: '5, 8'
    }).addTo(map);
  });

  if (topSpots.length > 0) {
    map.fitBounds(bounds, { padding: [45, 45] });
  }

  setTimeout(() => {
    map.invalidateSize();
  }, 250);
}

async function renderNearbyDestinations(refLat, refLon, sourceLabel) {
  const grid = document.getElementById('nearby-destinations-grid');
  const statusEl = document.getElementById('nearby-status-text');
  if (!grid) return;

  if (statusEl) {
    statusEl.innerHTML = ` Menampilkan rekomendasi wisata bahari terdekat dari: <strong style="color:var(--sea-blue)">${escapeHtml(sourceLabel)}</strong>`;
  }

  const all = await loadAllDestinations();
  if (!all || all.length === 0) return;

  const withDist = all.map(d => {
    const lat = d.latitude || -2.5;
    const lon = d.longitude || 118.0;
    const dist = haversineDistKm(refLat, refLon, lat, lon);
    const bearing = calculateBearing(refLat, refLon, lat, lon);
    return { ...d, distanceKm: dist, bearing };
  });

  withDist.sort((a, b) => a.distanceKm - b.distanceKm);
  const top6 = withDist.slice(0, 6);

  // Render Peta Interaktif & Radar Terdekat di Beranda
  initHomeNearbyMap(refLat, refLon, sourceLabel, top6);

  grid.innerHTML = top6.map((d, idx) => {
    const photoUrl = d.foto || getPhotoForDestination(d);
    const isFav = APP_STATE.favorites.includes(d.id);
    const skillClass = `skill-${(d.level || 'pemula').toLowerCase().split(' ')[0]}`;

    return `
      <article class="card-destination-pro" data-id="${d.id}">
        <div class="card-photo-banner">
          <img src="${photoUrl}" alt="${escapeHtml(d.nama)}" loading="lazy">
          <div class="card-photo-overlay">
            <div class="card-badge-row">
              <span class="badge-tag-clean" style="background:#0284c7;color:white;font-weight:700">
                #${idx + 1} Terdekat ·  ${d.bearing.arrow} ${d.distanceKm} km ${d.bearing.direction}
              </span>
              <button type="button" class="btn-card-bookmark ${isFav ? 'active' : ''}" data-fav="${d.id}" title="Simpan Destinasi">
                <svg class="svg-icon svg-icon-sm"><use href="#icon-heart"/></svg>
              </button>
            </div>
            <div class="card-header-titles">
              <span class="card-code-tag">${d.id} · ${escapeHtml(d.wilayah)}</span>
              <h3 class="card-dest-name">${escapeHtml(d.nama)}</h3>
              <span class="card-dest-location">
                <svg class="svg-icon svg-icon-sm"><use href="#icon-pin"/></svg>
                ${escapeHtml(d.lokasi)}
              </span>
              ${renderPhotoAttribution(d)}
            </div>
          </div>
        </div>

        <div class="card-body-pro">
          <div class="card-pills-row">
            <span class="pill-info-chip ${skillClass}">Level: ${escapeHtml(d.level)}</span>
            <span class="pill-info-chip price-badge">${escapeHtml(d.rangeHargaTotalLabel)}</span>
          </div>

          <div class="equipment-section-preview">
            <div class="equipment-preview-head">
              <span>Fasilitas &amp; Aktivitas</span>
              <small>${escapeHtml(d.jenisWisata)}</small>
            </div>
            <div class="equipment-chips-wrap">
              <span class="mini-gear-tag"> ${(d.aktivitas || []).slice(0, 2).join(', ')}</span>
              <span class="mini-gear-tag"> ${escapeHtml(d.kabKota || d.lokasi.split(',')[0])}</span>
            </div>
          </div>

          <div class="card-action-footer">
            <div class="price-display-unit">
              <span>Estimasi Biaya</span>
              <strong>${formatRupiah(d.estimasiTotalPerOrang)}</strong>
            </div>
            <button type="button" class="btn-open-detail-pro" data-open="${d.id}">
              <span>Detail &amp; Wisata Sekitar</span>
              <svg class="svg-icon svg-icon-sm"><use href="#icon-arrow-right"/></svg>
            </button>
          </div>
        </div>
      </article>
    `;
  }).join('');

  // Klik seluruh kotak kartu untuk langsung membuka modal detail
  grid.querySelectorAll('.card-destination-pro').forEach(card => {
    card.addEventListener('click', (e) => {
      // Abaikan jika klik tombol bookmark agar aksi simpan favorit tidak tertimpa
      if (e.target.closest('.btn-card-bookmark')) return;
      openDestinationModal(card.dataset.id);
    });
  });

  grid.querySelectorAll('.btn-card-bookmark').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleFavorite(btn.dataset.fav);
    });
  });
}

function initNearbyRecommendations() {
  const detectBtn = document.getElementById('btn-detect-gps');
  const citySelect = document.getElementById('select-city-fallback');

  // Default awal gunakan kota Jakarta
  renderNearbyDestinations(CITY_PRESETS.jakarta.lat, CITY_PRESETS.jakarta.lon, CITY_PRESETS.jakarta.name);

  if (citySelect) {
    citySelect.addEventListener('change', (e) => {
      const cityKey = e.target.value;
      if (cityKey && CITY_PRESETS[cityKey]) {
        userLocationCoords = { ...CITY_PRESETS[cityKey], isGps: false };
        renderNearbyDestinations(userLocationCoords.lat, userLocationCoords.lon, `${userLocationCoords.name} (Pilihan Manual)`);
      }
    });
  }

  if (detectBtn) {
    detectBtn.addEventListener('click', () => {
      if (!navigator.geolocation) {
        alert('Browser Anda tidak mendukung Geolocation API. Silakan pilih kota acuan manual.');
        return;
      }

      detectBtn.disabled = true;
      detectBtn.innerHTML = '<span>Mendeteksi GPS...</span>';

      navigator.geolocation.getCurrentPosition(
        (pos) => {
          detectBtn.disabled = false;
          detectBtn.innerHTML = '<svg class="svg-icon svg-icon-sm"><use href="#icon-pin"/></svg><span>Lokasi GPS Terhubung</span>';
          userLocationCoords = {
            lat: pos.coords.latitude,
            lon: pos.coords.longitude,
            name: `Koordinat GPS (${pos.coords.latitude.toFixed(3)}, ${pos.coords.longitude.toFixed(3)})`,
            isGps: true
          };
          renderNearbyDestinations(userLocationCoords.lat, userLocationCoords.lon, userLocationCoords.name);
        },
        (err) => {
          detectBtn.disabled = false;
          detectBtn.innerHTML = '<svg class="svg-icon svg-icon-sm"><use href="#icon-pin"/></svg><span>Deteksi Lokasi GPS</span>';
          console.warn('Geolocation denied or failed:', err);
          alert('Izin lokasi ditolak atau tidak tersedia. Sistem menggunakan kota acuan dari dropdown.');
        },
        { timeout: 10000, enableHighAccuracy: true }
      );
    });
  }
}

// ==============================================================================
// EKSPLORASI PETA NUSANTARA (LEAFLET INTERAKTIF)
// ==============================================================================
let indonesiaMapInstance = null;
let mapMarkerLayer = null;

const REGION_MAP_VIEWS = {
  '': { center: [-2.5, 118.0], zoom: 5 },
  'Sumatra': { center: [0.5, 101.5], zoom: 6 },
  'Jawa': { center: [-7.5, 110.5], zoom: 7 },
  'Bali & Nusa Tenggara': { center: [-8.6, 117.5], zoom: 7 },
  'Kalimantan': { center: [0.5, 114.5], zoom: 6 },
  'Sulawesi': { center: [-2.5, 121.5], zoom: 6 },
  'Maluku': { center: [-3.2, 129.5], zoom: 6 },
  'Papua': { center: [-4.0, 136.5], zoom: 6 }
};

async function renderIndonesiaMapView() {
  const container = document.getElementById('indonesia-map-container');
  if (!container) return;

  if (typeof L === 'undefined') {
    console.warn('Leaflet library (L) belum siap, mencoba ulang sesaat lagi...');
    setTimeout(renderIndonesiaMapView, 250);
    return;
  }

  // Bersihkan ID instance leaflet lama jika container pernah di-mount tapi instance hilang
  if (container._leaflet_id && !indonesiaMapInstance) {
    container._leaflet_id = null;
  }

  if (!indonesiaMapInstance) {
    try {
      indonesiaMapInstance = L.map('indonesia-map-container', {
        center: [-2.5, 118.0],
        zoom: 5,
        minZoom: 4,
        maxZoom: 18,
        scrollWheelZoom: true
      });

      // Layer ubin OpenStreetMap (100% gratis, bebas watermark, tanpa API key)
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        subdomains: 'abc',
        maxZoom: 19
      }).addTo(indonesiaMapInstance);

      mapMarkerLayer = L.layerGroup().addTo(indonesiaMapInstance);

      // Event listener untuk filter wilayah di peta
      const regionSelect = document.getElementById('map-region-filter');
      if (regionSelect) {
        regionSelect.addEventListener('change', (e) => {
          const reg = e.target.value;
          updateMapMarkers(reg);
          const cfg = REGION_MAP_VIEWS[reg] || REGION_MAP_VIEWS[''];
          indonesiaMapInstance.flyTo(cfg.center, cfg.zoom, { duration: 1.2 });
        });
      }

      // Event listener untuk tombol lokasi saya di peta
      const myLocBtn = document.getElementById('btn-map-my-location');
      if (myLocBtn) {
        myLocBtn.addEventListener('click', () => {
          if (!navigator.geolocation) {
            alert('Browser Anda tidak mendukung deteksi lokasi.');
            return;
          }
          myLocBtn.textContent = 'Mencari...';
          navigator.geolocation.getCurrentPosition(
            pos => {
              myLocBtn.innerHTML = '<svg class="svg-icon svg-icon-sm"><use href="#icon-pin"/></svg><span>Lokasi Saya</span>';
              const userLat = pos.coords.latitude;
              const userLon = pos.coords.longitude;
              indonesiaMapInstance.flyTo([userLat, userLon], 9, { duration: 1.5 });

              const userIcon = L.divIcon({
                className: 'user-pulse-marker',
                html: '<div style="background:#ef4444;width:20px;height:20px;border-radius:50%;border:3px solid white;box-shadow:0 0 12px rgba(239,68,68,0.9)"></div>',
                iconSize: [20, 20],
                iconAnchor: [10, 10]
              });
              L.marker([userLat, userLon], { icon: userIcon })
                .addTo(indonesiaMapInstance)
                .bindPopup('<strong> Posisi Anda Saat Ini</strong>')
                .openPopup();
            },
            err => {
              myLocBtn.innerHTML = '<svg class="svg-icon svg-icon-sm"><use href="#icon-pin"/></svg><span>Lokasi Saya</span>';
              alert('Izin lokasi tidak diberikan.');
            }
          );
        });
      }

      // IntersectionObserver khusus agar peta langsung kalkulasi ulang saat discroll ke layar
      if ('IntersectionObserver' in window) {
        const mapObs = new IntersectionObserver((entries) => {
          entries.forEach(entry => {
            if (entry.isIntersecting && indonesiaMapInstance) {
              indonesiaMapInstance.invalidateSize();
            }
          });
        }, { threshold: [0, 0.1, 0.5] });
        mapObs.observe(container);
      }
    } catch (mapErr) {
      console.error('Error saat inisialisasi peta Leaflet:', mapErr);
      if (container._leaflet_id) {
        container._leaflet_id = null;
      }
    }
  }

  // Invalidate size beberapa kali untuk menangani transisi CSS / font loading
  [100, 350, 700, 1400].forEach(delay => {
    setTimeout(() => {
      if (indonesiaMapInstance) indonesiaMapInstance.invalidateSize();
    }, delay);
  });

  // Muat dan render marker destinasi
  await loadAllDestinations();
  const currentReg = document.getElementById('map-region-filter')?.value || '';
  updateMapMarkers(currentReg);
}

function updateMapMarkers(regionFilter = '') {
  if (!mapMarkerLayer || !APP_STATE.allDestinations) return;
  mapMarkerLayer.clearLayers();

  const filtered = regionFilter
    ? APP_STATE.allDestinations.filter(d => d.wilayah === regionFilter)
    : APP_STATE.allDestinations;

  const countEl = document.getElementById('map-results-count');
  if (countEl) {
    countEl.textContent = regionFilter
      ? `Destinasi di Wilayah ${regionFilter} (${filtered.length} Destinasi)`
      : `Seluruh Destinasi Maritim Nusantara (${filtered.length} Destinasi)`;
  }

  const maritimeIcon = L.divIcon({
    className: 'maritime-map-pin',
    html: '<div style="background:#0284c7;color:white;width:24px;height:24px;border-radius:50%;display:grid;place-items:center;font-size:12px;box-shadow:0 2px 8px rgba(0,0,0,0.3);border:2px solid white"></div>',
    iconSize: [24, 24],
    iconAnchor: [12, 12]
  });

  filtered.forEach(d => {
    const lat = d.latitude || -2.5;
    const lon = d.longitude || 118.0;
    const photoUrl = d.foto || getPhotoForDestination(d);

    const marker = L.marker([lat, lon], { icon: maritimeIcon });
    marker.bindPopup(`
      <div style="font-size:0.85rem;min-width:220px;max-width:260px">
        <img src="${photoUrl}" style="width:100%;height:110px;object-fit:cover;border-radius:8px;margin-bottom:8px">
        ${renderPhotoAttribution(d)}
        <strong style="color:var(--text-main);font-size:0.95rem;display:block;margin-bottom:2px">${escapeHtml(d.nama)}</strong>
        <span style="color:#64748b;font-size:0.75rem;display:block;margin-bottom:6px"> ${escapeHtml(d.lokasi)}</span>
        <div style="display:flex;gap:4px;flex-wrap:wrap;margin-bottom:8px">
          <span style="background:#e0f2fe;color:#0284c7;font-size:0.68rem;padding:2px 6px;border-radius:4px;font-weight:700">Level: ${escapeHtml(d.level)}</span>
          <span style="background:#ecfdf5;color:#059669;font-size:0.68rem;padding:2px 6px;border-radius:4px;font-weight:700">${formatRupiah(d.estimasiTotalPerOrang)}</span>
          <span style="background:#f0fdf4;color:#15803d;font-size:0.68rem;padding:2px 6px;border-radius:4px;font-weight:700"> ${escapeHtml(d.jenisWisata || 'Wisata Maritim')}</span>
        </div>
        <button type="button" class="btn-search-exec" style="width:100%;height:32px;font-size:0.75rem;padding:0" onclick="openDestinationModal('${d.id}')">
          Buka Detail &amp; Wisata Sekitar
        </button>
      </div>
    `);
    mapMarkerLayer.addLayer(marker);
  });

  // Render SELURUH kartu destinasi di slider horizontal bawah peta (Sistem Slide Kesamping)
  renderDestinationCards(filtered, 'map-destinations-grid');
}

/**
 * Kontrol geser slider destinasi peta ke samping (Kiri / Kanan)
 */
function slideMapDestinations(direction) {
  const slider = document.getElementById('map-destinations-grid');
  if (!slider) return;
  const cardWidth = 320;
  const scrollAmount = direction === 'left' ? -(cardWidth * 2) : (cardWidth * 2);
  slider.scrollBy({ left: scrollAmount, behavior: 'smooth' });
}
window.slideMapDestinations = slideMapDestinations;
