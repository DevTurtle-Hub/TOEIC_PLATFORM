import api from './axios';
import { type StageItem, type LearningModuleItem, type TopicItem } from '../pages/Course/types';
import { type BeResponse } from './course.service';

export interface UploadResponse {
  publicId: string;
  secureUrl: string;
  originalFilename: string;
  contentType: string;
  size: number;
  format: string;
  width: number | null;
  height: number | null;
}

export interface VocabDraftResponse {
  draftId: string;
  importType: 'VOCABULARY';
  targetType: 'LEARNING_MODULE';
  targetId: string;
  title: string;
  data: any[];
  status: 'DRAFT' | 'SAVED' | 'CANCELLED';
}

export interface QuestionDraftResponse {
  draftId: string;
  importType: 'READING_QUESTION';
  targetType: 'LEARNING_MODULE';
  targetId: string;
  title: string;
  data: any[];
  status: 'DRAFT' | 'SAVED' | 'CANCELLED';
}

export const lessonService = {
  // ==========================================
  // STAGES APIs
  // ==========================================
  async saveStage(courseId: number, stageData: Partial<StageItem>): Promise<StageItem> {
    const response = await api.post<BeResponse<any>>(`/api/courses/${courseId}/stages`, stageData);
    if (response.data?.code === '1000') {
      const result = response.data.result;
      return { ...result, id: String(result.id) };
    }
    throw new Error(response.data?.message || 'Failed to save stage');
  },

  async deleteStage(stageId: string): Promise<void> {
    const response = await api.delete<BeResponse<any>>(`/api/stages/${stageId}`);
    if (response.data?.code !== '1000') {
      throw new Error(response.data?.message || 'Failed to delete stage');
    }
  },

  // ==========================================
  // MODULES APIs
  // ==========================================
  async saveModule(stageId: string, moduleData: Partial<LearningModuleItem>): Promise<LearningModuleItem> {
    const response = await api.post<BeResponse<any>>(`/api/stages/${stageId}/modules`, moduleData);
    if (response.data?.code === '1000') {
      const result = response.data.result;
      return { ...result, id: String(result.id) };
    }
    throw new Error(response.data?.message || 'Failed to save module');
  },

  async deleteModule(moduleId: string): Promise<void> {
    const response = await api.delete<BeResponse<any>>(`/api/modules/${moduleId}`);
    if (response.data?.code !== '1000') {
      throw new Error(response.data?.message || 'Failed to delete module');
    }
  },

  // ==========================================
  // TOPICS APIs
  // ==========================================
  async saveTopic(moduleId: string, topicData: Partial<TopicItem>): Promise<TopicItem> {
    const response = await api.post<BeResponse<any>>(`/api/modules/${moduleId}/topics`, topicData);
    if (response.data?.code === '1000') {
      const result = response.data.result;
      return { ...result, id: String(result.id) };
    }
    throw new Error(response.data?.message || 'Failed to save topic');
  },

  async deleteTopic(topicId: string): Promise<void> {
    const response = await api.delete<BeResponse<any>>(`/api/modules/topics/${topicId}`);
    if (response.data?.code !== '1000') {
      throw new Error(response.data?.message || 'Failed to delete topic');
    }
  },

  async getTopicDetail(topicId: string): Promise<TopicItem> {
    const response = await api.get<BeResponse<any>>(`/api/topics/${topicId}`);
    if (response.data?.code === '1000') {
      return response.data.result;
    }
    throw new Error(response.data?.message || 'Failed to fetch topic details');
  },

  // ==========================================
  // VOCABULARY IMPORT DRAFTS APIs
  // ==========================================
  async createVocabDraft(moduleId: string, file: File, title: string): Promise<VocabDraftResponse> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('title', title);

    const response = await api.post<BeResponse<VocabDraftResponse>>(
      `/api/modules/${moduleId}/topics/vocabulary/import-draft`,
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    );
    if (response.data?.code === '1000') {
      return response.data.result;
    }
    throw new Error(response.data?.message || 'Failed to create vocabulary import draft');
  },

  async getVocabDraft(moduleId: string, draftId: string): Promise<VocabDraftResponse> {
    const response = await api.get<BeResponse<VocabDraftResponse>>(
      `/api/modules/${moduleId}/topics/vocabulary/import-draft/${draftId}`
    );
    if (response.data?.code === '1000') {
      return response.data.result;
    }
    throw new Error(response.data?.message || 'Failed to get vocabulary import draft');
  },

  async cancelVocabDraft(moduleId: string, draftId: string): Promise<void> {
    const response = await api.delete<BeResponse<any>>(
      `/api/modules/${moduleId}/topics/vocabulary/import-draft/${draftId}`
    );
    if (response.data?.code !== '1000') {
      throw new Error(response.data?.message || 'Failed to cancel vocabulary draft');
    }
  },

  async saveVocabDraft(
    moduleId: string,
    draftId: string,
    topicPayload: { id?: string; title: string; data: any[]; metadata?: any }
  ): Promise<TopicItem> {
    const response = await api.post<BeResponse<any>>(
      `/api/modules/${moduleId}/topics/vocabulary/import-draft/${draftId}/save`,
      topicPayload
    );
    if (response.data?.code === '1000') {
      const result = response.data.result;
      return { ...result, id: String(result.id) };
    }
    throw new Error(response.data?.message || 'Failed to save vocabulary draft');
  },

  // ==========================================
  // QUESTIONS IMPORT DRAFTS APIs
  // ==========================================
  async createQuestionDraft(
    moduleId: string,
    file: File,
    title: string,
    passageText?: string,
    imageUrl?: string
  ): Promise<QuestionDraftResponse> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('title', title);
    if (passageText) formData.append('passageText', passageText);
    if (imageUrl) formData.append('imageUrl', imageUrl);

    const response = await api.post<BeResponse<QuestionDraftResponse>>(
      `/api/modules/${moduleId}/topics/questions/import-draft`,
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    );
    if (response.data?.code === '1000') {
      return response.data.result;
    }
    throw new Error(response.data?.message || 'Failed to create question import draft');
  },

  async getQuestionDraft(moduleId: string, draftId: string): Promise<QuestionDraftResponse> {
    const response = await api.get<BeResponse<QuestionDraftResponse>>(
      `/api/modules/${moduleId}/topics/questions/import-draft/${draftId}`
    );
    if (response.data?.code === '1000') {
      return response.data.result;
    }
    throw new Error(response.data?.message || 'Failed to get question import draft');
  },

  async cancelQuestionDraft(moduleId: string, draftId: string): Promise<void> {
    const response = await api.delete<BeResponse<any>>(
      `/api/modules/${moduleId}/topics/questions/import-draft/${draftId}`
    );
    if (response.data?.code !== '1000') {
      throw new Error(response.data?.message || 'Failed to cancel question draft');
    }
  },

  async saveQuestionDraft(
    moduleId: string,
    draftId: string,
    topicPayload: { id?: string; title: string; data: any[]; metadata?: any }
  ): Promise<TopicItem> {
    const response = await api.post<BeResponse<any>>(
      `/api/modules/${moduleId}/topics/questions/import-draft/${draftId}/save`,
      topicPayload
    );
    if (response.data?.code === '1000') {
      const result = response.data.result;
      return { ...result, id: String(result.id) };
    }
    throw new Error(response.data?.message || 'Failed to save question draft');
  },

  // ==========================================
  // GRAMMAR & READING IMPORTS
  // ==========================================
  async uploadGrammarDocument(
    moduleId: string,
    file: File,
    title: string,
    topicId?: string
  ): Promise<TopicItem> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('title', title);
    if (topicId) formData.append('id', topicId);

    const response = await api.post<BeResponse<any>>(
      `/api/modules/${moduleId}/topics/grammar-document`,
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    );
    if (response.data?.code === '1000') {
      const result = response.data.result;
      return { ...result, id: String(result.id) };
    }
    throw new Error(response.data?.message || 'Failed to upload grammar document');
  },

  async importReadingQuestions(
    moduleId: string,
    file: File,
    title: string,
    passageText: string,
    imageUrl?: string,
    topicId?: string
  ): Promise<TopicItem> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('title', title);
    formData.append('passageText', passageText);
    if (imageUrl) formData.append('imageUrl', imageUrl);
    if (topicId) formData.append('id', topicId);

    const response = await api.post<BeResponse<any>>(
      `/api/modules/${moduleId}/topics/import`,
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    );
    if (response.data?.code === '1000') {
      const result = response.data.result;
      return { ...result, id: String(result.id) };
    }
    throw new Error(response.data?.message || 'Failed to import reading questions');
  },

  // ==========================================
  // UPLOADS APIs
  // ==========================================
  async uploadImage(file: File): Promise<UploadResponse> {
    const formData = new FormData();
    formData.append('file', file);

    const response = await api.post<BeResponse<UploadResponse>>('/api/uploads/images', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    if (response.data?.code === '1000') {
      return response.data.result;
    }
    throw new Error(response.data?.message || 'Failed to upload image');
  },

  async uploadAudio(file: File): Promise<UploadResponse> {
    const formData = new FormData();
    formData.append('file', file);

    const response = await api.post<BeResponse<UploadResponse>>('/api/uploads/audio', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    if (response.data?.code === '1000') {
      return response.data.result;
    }
    throw new Error(response.data?.message || 'Failed to upload audio');
  },

  async uploadDocument(file: File): Promise<UploadResponse> {
    const formData = new FormData();
    formData.append('file', file);

    const response = await api.post<BeResponse<UploadResponse>>('/api/uploads/documents', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    if (response.data?.code === '1000') {
      return response.data.result;
    }
    throw new Error(response.data?.message || 'Failed to upload document');
  }
};
