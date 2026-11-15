// Clinic Archive TypeScript Data Contracts

export interface User {
  id: string;
  email: string;
  fullName: string;
  title?: string;
  roles: string[];
}

export interface AuthResponse {
  token: string;
  expiration: string;
  user: User;
}

export interface Patient {
  id: number;
  patientCode: string;
  fullName: string;
  phoneNumber?: string;
  dateOfBirth?: string;
  gender?: string;
  notes?: string;
  createdAt: string;
  createdByUserId: string;
  isArchived: boolean;
  totalVisits?: number;
  lastVisitDate?: string;
}

export interface CreatePatientDto {
  fullName: string;
  phoneNumber?: string;
  dateOfBirth?: string;
  gender?: string;
  notes?: string;
}

export interface UpdatePatientDto {
  fullName: string;
  phoneNumber?: string;
  dateOfBirth?: string;
  gender?: string;
  notes?: string;
}

export interface VisitAttachment {
  id: number;
  visitId: number;
  storedFileName: string;
  originalFileName: string;
  contentType: string;
  fileSize: number;
  storageKey: string;
  uploadedAt: string;
  viewUrl?: string;
}

export interface Visit {
  id: number;
  patientId: number;
  patientName?: string;
  patientCode?: string;
  createdByUserId: string;
  visitDate: string;
  notes?: string;
  createdAt: string;
  attachments: VisitAttachment[];
  attachmentCount?: number;
}

export interface CreateVisitDto {
  patientId: number;
  visitDate: string;
  notes?: string;
}

export interface DashboardSummary {
  totalPatients: number;
  totalVisits: number;
  newPatientsThisMonth: number;
  recentVisitsCount: number;
  recentPatients: Patient[];
  recentVisits: Visit[];
}

export interface ApiError {
  status: number;
  message: string;
  detail?: string;
  errors?: Record<string, string[]>;
}
