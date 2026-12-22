const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const Category = require('../models/Category');
const Brand = require('../models/Brand');
const Service = require('../models/Service');
const City = require('../models/City');
const { SERVICE_STATUS } = require('../utils/constants');

const toSlug = (str) =>
  String(str || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/(^-|-$)/g, '');

const CATALOG_DATA = [
  {
    title: 'AC Services',
    description: 'Complete AC installation, repair, gas refilling, and periodic servicing.',
    homeOrder: 1,
    isPopular: true,
    brandTitle: 'AC Care Experts',
    services: [
      { title: 'AC Installation', basePrice: 1499, description: 'Split or Window AC professional installation with standard fittings.' },
      { title: 'AC Repair', basePrice: 499, description: 'Diagnosis and repair for cooling issues, PCB, compressor, and noise.' },
      { title: 'AC Gas Filling', basePrice: 2299, description: 'Complete refrigerant gas refill (R32/R410A/R22) with leak check.' },
      { title: 'AC Servicing', basePrice: 599, description: 'Deep jet-pump cleaning of indoor & outdoor AC units.' }
    ]
  },
  {
    title: 'Electrical',
    description: 'Certified electricians for wiring, fans, lights, MCBs, inverters, and repairs.',
    homeOrder: 2,
    isPopular: true,
    brandTitle: 'HomeBuddy Electricals',
    services: [
      { title: 'Wiring', basePrice: 399, description: 'New internal/external wiring, rewiring, and concealed fault repair.' },
      { title: 'Fan Installation & Repair', basePrice: 249, description: 'Ceiling, exhaust, or wall fan installation, regulator & capacitor repair.' },
      { title: 'Light & Fixture Fitting', basePrice: 199, description: 'LED tube, chandelier, wall light, and bulb holder installation.' },
      { title: 'MCB & Fuse Repair', basePrice: 299, description: 'MCB replacement, distribution board check, and tripping fix.' },
      { title: 'Inverter Setup & Repair', basePrice: 499, description: 'Home inverter & battery connection, wiring, and backup troubleshooting.' },
      { title: 'Electrical Repair', basePrice: 249, description: 'Switchboard, socket, short-circuit, and general electrical repair.' }
    ]
  },
  {
    title: 'Plumbing',
    description: 'Quick plumbing solutions for taps, pipes, leaks, bathroom fittings, and tanks.',
    homeOrder: 3,
    isPopular: true,
    brandTitle: 'ProFlow Plumbing',
    services: [
      { title: 'Tap Installation & Repair', basePrice: 199, description: 'Mixer, pillar cock, or angle valve repair and replacement.' },
      { title: 'Pipe Fitting & Repair', basePrice: 349, description: 'CPVC, UPVC, and GI pipe joint, blockage, and replacement work.' },
      { title: 'Leakage Repair', basePrice: 299, description: 'Concealed or open water leakage detection and sealing.' },
      { title: 'Bathroom Fitting', basePrice: 499, description: 'Shower, commode, washbasin, and flush tank installation.' },
      { title: 'Water Tank Repair & Cleaning', basePrice: 699, description: 'Overhead/underground tank valve, float, crack repair & cleaning.' }
    ]
  },
  {
    title: 'Refrigeration',
    description: 'Expert technicians for single/double door fridges and deep freezers.',
    homeOrder: 4,
    isPopular: true,
    brandTitle: 'CoolTech Refrigeration',
    services: [
      { title: 'Fridge Repair', basePrice: 399, description: 'Single/double door & side-by-side fridge cooling and thermostat repair.' },
      { title: 'Deep Freezer Repair', basePrice: 599, description: 'Commercial & domestic deep freezer compressor and gas servicing.' },
      { title: 'Refrigerator Servicing', basePrice: 349, description: 'Complete coil cleaning, gasket check, and defrost system inspection.' }
    ]
  },
  {
    title: 'Appliances',
    description: 'Doorstep repair for microwave, washing machine, geyser, and RO purifier.',
    homeOrder: 5,
    isPopular: true,
    brandTitle: 'Appliance Care Hub',
    services: [
      { title: 'Microwave Repair', basePrice: 349, description: 'Heating, magnetron, touchpad, and turntable repair.' },
      { title: 'Washing Machine Repair', basePrice: 399, description: 'Front-load, top-load & semi-automatic drain, spin, and motor repair.' },
      { title: 'Geyser Repair & Installation', basePrice: 349, description: 'Instant & storage water heater element, thermostat, and mounting.' },
      { title: 'RO Purifier Repair & Service', basePrice: 399, description: 'Filter/membrane replacement, TDS check, and pump repair.' }
    ]
  },
  {
    title: 'Civil Work',
    description: 'Skilled masons for tile fitting, marble, granite, and flooring jobs.',
    homeOrder: 6,
    isPopular: false,
    brandTitle: 'Precision Civil Works',
    services: [
      { title: 'Tile Fitting', basePrice: 799, description: 'Floor and wall ceramic/vitrified tile laying and grouting.' },
      { title: 'Marble Work', basePrice: 999, description: 'Marble installation, cutting, joint filling, and polishing.' },
      { title: 'Granite Fitting', basePrice: 999, description: 'Kitchen countertop, staircase, and window sill granite fitting.' },
      { title: 'Flooring Repair & Leveling', basePrice: 699, description: 'Damaged floor repair, screed leveling, and tile replacement.' }
    ]
  },
  {
    title: 'Painting',
    description: 'Interior, exterior, wall putty, and designer texture painting.',
    homeOrder: 7,
    isPopular: false,
    brandTitle: 'ColorCraft Painters',
    services: [
      { title: 'Interior Painting', basePrice: 1499, description: 'Smooth emulsion/distemper wall & ceiling painting.' },
      { title: 'Exterior Painting', basePrice: 1999, description: 'Weatherproof exterior wall coating and crack filling.' },
      { title: 'Wall Putty & Primer', basePrice: 899, description: 'Double-coat putty, sanding, and primer base preparation.' },
      { title: 'Texture Painting', basePrice: 1799, description: 'Accent wall royal play and designer texture finishes.' }
    ]
  },
  {
    title: 'Carpentry',
    description: 'Custom furniture repair, doors, windows, beds, and wardrobes.',
    homeOrder: 8,
    isPopular: false,
    brandTitle: 'WoodCraft Carpentry',
    services: [
      { title: 'Furniture Repair', basePrice: 349, description: 'Chair, table, sofa frame, and general wooden furniture repair.' },
      { title: 'Door & Lock Fitting', basePrice: 399, description: 'Door alignment, hinges, stopper, and handle/lock installation.' },
      { title: 'Window Repair & Mesh', basePrice: 349, description: 'Wooden/sliding window latch, channel, and mosquito mesh fitting.' },
      { title: 'Bed Assembly & Repair', basePrice: 499, description: 'Hydraulic/box bed assembly, dismantling, and ply repair.' },
      { title: 'Wardrobe Repair & Channels', basePrice: 449, description: 'Cupboard sliding channels, hinges, and laminate repair.' }
    ]
  },
  {
    title: 'Cleaning',
    description: 'Deep cleaning for home, bathroom, kitchen, sofa, and carpets.',
    homeOrder: 9,
    isPopular: true,
    brandTitle: 'SparkleClean Services',
    services: [
      { title: 'Full Home Deep Cleaning', basePrice: 2499, description: 'Complete floor scrubbing, dusting, cobweb removal, and sanitization.' },
      { title: 'Bathroom Deep Cleaning', basePrice: 499, description: 'Descaling of tiles, taps, glass partition, and WC sanitization.' },
      { title: 'Kitchen Deep Cleaning', basePrice: 999, description: 'Oil & grease removal from chimney, cabinets, tiles, and platform.' },
      { title: 'Sofa Shampoo & Cleaning', basePrice: 599, description: 'Vacuuming and foam shampooing for fabric/leather sofas.' },
      { title: 'Carpet Cleaning', basePrice: 499, description: 'Deep extraction & stain removal for rugs and carpets.' }
    ]
  },
  {
    title: 'Pest Control',
    description: 'Safe, odorless treatments for termites, cockroaches, mosquitoes, and pests.',
    homeOrder: 10,
    isPopular: false,
    brandTitle: 'ShieldPest Control',
    services: [
      { title: 'Termite Control', basePrice: 1499, description: 'Drill-fill-seal anti-termite treatment for wood and walls.' },
      { title: 'Cockroach Control', basePrice: 699, description: 'Gel baiting & spray treatment for kitchen and drains.' },
      { title: 'Mosquito Control', basePrice: 599, description: 'Indoor/outdoor fogging and larvicide spray treatment.' },
      { title: 'General Pest Control', basePrice: 899, description: 'Complete home protection against ants, lizards, and crawling pests.' }
    ]
  },
  {
    title: 'Construction',
    description: 'Masonry, POP, false ceiling, and roof/bathroom waterproofing.',
    homeOrder: 11,
    isPopular: false,
    brandTitle: 'BuildPro Construction',
    services: [
      { title: 'Mason Work', basePrice: 899, description: 'Brickwork, plastering, wall alteration, and concrete repair.' },
      { title: 'POP Work', basePrice: 999, description: 'Wall punning, cornices, and plaster of paris finishing.' },
      { title: 'False Ceiling', basePrice: 1999, description: 'Gypsum/POP grid false ceiling installation and repair.' },
      { title: 'Waterproofing', basePrice: 1499, description: 'Terrace, bathroom, and damp wall chemical waterproofing.' }
    ]
  },
  {
    title: 'Other Services',
    description: 'CCTV, smart locks, internet setup, TV installation, inverter & solar panel.',
    homeOrder: 12,
    isPopular: false,
    brandTitle: 'SmartTech Services',
    services: [
      { title: 'CCTV Installation & Repair', basePrice: 799, description: 'HD/IP camera mounting, DVR/NVR setup, and mobile view configuration.' },
      { title: 'Smart Lock Installation', basePrice: 899, description: 'Fingerprint, PIN, and Wi-Fi smart door lock installation.' },
      { title: 'Internet & Wi-Fi Setup', basePrice: 399, description: 'Router, mesh Wi-Fi, LAN cabling, and dead-zone optimization.' },
      { title: 'TV Installation & Wall Mount', basePrice: 399, description: 'LED/Smart TV wall mounting and concealed cable routing.' },
      { title: 'Inverter & Backup Service', basePrice: 499, description: 'Inverter installation, battery water top-up, and load check.' },
      { title: 'Solar Panel Installation & Service', basePrice: 1499, description: 'Rooftop solar panel cleaning, inverter check, and mounting.' }
    ]
  }
];

async function run() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected to MongoDB');

  const cities = await City.find({ isActive: true }).select('_id').lean();
  const cityIds = cities.map((c) => c._id);

  let catCount = 0;
  let brandCount = 0;
  let serviceCount = 0;

  for (const catData of CATALOG_DATA) {
    const catSlug = toSlug(catData.title);
    const category = await Category.findOneAndUpdate(
      { slug: catSlug },
      {
        $set: {
          title: catData.title,
          slug: catSlug,
          description: catData.description,
          homeOrder: catData.homeOrder,
          showOnHome: true,
          isPopular: catData.isPopular,
          status: SERVICE_STATUS.ACTIVE,
          cityIds
        }
      },
      { upsert: true, new: true }
    );
    catCount++;

    const brandSlug = toSlug(catData.brandTitle);
    const brand = await Brand.findOneAndUpdate(
      { slug: brandSlug },
      {
        $set: {
          title: catData.brandTitle,
          slug: brandSlug,
          categoryId: category._id,
          categoryIds: [category._id],
          cityIds,
          status: SERVICE_STATUS.ACTIVE,
          isPopular: catData.isPopular,
          isFeatured: catData.isPopular,
          rating: 4.8
        }
      },
      { upsert: true, new: true }
    );
    brandCount++;

    for (const svc of catData.services) {
      const svcSlug = toSlug(`${catSlug}-${svc.title}`);
      await Service.findOneAndUpdate(
        { slug: svcSlug },
        {
          $set: {
            brandId: brand._id,
            title: svc.title,
            slug: svcSlug,
            basePrice: svc.basePrice,
            gstPercentage: 18,
            description: svc.description,
            status: SERVICE_STATUS.ACTIVE
          }
        },
        { upsert: true, new: true }
      );
      serviceCount++;
    }
  }

  console.log(`Seeded ${catCount} categories, ${brandCount} brands, and ${serviceCount} services.`);
  console.log('Total in DB -> Categories:', await Category.countDocuments(), 'Brands:', await Brand.countDocuments(), 'Services:', await Service.countDocuments());
  await mongoose.disconnect();
}

run().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
