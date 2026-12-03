import React, { useState } from 'react';
import { useAppDispatch } from '@/store/hooks';
import { createCourse, fetchCourses } from '@/store/thunks/coursesThunks';
import { Modal, ModalFooter } from '@/components/ui/modal';
import { Button } from '@/components/ui/button';
import { getApiErrorMessage } from '@/lib/apiError';
import type { Course } from '@/services';

interface NewCourseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (course: Course) => void;
}

interface FormData {
  department: string;
  number: string;
  name: string;
}

interface FormErrors {
  department?: string;
  number?: string;
  name?: string;
  general?: string;
}

const emptyForm = (): FormData => ({
  department: '',
  number: '',
  name: '',
});

export const NewCourseModal: React.FC<NewCourseModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const dispatch = useAppDispatch();

  const [formData, setFormData] = useState<FormData>(emptyForm);
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.department.trim()) {
      newErrors.department = 'Department is required';
    } else if (formData.department.trim().length < 2) {
      newErrors.department = 'Department must be at least 2 characters';
    }

    if (!formData.number.trim()) {
      newErrors.number = 'Course number is required';
    } else {
      const courseNumber = parseInt(formData.number.trim());
      if (isNaN(courseNumber) || courseNumber < 1000 || courseNumber > 9999) {
        newErrors.number =
          'Course number must be a valid 4-digit number (1000-9999)';
      }
    }

    if (!formData.name.trim()) {
      newErrors.name = 'Course name is required';
    } else if (formData.name.trim().length < 3) {
      newErrors.name = 'Course name must be at least 3 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (field: keyof FormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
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
      const created = await dispatch(
        createCourse({
          department: formData.department.trim(),
          number: parseInt(formData.number.trim()),
          name: formData.name.trim(),
        })
      ).unwrap();

      await dispatch(fetchCourses());

      setFormData(emptyForm());
      onSuccess?.(created);
      onClose();
    } catch (error) {
      setErrors({
        general: getApiErrorMessage(error, 'Failed to create course'),
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    if (!isSubmitting) {
      setFormData(emptyForm());
      setErrors({});
      onClose();
    }
  };

  const inputClass = (hasError: boolean) =>
    `w-full rounded-md border bg-background px-3 py-2 text-sm text-foreground shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 ${
      hasError ? 'border-destructive' : 'border-input'
    }`;

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="New course template"
      size="md"
      zIndex={60}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <p className="text-sm text-muted-foreground">
          Course templates are reused across semesters. Create an offering to
          add this course to a term.
        </p>

        {errors.general && (
          <div
            role="alert"
            className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive"
          >
            {errors.general}
          </div>
        )}

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="department"
              className="mb-1 block text-sm font-medium text-foreground"
            >
              Department *
            </label>
            <input
              type="text"
              id="department"
              value={formData.department}
              onChange={(e) =>
                handleInputChange('department', e.target.value.toUpperCase())
              }
              className={inputClass(Boolean(errors.department))}
              aria-invalid={Boolean(errors.department)}
              aria-describedby={
                errors.department ? 'department-error' : undefined
              }
              placeholder="e.g., CS, MATH, INFO"
              maxLength={8}
              autoComplete="off"
              disabled={isSubmitting}
              autoFocus
            />
            {errors.department && (
              <p
                id="department-error"
                className="mt-1 text-sm text-destructive"
              >
                {errors.department}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="number"
              className="mb-1 block text-sm font-medium text-foreground"
            >
              Course number *
            </label>
            <input
              type="text"
              id="number"
              value={formData.number}
              onChange={(e) => handleInputChange('number', e.target.value)}
              className={inputClass(Boolean(errors.number))}
              aria-invalid={Boolean(errors.number)}
              aria-describedby={errors.number ? 'number-error' : undefined}
              placeholder="e.g., 4300"
              inputMode="numeric"
              maxLength={4}
              autoComplete="off"
              disabled={isSubmitting}
            />
            {errors.number && (
              <p id="number-error" className="mt-1 text-sm text-destructive">
                {errors.number}
              </p>
            )}
          </div>
        </div>

        <div>
          <label
            htmlFor="name"
            className="mb-1 block text-sm font-medium text-foreground"
          >
            Course name *
          </label>
          <input
            type="text"
            id="name"
            value={formData.name}
            onChange={(e) => handleInputChange('name', e.target.value)}
            className={inputClass(Boolean(errors.name))}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? 'name-error' : undefined}
            placeholder="e.g., Language and Information"
            maxLength={120}
            autoComplete="off"
            disabled={isSubmitting}
          />
          {errors.name && (
            <p id="name-error" className="mt-1 text-sm text-destructive">
              {errors.name}
            </p>
          )}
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
            {isSubmitting ? 'Creating…' : 'Create course'}
          </Button>
        </ModalFooter>
      </form>
    </Modal>
  );
};

export default NewCourseModal;
