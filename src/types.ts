export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  departmentId: string;
  experience: string;
  education: string;
  image: string;
  bio: string;
}

export interface Department {
  id: string;
  name: string;
  description: string;
  icon: string;
  image: string;
}

export interface Appointment {
  id: string;
  patientName: string;
  email: string;
  phone: string;
  doctorId: string;
  date: string;
  time: string;
  message?: string;
  status: 'pending' | 'confirmed' | 'cancelled';
}
