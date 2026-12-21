import { Link } from 'react-router';

export function NotFoundPage() {
  return (
    <section className="not-found">
      <h2>404</h2>

      <h3>Page not found</h3>

      <p>The page you are looking for does not exist.</p>

      <Link to="/?page=1">Back to catalog</Link>
    </section>
  );
}
