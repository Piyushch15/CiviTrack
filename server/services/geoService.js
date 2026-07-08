// Reverse geocoding using Nominatim (OpenStreetMap) - No API key required
const reverseGeocode = async (lat, lon) => {
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=14&addressdetails=1`;
    const response = await fetch(url, {
      headers: { 'User-Agent': 'CiviTrack/1.0 (civic-reporting-app)' },
    });

    if (!response.ok) throw new Error('Nominatim API error');

    const data = await response.json();

    const addr = data.address || {};
    const parts = [
      addr.road || addr.pedestrian || addr.footway,
      addr.neighbourhood || addr.suburb,
      addr.city || addr.town || addr.village || addr.county,
      addr.state_district || addr.district,
      addr.state,
      addr.country,
    ].filter(Boolean);

    return {
      fullAddress: parts.join(', ') || data.display_name || 'Address not found',
      city: addr.city || addr.town || addr.village || addr.county || '',
      district: addr.state_district || addr.county || addr.city_district || '',
      state: addr.state || '',
      country: addr.country || '',
      raw: addr,
    };
  } catch (err) {
    console.error('Geocoding error:', err.message);
    return {
      fullAddress: 'Address lookup failed',
      city: '',
      district: '',
      state: '',
      country: '',
      raw: {},
    };
  }
};

module.exports = { reverseGeocode };
