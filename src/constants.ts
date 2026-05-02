import { Doctor, Department } from './types';

export const DEPARTMENTS: Department[] = [
  {
    id: 'cardiology',
    name: 'Cardiology',
    description: 'Expert care for your heart and vascular system, using advanced diagnostic and treatment tools.',
    icon: 'Heart',
    image: 'https://images.unsplash.com/photo-1628177142898-93e36e4e3a50?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: 'neurology',
    name: 'Neurology',
    description: 'Specialized diagnosis and treatment of disorders affecting the nervous system.',
    icon: 'Activity',
    image: 'https://images.unsplash.com/photo-1559757175-5700dde675bc?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: 'pediatrics',
    name: 'Pediatrics',
    description: 'Comprehensive medical care for infants, children, and adolescents in a warm environment.',
    icon: 'Baby',
    image: 'https://images.unsplash.com/photo-1581594693702-fbdc51b2763b?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: 'orthopedics',
    name: 'Orthopedics',
    description: 'Diagnosis and treatment of musculoskeletal system disorders, from sports injuries to joint replacements.',
    icon: 'Bone',
    image: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: 'oncology',
    name: 'Oncology',
    description: 'Advanced cancer treatment and compassionate care focused on patient well-being.',
    icon: 'Microscope',
    image: 'https://tse2.mm.bing.net/th/id/OIP.2A-9uVDBw_J81muSvgZyTwHaEL?pid=Api&h=220&P=0'
  },
  {
    id: 'emergency',
    name: 'Emergency Medicine',
    description: '24/7 rapid response and critical care for life-threatening conditions.',
    icon: 'Stethoscope',
    image: 'https://images.unsplash.com/photo-1587351021759-3e566b6af7cc?auto=format&fit=crop&q=80&w=800'
  }
];

export const DOCTORS: Doctor[] = [
  {
    id: 'd1',
    name: 'Dr. Sarah Johnson',
    specialty: 'Senior Cardiologist',
    departmentId: 'cardiology',
    experience: '15+ Years',
    education: 'MD, Harvard Medical School',
    image: 'https://images.unsplash.com/photo-1559839734-2b71f1536783?auto=format&fit=crop&q=80&w=800',
    bio: 'Dr. Johnson is a world-renowned cardiologist specializing in preventive heart health.'
  },
  {
    id: 'd2',
    name: 'Dr. Michael Chen',
    specialty: 'Neurosurgeon',
    departmentId: 'neurology',
    experience: '12+ Years',
    education: 'MD, Stanford University',
    image: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b1f8?auto=format&fit=crop&q=80&w=800',
    bio: 'Dr. Chen focuses on minimally invasive brain surgery and neurological recovery.'
  },
  {
    id: 'd3',
    name: 'Dr. Emily Williams',
    specialty: 'Pediatrician',
    departmentId: 'pediatrics',
    experience: '10+ Years',
    education: 'MD, Johns Hopkins',
    image: 'https://images.unsplash.com/photo-1594824476967-48c8b964273f?auto=format&fit=crop&q=80&w=800',
    bio: 'Dr. Williams is dedicated to providing compassionate care for children of all ages.'
  },
  {
    id: 'd4',
    name: 'Dr. James Wilson',
    specialty: 'Orthopedic Surgeon',
    departmentId: 'orthopedics',
    experience: '20+ Years',
    education: 'MD, Yale University',
    image: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=800',
    bio: 'Dr. Wilson specializes in joint replacement surgery and sports medicine.'
  },
  {
    id: 'd5',
    name: 'Dr. Lisa Gupta',
    specialty: 'Oncologist',
    departmentId: 'oncology',
    experience: '14+ Years',
    education: 'MD, University of Oxford',
    image: 'https://images.unsplash.com/photo-1527613426441-4da17471b66d?auto=format&fit=crop&q=80&w=800',
    bio: 'Dr. Gupta leads our oncology department with a focus on personalized cancer treatment.'
  },
  {
    id: 'd6',
    name: 'Dr. Robert Miller',
    specialty: 'Cardiologist',
    departmentId: 'cardiology',
    experience: '8+ Years',
    education: 'MD, Columbia University',
    image: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&q=80&w=800',
    bio: 'Dr. Miller specializes in echocardiography and heart failure management.'
  }
];
