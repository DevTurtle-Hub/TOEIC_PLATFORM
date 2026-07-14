import { type CourseItem } from './types';

let globalCoursesData: CourseItem[] = [];

export const getGlobalCourses = (): CourseItem[] => {
  return globalCoursesData;
};

export const setGlobalCourses = (newCourses: CourseItem[]): void => {
  globalCoursesData = newCourses;
};
