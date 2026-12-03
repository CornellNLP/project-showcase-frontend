import { BookOpen, BookPlus, CalendarDays, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { formatSemesterShortName } from '@/lib/semesterUtils';
import type { Semester } from '@/services';

interface CoursesHeaderProps {
  selectedSemesterId: string | null;
  semesters: Semester[] | null;
  isAdmin: boolean;
  onCreateOffering: () => void;
  onCreateCourse: () => void;
  onCreateSemester: () => void;
}

export function CoursesHeader({
  selectedSemesterId,
  semesters,
  isAdmin,
  onCreateOffering,
  onCreateCourse,
  onCreateSemester,
}: CoursesHeaderProps) {
  return (
    <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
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

      {isAdmin && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button size="sm" className="gap-1.5">
              <Plus className="h-4 w-4" />
              Create
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-64">
            <DropdownMenuItem
              onSelect={onCreateOffering}
              className="flex items-start gap-2"
            >
              <BookOpen className="mt-0.5 h-4 w-4" />
              <div className="flex flex-col">
                <span className="font-medium">Course offering</span>
                <span className="text-xs text-muted-foreground">
                  Add a course to a semester
                </span>
              </div>
            </DropdownMenuItem>
            <DropdownMenuItem
              onSelect={onCreateCourse}
              className="flex items-start gap-2"
            >
              <BookPlus className="mt-0.5 h-4 w-4" />
              <div className="flex flex-col">
                <span className="font-medium">Course template</span>
                <span className="text-xs text-muted-foreground">
                  Create a reusable course
                </span>
              </div>
            </DropdownMenuItem>
            <DropdownMenuItem
              onSelect={onCreateSemester}
              className="flex items-start gap-2"
            >
              <CalendarDays className="mt-0.5 h-4 w-4" />
              <div className="flex flex-col">
                <span className="font-medium">Semester</span>
                <span className="text-xs text-muted-foreground">
                  Add a new term
                </span>
              </div>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </div>
  );
}
