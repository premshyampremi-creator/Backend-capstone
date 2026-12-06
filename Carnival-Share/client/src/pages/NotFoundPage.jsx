import EmptyState from '../components/EmptyState';

const NotFoundPage = () => (
  <div className="mx-auto w-full max-w-4xl px-4 py-16 sm:px-6">
    <EmptyState
      title="404 — Page not in the archive"
      description="The route you requested does not exist. Return to the main Carnival storefront or browse the full catalogue."
      actionLabel="Return Home"
      actionTo="/"
    />
  </div>
);

export default NotFoundPage;
