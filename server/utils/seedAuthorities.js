const Authority = require('../models/Authority');
const mongoose = require('mongoose');
require('dotenv').config();

const authorities = [
  {
    name: 'Bruhat Bengaluru Mahanagara Palike (BBMP)',
    type: 'municipal_corporation',
    state: 'Karnataka',
    district: 'Bengaluru Urban',
    city: 'Bengaluru',
    contactEmail: 'commissioner@bbmp.gov.in',
    portalUrl: 'https://bbmp.gov.in',
    keywords: ['bangalore', 'bengaluru', 'bbmp'],
  },
  {
    name: 'Greater Mumbai Municipal Corporation (BMC)',
    type: 'municipal_corporation',
    state: 'Maharashtra',
    district: 'Mumbai',
    city: 'Mumbai',
    contactEmail: 'complaints@mcgm.gov.in',
    portalUrl: 'https://mcgm.gov.in',
    keywords: ['mumbai', 'bombay', 'bmc', 'mcgm'],
  },
  {
    name: 'Delhi Municipal Corporation (MCD)',
    type: 'municipal_corporation',
    state: 'Delhi',
    district: 'New Delhi',
    city: 'Delhi',
    contactEmail: 'mmo@mcd.gov.in',
    portalUrl: 'https://mcd.gov.in',
    keywords: ['delhi', 'new delhi', 'mcd', 'ndmc'],
  },
  {
    name: 'Greater Chennai Corporation (GCC)',
    type: 'municipal_corporation',
    state: 'Tamil Nadu',
    district: 'Chennai',
    city: 'Chennai',
    contactEmail: 'complaint@chennaicorporation.gov.in',
    portalUrl: 'https://chennaicorporation.gov.in',
    keywords: ['chennai', 'madras', 'gcc'],
  },
  {
    name: 'Pune Municipal Corporation (PMC)',
    type: 'municipal_corporation',
    state: 'Maharashtra',
    district: 'Pune',
    city: 'Pune',
    contactEmail: 'grievance@punecorporation.org',
    portalUrl: 'https://punecorporation.org',
    keywords: ['pune', 'pmc', 'pimpri'],
  },
  {
    name: 'Hyderabad Metropolitan Development Authority (HMDA)',
    type: 'municipal_corporation',
    state: 'Telangana',
    district: 'Hyderabad',
    city: 'Hyderabad',
    contactEmail: 'helpdesk@ghmc.gov.in',
    portalUrl: 'https://ghmc.gov.in',
    keywords: ['hyderabad', 'secunderabad', 'ghmc', 'hmda'],
  },
  {
    name: 'Kolkata Municipal Corporation (KMC)',
    type: 'municipal_corporation',
    state: 'West Bengal',
    district: 'Kolkata',
    city: 'Kolkata',
    contactEmail: 'helpdesk@kmcgov.in',
    portalUrl: 'https://kmcgov.in',
    keywords: ['kolkata', 'calcutta', 'kmc'],
  },
  {
    name: 'Ahmedabad Municipal Corporation (AMC)',
    type: 'municipal_corporation',
    state: 'Gujarat',
    district: 'Ahmedabad',
    city: 'Ahmedabad',
    contactEmail: 'commissioner@egovamc.com',
    portalUrl: 'https://ahmedabadcity.gov.in',
    keywords: ['ahmedabad', 'amc'],
  },
  {
    name: 'Jaipur Municipal Corporation (JMC)',
    type: 'municipal_corporation',
    state: 'Rajasthan',
    district: 'Jaipur',
    city: 'Jaipur',
    contactEmail: 'jmc@rajasthan.gov.in',
    portalUrl: 'https://jaipurmc.org',
    keywords: ['jaipur', 'jmc'],
  },
  {
    name: 'Default Municipal Authority (India)',
    type: 'municipal_corporation',
    state: 'India',
    district: 'General',
    city: '',
    contactEmail: 'defaultgrienvance@civitrack.in',
    portalUrl: 'https://pgportal.gov.in',
    keywords: ['india', 'bharat'],
  },
];

const seedAuthorities = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    await Authority.deleteMany({});
    const created = await Authority.insertMany(authorities);
    console.log(`✅ Seeded ${created.length} authorities.`);
    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err);
    process.exit(1);
  }
};

seedAuthorities();
