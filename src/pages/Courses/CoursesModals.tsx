import { useState } from 'react';
import { useAppDispatch } from '@/store/hooks';
import { setSelectedSemesterId } from '@/store/slices/coursesUiSlice';
import { fetchCourses } from '@/store/thunks/coursesThunks';
import { fetchCourseOfferings } from '@/store/thunks/courseOfferingsThunks';
import { fetchSemesters } from '@/store/thunks/semestersThunks';
import {
  NewSemesterModal,
  EditSemesterModal,
  NewCourseModal,
  EditCourseModal,
  NewCourseOfferingModal,
} from '@/components/modals';
import type { Semester, Course } from '@/services';

interface CoursesModalsProps {
  isNewSemesterModalOpen: boolean;
  isEditSemesterModalOpen: boolean;
  isNewCourseModalOpen: boolean;
  isNewCourseOfferingModalOpen: boolean;
  isEditCourseModalOpen: boolean;
  selectedSemester: Semester | null;
  selectedCourse: Course | null;
  onCloseNewSemester: () => void;
  onCloseEditSemester: () => void;
  onCloseNewCourse: () => void;
  onCloseNewCourseOffering: () => void;
  onCloseEditCourse: () => void;
  onNewCourseClick: () => void;
  onNewSemesterClick: () => void;
  onOpenOffering: () => void;
  onEditCourseClick?: (courseId: number) => void;
  onEditSemesterClick?: (semesterId: number) => void;
}

export function CoursesModals({
  isNewSemesterModalOpen,
  isEditSemesterModalOpen,
  isNewCourseModalOpen,
  isNewCourseOfferingModalOpen,
  isEditCourseModalOpen,
  selectedSemester,
  selectedCourse,
  onCloseNewSemester,
  onCloseEditSemester,
  onCloseNewCourse,
  onCloseNewCourseOffering,
  onCloseEditCourse,
  onNewCourseClick,
  onNewSemesterClick,
  onOpenOffering,
}: CoursesModalsProps) {
  const dispatch = useAppDispatch();

  // When a course/semester is created from inside the offering modal, select
  // it there automatically so the user does not have to find it again.
  const [createdCourseId, setCreatedCourseId] = useState<string | null>(null);
  const [createdSemesterId, setCreatedSemesterId] = useState<string | null>(
    null
  );

  return (
    <>
      <NewSemesterModal
        isOpen={isNewSemesterModalOpen}
        onClose={async () => {
          onCloseNewSemester();
          await dispatch(fetchSemesters());
        }}
        onSuccess={(semester) => {
          dispatch(setSelectedSemesterId(String(semester.id)));
          if (isNewCourseOfferingModalOpen) {
            setCreatedSemesterId(String(semester.id));
          }
        }}
      />

      <EditSemesterModal
        isOpen={isEditSemesterModalOpen}
        onClose={onCloseEditSemester}
        semester={selectedSemester}
      />

      <NewCourseModal
        isOpen={isNewCourseModalOpen}
        onClose={async () => {
          onCloseNewCourse();
          await dispatch(fetchCourses());
        }}
        onSuccess={(course) => {
          setCreatedCourseId(String(course.id));
          // From the top-level Create menu, continue into the offering flow
          // with the new template preselected.
          if (!isNewCourseOfferingModalOpen) {
            onOpenOffering();
          }
        }}
      />

      <NewCourseOfferingModal
        isOpen={isNewCourseOfferingModalOpen}
        onClose={async () => {
          setCreatedCourseId(null);
          setCreatedSemesterId(null);
          onCloseNewCourseOffering();
          await dispatch(fetchCourseOfferings(undefined));
        }}
        onNewCourseClick={onNewCourseClick}
        onNewSemesterClick={onNewSemesterClick}
        presetCourseId={createdCourseId}
        presetSemesterId={createdSemesterId}
        onCreated={(offering) => {
          if (offering?.semesterId) {
            dispatch(setSelectedSemesterId(String(offering.semesterId)));
          }
        }}
      />

      <EditCourseModal
        isOpen={isEditCourseModalOpen}
        onClose={onCloseEditCourse}
        course={selectedCourse}
      />
    </>
  );
}
