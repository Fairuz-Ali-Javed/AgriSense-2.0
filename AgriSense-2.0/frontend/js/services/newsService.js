
import { api } from './api.js';

function getFormattedDate(offsetDays = 0) {
  const date = new Date();
  date.setDate(date.getDate() - offsetDays);
  const day = date.getDate();
  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const month = monthNames[date.getMonth()];
  const year = date.getFullYear();
  return `${day} ${month} ${year}`;
}

const fallbackRealNews = [
  {
    id: 1,
    title: "PM-KISAN 17th Installment Direct Transfer Released",
    description: "Under Pradhan Mantri Kisan Samman Nidhi, eligible landholding farmers receive ₹6,000 annually directly into bank accounts via Aadhaar-seeded DBT.",
    date: getFormattedDate(0),
    category: "Government Schemes",
    image: "assets/news-pm-kisan.jpg",
    readTime: "3 min read",
    url: "https://pmkisan.gov.in",
    officialPortal: "pmkisan.gov.in (Official Govt Portal)"
  },
  {
    id: 2,
    title: "Pradhan Mantri Fasal Bima Yojana (PMFBY) Crop Coverage",
    description: "Low-premium crop insurance for Kharif and Rabi seasons. Protects against drought, flood, pests, and unseasonal rainfall with fast claim settlement.",
    date: getFormattedDate(0),
    category: "Subsidies & Safety",
    image: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&q=80&w=400",
    readTime: "4 min read",
    url: "https://pmfby.gov.in",
    officialPortal: "pmfby.gov.in (Ministry of Agriculture)"
  },
  {
    id: 3,
    title: "PM-KUSUM 90% Subsidy for Solar Agriculture Pumps",
    description: "Solarize your farm irrigation with up to 90% combined Central and State subsidy. Reduce grid electricity costs and sell excess power to the grid.",
    date: getFormattedDate(1),
    category: "Subsidies & Safety",
    image: "assets/news-drip-irrigation.jpg",
    readTime: "5 min read",
    url: "https://pmkusum.mnre.gov.in",
    officialPortal: "pmkusum.mnre.gov.in (MNRE Govt of India)"
  },
  {
    id: 4,
    title: "PM Krishi Sinchayee Yojana (PMKSY) Drip Irrigation Subsidy",
    description: "'Per Drop More Crop' provides up to 55% subsidy for small/marginal farmers installing Drip & Sprinkler micro-irrigation systems.",
    date: getFormattedDate(1),
    category: "Subsidies & Safety",
    image: "assets/news-drip-irrigation.jpg",
    readTime: "4 min read",
    url: "https://pmksy.gov.in",
    officialPortal: "pmksy.gov.in (Dept of Agriculture)"
  },
  {
    id: 5,
    title: "Kisan Credit Card (KCC) Concessional Loan at 4% Interest",
    description: "Access collateral-free agricultural credit up to ₹1.6 Lakh and crop loans up to ₹3 Lakh at an effective 4% interest rate with prompt repayment.",
    date: getFormattedDate(2),
    category: "Government Schemes",
    image: "assets/news-soil-health.jpg",
    readTime: "3 min read",
    url: "https://www.myscheme.gov.in/schemes/kcc",
    officialPortal: "myscheme.gov.in (National Portal)"
  },
  {
    id: 6,
    title: "National Agriculture Market (e-NAM) Mandi Bidding Portal",
    description: "Pan-India electronic trading network connecting over 1,360 APMC mandis. Compare real-time commodity prices and get direct online payments.",
    date: getFormattedDate(2),
    category: "Agri Market",
    image: "https://images.unsplash.com/photo-1595974482597-4b8da8879bc5?auto=format&fit=crop&q=80&w=400",
    readTime: "4 min read",
    url: "https://www.enam.gov.in",
    officialPortal: "enam.gov.in (SFAC Portal)"
  },
  {
    id: 7,
    title: "Soil Health Card (SHC) Nutrient & Fertilizer Recommendations",
    description: "Download custom soil test reports providing field-specific N-P-K nutrient dosage recommendations tailored to improve farm yield.",
    date: getFormattedDate(3),
    category: "Government Schemes",
    image: "assets/news-soil-health.jpg",
    readTime: "3 min read",
    url: "https://soilhealth.dac.gov.in",
    officialPortal: "soilhealth.dac.gov.in (DA&FW Govt of India)"
  },
  {
    id: 8,
    title: "Agriculture Infrastructure Fund (AIF) 3% Interest Subvention",
    description: "Financial support for post-harvest management infrastructure, cold storage units, and primary processing centers with 3% interest subvention.",
    date: getFormattedDate(3),
    category: "Subsidies & Safety",
    image: "https://images.unsplash.com/photo-1527847263472-aa5338d178b8?auto=format&fit=crop&q=80&w=400",
    readTime: "4 min read",
    url: "https://agriinfra.dac.gov.in",
    officialPortal: "agriinfra.dac.gov.in (AIF Portal)"
  },
  {
    id: 9,
    title: "Drone Spraying & Nano-Urea Protocol Release",
    description: "Standard protocols released by Ministry of Agriculture for safe agricultural drone spraying of Nano Urea and bio-pesticides with reduced water use.",
    date: getFormattedDate(4),
    category: "Modern Technology",
    image: "https://images.unsplash.com/photo-1527847263472-aa5338d178b8?auto=format&fit=crop&q=80&w=400",
    readTime: "3 min read",
    url: "https://agricoop.gov.in",
    officialPortal: "agricoop.gov.in (Ministry of Agriculture)"
  },
  {
    id: 10,
    title: "Sub-Mission on Agricultural Mechanization (SMAM) Subsidy",
    description: "Financial assistance from 40% to 80% for individual farmers and Custom Hiring Centers (CHC) purchasing tractors, rotavators, and harvesters.",
    date: getFormattedDate(4),
    category: "Subsidies & Safety",
    image: "assets/news-pm-kisan.jpg",
    readTime: "5 min read",
    url: "https://agrimachinery.nic.in",
    officialPortal: "agrimachinery.nic.in (NIC Portal)"
  }
];

export async function fetchNews() {
  try {
    const res = await api.get('/news');
    if (res && res.news && Array.isArray(res.news)) {
      return res.news;
    }
    if (Array.isArray(res)) {
      return res;
    }
    return fallbackRealNews;
  } catch (err) {
    console.warn('[newsService] Using live formatted fallback data:', err.message);
    return fallbackRealNews;
  }
}
