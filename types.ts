
export interface ExamScores {
  total: number;
  politics: number;
  english: number;
  specialty1: number;
  specialty2: number;
}

export interface University {
  id: string;
  name: string;
  location: string;
  area: string;
  is985: boolean;
  is211: boolean;
  isDoubleFirst: boolean;
  matchingDegree: number;
  majorName: string;
  majorCode: string;
  degreeType: '学硕' | '专硕';
  researchDirections: string[];
  subjects: string[];
  status: '调剂系统开放中' | '接收预调剂' | '名额紧张';
  updateTime: string;
  logoUrl: string;
  isHot?: boolean;
}

export interface Comment {
  id: string;
  author: string;
  avatar: string;
  content: string;
  time: string;
  likes: number;
  replies?: number;
  tags?: string[];
}
