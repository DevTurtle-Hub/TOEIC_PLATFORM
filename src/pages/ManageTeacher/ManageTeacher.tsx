import { useState, useEffect } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { type CourseItem, type TopicItem } from '../Course/types';
import { setGlobalCourses } from '../Course/coursesData';
import { courseService } from '../../services/course.service';

import TeacherCourseList from './TeacherCourseList';
import CourseFormStage1 from './CourseFormStage1';
import CurriculumBuilderStage2 from './CurriculumBuilderStage2';
import CurriculumBuilderStage3 from './CurriculumBuilderStage3';
import StudentManagement from './StudentManagement';
import ExamBuilder from './ExamBuilder';
import ExamManagement from './ExamManagement';
import TeacherDashboard from './TeacherDashboard';

export default function ManageTeacher() {
  const { teacherManagerView: managerView, setTeacherManagerView: setManagerView, setHideSidebar } = useAppStore();
  
  const [courses, setCourses] = useState<CourseItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [teacherSearchQuery, setTeacherSearchQuery] = useState('');
  const [teacherFilterType, setTeacherFilterType] = useState<string>('ALL');

  const [activeTeacherView, setActiveTeacherView] = useState<'list' | 'create-form' | 'curriculum-builder' | 'curriculum-builder-stage3' | 'exam-builder'>('list');
  const [selectedCourseForEdit, setSelectedCourseForEdit] = useState<CourseItem | null>(null);
  const [curriculumCourseId, setCurriculumCourseId] = useState<number | null>(null);
  const [activeContentTopic, setActiveContentTopic] = useState<{
    stageId: string;
    moduleId: string;
    topic: TopicItem;
    moduleType: string;
  } | null>(null);

  const [showSyncExamPrompt, setShowSyncExamPrompt] = useState<{
    isOpen: boolean;
    courseId: number;
    courseTitle: string;
    toeicBand: string;
  } | null>(null);

  const [editingExamId, setEditingExamId] = useState<number | null>(null);
  const [prefilledExamTitle, setPrefilledExamTitle] = useState<string | null>(null);

  const fetchTeacherCourses = async () => {
    setLoading(true);
    try {
      const res = await courseService.getTeacherCourses();
      setCourses(res.data);
      setGlobalCourses(res.data);
    } catch (err) {
      console.error('Failed to load teacher courses:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeacherCourses();
  }, []);

  useEffect(() => {
    if (activeTeacherView !== 'list') {
      setHideSidebar(true);
    } else {
      setHideSidebar(false);
    }
    return () => setHideSidebar(false);
  }, [activeTeacherView, setHideSidebar]);

  const updateGlobalCourses = (newCourses: CourseItem[]) => {
    setGlobalCourses(newCourses);
    setCourses(newCourses);
  };

  const handleOpenCreateForm = () => {
    setSelectedCourseForEdit(null);
    setActiveTeacherView('create-form');
  };

  const handleOpenEditCourse = (course: CourseItem) => {
    setSelectedCourseForEdit(course);
    setActiveTeacherView('create-form');
  };

  const handleAdminApprove = (courseId: number) => {
    const updated = courses.map(c => c.id === courseId ? { ...c, status: 'published' as const } : c);
    updateGlobalCourses(updated);
  };

  const handleAdminReject = (courseId: number) => {
    const updated = courses.map(c => c.id === courseId ? { ...c, status: 'rejected' as const } : c);
    updateGlobalCourses(updated);
  };

  const handleOpenContentTopic = (stageId: string, moduleId: string, topic: TopicItem, moduleType: string) => {
    setActiveContentTopic({ stageId, moduleId, topic, moduleType });
    setActiveTeacherView('curriculum-builder-stage3');
  };


  if (loading) {
    return (
      <div className="flex-grow flex items-center justify-center min-h-[400px]">
        <div className="w-8 h-8 rounded-full border-4 border-[#6D4AFF]/20 border-t-[#6D4AFF] animate-spin" />
      </div>
    );
  }

  // default to courses tab layout
  return (
    <div className="flex-grow overflow-y-auto">

      <div className="p-6 space-y-6">
        {/* DASHBOARD VIEW */}
        {managerView === 'dashboard' && activeTeacherView === 'list' && (
          <TeacherDashboard 
            courses={courses}
            onOpenCreateCourse={handleOpenCreateForm}
            onOpenCreateExam={() => {
              setManagerView('exams');
              setCurriculumCourseId(-1);
              setEditingExamId(null);
              setPrefilledExamTitle(null);
              setActiveTeacherView('exam-builder');
            }}
          />
        )}

        {/* COURSES VIEW */}
        {managerView === 'courses' && activeTeacherView === 'list' && (
          <TeacherCourseList 
            courses={courses}
            updateGlobalCourses={updateGlobalCourses}
            teacherSearchQuery={teacherSearchQuery}
            setTeacherSearchQuery={setTeacherSearchQuery}
            teacherFilterType={teacherFilterType}
            setTeacherFilterType={setTeacherFilterType}
            handleOpenCreateForm={handleOpenCreateForm}
            handleOpenEditCourse={handleOpenEditCourse}
            setCurriculumCourseId={setCurriculumCourseId}
            setSelectedStageId={() => {}}
            setActiveTeacherView={setActiveTeacherView}
            handleAdminApprove={handleAdminApprove}
            handleAdminReject={handleAdminReject}
          />
        )}
        {activeTeacherView === 'create-form' && (
          <CourseFormStage1 
            selectedCourseForEdit={selectedCourseForEdit}
            courses={courses}
            updateGlobalCourses={updateGlobalCourses}
            onCancel={() => setActiveTeacherView('list')}
            onSuccess={(courseId: number) => {
              // Get the saved course information to sync
              const savedCourse = courses.find(c => c.id === courseId);
              const courseTitle = savedCourse?.title || 'Khóa học mới';
              const toeicBand = savedCourse?.toeicBand || '600+';

              setActiveTeacherView('list');
              setShowSyncExamPrompt({
                isOpen: true,
                courseId,
                courseTitle,
                toeicBand
              });
            }}
          />
        )}
        {activeTeacherView === 'curriculum-builder' && curriculumCourseId !== null && (
          <CurriculumBuilderStage2 
            courses={courses}
            updateGlobalCourses={updateGlobalCourses}
            curriculumCourseId={curriculumCourseId}
            setActiveTeacherView={setActiveTeacherView}
            handleOpenContentTopic={handleOpenContentTopic}
          />
        )}
        {activeTeacherView === 'curriculum-builder-stage3' && curriculumCourseId !== null && activeContentTopic !== null && (
          <CurriculumBuilderStage3 
            courses={courses}
            updateGlobalCourses={updateGlobalCourses}
            curriculumCourseId={curriculumCourseId}
            activeContentTopic={activeContentTopic}
            setActiveContentTopic={setActiveContentTopic}
            setActiveTeacherView={setActiveTeacherView}
            onOpenExamBuilder={(examId, prefilledTitle) => {
              setEditingExamId(examId || null);
              setPrefilledExamTitle(prefilledTitle || null);
              // Make sure to preserve the course id for this creation context
              setCurriculumCourseId(curriculumCourseId);
              setActiveTeacherView('exam-builder');
            }}
          />
        )}
        {activeTeacherView === 'exam-builder' && curriculumCourseId !== null && (
          <ExamBuilder
            courses={courses}
            updateGlobalCourses={updateGlobalCourses}
            curriculumCourseId={curriculumCourseId}
            editingExamId={editingExamId}
            prefilledTitle={prefilledExamTitle}
            onCancel={() => {
              setEditingExamId(null);
              setPrefilledExamTitle(null);
              if (curriculumCourseId === -1) {
                setActiveTeacherView('list');
              } else {
                setActiveTeacherView('curriculum-builder');
              }
            }}
          />
        )}

        {/* STUDENTS VIEW */}
        {managerView === 'students' && activeTeacherView === 'list' && (
          <StudentManagement
            courses={courses}
          />
        )}

        {/* EXAMS VIEW */}
        {managerView === 'exams' && activeTeacherView === 'list' && (
          <ExamManagement 
            courses={courses}
            onOpenExamBuilder={(examId) => {
              setCurriculumCourseId(-1);
              setEditingExamId(examId || null);
              setPrefilledExamTitle(null);
              setActiveTeacherView('exam-builder');
            }}
          />
        )}
      </div>

      {/* Sync Exam Prompt Confirmation Modal */}
      {showSyncExamPrompt?.isOpen && (
        <div className="fixed inset-0 bg-[#000000]/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#18181C] border border-[#2D2E34] rounded-2xl max-w-md w-full p-6 text-left space-y-4 shadow-2xl animate-scaleUp">
            <div className="h-12 w-12 rounded-full bg-[#6D4AFF]/10 border border-[#8B5CF6]/30 flex items-center justify-center text-[#A78BFA] text-xl">
              📝
            </div>
            <div>
              <h3 className="text-base font-black text-white">
                Khóa học đã được lưu thành công!
              </h3>
              <p className="text-[12.5px] text-slate-400 leading-relaxed mt-1.5">
                Bạn có muốn tạo ngay một **đề thi thử đánh giá năng lực** đồng bộ với mục tiêu đầu ra và tên khóa học <strong className="text-white">"{showSyncExamPrompt.courseTitle}"</strong> này không?
              </p>
            </div>
            
            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#2D2E34]">
              <button
                type="button"
                onClick={() => {
                  const cId = showSyncExamPrompt.courseId;
                  setShowSyncExamPrompt(null);
                  setCurriculumCourseId(cId);
                  setActiveTeacherView('curriculum-builder');
                }}
                className="px-4 py-2 border border-[#3E4046] hover:bg-[#2B2D31] text-slate-300 hover:text-white rounded-xl text-[12px] font-extrabold transition active:scale-95 cursor-pointer bg-transparent"
              >
                Để sau
              </button>
              <button
                type="button"
                onClick={() => {
                  const { courseTitle } = showSyncExamPrompt;
                  setShowSyncExamPrompt(null);
                  
                  // Go to exams manager & open ExamBuilder directly
                  setPrefilledExamTitle(`Đề thi thử - ${courseTitle}`);
                  setCurriculumCourseId(-1);
                  setEditingExamId(null);
                  setManagerView('exams');
                  setActiveTeacherView('exam-builder');
                }}
                className="px-5 py-2 bg-[#6D4AFF] hover:bg-[#5A3EE3] text-white rounded-xl text-[12px] font-extrabold transition active:scale-95 cursor-pointer shadow-md shadow-[#6D4AFF]/10"
              >
                Có, tạo đề thi ngay
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
