const Authority = require('../models/Authority');

/**
 * Matches a complaint's parsed address to the best-fit authority.
 * Strategy: score each authority by how many of its keywords appear in the address.
 */
const matchAuthority = async ({ city, district, state }) => {
  try {
    const allAuthorities = await Authority.find({});
    if (!allAuthorities.length) return null;

    const addressLower = `${city} ${district} ${state}`.toLowerCase();

    let bestMatch = null;
    let bestScore = 0;

    for (const auth of allAuthorities) {
      let score = 0;
      // Check if state, district, city match fields directly
      if (auth.state && addressLower.includes(auth.state.toLowerCase())) score += 3;
      if (auth.district && addressLower.includes(auth.district.toLowerCase())) score += 5;
      if (auth.city && addressLower.includes(auth.city.toLowerCase())) score += 7;
      // Check keywords
      for (const kw of auth.keywords || []) {
        if (addressLower.includes(kw.toLowerCase())) score += 2;
      }

      if (score > bestScore) {
        bestScore = score;
        bestMatch = auth;
      }
    }

    return bestMatch;
  } catch (err) {
    console.error('Authority matching error:', err.message);
    return null;
  }
};

module.exports = { matchAuthority };
