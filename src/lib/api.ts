import axios from 'axios';

const API_BASE = 'https://projet-python-production.up.railway.app/';

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Types
export interface Dataset {
  id: string;
  nom_fichier: string;
  fichier_csv: string;
  data_upload: string;
  stats_csv: null | object;
  notes_numpy: null | object;
}

export interface GlobalStats {
  total_etudiants: number;
  total_notes: number;
  moyenne: number;
  mediane: number;
  ecart_type: number;
  taux_reussite_pct: number;
  histogramme: number[];
  bins: number[];
}

export interface DepartementStat {
  departement: string;
  Code_ue: string;
  intitulé_matière: string;
  moyenne: number;
  mediane: number;
  ecart_type: number;
  nb_etudiants: number;
  taux_reussite: number;
  count: number;
}

export interface StudentBulletin {
  etudiant_id: string;
  moyenne: number;
  credits_reussis: number;
  bulletin: Record<string, Record<string, number>>;
  classements: Array<{
    matiere: string;
    note: number;
    classement: string;
  }>;
}

export interface SubjectStats {
  matiere: string;
  moyenne: number;
  total_etudiants: number;
  total_notes: number;
  taux_reussite_pct: number;
  boxplot_data: number[];
  departement: string[];
  code_ue: string[];
  mediane: number;
  ecart_type: number;
  histogramme: number[];
  bins: number[];
}

export interface TeacherStat {
  intitulé_matière: string;
  moyenne: number;
  nb_etudiants: number;
}

export interface ApiResponse<T> {
  status: string;
  code: number;
  message: string;
  content: T;
}

// API Functions
export const uploadCSV = async (file: File): Promise<ApiResponse<{ dataset_id: string; nom_fichier: string; taille_octets: number }>> => {
  const formData = new FormData();
  formData.append('file', file);
  const response = await api.post('/upload/', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
};

export const getDatasetById = async (datasetId: string): Promise<ApiResponse<Dataset>> => {
  const response = await api.get(`/getById/${datasetId}/`);
  return response.data;
};

export const getAllDatasets = async (): Promise<ApiResponse<Dataset[]>> => {
  const response = await api.get('/getAll/');
  return response.data;
};

export const getGlobalStats = async (datasetId: string): Promise<ApiResponse<GlobalStats>> => {
  const response = await api.get(`/globalStat/${datasetId}/`);
  return response.data;
};

export const getDepartementStats = async (datasetId: string): Promise<ApiResponse<DepartementStat[]>> => {
  const response = await api.get(`/departementStat/${datasetId}/`);
  return response.data;
};

export const getStudentReport = async (datasetId: string, studentId: string): Promise<ApiResponse<StudentBulletin>> => {
  const response = await api.get(`/studentReport/${datasetId}/${studentId}/`);
  return response.data;
};

export const getSubjectStats = async (datasetId: string, subject: string): Promise<ApiResponse<SubjectStats>> => {
  const response = await api.get(`/subjectStat/`, {
    params: { dataset_id: datasetId, subject },
  });
  return response.data;
};

export const getTeacherStats = async (datasetId: string, teacherName: string): Promise<ApiResponse<TeacherStat[]>> => {
  const response = await api.get(`/teacherStat/${datasetId}/${encodeURIComponent(teacherName)}/`);
  return response.data;
};

export default api;
