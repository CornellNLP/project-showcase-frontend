import { Button } from '@/components/ui/button';
import { formatSemesterShortName } from '@/lib/semesterUtils';
import { CourseOfferingsGrid } from './CourseOfferingsGrid';
import { CourseOfferingsBySemester } from './CourseOfferingsBySemester';
import type { CourseOffering, Semester } from '@/services';

interface CourseOfferingsListProps {
  offerings: CourseOffering[];
  semesters: Semester[] | null;
  selectedSemesterId: string | null;
  isLoading: boolean;
  error: string | null;
  isAdmin: boolean;
  onCreateOffering: () => void;
}

export function CourseOfferingsList({
  offerings,
  semesters,
  selectedSemesterId,
  isLoading,
  error,
  isAdmin,
  onCreateOffering,
}: CourseOfferingsListProps) {
  if (isLoading) {
    return (
      <div className="py-16 text-center text-sm text-muted-foreground">
        Loading course offerings…
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
        Could not load course offerings: {error}
      </div>
    );
  }

  if (!offerings || offerings.length === 0) {
    return (
      <div className="rounded-lg border border-dashed p-10 text-center">
        <p className="text-sm font-medium text-foreground">
          No course offerings yet
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          {selectedSemesterId && semesters
            ? `Nothing is scheduled for ${formatSemesterShortName(
                semesters.find(
                  (s) => s.id.toString() === selectedSemesterId
                ) || null
              )}.`
            : 'Course offerings will appear here once they are created.'}
        </p>
        {isAdmin && (
          <Button
            variant="outline"
            size="sm"
            onClick={onCreateOffering}
            className="mt-4"
          >
            New course offering
          </Button>
        )}
      </div>
    );
  }

  return selectedSemesterId ? (
    <CourseOfferingsGrid offerings={offerings} isAdmin={isAdmin} />
  ) : semesters ? (
    <CourseOfferingsBySemester
      offerings={offerings}
      semesters={semesters}
      isAdmin={isAdmin}
    />
  ) : null;
}
