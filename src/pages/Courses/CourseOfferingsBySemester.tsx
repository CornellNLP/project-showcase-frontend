import { Badge } from '@/components/ui/badge';
import { CourseCell } from './CourseCell';
import { formatSemesterShortName } from '@/lib/semesterUtils';
import type { CourseOffering, Semester } from '@/services';

interface CourseOfferingsBySemesterProps {
  offerings: CourseOffering[];
  semesters: Semester[];
  isAdmin: boolean;
}

export function CourseOfferingsBySemester({
  offerings,
  semesters,
  isAdmin,
}: CourseOfferingsBySemesterProps) {
  // Group courses by semester
  const offeringsBySemester = offerings.reduce((acc, offering) => {
    const semesterId = offering.semesterId;
    if (!acc[semesterId]) {
      acc[semesterId] = [];
    }
    acc[semesterId].push(offering);
    return acc;
  }, {} as Record<number, CourseOffering[]>);

  // Sort semesters by start date (newest first)
  const sortedSemesters = semesters
    .filter((semester) => offeringsBySemester[semester.id])
    .sort(
      (a, b) =>
        new Date(b.startDate).getTime() - new Date(a.startDate).getTime()
    );

  return (
    <div className="space-y-8">
      {sortedSemesters.map((semester) => (
        <div
          key={semester.id}
          className="rounded-xl border bg-card p-6 shadow-sm"
        >
          {/* Semester Header */}
          <div className="mb-5 flex items-center justify-between border-b pb-4">
            <div className="flex items-center gap-3">
              <div className="h-7 w-1 rounded-full bg-red-700" />
              <h3 className="text-lg font-semibold tracking-tight text-foreground">
                {formatSemesterShortName(semester)}
              </h3>
            </div>
            <Badge variant="secondary" className="text-sm font-medium">
              {offeringsBySemester[semester.id].length} course
              {offeringsBySemester[semester.id].length !== 1 ? 's' : ''}
            </Badge>
          </div>

          {/* Courses for this semester - display as grid of cells */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {offeringsBySemester[semester.id].map((offering) => (
              <CourseCell
                key={offering.id}
                offering={offering}
                isAdmin={isAdmin}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
