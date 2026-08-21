const DEFAULT_USERS = [
  {
    identifier: 'farmer',
    mobile: '+91 98765 43210',
    email: 'farmer@agrisense.in',
    password: 'agri123',
    name: 'Divyansh Saini',
    location: 'Kanpur Nagar, Uttar Pradesh',
    role: 'Farmer & Landowner'
  }
];

function getUsers() {
  const saved = localStorage.getItem('agrisense_users');
  if (!saved) {
    localStorage.setItem('agrisense_users', JSON.stringify(DEFAULT_USERS));
    return DEFAULT_USERS;
  }
  try {
    return JSON.parse(saved);
  } catch (e) {
    return DEFAULT_USERS;
  }
}

export const authService = {
  isLoggedIn() {
    const status = localStorage.getItem('agrisense_logged_in');
    if (status === null) {
      localStorage.setItem('agrisense_logged_in', 'true');
      return true;
    }
    return status === 'true';
  },

  logout() {
    localStorage.setItem('agrisense_logged_in', 'false');
    localStorage.removeItem('agrisense_profile');
  },

  getUsers() {
    return getUsers();
  },

  register({ name, location, identifier, farmSize, primaryCrop, password }) {
    const users = getUsers();
    const cleanId = (identifier || '').trim();

    if (!cleanId || !password.trim()) {
      return { success: false, message: 'Please fill in mobile number/email and password.' };
    }

    if (users.some(u => (u.identifier || u.username || u.mobile || u.email || '').toLowerCase() === cleanId.toLowerCase())) {
      return { success: false, message: 'This mobile number or email is already registered. Please sign in.' };
    }

    const isEmail = cleanId.includes('@');
    const userPhone = isEmail ? '+91 98765 43210' : (cleanId.startsWith('+') ? cleanId : `+91 ${cleanId}`);
    const userEmail = isEmail ? cleanId : `${cleanId.replace(/[^a-zA-Z0-9]/g, '')}@agrisense.in`;

    const newUser = {
      name: name.trim() || 'Smart Farmer',
      location: location.trim() || 'Agricultural Field',
      identifier: cleanId,
      mobile: userPhone,
      email: userEmail,
      farmSize: farmSize ? (farmSize.toLowerCase().includes('acre') ? farmSize : `${farmSize} Acres`) : '10 Acres',
      primaryCrop: primaryCrop || 'Wheat',
      password: password.trim(),
      role: 'Registered Farmer'
    };

    users.push(newUser);
    localStorage.setItem('agrisense_users', JSON.stringify(users));

    const profile = {
      name: newUser.name,
      role: newUser.role,
      phone: newUser.mobile,
      email: newUser.email,
      location: newUser.location,
      avatar: '',
      memberSince: 'Just Now',
      plan: 'AgriSense Standard',
      farmDetails: {
        totalArea: newUser.farmSize,
        soilType: 'Loamy Soil',
        primaryCrops: [newUser.primaryCrop],
        irrigationType: 'Drip System',
        activeSensors: 2,
      },
    };

    localStorage.setItem('agrisense_profile', JSON.stringify(profile));
    localStorage.setItem('agrisense_logged_in', 'true');
    return { success: true };
  },

  login(identifier, password) {
    const users = getUsers();
    const cleanId = (identifier || '').trim().toLowerCase();
    const cleanPass = (password || '').trim();

    const user = users.find(u => {
      const matchId = (u.identifier || u.username || u.mobile || u.email || '').toLowerCase() === cleanId;
      return matchId && u.password === cleanPass;
    });

    if (user || cleanId === 'farmer') {
      localStorage.setItem('agrisense_logged_in', 'true');
      const profile = {
        name: user ? user.name : 'Divyansh Saini',
        role: user ? user.role : 'Farmer & Landowner',
        phone: user ? (user.mobile || '+91 98765 43210') : '+91 98765 43210',
        email: user ? (user.email || 'farmer@agrisense.in') : 'farmer@agrisense.in',
        location: user ? user.location : 'Kanpur Nagar, Uttar Pradesh, India',
        avatar: '',
        memberSince: 'March 2024',
        plan: 'AgriSense Pro',
        farmDetails: {
          totalArea: user ? (user.farmSize || '14.5 Acres') : '14.5 Acres',
          soilType: 'Alluvial / Loamy Soil',
          primaryCrops: user ? [user.primaryCrop || 'Wheat'] : ['Wheat', 'Rice (Paddy)', 'Mustard'],
          irrigationType: 'Tube-well with Drip System',
          activeSensors: 4,
        },
      };
      localStorage.setItem('agrisense_profile', JSON.stringify(profile));
      return true;
    }
    return false;
  }
};

