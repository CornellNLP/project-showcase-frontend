import React, { useState } from 'react';
import { useAppDispatch } from '@/store/hooks';
import { createSemester, fetchSemesters } from '@/store/thunks/semestersThunks';
import { Modal, ModalFooter } from '@/components/ui/modal';
import { Button } from '@/components/ui/button';
import { getApiErrorMessage } from '@/lib/apiError';
import type { Semester } from '@/services';

interface NewSemesterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (semester: Semester) => void;
}

interface FormData {
  season: string;
  year: string;
  startDate: string;
  endDate: string;
}

interface FormErrors {
  season?: string;
  year?: string;
  startDate?: string;
  endDate?: string;
  general?: string;
}

const currentYear = String(new Date().getFullYear());

const emptyForm = (): FormData => ({
  season: '',
  year: currentYear,
  startDate: '',
  endDate: '',
});

export const NewSemesterModal: React.FC<NewSemesterModalProps> = ({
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

    if (!formData.season.trim()) {
      newErrors.season = 'Season is required';
    }

    if (!formData.year.trim()) {
      newErrors.year = 'Year is required';
    } else {
      const year = parseInt(formData.year.trim());
      if (isNaN(year) || year < 2000 || year > 2100) {
        newErrors.year = 'Year must be a valid number between 2000 and 2100';
      }
    }

    if (!formData.startDate) {
      newErrors.startDate = 'Start date is required';
    }

    if (!formData.endDate) {
      newErrors.endDate = 'End date is required';
    }

    if (formData.startDate && formData.endDate) {
      const startDate = new Date(formData.startDate);
      const endDate = new Date(formData.endDate);

      if (startDate >= endDate) {
        newErrors.endDate = 'End date must be after start date';
      }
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
      const startDateISO = new Date(
        formData.startDate + 'T00:00:00Z'
      ).toISOString();
      const endDateISO = new Date(
        formData.endDate + 'T00:00:00Z'
      ).toISOString();

      const created = await dispatch(
        createSemester({
          season: formData.season.trim(),
          year: parseInt(formData.year.trim()),
          startDate: startDateISO,
          endDate: endDateISO,
        })
      ).unwrap();

      await dispatch(fetchSemesters());

      setFormData(emptyForm());
      onSuccess?.(created);
      onClose();
    } catch (error) {
      setErrors({
        general: getApiErrorMessage(error, 'Failed to create semester'),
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
      title="New semester"
      size="md"
      zIndex={60}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <p className="text-sm text-muted-foreground">
          Semesters group course offerings and set the dates used for ordering.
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
              htmlFor="season"
              className="mb-1 block text-sm font-medium text-foreground"
            >
              Season *
            </label>
            <select
              id="season"
              value={formData.season}
              onChange={(e) => handleInputChange('season', e.target.value)}
              className={inputClass(Boolean(errors.season))}
              aria-invalid={Boolean(errors.season)}
              aria-describedby={errors.season ? 'season-error' : undefined}
              disabled={isSubmitting}
              autoFocus
            >
              <option value="">Select a season</option>
              <option value="Fall">Fall</option>
              <option value="Spring">Spring</option>
              <option value="Summer">Summer</option>
              <option value="Winter">Winter</option>
            </select>
            {errors.season && (
              <p id="season-error" className="mt-1 text-sm text-destructive">
                {errors.season}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="year"
              className="mb-1 block text-sm font-medium text-foreground"
            >
              Year *
            </label>
            <input
              type="number"
              id="year"
              value={formData.year}
              onChange={(e) => handleInputChange('year', e.target.value)}
              className={inputClass(Boolean(errors.year))}
              aria-invalid={Boolean(errors.year)}
              aria-describedby={errors.year ? 'year-error' : undefined}
              placeholder="e.g., 2027"
              min="2000"
              max="2100"
              inputMode="numeric"
              disabled={isSubmitting}
            />
            {errors.year && (
              <p id="year-error" className="mt-1 text-sm text-destructive">
                {errors.year}
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="startDate"
              className="mb-1 block text-sm font-medium text-foreground"
            >
              Start date *
            </label>
            <input
              type="date"
              id="startDate"
              value={formData.startDate}
              onChange={(e) => handleInputChange('startDate', e.target.value)}
              className={inputClass(Boolean(errors.startDate))}
              aria-invalid={Boolean(errors.startDate)}
              aria-describedby={
                errors.startDate ? 'start-date-error' : undefined
              }
              disabled={isSubmitting}
            />
            {errors.startDate && (
              <p
                id="start-date-error"
                className="mt-1 text-sm text-destructive"
              >
                {errors.startDate}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="endDate"
              className="mb-1 block text-sm font-medium text-foreground"
            >
              End date *
            </label>
            <input
              type="date"
              id="endDate"
              value={formData.endDate}
              onChange={(e) => handleInputChange('endDate', e.target.value)}
              className={inputClass(Boolean(errors.endDate))}
              aria-invalid={Boolean(errors.endDate)}
              aria-describedby={errors.endDate ? 'end-date-error' : undefined}
              disabled={isSubmitting}
            />
            {errors.endDate && (
              <p id="end-date-error" className="mt-1 text-sm text-destructive">
                {errors.endDate}
              </p>
            )}
          </div>
        </div>

        {formData.season && formData.year && (
          <p className="text-xs text-muted-foreground">
            This will create{' '}
            <span className="font-medium text-foreground">
              {formData.season} {formData.year}
            </span>
            .
          </p>
        )}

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
            {isSubmitting ? 'Creating…' : 'Create semester'}
          </Button>
        </ModalFooter>
      </form>
    </Modal>
  );
};

export default NewSemesterModal;
