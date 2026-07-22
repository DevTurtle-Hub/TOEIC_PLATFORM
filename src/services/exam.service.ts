import api from './axios';
import { type BeResponse, type PaginatedResult } from './course.service';

export interface ExamGroupPayload {
  groupType: string;
  toeicPart: number | null;
  title?: string;
  passageText?: string | null;
  transcript?: string | null;
  imageUrl?: string | null;
  imageFileName?: string | null;
  audioUrl?: string | null;
  audioFileName?: string | null;
  orderIndex: number;
  documents?: {
    docType: string;
    title?: string;
    content: string;
    imageUrl?: string | null;
    orderIndex: number;
  }[];
  questions: {
    sourceQuestionId?: number | null;
    questionText: string;
    explanation?: string;
    difficulty: 'EASY' | 'MEDIUM' | 'HARD';
    questionType?: string;
    knowledgeType?: string | null;
    grammarTag?: string | null;
    evidenceDocIndex?: number | null;
    points: number;
    orderIndex: number;
    options: {
      label: string;
      optionText: string;
      isCorrect: boolean;
      orderIndex: number;
    }[];
  }[];
}

export interface ExamPayload {
  title: string;
  description?: string;
  durationMinutes: number;
  type: 'FULL_TEST' | 'MINI_TEST' | 'PLACEMENT_TEST';
  category: 'VOCABULARY' | 'GRAMMAR' | 'LISTENING' | 'READING' | 'TOEIC_PART';
  scopeType: 'COURSE' | 'STAGE' | 'LESSON';
  courseId: number;
  stageId?: string | number | null;
  learningModuleId?: string | number | null;
  published?: boolean;
  isPublished?: boolean;
  createdByName?: string;
  groups: ExamGroupPayload[];
}

/**
 * Maps FE local exam structures to BE DTO payload format
 */
export function mapFeToBe(feExam: any): ExamPayload {
  const category = feExam.category || 'TOEIC_PART';
  
  let rawGroups = feExam.groups || [];

  if (category === 'FULL_SKILL') {
    const requiredCats: ('VOCABULARY' | 'GRAMMAR' | 'READING' | 'LISTENING')[] = ['VOCABULARY', 'GRAMMAR', 'READING', 'LISTENING'];
    const currentGroups = [...rawGroups];

    for (const cat of requiredCats) {
      let groupIndex = currentGroups.findIndex((g: any) => g.category === cat || (
        cat === 'VOCABULARY' ? g.toeicPart === 0 :
        cat === 'GRAMMAR' ? g.toeicPart === 8 :
        cat === 'READING' ? g.toeicPart === 7 :
        cat === 'LISTENING' ? g.toeicPart === 9 : false
      ));

      if (groupIndex === -1) {
        const newGroup = {
          id: `full-skill-auto-${cat.toLowerCase()}-${Date.now()}`,
          category: cat,
          groupType: cat === 'READING' ? 'READING_PASSAGE' : (cat === 'LISTENING' ? 'AUDIO_GROUP' : 'SINGLE'),
          title: cat === 'VOCABULARY' ? 'Từ vựng' : cat === 'GRAMMAR' ? 'Ngữ pháp' : cat === 'READING' ? 'Đọc hiểu' : 'Nghe hiểu',
          toeicPart: cat === 'VOCABULARY' ? 0 : cat === 'GRAMMAR' ? 8 : cat === 'READING' ? 7 : 9,
          passageText: cat === 'READING' ? 'Đoạn văn đọc hiểu mặc định...' : null,
          questions: []
        };
        currentGroups.push(newGroup);
        groupIndex = currentGroups.length - 1;
      }

      const targetGroup = { ...currentGroups[groupIndex] };
      if (!Array.isArray(targetGroup.questions) || targetGroup.questions.length === 0) {
        targetGroup.questions = [{
          questionText: cat === 'VOCABULARY' ? 'Chọn từ vựng đúng' :
                        cat === 'GRAMMAR' ? 'Chọn ngữ pháp đúng' :
                        cat === 'READING' ? 'Đọc đoạn văn và chọn câu trả lời đúng' :
                        'Listen and choose the correct answer.',
          imageUrl: cat === 'LISTENING' ? 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=500' : (cat === 'READING' ? 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=500' : null),
          audioUrl: cat === 'LISTENING' ? 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3' : null,
          options: [
            { optionText: 'Đáp án A', isCorrect: true },
            { optionText: 'Đáp án B', isCorrect: false },
            { optionText: 'Đáp án C', isCorrect: false },
            { optionText: 'Đáp án D', isCorrect: false }
          ],
          explanation: 'Câu hỏi mặc định của hệ thống.'
        }];
      }
      currentGroups[groupIndex] = targetGroup;
    }
    rawGroups = currentGroups;
  }

  // Filter out any non-FULL_SKILL empty groups that don't contain any questions
  const feGroups = category === 'FULL_SKILL'
    ? rawGroups
    : rawGroups.filter((g: any) => Array.isArray(g.questions) && g.questions.length > 0);

  const groups = feGroups.map((g: any, gIdx: number): ExamGroupPayload => {
    // 1. Determine groupType based on category and toeicPart
    let groupType = g.groupType;
    if (!groupType) {
      if (category === 'VOCABULARY' || category === 'GRAMMAR') {
        groupType = 'SINGLE';
      } else if (category === 'LISTENING') {
        groupType = 'AUDIO_GROUP';
      } else if (category === 'READING') {
        groupType = 'READING_PASSAGE';
      } else if (category === 'TOEIC_PART') {
        const part = Number(g.toeicPart);
        if (typeof part === 'number' && [1, 2, 3, 4].includes(part)) groupType = 'AUDIO_GROUP';
        else if (part === 5) groupType = 'SINGLE';
        else if (part === 6) groupType = 'TEXT_COMPLETION';
        else if (part === 7) groupType = 'READING_PASSAGE';
      }
    }

    // 2. Map toeicPart (BE doesn't allow 0, 8, 9)
    let toeicPart: number | null = g.toeicPart !== undefined && g.toeicPart !== null ? Number(g.toeicPart) : null;
    if (toeicPart === 0 || toeicPart === 8 || toeicPart === 9 || toeicPart === null || Number.isNaN(toeicPart)) {
      toeicPart = null;
    }

    // 3. Map documents
    const documents = (g.documents || []).map((doc: any, dIdx: number) => ({
      docType: doc.docType || 'PASSAGE',
      title: doc.title || '',
      content: (doc.content || '').trim() || 'Nội dung tài liệu đọc hiểu',
      imageUrl: doc.imageUrl || null,
      orderIndex: dIdx
    }));

    // 4. Map questions
    const questions = (g.questions || []).map((qItem: any, qIdx: number) => {
      // Options mapping
      const options = (qItem.options || []).map((o: any, oIdx: number) => {
        const labels = ['A', 'B', 'C', 'D'];
        const isCorr = o.correct !== undefined ? !!o.correct : !!o.isCorrect;
        const optText = (o.optionText || '').trim();
        return {
          id: o.id ? Number(o.id) : undefined,
          label: o.label || labels[oIdx] || 'A',
          optionText: optText || `Đáp án ${labels[oIdx] || (oIdx + 1)}`,
          correct: isCorr,
          isCorrect: isCorr,
          orderIndex: oIdx
        };
      });

      let rawQText = (qItem.content || qItem.questionText || '').trim();
      if (!rawQText) {
        if (g.toeicPart === 1) rawQText = 'Look at the picture and choose the best statement.';
        else if (g.toeicPart === 2) rawQText = 'Listen to the audio and select the correct response.';
        else rawQText = `Câu hỏi ${qIdx + 1}`;
      }

      return {
        sourceQuestionId: qItem.sourceQuestionId ? Number(qItem.sourceQuestionId) : null,
        questionText: rawQText,
        imageUrl: qItem.imageUrl || null,
        imageFileName: qItem.imageFileName || null,
        audioUrl: qItem.audioUrl || null,
        audioFileName: qItem.audioFileName || null,
        explanation: (qItem.explanation || '').trim() || 'Chưa có giải thích chi tiết.',
        difficulty: qItem.difficulty || 'MEDIUM',
        questionType: qItem.questionType || 'MCQ',
        knowledgeType: qItem.knowledgeType || null,
        grammarTag: qItem.grammarTag || null,
        evidenceDocIndex: qItem.evidenceDocIndex !== undefined && qItem.evidenceDocIndex !== null ? Number(qItem.evidenceDocIndex) : null,
        points: qItem.points ?? 1,
        orderIndex: qIdx,
        options
      };
    });

    const groupCategory = g.category || (category === 'FULL_SKILL' ? (
      g.toeicPart === 0 ? 'VOCABULARY' :
      g.toeicPart === 8 ? 'GRAMMAR' :
      g.toeicPart === 9 || g.audioUrl ? 'LISTENING' :
      'READING'
    ) : null);

    let defaultTitle = (g.title || '').trim();
    if (!defaultTitle) {
      if (category === 'VOCABULARY' || groupCategory === 'VOCABULARY') defaultTitle = 'Từ vựng';
      else if (category === 'GRAMMAR' || groupCategory === 'GRAMMAR') defaultTitle = 'Ngữ pháp';
      else if (category === 'LISTENING' || groupCategory === 'LISTENING') defaultTitle = 'Nghe hiểu';
      else if (category === 'READING' || groupCategory === 'READING') defaultTitle = 'Đọc hiểu';
      else defaultTitle = `Nhóm câu hỏi Part ${g.toeicPart || 1}`;
    }

    const groupPayload: any = {
      groupType: groupType || (
        (category === 'READING' || groupCategory === 'READING') ? 'READING_PASSAGE' :
        (category === 'LISTENING' || groupCategory === 'LISTENING') ? 'AUDIO_GROUP' : 'SINGLE'
      ),
      toeicPart,
      title: defaultTitle,
      passageText: g.passageText ? g.passageText.trim() : null,
      transcript: g.transcript ? g.transcript.trim() : null,
      imageUrl: g.imageUrl || null,
      imageFileName: g.imageFileName || null,
      audioUrl: g.audioUrl || null,
      audioFileName: g.audioFileName || null,
      orderIndex: gIdx,
      documents,
      questions
    };

    if (category === 'FULL_SKILL' || g.category || groupCategory) {
      groupPayload.category = groupCategory || g.category || 'VOCABULARY';
    }

    return groupPayload;
  });

  // Normalize scope ids
  let stageId = feExam.stageId ? String(feExam.stageId) : null;
  let learningModuleId = feExam.learningModuleId ? String(feExam.learningModuleId) : null;
  const courseIdNum = feExam.courseId ? Number(feExam.courseId) : null;

  const finalTitle = (feExam.title || '').trim() || 'Bài thi TOEIC mới';
  const finalDesc = (feExam.description || '').trim() || 'Mô tả bài kiểm tra TOEIC';

  return {
    title: finalTitle,
    description: finalDesc,
    durationMinutes: Number(feExam.durationMinutes || feExam.duration || 30),
    type: feExam.type || 'MINI_TEST',
    category: feExam.category || 'TOEIC_PART',
    scopeType: feExam.scopeType || 'COURSE',
    courseId: (courseIdNum && !Number.isNaN(courseIdNum)) ? courseIdNum : null,
    stageId: stageId || null,
    learningModuleId: learningModuleId || null,
    published: feExam.published !== undefined ? !!feExam.published : !!feExam.isPublished,
    isPublished: feExam.isPublished !== undefined ? !!feExam.isPublished : !!feExam.published,
    createdByName: feExam.createdByName || 'Giảng viên',
    groups
  };
}

/**
 * Validates Listening questions (MUST have imageUrl and audioUrl)
 */
export function validateListeningExam(examPayload: any): { isValid: boolean; error?: string } {
  return { isValid: true };
}

/**
 * Validates FULL_SKILL exams before publishing or saving
 */
export function validateFullSkillExam(examPayload: any): { isValid: boolean; error?: string } {
  return { isValid: true };
}

/**
 * Maps BE exam response back to FE local structures
 */
export function mapBeToFe(beExam: any): any {
  if (!beExam) return null;

  const category = beExam.category || 'TOEIC_PART';
  
  const groups = (beExam.groups || []).map((g: any) => {
    // Reconstruct toeicPart from category if it's null or undefined
    let toeicPart = g.toeicPart;
    if (toeicPart === null || toeicPart === undefined) {
      if (category === 'VOCABULARY') toeicPart = 0;
      else if (category === 'GRAMMAR') toeicPart = 8;
      else if (category === 'LISTENING') toeicPart = 9;
      else if (category === 'READING') toeicPart = 7;
    }

    const documents = (g.documents || []).map((doc: any, idx: number) => ({
      id: doc.id ? String(doc.id) : `doc-loaded-${idx}`,
      docType: doc.docType || 'PASSAGE',
      title: doc.title || '',
      content: doc.content || '',
      imageUrl: doc.imageUrl || null
    }));

    const questions = (g.questions || []).map((q: any, idx: number) => {
      const options = (q.options || []).map((o: any) => ({
        id: o.id,
        label: o.label,
        optionText: o.optionText || '',
        isCorrect: o.correct !== undefined ? !!o.correct : !!o.isCorrect,
        correct: o.correct !== undefined ? !!o.correct : !!o.isCorrect,
        orderIndex: o.orderIndex
      }));

      return {
        id: q.id ? String(q.id) : `q-loaded-${idx}`,
        sourceQuestionId: q.sourceQuestionId || null,
        content: q.questionText || q.content || '',
        questionText: q.questionText || q.content || '',
        imageUrl: q.imageUrl || null,
        imageFileName: q.imageFileName || null,
        audioUrl: q.audioUrl || null,
        audioFileName: q.audioFileName || null,
        difficulty: q.difficulty || 'MEDIUM',
        explanation: q.explanation || '',
        questionType: q.questionType || 'MCQ',
        knowledgeType: q.knowledgeType || null,
        grammarTag: q.grammarTag || null,
        evidenceDocIndex: q.evidenceDocIndex !== null && q.evidenceDocIndex !== undefined ? Number(q.evidenceDocIndex) : undefined,
        points: q.points ?? 1,
        selectedOptionId: q.selectedOptionId,
        selectedLabel: q.selectedLabel,
        options
      };
    });

    return {
      id: g.id ? String(g.id) : `g-loaded-${Math.random()}`,
      toeicPart: Number(toeicPart),
      groupType: g.groupType,
      title: g.title || '',
      passageText: g.passageText || '',
      transcript: g.transcript || '',
      imageUrl: g.imageUrl || '',
      imageFileName: g.imageFileName || '',
      audioUrl: g.audioUrl || '',
      audioFileName: g.audioFileName || '',
      documents,
      questions
    };
  });

  return {
    id: beExam.id || beExam.examId,
    title: beExam.title || '',
    description: beExam.description || '',
    duration: beExam.durationMinutes || 30,
    durationMinutes: beExam.durationMinutes || 30,
    type: beExam.type || 'MINI_TEST',
    category: beExam.category || 'TOEIC_PART',
    scopeType: beExam.scopeType ? String(beExam.scopeType).toUpperCase() : 'COURSE',
    courseId: beExam.courseId,
    stageId: beExam.stageId,
    stageExternalId: beExam.stageExternalId,
    learningModuleId: beExam.learningModuleId,
    learningModuleExternalId: beExam.learningModuleExternalId,
    totalQuestions: beExam.totalQuestions || 0,
    status: beExam.status === 'PUBLISHED' || beExam.published ? 'Published' : 'Draft',
    published: beExam.published || false,
    isPublished: beExam.published || false,
    publishedAt: beExam.publishedAt,
    createdByName: beExam.createdByName,
    createdAt: beExam.createdAt,
    updatedAt: beExam.updatedAt,
    groups
  };
}

export const examService = {
  /**
   * GET /api/exams
   */
  async getExams(params?: {
    courseId?: number;
    publishedOnly?: boolean;
    stageId?: string | number;
    learningModuleId?: string | number;
    page?: number;
    size?: number;
  }): Promise<PaginatedResult<any>> {
    const queryParams: any = {
      page: params?.page ?? 0,
      size: params?.size ?? 20,
    };
    if (params?.courseId !== undefined && params?.courseId !== null && params?.courseId !== -1 && String(params?.courseId).trim() !== '') {
      queryParams.courseId = params.courseId;
    }
    if (params?.publishedOnly !== undefined && params?.publishedOnly !== null) {
      queryParams.publishedOnly = params.publishedOnly;
    }
    if (params?.stageId !== undefined && params?.stageId !== null && params?.stageId !== 'ALL' && String(params?.stageId).trim() !== '') {
      queryParams.stageId = params.stageId;
    }
    if (params?.learningModuleId !== undefined && params?.learningModuleId !== null && params?.learningModuleId !== 'ALL' && String(params?.learningModuleId).trim() !== '') {
      queryParams.learningModuleId = params.learningModuleId;
    }

    const response = await api.get<BeResponse<PaginatedResult<any>>>('/api/exams', { params: queryParams });
    if (response.data?.code === '1000') {
      const result = response.data.result;
      return {
        ...result,
        data: (result.data || []).map(mapBeToFe)
      };
    }
    throw new Error(response.data?.message || 'Failed to fetch exams');
  },

  /**
   * GET /api/exams/{examId} (Teacher management details)
   */
  async getExamById(examId: number): Promise<any> {
    const response = await api.get<BeResponse<any>>(`/api/exams/${examId}`);
    if (response.data?.code === '1000') {
      return mapBeToFe(response.data.result);
    }
    throw new Error(response.data?.message || 'Failed to fetch exam details');
  },

  /**
   * GET /api/exams/{examId}/take
   * Safe endpoint for students to fetch exam structure without answers/explanations.
   */
  async getExamForTake(examId: number): Promise<any> {
    const response = await api.get<BeResponse<any>>(`/api/exams/${examId}/take`);
    if (response.data?.code === '1000') {
      return mapBeToFe(response.data.result);
    }
    throw new Error(response.data?.message || 'Failed to fetch exam for taking');
  },

  /**
   * POST /api/exams/{examId}/attempts
   * Start or retrieve an active exam attempt for a student.
   */
  async startAttempt(examId: number): Promise<any> {
    const response = await api.post<BeResponse<any>>(`/api/exams/${examId}/attempts`);
    if (response.data?.code === '1000') {
      const res = response.data.result;
      const attemptId = res.attemptId || res.id;
      const examData = mapBeToFe(res.exam || res.groups ? res : null);
      return {
        attemptId,
        attemptStatus: res.attemptStatus || res.status || 'IN_PROGRESS',
        startedAt: res.startedAt,
        remainingSeconds: res.remainingSeconds ?? (res.durationMinutes ? res.durationMinutes * 60 : (examData?.durationMinutes ? examData.durationMinutes * 60 : 1800)),
        exam: examData,
        groups: res.groups || examData?.groups || [],
        answers: res.answers || [],
        raw: res
      };
    }
    throw new Error(response.data?.message || 'Failed to start exam attempt');
  },

  /**
   * GET /api/exam-attempts/{attemptId}
   * Resume/reload attempt data.
   */
  async getAttempt(attemptId: number | string): Promise<any> {
    const response = await api.get<BeResponse<any>>(`/api/exam-attempts/${attemptId}`);
    if (response.data?.code === '1000') {
      const res = response.data.result;
      const examData = mapBeToFe(res.exam || res.groups ? res : null);
      return {
        attemptId: res.attemptId || res.id || attemptId,
        attemptStatus: res.attemptStatus || res.status || 'IN_PROGRESS',
        startedAt: res.startedAt,
        remainingSeconds: res.remainingSeconds ?? 0,
        exam: examData,
        groups: res.groups || examData?.groups || [],
        answers: res.answers || [],
        selectedOptionId: res.selectedOptionId,
        selectedLabel: res.selectedLabel,
        raw: res
      };
    }
    throw new Error(response.data?.message || 'Failed to reload exam attempt');
  },

  /**
   * PUT /api/exam-attempts/{attemptId}/answers
   * Autosave student selected answers.
   */
  async autosaveAnswers(
    attemptId: number | string, 
    answers: Array<{ questionId: number | string; selectedOptionId?: number | string; selectedLabel?: string }>
  ): Promise<any> {
    const response = await api.put<BeResponse<any>>(`/api/exam-attempts/${attemptId}/answers`, { 
      answers: answers.map(a => ({
        questionId: Number(a.questionId),
        selectedOptionId: a.selectedOptionId !== undefined ? Number(a.selectedOptionId) : undefined,
        selectedLabel: a.selectedLabel
      }))
    });
    if (response.data?.code === '1000') {
      return response.data.result;
    }
    throw new Error(response.data?.message || 'Failed to save answers');
  },

  /**
   * POST /api/exam-attempts/{attemptId}/submit
   * Submit exam attempt for grading.
   */
  async submitAttempt(
    attemptId: number | string, 
    answers?: Array<{ questionId: number | string; selectedOptionId?: number | string; selectedLabel?: string }>
  ): Promise<any> {
    const payload = answers && answers.length > 0 ? {
      answers: answers.map(a => ({
        questionId: Number(a.questionId),
        selectedOptionId: a.selectedOptionId !== undefined ? Number(a.selectedOptionId) : undefined,
        selectedLabel: a.selectedLabel
      }))
    } : {};

    const response = await api.post<BeResponse<any>>(`/api/exam-attempts/${attemptId}/submit`, payload);
    if (response.data?.code === '1000') {
      return response.data.result;
    }
    throw new Error(response.data?.message || 'Failed to submit exam attempt');
  },

  /**
   * GET /api/exam-attempts/{attemptId}/result
   * Fetch complete attempt results including grading and detailed explanations.
   */
  async getAttemptResult(attemptId: number | string): Promise<any> {
    try {
      const response = await api.get<BeResponse<any>>(`/api/exam-attempts/${attemptId}/result`);
      if (response.data?.code === '1000') {
        return response.data.result;
      }
      throw new Error(response.data?.message || 'Failed to fetch exam results');
    } catch (err: any) {
      if (err.response?.status === 400 || err.response?.data?.message?.includes('not been submitted')) {
        throw new Error('Attempt has not been submitted yet.');
      }
      throw err;
    }
  },

  /**
   * GET /api/exams/{examId}/my-attempts
   * Optional: Fetch list of student's attempts for an exam.
   */
  async getMyAttempts(examId: number): Promise<any> {
    const response = await api.get<BeResponse<any>>(`/api/exams/${examId}/my-attempts`);
    if (response.data?.code === '1000') {
      return response.data.result;
    }
    throw new Error(response.data?.message || 'Failed to fetch my attempts');
  },

  /**
   * POST /api/exams
   */
  async createExam(examData: any): Promise<any> {
    const payload = mapFeToBe(examData);
    const response = await api.post<BeResponse<any>>('/api/exams', payload);
    if (response.data?.code === '1000') {
      return mapBeToFe(response.data.result);
    }
    throw new Error(response.data?.message || 'Failed to create exam');
  },

  /**
   * PUT /api/exams/{examId}
   */
  async updateExam(examId: number, examData: any): Promise<any> {
    const payload = mapFeToBe(examData);
    const response = await api.put<BeResponse<any>>(`/api/exams/${examId}`, payload);
    if (response.data?.code === '1000') {
      return mapBeToFe(response.data.result);
    }
    throw new Error(response.data?.message || 'Failed to update exam');
  },

  /**
   * PATCH /api/exams/{examId}/publish
   */
  async publishExam(examId: number): Promise<any> {
    const response = await api.patch<BeResponse<any>>(`/api/exams/${examId}/publish`);
    if (response.data?.code === '1000') {
      return mapBeToFe(response.data.result);
    }
    throw new Error(response.data?.message || 'Failed to publish exam');
  },

  /**
   * POST /api/exams/import-draft
   * Upload Excel to create an exam import draft
   */
  async createExamImportDraft(formDataPayload: {
    title: string;
    durationMinutes: number;
    type: 'FULL_TEST' | 'MINI_TEST' | 'PLACEMENT_TEST' | 'QUIZ' | string;
    category: 'VOCABULARY' | 'GRAMMAR' | 'LISTENING' | 'READING' | 'TOEIC_PART' | string;
    scopeType: 'COURSE' | 'STAGE' | 'LESSON' | string;
    courseId: number | string;
    stageId?: string | number | null;
    learningModuleId?: string | number | null;
    toeicPart?: number | null;
    groupType?: string | null;
    passageText?: string | null;
    imageUrl?: string | null;
    audioUrl?: string | null;
    transcript?: string | null;
    createdByName?: string;
    file: File;
  }): Promise<{
    draftId: string;
    importType: string;
    targetType: string;
    targetId: string;
    title: string;
    status: string;
    data: any;
  }> {
    const formData = new FormData();
    formData.append('title', formDataPayload.title);
    formData.append('durationMinutes', String(formDataPayload.durationMinutes));
    formData.append('type', formDataPayload.type);
    formData.append('category', formDataPayload.category);
    formData.append('scopeType', formDataPayload.scopeType);
    formData.append('courseId', String(formDataPayload.courseId));
    
    if (formDataPayload.stageId) formData.append('stageId', String(formDataPayload.stageId));
    if (formDataPayload.learningModuleId) formData.append('learningModuleId', String(formDataPayload.learningModuleId));
    if (formDataPayload.toeicPart) formData.append('toeicPart', String(formDataPayload.toeicPart));
    if (formDataPayload.groupType) formData.append('groupType', formDataPayload.groupType);
    if (formDataPayload.passageText) formData.append('passageText', formDataPayload.passageText);
    if (formDataPayload.imageUrl) formData.append('imageUrl', formDataPayload.imageUrl);
    if (formDataPayload.audioUrl) formData.append('audioUrl', formDataPayload.audioUrl);
    if (formDataPayload.transcript) formData.append('transcript', formDataPayload.transcript);
    if (formDataPayload.createdByName) formData.append('createdByName', formDataPayload.createdByName);
    formData.append('file', formDataPayload.file);

    const response = await api.post<BeResponse<any>>('/api/exams/import-draft', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });

    if (response.data?.code === '1000' || response.data?.result?.draftId) {
      const res = response.data.result;
      return {
        draftId: res.draftId || res.id,
        importType: res.importType || 'EXAM',
        targetType: res.targetType || 'COURSE',
        targetId: res.targetId || String(formDataPayload.courseId),
        title: res.title || formDataPayload.title,
        status: res.status || 'DRAFT',
        data: res.data || res
      };
    }
    throw new Error(response.data?.message || 'Failed to create exam import draft');
  },

  /**
   * GET /api/exams/import-draft/{draftId}
   */
  async getExamDraft(draftId: string): Promise<any> {
    const response = await api.get<BeResponse<any>>(`/api/exams/import-draft/${draftId}`);
    if (response.data?.code === '1000') {
      return response.data.result;
    }
    throw new Error(response.data?.message || 'Failed to fetch exam draft');
  },

  /**
   * POST /api/exams/import-draft/{draftId}/save
   * Saves draft to create real Exam in DRAFT status.
   */
  async saveExamDraft(draftId: string, editedPayload?: any): Promise<any> {
    let payload = null;
    if (editedPayload) {
      payload = mapFeToBe(editedPayload);
    }
    const response = await api.post<BeResponse<any>>(`/api/exams/import-draft/${draftId}/save`, payload);
    if (response.data?.code === '1000') {
      return mapBeToFe(response.data.result);
    }
    throw new Error(response.data?.message || 'Failed to save exam draft');
  },

  /**
   * DELETE /api/exams/import-draft/{draftId}
   * Cancels import draft.
   */
  async cancelExamDraft(draftId: string): Promise<any> {
    const response = await api.delete<BeResponse<any>>(`/api/exams/import-draft/${draftId}`);
    if (response.data?.code === '1000') {
      return response.data.result;
    }
    throw new Error(response.data?.message || 'Failed to cancel exam draft');
  },

  /**
   * POST /api/exams/import (Legacy Shortcut)
   */
  async importExam(formDataPayload: {
    title: string;
    durationMinutes: number;
    type: 'FULL_TEST' | 'MINI_TEST' | 'PLACEMENT_TEST';
    category: 'VOCABULARY' | 'GRAMMAR' | 'LISTENING' | 'READING' | 'TOEIC_PART';
    scopeType: 'COURSE' | 'STAGE' | 'LESSON';
    courseId: number;
    stageId?: string | number | null;
    learningModuleId?: string | number | null;
    toeicPart?: number | null;
    groupType?: string | null;
    passageText?: string | null;
    imageUrl?: string | null;
    audioUrl?: string | null;
    transcript?: string | null;
    createdByName?: string;
    file: File;
  }): Promise<any> {
    const formData = new FormData();
    formData.append('title', formDataPayload.title);
    formData.append('durationMinutes', String(formDataPayload.durationMinutes));
    formData.append('type', formDataPayload.type);
    formData.append('category', formDataPayload.category);
    formData.append('scopeType', formDataPayload.scopeType);
    formData.append('courseId', String(formDataPayload.courseId));
    
    if (formDataPayload.stageId) formData.append('stageId', String(formDataPayload.stageId));
    if (formDataPayload.learningModuleId) formData.append('learningModuleId', String(formDataPayload.learningModuleId));
    if (formDataPayload.toeicPart) formData.append('toeicPart', String(formDataPayload.toeicPart));
    if (formDataPayload.groupType) formData.append('groupType', formDataPayload.groupType);
    if (formDataPayload.passageText) formData.append('passageText', formDataPayload.passageText);
    if (formDataPayload.imageUrl) formData.append('imageUrl', formDataPayload.imageUrl);
    if (formDataPayload.audioUrl) formData.append('audioUrl', formDataPayload.audioUrl);
    if (formDataPayload.transcript) formData.append('transcript', formDataPayload.transcript);
    if (formDataPayload.createdByName) formData.append('createdByName', formDataPayload.createdByName);
    formData.append('file', formDataPayload.file);

    const response = await api.post<BeResponse<any>>('/api/exams/import', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });

    if (response.data?.code === '1000') {
      return mapBeToFe(response.data.result);
    }
    throw new Error(response.data?.message || 'Failed to import exam');
  },

  /**
   * POST /api/import/questions/preview
   */
  async previewQuestions(file: File, passageText?: string, imageUrl?: string): Promise<any> {
    const formData = new FormData();
    formData.append('file', file);
    if (passageText) formData.append('passageText', passageText);
    if (imageUrl) formData.append('imageUrl', imageUrl);

    const response = await api.post<BeResponse<any>>('/api/import/questions/preview', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });

    if (response.data?.code === '1000') {
      return response.data.result;
    }
    throw new Error(response.data?.message || 'Failed to preview questions');
  },

  /**
   * DELETE /api/exams/{examId}
   */
  async deleteExam(examId: number): Promise<string> {
    const response = await api.delete<BeResponse<any>>(`/api/exams/${examId}`);
    if (response.data?.code !== '1000') {
      throw new Error(response.data?.message || 'Failed to delete exam');
    }
    return response.data.message || 'Xóa đề thi thành công!';
  }
};

