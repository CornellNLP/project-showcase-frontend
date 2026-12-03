import React, { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchCourses } from '@/store/thunks/coursesThunks';
import { fetchSemesters } from '@/store/thunks/semestersThunks';
import { fetchCourseOfferings } from '@/store/thunks/courseOfferingsThunks';
import { selectAllSemesters } from '@/store/selectors/semestersSelectors';
import { selectAllCourses } from '@/store/selectors/coursesSelectors';
import { services } from '@/services';
import type { CourseOffering } from '@/services';
import { Modal, ModalFooter } from '@/components/ui/modal';
import { Button } from '@/components/ui/button';
import { CustomSelect } from '@/components/ui/custom-select';
import { formatSemesterShortName } from '@/lib/semesterUtils';
import { getApiErrorMessage } from '@/lib/apiError';

interface NewCourseOfferingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNewCourseClick?: () => void;
  onNewSemesterClick?: () => void;
  presetCourseId?: string | null;
  presetSemesterId?: string | null;
  onCreated?: (offering: CourseOffering) => void;
}

interface FormData {
  courseId: string;
  semesterId: string;
}

interface FormErrors {
  courseId?: string;
  semesterId?: string;
  general?: string;
}

export const NewCourseOfferingModal: React.FC<NewCourseOfferingModalProps> = ({
  isOpen,
  onClose,
  onNewCourseClick,
  onNewSemesterClick,
  presetCourseId,
  presetSemesterId,
  onCreated,
}) => {
  const dispatch = useAppDispatch();
  const courses = useAppSelector(selectAllCourses); // Course templates (no semester)
  const semesters = useAppSelector(selectAllSemesters);

  const [formData, setFormData] = useState<FormData>({
    courseId: '',
    semesterId: '',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch course templates and semesters when modal opens
  useEffect(() => {
    if (isOpen) {
      dispatch(fetchCourses());
      dispatch(fetchSemesters());
    }
  }, [isOpen, dispatch]);

  // A course/semester created from inside this modal is selected automatically.
  useEffect(() => {
    if (presetCourseId) {
      setFormData((prev) => ({ ...prev, courseId: presetCourseId }));
      setErrors((prev) => ({ ...prev, courseId: undefined }));
    }
  }, [presetCourseId]);

  useEffect(() => {
    if (presetSemesterId) {
      setFormData((prev) => ({ ...prev, semesterId: presetSemesterId }));
      setErrors((prev) => ({ ...prev, semesterId: undefined }));
    }
  }, [presetSemesterId]);

  // Courses are already templates (no semester), so just sort them
  const courseTemplates = [...courses].sort((a, b) => {
    if (a.department !== b.department) {
      return a.department.localeCompare(b.department);
    }
    return a.number - b.number;
  });

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.courseId) {
      newErrors.courseId = 'Course is required';
    }

    if (!formData.semesterId) {
      newErrors.semesterId = 'Semester is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleFieldChange = (field: keyof FormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (errors.general) {
      setErrors((prev) => ({ ...prev, general: undefined }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    setErrors({});

    try {
      const response = await services.courseOfferings.create({
        courseId: parseInt(formData.courseId),
        semesterId: parseInt(formData.semesterId),
      });

      // Refresh course offerings so the new offering appears in the list
      await dispatch(fetchCourseOfferings(undefined));

      onCreated?.(response.data);

      // Reset form and close modal on success
      setFormData({
        courseId: '',
        semesterId: '',
      });
      onClose();
    } catch (error) {
      setErrors({
        general: getApiErrorMessage(error, 'Failed to create course offering'),
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    if (!isSubmitting) {
      setFormData({
        courseId: '',
        semesterId: '',
      });
      setErrors({});
      onClose();
    }
  };

  const handleNewCourseClick = () => {
    // Don't close this modal, just open the new course modal
    if (onNewCourseClick) {
      onNewCourseClick();
    }
  };

  const handleNewSemesterClick = () => {
    // Don't close this modal, just open the new semester modal
    if (onNewSemesterClick) {
      onNewSemesterClick();
    }
  };

  const courseOptions = courseTemplates.map((course) => ({
    value: course.id.toString(),
    label: `${course.department} ${course.number}: ${course.name}`,
  }));

  const semesterOptions = semesters.map((semester) => ({
    value: semester.id.toString(),
    label: `${formatSemesterShortName(semester)} (${new Date(
      semester.startDate
    ).toLocaleDateString()} - ${new Date(
      semester.endDate
    ).toLocaleDateString()})`,
  }));

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="New course offering"
      size="md"
      zIndex={50}
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <p className="text-sm text-muted-foreground">
          An offering adds an existing course template to a semester.
        </p>

        {errors.general && (
          <div
            role="alert"
            className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive"
          >
            {errors.general}
          </div>
        )}

        <div>
          <CustomSelect
            value={formData.courseId}
            onChange={(value) => handleFieldChange('courseId', value)}
            options={courseOptions}
            placeholder="Select a course"
            label="Course template *"
          />
          {errors.courseId && (
            <p className="mt-1 text-sm text-destructive">{errors.courseId}</p>
          )}
          <div className="mt-2 flex flex-wrap items-center gap-1 text-sm text-muted-foreground">
            <span>
              {courseTemplates.length === 0
                ? 'No course templates yet.'
                : "Can't find it?"}
            </span>
            <button
              type="button"
              onClick={handleNewCourseClick}
              className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
            >
              <Plus className="h-3.5 w-3.5" />
              Create a course template
            </button>
          </div>
        </div>

        <div>
          <CustomSelect
            value={formData.semesterId}
            onChange={(value) => handleFieldChange('semesterId', value)}
            options={semesterOptions}
            placeholder="Select a semester"
            label="Semester *"
          />
          {errors.semesterId && (
            <p className="mt-1 text-sm text-destructive">{errors.semesterId}</p>
          )}
          <div className="mt-2 flex flex-wrap items-center gap-1 text-sm text-muted-foreground">
            <span>
              {semesters.length === 0 ? 'No semesters yet.' : 'Need a new term?'}
            </span>
            <button
              type="button"
              onClick={handleNewSemesterClick}
              className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
            >
              <Plus className="h-3.5 w-3.5" />
              Create a semester
            </button>
          </div>
        </div>

        <ModalFooter>
          <Button
            type="button"
            variant="outline"
            onClick={handleClose}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Creating…' : 'Create offering'}
          </Button>
        </ModalFooter>
      </form>
    </Modal>
  );
};

export default NewCourseOfferingModal;
