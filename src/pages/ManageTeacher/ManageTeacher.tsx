import { useState, useEffect } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { type CourseItem, type TopicItem } from '../Course/types';
import { setGlobalCourses } from '../Course/coursesData';
import { courseService } from '../../services/course.service';
import { toast } from 'sonner';
import { FileCheck, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';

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
  const [editingExamId, setEditingExamId] = useState<number | string | null>(null);
  const [importDraftId, setImportDraftId] = useState<string | null>(null);
  const [importDraftData, setImportDraftData] = useState<any | null>(null);
  const [prefilledExamTitle, setPrefilledExamTitle] = useState<string | null>(null);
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

  const [showApprovalPrompt, setShowApprovalPrompt] = useState<{
    isOpen: boolean;
    courseId: number;
    courseTitle: string;
  } | null>(null);

  const [approvalStatus, setApprovalStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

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

  const handleAdminApprove = async (courseId: number) => {
    try {
      const course = courses.find(c => c.id === courseId);
      if (!course) return;
      const updatedCourse = { ...course, status: 'published' as const };
      const saved = await courseService.updateCourse(courseId, updatedCourse);
      const updated = courses.map(c => c.id === courseId ? saved : c);
      updateGlobalCourses(updated);
      toast.success('Duyệt khóa học thành công!', {
        style: { backgroundColor: '#22C55E', color: '#FFFFFF', border: 'none' }
      });
    } catch (err) {
      toast.error('Duyệt khóa học thất bại: ' + (err as Error).message, {
        style: { backgroundColor: '#EF4444', color: '#FFFFFF', border: 'none' }
      });
    }
  };

  const handleAdminReject = async (courseId: number) => {
    try {
      const course = courses.find(c => c.id === courseId);
      if (!course) return;
      // Backend does not support 'rejected' status, maps back to 'draft'
      const updatedCourse = { ...course, status: 'draft' as const };
      const saved = await courseService.updateCourse(courseId, updatedCourse);
      const updated = courses.map(c => c.id === courseId ? saved : c);
      updateGlobalCourses(updated);
      toast.success('Từ chối đề xuất thành công!', {
        style: { backgroundColor: '#22C55E', color: '#FFFFFF', border: 'none' }
      });
    } catch (err) {
      toast.error('Từ chối khóa học thất bại: ' + (err as Error).message, {
        style: { backgroundColor: '#EF4444', color: '#FFFFFF', border: 'none' }
      });
    }
  };

  const handleDeleteCourse = async (courseId: number) => {
    try {
      const message = await courseService.deleteCourse(courseId);
      const updated = courses.filter(c => c.id !== courseId);
      updateGlobalCourses(updated);
      toast.success(message, {
        style: { backgroundColor: '#22C55E', color: '#FFFFFF', border: 'none' }
      });
    } catch (err) {
      toast.error('Xóa khóa học thất bại: ' + (err as Error).message, {
        style: { backgroundColor: '#EF4444', color: '#FFFFFF', border: 'none' }
      });
    }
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
            handleDeleteCourse={handleDeleteCourse}
          />
        )}
        {activeTeacherView === 'create-form' && (
          <CourseFormStage1 
            selectedCourseForEdit={selectedCourseForEdit}
            courses={courses}
            updateGlobalCourses={updateGlobalCourses}
            onCancel={() => setActiveTeacherView('list')}
            onSuccess={(courseId: number, nextView: 'list' | 'curriculum-builder', savedCourse?: CourseItem) => {
              setActiveTeacherView('list');

              if (nextView === 'list') {
                const course = savedCourse || courses.find(c => c.id === courseId);
                const courseTitle = course?.title || 'Khóa học mới';
                setShowApprovalPrompt({
                  isOpen: true,
                  courseId,
                  courseTitle
                });
                setApprovalStatus('idle');
                return;
              }

              const course = savedCourse || courses.find(c => c.id === courseId);
              const courseTitle = course?.title || 'Khóa học mới';
              const toeicBand = course?.toeicBand || '600+';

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
            editingExamId={editingExamId as any}
            importDraftId={importDraftId}
            importDraftData={importDraftData}
            prefilledTitle={prefilledExamTitle}
            onCancel={() => {
              setEditingExamId(null);
              setImportDraftId(null);
              setImportDraftData(null);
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
            onOpenExamBuilder={(examId, draftId, draftData) => {
              setCurriculumCourseId(-1);
              setEditingExamId(examId || null);
              setImportDraftId(draftId || null);
              setImportDraftData(draftData || null);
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

      {/* Custom Submit for Approval Modal */}
      {showApprovalPrompt?.isOpen && (
        <div className="fixed inset-0 bg-[#000000]/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200/50 rounded-2xl max-w-md w-full p-6 text-center space-y-5 shadow-2xl animate-scaleUp">
            
            {/* ICON AREA */}
            {approvalStatus === 'idle' && (
              <div className="h-16 w-16 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center mx-auto text-slate-400">
                <FileCheck className="w-8 h-8 stroke-[1.2]" />
              </div>
            )}

            {approvalStatus === 'loading' && (
              <div className="h-16 w-16 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center mx-auto text-slate-400">
                <Loader2 className="w-8 h-8 stroke-[1.2] animate-spin" />
              </div>
            )}

            {approvalStatus === 'success' && (
              <div className="h-16 w-16 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-500 mx-auto animate-scaleUp">
                <svg className="w-7 h-7 stroke-[2.5]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              </div>
            )}

            {approvalStatus === 'error' && (
              <div className="h-16 w-16 rounded-full bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-500 mx-auto">
                <AlertCircle className="w-8 h-8 stroke-[1.2]" />
              </div>
            )}

            {/* TEXT AREA */}
            <div className="space-y-1.5">
              <h3 className="text-base font-black text-slate-900">
                {approvalStatus === 'idle' && 'Yêu cầu gửi phê duyệt khóa học'}
                {approvalStatus === 'loading' && 'Đang gửi phê duyệt...'}
                {approvalStatus === 'success' && 'Gửi phê duyệt thành công!'}
                {approvalStatus === 'error' && 'Gửi phê duyệt thất bại'}
              </h3>
              <p className="text-[12.5px] text-slate-500 leading-relaxed max-w-sm mx-auto">
                {approvalStatus === 'idle' && (
                  <>
                    Khóa học có phí <strong className="text-slate-800 font-extrabold">"{showApprovalPrompt.courseTitle}"</strong> đã được lưu thành công. Bạn có muốn gửi yêu cầu phê duyệt để xuất bản khóa học này ngay không?
                  </>
                )}
                {approvalStatus === 'loading' && 'Hệ thống đang xử lý và gửi yêu cầu phê duyệt đến quản trị viên...'}
                {approvalStatus === 'success' && 'Yêu cầu của bạn đã được gửi. Vui lòng chờ quản trị viên phê duyệt xuất bản.'}
                {approvalStatus === 'error' && 'Đã có lỗi xảy ra trong quá trình xử lý. Vui lòng thử lại sau.'}
              </p>
            </div>

            {/* ACTION BUTTONS */}
            {approvalStatus === 'idle' && (
              <div className="flex items-center justify-center gap-2.5 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setShowApprovalPrompt(null);
                    setActiveTeacherView('list');
                    toast.success('Đã lưu khóa học dưới dạng bản nháp.', {
                      style: { backgroundColor: '#22C55E', color: '#FFFFFF', border: 'none' }
                    });
                  }}
                  className="px-4 py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 hover:text-slate-800 rounded-xl text-[12px] font-extrabold transition active:scale-95 cursor-pointer min-w-[90px]"
                >
                  Hủy
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    const cId = showApprovalPrompt.courseId;
                    try {
                      setApprovalStatus('loading');
                      const startTime = Date.now();

                      const courseObj = courses.find(c => c.id === cId);
                      if (courseObj) {
                        const updatedCourse = { ...courseObj, status: 'pending_review' as const };
                        const saved = await courseService.updateCourse(cId, updatedCourse);
                        const updated = courses.map(c => c.id === cId ? saved : c);
                        updateGlobalCourses(updated);
                      }
                      
                      // Enforce minimum 3 seconds loading spinner
                      const elapsed = Date.now() - startTime;
                      const remaining = Math.max(0, 3000 - elapsed);
                      if (remaining > 0) {
                        await new Promise(resolve => setTimeout(resolve, remaining));
                      }

                      setApprovalStatus('success');
                      toast.success('Gửi yêu cầu phê duyệt thành công!', {
                        style: { backgroundColor: '#22C55E', color: '#FFFFFF', border: 'none' }
                      });

                      setTimeout(() => {
                        setShowApprovalPrompt(null);
                        setActiveTeacherView('list');
                        setApprovalStatus('idle');
                      }, 2000);
                    } catch (err) {
                      setApprovalStatus('error');
                      toast.error('Gửi phê duyệt thất bại: ' + (err as Error).message, {
                        style: { backgroundColor: '#EF4444', color: '#FFFFFF', border: 'none' }
                      });
                    }
                  }}
                  className="px-5 py-2 bg-[#6D4AFF] hover:bg-[#5A3EE3] text-white rounded-xl text-[12px] font-extrabold transition active:scale-95 cursor-pointer shadow-md shadow-[#6D4AFF]/10 min-w-[130px]"
                >
                  Gửi phê duyệt
                </button>
              </div>
            )}

            {approvalStatus === 'error' && (
              <div className="flex items-center justify-center gap-2.5 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setShowApprovalPrompt(null);
                    setActiveTeacherView('list');
                    setApprovalStatus('idle');
                  }}
                  className="px-5 py-2 bg-[#6D4AFF] hover:bg-[#5A3EE3] text-white rounded-xl text-[12px] font-extrabold transition active:scale-95 cursor-pointer min-w-[100px]"
                >
                  Đóng
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
