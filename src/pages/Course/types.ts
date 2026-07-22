export interface CourseSchedule {
  deliveryMode: 'ONLINE' | 'OFFLINE' | 'HYBRID';
  shift: 'MORNING' | 'AFTERNOON' | 'EVENING';
  weekdays: string[]; // e.g. ["MONDAY", "WEDNESDAY", "FRIDAY"]
  startTime: string;
  endTime: string;
  location?: string;
  meetingUrl?: string;
  startDate: string;
  endDate: string;
  maxStudents: number;
}

export type Gender = "MALE" | "FEMALE" | "OTHER";

export interface TeacherProfile {
  teacherId?: number;
  userId?: number;
  email?: string;
  phoneNumber?: string;
  fullName?: string;
  name?: string;
  avatar?: string | null;
  degree?: string | null;
  major?: string | null;
  university?: string | null;
  experienceYears?: number | null;
  experience?: string | null;
  certifications?: string[];
  bio?: string;
  rating?: number;
  totalStudents?: number;
  verificationStatus?: string;
  verifiedAt?: string;
  certificateUrl?: string | null;
  gender?: Gender | null;
  address?: string | null;
}

export interface EnrolledStudent {
  id?: string; // legacy support
  enrollmentId?: number;
  userId?: number;
  name?: string; // legacy support
  fullName?: string;
  email: string;
  phone?: string;
  avatar?: string | null;
  joinedAt: string;
  progress: number; // 0-100
  isOnline?: boolean;
  status?: string;
}

export interface CourseItem {
  [x: string]: any;
  id: number;
  title: string;
  description: string;
  imageUrl: string;
  promotionalVideoUrl?: string;
  requirements: string; // JSON string
  courseType: 'FREE_CONTENT' | 'PAID_SCHEDULED';
  contentType: 'VOCABULARY' | 'GRAMMAR' | 'LISTENING' | 'READING' | 'FULL_SKILL';
  toeicBand: string;
  topic?: string;
  durationHours: number;
  price: number;
  originalPrice?: number;
  hot: boolean;
  tags: ('HOT' | 'FREE' | 'POPULAR' | 'BEST_SELLER')[];
  status: 'draft' | 'pending_review' | 'published' | 'public' | 'rejected';
  rawStatus?: string;
  teacher: string;
  teacherProfile?: TeacherProfile;
  enrolledStudents?: EnrolledStudent[];
  rating: number;
  studentsCount: number;
  stages: StageItem[];
  schedule?: CourseSchedule;
}

export interface StageItem {
  id: string;
  title: string;
  description: string;
  orderIndex: number;
  modules: LearningModuleItem[];
}

export type TopicType = 'VOCABULARY' | 'GRAMMAR' | 'READING' | 'LISTENING';

export interface LearningModuleItem {
  id: string;
  title: string;
  description: string;
  contentType?: 'VOCABULARY' | 'GRAMMAR' | 'READING' | 'LISTENING' | 'MIXED';
  orderIndex: number;
  isLocked: boolean;
  topics?: TopicItem[];
}

export interface TopicItem {
  id: string;
  title: string;
  topicType?: TopicType;
  contentType?: TopicType;
  data: any[]; // bulk items
  metadata?: any;
}
