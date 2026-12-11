/** Shown straight away while the next dashboard page loads, so navigation never looks frozen. */
export default function DashboardLoading() {
  return (
    <div className="p-4 sm:p-6 lg:p-8 flex items-center justify-center py-24" role="status" aria-label="Loading">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-yellow-400" />
    </div>
  );
}
