import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import type { CourseOffering } from '@/services';

interface CourseCellProps {
  offering: CourseOffering;
  isAdmin: boolean;
}

const roleStyles: Record<string, string> = {
  INSTRUCTOR: 'border-blue-200 bg-blue-50 text-blue-700',
  TA: 'border-indigo-200 bg-indigo-50 text-indigo-700',
  STUDENT: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  VIEWER: 'border-slate-200 bg-slate-50 text-slate-600',
};

const roleLabels: Record<string, string> = {
  INSTRUCTOR: 'Instructor',
  TA: 'TA',
  STUDENT: 'Student',
  VIEWER: 'Viewer',
};

export function CourseCell({ offering, isAdmin }: CourseCellProps) {
  const role = offering.userRole;
  const roleLabel = role ? roleLabels[role] : null;
  const roleClass = role ? roleStyles[role] : '';

  return (
    <Link
      to={`/courses/${offering.id}`}
      className="group flex min-h-[9.5rem] flex-col justify-between rounded-lg border bg-card p-5 transition-colors hover:border-foreground/20 hover:bg-accent/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            {offering.course?.department}
          </p>
          <h3 className="mt-1 text-lg font-semibold tracking-tight text-foreground">
            {offering.course?.number}
          </h3>
        </div>
        {roleLabel && !isAdmin && (
          <Badge
            variant="outline"
            className={`shrink-0 text-xs font-medium ${roleClass}`}
          >
            {roleLabel}
          </Badge>
        )}
      </div>

      <p
        className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground"
        title={offering.course?.name}
      >
        {offering.course?.name}
      </p>

      <div className="mt-4 flex items-center text-sm font-medium text-foreground">
        Open course
        <ArrowRight className="ml-1.5 h-4 w-4 transition-transform group-hover:translate-x-0.5" />
      </div>
    </Link>
  );
}
