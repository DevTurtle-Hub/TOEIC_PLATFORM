import api from './axios';
import { type CourseItem, type EnrolledStudent } from '../pages/Course/types';

export interface PaginatedResult<T> {
  currentPage: number;
  totalPages: number;
  pageSize: number;
  totalElements: number;
  data: T[];
}

export interface BeResponse<T> {
  code: string;
  message: string;
  result: T;
}

export function normalizeCourse(course: any): CourseItem {
  if (!course) return course;
  
  let normalizedStatus = course.status;
  if (course.status === 'ACTIVE' || course.status === 'active') {
    normalizedStatus = 'published';
  } else if (course.status === 'PENDING_REVIEW' || course.status === 'pending_review') {
    normalizedStatus = 'pending_review';
  } else if (course.status === 'DRAFT' || course.status === 'draft') {
    normalizedStatus = 'draft';
  } else if (course.status === 'REJECTED' || course.status === 'rejected') {
    normalizedStatus = 'rejected';
  }

  // Deduplicate stages, modules, and topics by ID to resolve SQL/JPA join duplications
  const rawStages = course.stages || [];
  const uniqueStagesMap = new Map<string, any>();
  
  for (const stage of rawStages) {
    const stageId = String(stage.id);
    if (!uniqueStagesMap.has(stageId)) {
      uniqueStagesMap.set(stageId, {
        ...stage,
        id: stageId,
        modules: stage.modules || []
      });
    }
  }
  
  const deduplicatedStages = Array.from(uniqueStagesMap.values()).map(stage => {
    const rawModules = stage.modules || [];
    const uniqueModulesMap = new Map<string, any>();
    
    for (const mod of rawModules) {
      const modId = String(mod.id);
      if (!uniqueModulesMap.has(modId)) {
        uniqueModulesMap.set(modId, {
          ...mod,
          id: modId,
          topics: mod.topics || []
        });
      }
    }
    
    const deduplicatedModules = Array.from(uniqueModulesMap.values()).map(mod => {
      const rawTopics = mod.topics || [];
      
      // Group topics by title to resolve duplicate display issues
      const topicsByTitle = new Map<string, any[]>();
      for (const topic of rawTopics) {
        const titleKey = String(topic.title || '').trim().toLowerCase();
        if (!topicsByTitle.has(titleKey)) {
          topicsByTitle.set(titleKey, []);
        }
        topicsByTitle.get(titleKey)!.push(topic);
      }
      
      const deduplicatedTopicsList: any[] = [];
      for (const topicList of topicsByTitle.values()) {
        if (topicList.length === 1) {
          deduplicatedTopicsList.push({ ...topicList[0], id: String(topicList[0].id) });
        } else {
          // Sort topics: prioritize those with real content (not placeholder "Từ mới" or sample questions)
          // and then sort by ID descending (preferring the latest one)
          const sorted = topicList.sort((a, b) => {
            const aData = a.data || [];
            const bData = b.data || [];
            
            const aIsPlaceholder = aData.some((x: any) => x.word === 'Từ mới' || x.question === 'Câu hỏi đọc hiểu mẫu?');
            const bIsPlaceholder = bData.some((x: any) => x.word === 'Từ mới' || x.question === 'Câu hỏi đọc hiểu mẫu?');
            
            if (aIsPlaceholder && !bIsPlaceholder) return 1;
            if (!aIsPlaceholder && bIsPlaceholder) return -1;
            
            return Number(b.id) - Number(a.id);
          });
          
          deduplicatedTopicsList.push({ ...sorted[0], id: String(sorted[0].id) });
        }
      }
      
      return {
        ...mod,
        topics: deduplicatedTopicsList
      };
    });
    
    return {
      ...stage,
      modules: deduplicatedModules
    };
  });

  return {
    ...course,
    status: normalizedStatus,
    rawStatus: course.status,
    id: Number(course.id),
    stages: deduplicatedStages
  };
}

export const courseService = {
  /**
   * GET /api/courses
   * Fetches published courses with optional filters (page, size, contentType, toeicBand, searchQuery)
   */
  async getCourses(params?: {
    page?: number;
    size?: number;
    contentType?: string;
    toeicBand?: string;
    searchQuery?: string;
  }): Promise<PaginatedResult<CourseItem>> {
    const queryParams = {
      page: params?.page ?? 0,
      size: params?.size ?? 12,
      ...params
    };
    const response = await api.get<BeResponse<PaginatedResult<any>>>('/api/courses', { params: queryParams });
    if (response.data?.code === '1000') {
      const result = response.data.result;
      return {
        ...result,
        data: (result.data || []).map(normalizeCourse)
      };
    }
    throw new Error(response.data?.message || 'Failed to fetch courses');
  },

  /**
   * GET /api/courses/{id}
   * Fetches detailed course. Allowed if published or if requester is owner teacher.
   */
  async getCourseById(id: number): Promise<CourseItem> {
    const response = await api.get<BeResponse<any>>(`/api/courses/${id}`);
    if (response.data?.code === '1000') {
      return normalizeCourse(response.data.result);
    }
    throw new Error(response.data?.message || 'Failed to fetch course details');
  },

  /**
   * POST /api/courses
   * Creates a new course. Requires user to be TEACHER.
   */
  async createCourse(courseData: Partial<CourseItem>): Promise<CourseItem> {
    const response = await api.post<BeResponse<any>>('/api/courses', courseData);
    if (response.data?.code === '1000') {
      return normalizeCourse(response.data.result);
    }
    throw new Error(response.data?.message || 'Failed to create course');
  },

  /**
   * PUT /api/courses/{id}
   * Updates an existing course. Only owner teacher allowed.
   */
  async updateCourse(id: number, courseData: Partial<CourseItem>): Promise<CourseItem & { message?: string }> {
    const response = await api.put<BeResponse<any>>(`/api/courses/${id}`, courseData);
    if (response.data?.code === '1000') {
      const normalized = normalizeCourse(response.data.result);
      return {
        ...normalized,
        message: response.data.message
      };
    }
    throw new Error(response.data?.message || 'Failed to update course');
  },

  /**
   * DELETE /api/courses/{id}
   * Deletes a course. Only owner teacher allowed.
   */
  async deleteCourse(id: number): Promise<string> {
    const response = await api.delete<BeResponse<any>>(`/api/courses/${id}`);
    if (response.data?.code !== '1000') {
      throw new Error(response.data?.message || 'Failed to delete course');
    }
    return response.data.message || 'Xóa khóa học thành công!';
  },

  async getTeacherCourses(params?: { page?: number; size?: number }): Promise<PaginatedResult<CourseItem>> {
    const queryParams = {
      page: params?.page ?? 0,
      size: params?.size ?? 12,
      ...params
    };
    const response = await api.get<BeResponse<PaginatedResult<any>>>('/api/teachers/courses', { params: queryParams });
    if (response.data?.code === '1000') {
      const result = response.data.result;
      return {
        ...result,
        data: (result.data || []).map(normalizeCourse)
      };
    }
    throw new Error(response.data?.message || 'Failed to fetch teacher courses');
  },

  /**
   * GET /api/courses/my-courses
   * Fetches student's enrolled APPROVED courses
   */
  async getMyCourses(params?: { page?: number; size?: number }): Promise<PaginatedResult<CourseItem>> {
    const queryParams = {
      page: params?.page ?? 0,
      size: params?.size ?? 12,
      ...params
    };
    const response = await api.get<BeResponse<PaginatedResult<any>>>('/api/courses/my-courses', { params: queryParams });
    if (response.data?.code === '1000') {
      const result = response.data.result;
      return {
        ...result,
        data: (result.data || []).map(normalizeCourse)
      };
    }
    throw new Error(response.data?.message || 'Failed to fetch enrolled courses');
  },

  /**
   * POST /api/courses/{id}/enroll
   * Enrolls in a course
   */
  async enrollCourse(id: number): Promise<EnrolledStudent> {
    const response = await api.post<BeResponse<EnrolledStudent>>(`/api/courses/${id}/enroll`);
    if (response.data?.code === '1000') {
      return response.data.result;
    }
    throw new Error(response.data?.message || 'Failed to enroll in course');
  },

  /**
   * GET /api/teachers/courses/{courseId}/enrollments
   * Fetches enrolled students list for a specific course (Only owner teacher allowed)
   */
  async getCourseEnrollments(
    courseId: number,
    params?: { page?: number; size?: number }
  ): Promise<PaginatedResult<EnrolledStudent>> {
    const response = await api.get<BeResponse<PaginatedResult<EnrolledStudent>>>(
      `/api/teachers/courses/${courseId}/enrollments`,
      { params }
    );
    if (response.data?.code === '1000') {
      return response.data.result;
    }
    throw new Error(response.data?.message || 'Failed to fetch course enrollments');
  }
};
