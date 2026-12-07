// Original sample records; not live clinical information.
const initialAppointments = [
  {
    "id": 1,
    "doctor": "Dr. Sarah Johnson",
    "specialty": "Cardiologist",
    "avatar": "https://api.dicebear.com/7.x/avataaars/svg?seed=sarah",
    "date": "Nov 25, 2024",
    "time": "10:30 AM",
    "location": "Building A, Room 302",
    "status": "Upcoming"
  },
  {
    "id": 2,
    "doctor": "Dr. Michael Chen",
    "specialty": "General Practitioner",
    "avatar": "https://api.dicebear.com/7.x/avataaars/svg?seed=michael",
    "date": "Nov 28, 2024",
    "time": "2:00 PM",
    "location": "Virtual Consultation",
    "status": "Upcoming"
  },
  {
    "id": 3,
    "doctor": "Dr. Emily Rodriguez",
    "specialty": "Dermatologist",
    "avatar": "https://api.dicebear.com/7.x/avataaars/svg?seed=emily",
    "date": "Nov 15, 2024",
    "time": "11:00 AM",
    "location": "",
    "status": "Completed"
  }
];

const prescriptions = [
  {
    "id": 1,
    "name": "Lisinopril",
    "dosage": "10mg - Once daily",
    "doctor": "Dr. Sarah Johnson",
    "period": "Oct 1, 2024 - Jan 1, 2025",
    "instructions": "Take with food in the morning. Avoid grapefruit.",
    "progress": 65,
    "refills": 2,
    "status": "Active"
  },
  {
    "id": 2,
    "name": "Metformin",
    "dosage": "500mg - Twice daily",
    "doctor": "Dr. Michael Chen",
    "period": "Sep 15, 2024 - Dec 15, 2024",
    "instructions": "Take with meals. Monitor blood sugar levels regularly.",
    "progress": 90,
    "refills": 0,
    "status": "Expiring"
  },
  {
    "id": 3,
    "name": "Atorvastatin",
    "dosage": "20mg - Once daily at bedtime",
    "doctor": "Dr. Sarah Johnson",
    "period": "Nov 1, 2024 - Feb 1, 2025",
    "instructions": "Take before bedtime. Avoid excessive alcohol consumption.",
    "progress": 30,
    "refills": 3,
    "status": "Active"
  }
];
