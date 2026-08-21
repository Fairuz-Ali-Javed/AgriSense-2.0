
function getFormattedDate(offsetDays = 0) {
  const date = new Date();
  date.setDate(date.getDate() - offsetDays);
  const day = date.getDate();
  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const month = monthNames[date.getMonth()];
  const year = date.getFullYear();
  return `${day} ${month} ${year}`;
}

exports.getNews = (req, res) => {
  const today = getFormattedDate(0);
  const yesterday = getFormattedDate(1);
  const twoDaysAgo = getFormattedDate(2);
  const threeDaysAgo = getFormattedDate(3);
  const fourDaysAgo = getFormattedDate(4);

  const realNewsAndSchemes = [
    {
      id: 1,
      title: "PM-KISAN 17th Installment Direct Transfer Released",
      description: "Under Pradhan Mantri Kisan Samman Nidhi, eligible landholding farmers receive ₹6,000 annually directly into bank accounts via Aadhaar-seeded DBT.",
      date: today,
      category: "Government Schemes",
      image: "assets/news-pm-kisan.jpg",
      readTime: "3 min read",
      url: "https://pmkisan.gov.in",
      isLive: true,
      officialPortal: "pmkisan.gov.in (Official Govt Portal)"
    },
    {
      id: 2,
      title: "Pradhan Mantri Fasal Bima Yojana (PMFBY) Crop Coverage",
      description: "Low-premium crop insurance for Kharif and Rabi seasons. Protects against drought, flood, pests, and unseasonal rainfall with fast claim settlement.",
      date: today,
      category: "Subsidies & Safety",
      image: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&q=80&w=400",
      readTime: "4 min read",
      url: "https://pmfby.gov.in",
      isLive: true,
      officialPortal: "pmfby.gov.in (Ministry of Agriculture)"
    },
    {
      id: 3,
      title: "PM-KUSUM 90% Subsidy for Solar Agriculture Pumps",
      description: "Solarize your farm irrigation with up to 90% combined Central and State subsidy. Reduce grid electricity costs and sell excess power to the grid.",
      date: yesterday,
      category: "Subsidies & Safety",
      image: "assets/news-drip-irrigation.jpg",
      readTime: "5 min read",
      url: "https://pmkusum.mnre.gov.in",
      isLive: true,
      officialPortal: "pmkusum.mnre.gov.in (MNRE Govt of India)"
    },
    {
      id: 4,
      title: "PM Krishi Sinchayee Yojana (PMKSY) Drip Irrigation Subsidy",
      description: "'Per Drop More Crop' provides up to 55% subsidy for small/marginal farmers installing Drip & Sprinkler micro-irrigation systems.",
      date: yesterday,
      category: "Subsidies & Safety",
      image: "assets/news-drip-irrigation.jpg",
      readTime: "4 min read",
      url: "https://pmksy.gov.in",
      isLive: true,
      officialPortal: "pmksy.gov.in (Dept of Agriculture)"
    },
    {
      id: 5,
      title: "Kisan Credit Card (KCC) Concessional Loan at 4% Interest",
      description: "Access collateral-free agricultural credit up to ₹1.6 Lakh and crop loans up to ₹3 Lakh at an effective 4% interest rate with prompt repayment.",
      date: twoDaysAgo,
      category: "Government Schemes",
      image: "assets/news-soil-health.jpg",
      readTime: "3 min read",
      url: "https://www.myscheme.gov.in/schemes/kcc",
      isLive: true,
      officialPortal: "myscheme.gov.in (National Portal)"
    },
    {
      id: 6,
      title: "National Agriculture Market (e-NAM) Mandi Bidding Portal",
      description: "Pan-India electronic trading network connecting over 1,360 APMC mandis. Compare real-time commodity prices and get direct online payments.",
      date: twoDaysAgo,
      category: "Agri Market",
      image: "https://images.unsplash.com/photo-1595974482597-4b8da8879bc5?auto=format&fit=crop&q=80&w=400",
      readTime: "4 min read",
      url: "https://www.enam.gov.in",
      isLive: true,
      officialPortal: "enam.gov.in (SFAC Portal)"
    },
    {
      id: 7,
      title: "Soil Health Card (SHC) Nutrient & Fertilizer Recommendations",
      description: "Download custom soil test reports providing field-specific N-P-K nutrient dosage recommendations tailored to improve farm yield.",
      date: threeDaysAgo,
      category: "Government Schemes",
      image: "assets/news-soil-health.jpg",
      readTime: "3 min read",
      url: "https://soilhealth.dac.gov.in",
      isLive: true,
      officialPortal: "soilhealth.dac.gov.in (DA&FW Govt of India)"
    },
    {
      id: 8,
      title: "Agriculture Infrastructure Fund (AIF) 3% Interest Subvention",
      description: "Financial support for post-harvest management infrastructure, cold storage units, and primary processing centers with 3% interest subvention.",
      date: threeDaysAgo,
      category: "Subsidies & Safety",
      image: "https://images.unsplash.com/photo-1527847263472-aa5338d178b8?auto=format&fit=crop&q=80&w=400",
      readTime: "4 min read",
      url: "https://agriinfra.dac.gov.in",
      isLive: true,
      officialPortal: "agriinfra.dac.gov.in (AIF Portal)"
    },
    {
      id: 9,
      title: "Drone Spraying & Nano-Urea Protocol Release",
      description: "Standard protocols released by Ministry of Agriculture for safe agricultural drone spraying of Nano Urea and bio-pesticides with reduced water use.",
      date: fourDaysAgo,
      category: "Modern Technology",
      image: "https://images.unsplash.com/photo-1527847263472-aa5338d178b8?auto=format&fit=crop&q=80&w=400",
      readTime: "3 min read",
      url: "https://agricoop.gov.in",
      isLive: true,
      officialPortal: "agricoop.gov.in (Ministry of Agriculture)"
    },
    {
      id: 10,
      title: "Sub-Mission on Agricultural Mechanization (SMAM) Subsidy",
      description: "Financial assistance from 40% to 80% for individual farmers and Custom Hiring Centers (CHC) purchasing tractors, rotavators, and harvesters.",
      date: fourDaysAgo,
      category: "Subsidies & Safety",
      image: "assets/news-pm-kisan.jpg",
      readTime: "5 min read",
      url: "https://agrimachinery.nic.in",
      isLive: true,
      officialPortal: "agrimachinery.nic.in (NIC Portal)"
    }
  ];

  return res.json({
    status: "success",
    lastUpdated: today,
    count: realNewsAndSchemes.length,
    news: realNewsAndSchemes
  });
};
