const mongoose = require('mongoose');
const dotenv = require('dotenv');
const College = require('../models/College');

// Load environment variables
dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/college_tracker';

const cities = ['Mumbai', 'Pune', 'Bangalore', 'Delhi', 'Hyderabad', 'Chennai', 'Kolkata', 'Ahmedabad', 'Noida', 'Gurugram'];

const courseTemplates = {
  Engineering: [
    { name: 'B.Tech Computer Science Engineering', duration: '4 Years', fees: 220000 },
    { name: 'B.Tech Information Technology', duration: '4 Years', fees: 200000 },
    { name: 'B.Tech Electronics & Communication', duration: '4 Years', fees: 180000 },
    { name: 'B.Tech Mechanical Engineering', duration: '4 Years', fees: 150000 },
    { name: 'M.Tech Software Engineering', duration: '2 Years', fees: 140000 }
  ],
  Management: [
    { name: 'MBA Finance', duration: '2 Years', fees: 450000 },
    { name: 'MBA Marketing', duration: '2 Years', fees: 420000 },
    { name: 'MBA Human Resource Management', duration: '2 Years', fees: 380000 },
    { name: 'MBA Business Analytics', duration: '2 Years', fees: 480000 },
    { name: 'BBA General', duration: '3 Years', fees: 180000 }
  ],
  Sciences: [
    { name: 'B.Sc Computer Science', duration: '3 Years', fees: 85000 },
    { name: 'B.Sc Physics Hons', duration: '3 Years', fees: 60000 },
    { name: 'M.Sc Biotechnology', duration: '2 Years', fees: 110000 },
    { name: 'B.Sc Mathematics', duration: '3 Years', fees: 55000 }
  ],
  Arts: [
    { name: 'BA English Literature', duration: '3 Years', fees: 45000 },
    { name: 'BA Psychology', duration: '3 Years', fees: 65000 },
    { name: 'MA Journalism & Mass Comm', duration: '2 Years', fees: 95000 },
    { name: 'BA Economics', duration: '3 Years', fees: 50000 }
  ]
};

const recruiters = [
  'Google', 'Microsoft', 'Amazon', 'TCS', 'Infosys', 'Wipro', 'Cognizant', 
  'Deloitte', 'PwC', 'EY', 'McKinsey', 'Goldman Sachs', 'J.P. Morgan', 
  'HDFC Bank', 'ICICI Bank', 'Tata Motors', 'Reliance Industries'
];

const reviewerNames = [
  'Amit Sharma', 'Priya Patel', 'Rahul Verma', 'Sneha Rao', 'Aditya Singh', 
  'Anjali Gupta', 'Vikram Malhotra', 'Nisha Joshi', 'Rohan Das', 'Kriti Sen'
];

const reviewComments = [
  "Excellent faculty and state-of-the-art infrastructure. Highly recommended!",
  "Great coding culture and standard placement opportunities.",
  "Decent college experience. Campus life is lively, but the administrative processes can be slow.",
  "Placements are stellar for computer science branch, but average for other disciplines.",
  "The faculty is extremely supportive, and the library facilities are awesome.",
  "A good blend of academics and extracurricular activities. The campus is very green.",
  "Hostel facilities are clean. Canteen food could be improved. Overall good value.",
  "Amazing research opportunities and well-equipped labs."
];

const collegeNames = [
  // Engineering & Science Hubs
  { name: 'IIT Bombay', type: 'Engineering', rating: 4.9, minFees: 200000, maxFees: 250000 },
  { name: 'IIT Delhi', type: 'Engineering', rating: 4.8, minFees: 210000, maxFees: 260000 },
  { name: 'IIT Madras', type: 'Engineering', rating: 4.9, minFees: 200000, maxFees: 245000 },
  { name: 'IIT Kharagpur', type: 'Engineering', rating: 4.7, minFees: 190000, maxFees: 240000 },
  { name: 'IIT Kanpur', type: 'Engineering', rating: 4.8, minFees: 205000, maxFees: 255000 },
  { name: 'BITS Pilani', type: 'Engineering', rating: 4.7, minFees: 450000, maxFees: 550000 },
  { name: 'NIT Trichy', type: 'Engineering', rating: 4.6, minFees: 125000, maxFees: 165000 },
  { name: 'NIT Surathkal', type: 'Engineering', rating: 4.5, minFees: 130000, maxFees: 170000 },
  { name: 'COEP Pune', type: 'Engineering', rating: 4.4, minFees: 110000, maxFees: 140000 },
  { name: 'VJTI Mumbai', type: 'Engineering', rating: 4.3, minFees: 80000, maxFees: 105000 },
  { name: 'RV College of Engineering', type: 'Engineering', rating: 4.2, minFees: 250000, maxFees: 380000 },
  { name: 'PES University', type: 'Engineering', rating: 4.1, minFees: 320000, maxFees: 450000 },
  { name: 'IIIT Hyderabad', type: 'Engineering', rating: 4.8, minFees: 300000, maxFees: 360000 },
  { name: 'IIIT Bangalore', type: 'Engineering', rating: 4.6, minFees: 320000, maxFees: 400000 },
  { name: 'DTU Delhi', type: 'Engineering', rating: 4.4, minFees: 190000, maxFees: 220000 },
  
  // Management (MBA) Hubs
  { name: 'IIM Ahmedabad', type: 'Management', rating: 4.9, minFees: 1100000, maxFees: 1250000 },
  { name: 'IIM Bangalore', type: 'Management', rating: 4.9, minFees: 1150000, maxFees: 1280000 },
  { name: 'IIM Calcutta', type: 'Management', rating: 4.8, minFees: 1100000, maxFees: 1220000 },
  { name: 'XLRI Jamshedpur', type: 'Management', rating: 4.7, minFees: 1050000, maxFees: 1180000 },
  { name: 'FMS Delhi', type: 'Management', rating: 4.8, minFees: 10000, maxFees: 25000 }, // Extremely low fees
  { name: 'SPJIMR Mumbai', type: 'Management', rating: 4.6, minFees: 950000, maxFees: 1050000 },
  { name: 'Symbiosis Institute of Business Management', type: 'Management', rating: 4.3, minFees: 600000, maxFees: 750000 },
  { name: 'NMIMS Mumbai', type: 'Management', rating: 4.2, minFees: 750000, maxFees: 900000 },
  { name: 'JBIMS Mumbai', type: 'Management', rating: 4.4, minFees: 300000, maxFees: 350000 },
  { name: 'IMT Ghaziabad', type: 'Management', rating: 4.1, minFees: 650000, maxFees: 800000 },

  // General Liberal Sciences & Commerce
  { name: 'St. Xavier’s College Mumbai', type: 'Sciences', rating: 4.5, minFees: 30000, maxFees: 95000 },
  { name: 'Ferguson College Pune', type: 'Sciences', rating: 4.2, minFees: 15000, maxFees: 75000 },
  { name: 'Christ University Bangalore', type: 'Management', rating: 4.3, minFees: 150000, maxFees: 350000 },
  { name: 'Loyola College Chennai', type: 'Sciences', rating: 4.4, minFees: 25000, maxFees: 85000 },
  { name: 'Miranda House Delhi', type: 'Arts', rating: 4.6, minFees: 14000, maxFees: 35000 },
  { name: 'Hindu College Delhi', type: 'Sciences', rating: 4.5, minFees: 18000, maxFees: 40000 },
  { name: 'St. Stephen’s College Delhi', type: 'Arts', rating: 4.7, minFees: 35000, maxFees: 60000 },
  { name: 'SRCC Delhi', type: 'Management', rating: 4.8, minFees: 30000, maxFees: 45000 },
  { name: 'Symbiosis College of Arts and Commerce', type: 'Arts', rating: 4.1, minFees: 25000, maxFees: 75000 },
  { name: 'Presidency University Kolkata', type: 'Sciences', rating: 4.3, minFees: 10000, maxFees: 40000 }
];

// Let's inflate the list dynamically to generate at least 75 colleges
const generateCompleteDataset = () => {
  const completeList = [];
  const disciplines = ['Engineering', 'Management', 'Sciences', 'Arts'];

  // Start with defined prestige list
  collegeNames.forEach((item, index) => {
    const loc = cities[index % cities.length];
    completeList.push({
      name: item.name,
      location: loc,
      type: item.type,
      rating: item.rating,
      minFees: item.minFees,
      maxFees: item.maxFees
    });
  });

  // Dynamically generate other colleges to hit 75
  const suffix = ['Institute of Technology', 'College of Excellence', 'University for Global Studies', 'National Academy', 'Science & Engineering School'];
  const prefix = ['Aurobindo', 'Tagore', 'Vivekananda', 'Sarabhai', 'Ramanujan', 'CV Raman', 'Chanakya', 'Nehru', 'Radhakrishnan', 'Ambedkar', 'APJ Abdul Kalam', 'Savitribai Phule', 'Dnyaneshwar', 'Bose', 'Birla', 'Tata', 'Shastri', 'Aryabhata', 'Bhaskara', 'Jawaharlal'];

  let count = completeList.length;
  while (count < 75) {
    const disc = disciplines[count % disciplines.length];
    const loc = cities[count % cities.length];
    const prefName = prefix[Math.floor(Math.random() * prefix.length)];
    const suffName = suffix[Math.floor(Math.random() * suffix.length)];
    const fullName = `${prefName} ${suffName} (${loc})`;

    // Check uniqueness
    if (!completeList.some(item => item.name === fullName)) {
      let minFees, maxFees, rating;
      if (disc === 'Engineering') {
        minFees = 100000 + Math.floor(Math.random() * 200000);
        maxFees = minFees + 50000 + Math.floor(Math.random() * 100000);
        rating = Number((3.5 + Math.random() * 1.3).toFixed(1));
      } else if (disc === 'Management') {
        minFees = 150000 + Math.floor(Math.random() * 400000);
        maxFees = minFees + 80000 + Math.floor(Math.random() * 200000);
        rating = Number((3.4 + Math.random() * 1.3).toFixed(1));
      } else {
        minFees = 20000 + Math.floor(Math.random() * 60000);
        maxFees = minFees + 10000 + Math.floor(Math.random() * 40000);
        rating = Number((3.2 + Math.random() * 1.5).toFixed(1));
      }

      completeList.push({
        name: fullName,
        location: loc,
        type: disc,
        rating: rating > 5 ? 5 : rating,
        minFees,
        maxFees
      });
      count++;
    }
  }

  // Construct final model data
  return completeList.map((c) => {
    // Generate courses
    const template = courseTemplates[c.type] || courseTemplates['Engineering'];
    const courses = template.map(course => ({
      name: course.name,
      duration: course.duration,
      fees: Math.floor(c.minFees + (Math.random() * (c.maxFees - c.minFees)))
    }));

    // Calculate annual base fees (average of courses)
    const annualFees = Math.floor(courses.reduce((sum, item) => sum + item.fees, 0) / courses.length);

    // Placement figures
    let avgPackage, highestPackage;
    if (c.type === 'Engineering') {
      avgPackage = Number((5 + Math.random() * 20).toFixed(1));
      highestPackage = Number((avgPackage * (1.8 + Math.random() * 2.5)).toFixed(1));
    } else if (c.type === 'Management') {
      avgPackage = Number((6 + Math.random() * 22).toFixed(1));
      highestPackage = Number((avgPackage * (1.5 + Math.random() * 2.2)).toFixed(1));
    } else {
      avgPackage = Number((3 + Math.random() * 5).toFixed(1));
      highestPackage = Number((avgPackage * (1.4 + Math.random() * 1.8)).toFixed(1));
    }

    const selectedRecruiters = [];
    while (selectedRecruiters.length < 4) {
      const rec = recruiters[Math.floor(Math.random() * recruiters.length)];
      if (!selectedRecruiters.includes(rec)) {
        selectedRecruiters.push(rec);
      }
    }

    // Generate reviews
    const reviews = [];
    const reviewCount = 2 + Math.floor(Math.random() * 3);
    for (let r = 0; r < reviewCount; r++) {
      const reviewer = reviewerNames[Math.floor(Math.random() * reviewerNames.length)];
      const rating = Math.max(3, Math.min(5, Math.round(c.rating + (Math.random() - 0.5) * 1.5)));
      const comment = reviewComments[Math.floor(Math.random() * reviewComments.length)];
      const date = new Date();
      date.setDate(date.getDate() - Math.floor(Math.random() * 180));
      reviews.push({ user: reviewer, rating, comment, date });
    }

    // Summary overview
    const overview = `${c.name} is a premier educational institution located in the vibrant hub of ${c.location}. Established with a vision to provide world-class training in ${c.type}, the campus is equipped with contemporary computing resources, smart lecture halls, and extensive library materials. Over the years, it has earned a stellar reputation for active career development support and strong industry relations.`;

    return {
      name: c.name,
      location: c.location,
      fees: annualFees,
      rating: c.rating,
      overview,
      courses,
      placements: {
        highestPackage,
        averagePackage: avgPackage,
        topRecruiters: selectedRecruiters
      },
      reviews
    };
  });
};

const seedDatabase = async () => {
  try {
    console.log(`Connecting to MongoDB at ${MONGODB_URI}...`);
    await mongoose.connect(MONGODB_URI);
    console.log('Successfully connected to MongoDB.');

    // Clear old data
    await College.deleteMany({});
    console.log('Cleared existing College records.');

    // Generate and Insert
    const colleges = generateCompleteDataset();
    console.log(`Generated ${colleges.length} colleges.`);

    await College.insertMany(colleges);
    console.log('Seeded colleges into database.');

    await mongoose.disconnect();
    console.log('Database connection closed.');
    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  }
};

if (require.main === module) {
  seedDatabase();
}

module.exports = { generateCompleteDataset };
