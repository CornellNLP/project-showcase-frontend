import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatSemesterShortName } from '@/lib/semesterUtils';
import type { Semester } from '@/services';

interface CoursesHeaderProps {
  selectedSemesterId: string | null;
  semesters: Semester[] | null;
  isAdmin: boolean;
  onAddCourse: () => void;
}

export function CoursesHeader({
  selectedSemesterId,
  semesters,
  isAdmin,
  onAddCourse,
}: CoursesHeaderProps) {
  return (
    <div className="flex items-center justify-between mb-4">
      <div className="flex items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Course Offerings
            {selectedSemesterId && semesters && (
              <span className="ml-3 text-xl font-normal text-muted-foreground">
                -{' '}
                {formatSemesterShortName(
                  semesters.find(
                    (s) => s.id.toString() === selectedSemesterId
                  ) || null
                )}
              </span>
            )}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Browse sections, teams, and deployed projects.
          </p>
        </div>
      </div>

      {/* Admin Controls */}
      {isAdmin && (
        <div className="flex items-center gap-3">
          <Button size="sm" onClick={onAddCourse} className="gap-1.5">
            <Plus className="h-4 w-4" />
            Add Course
          </Button>
        </div>
      )}
    </div>
  );
}
