import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ArrowLeft, GraduationCap } from 'lucide-react';
import { ProfileButton } from './ProfileButton';

export function GlobalHeader() {
  const location = useLocation();
  const navigate = useNavigate();

  // Don't show header on login page
  if (location.pathname === '/login') {
    return null;
  }

  // Determine if we should show back button
  const shouldShowBackButton = location.pathname.startsWith('/courses/');
  const isAdminPage = location.pathname === '/admin';

  return (
    <header className="sticky top-0 z-10 bg-background/70 backdrop-blur border-b">
      <div className="mx-auto max-w-6xl px-4">
        <nav className="flex h-14 items-center justify-between">
          {/* Left side - Brand + contextual back button */}
          <div className="flex min-w-0 items-center gap-3">
            <Link
              to="/courses"
              className="flex shrink-0 items-center gap-2.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-red-700 text-white shadow-sm">
                <GraduationCap className="h-4 w-4" />
              </span>
              <span className="hidden text-sm font-semibold tracking-tight sm:block">
                Project Showcase
              </span>
            </Link>

            {(shouldShowBackButton || isAdminPage) && (
              <>
                <span className="hidden h-5 w-px bg-border sm:block" />
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => navigate('/courses')}
                  className="gap-1.5"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span className="hidden sm:inline">Back to Courses</span>
                </Button>
              </>
            )}
          </div>

          {/* Right side - Profile button */}
          <div className="flex items-center">
            <ProfileButton />
          </div>
        </nav>
      </div>
    </header>
  );
}
