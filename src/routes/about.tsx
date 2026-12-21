import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/about')({
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <section>
      <h1>About</h1>

      <p>Author: Katya Halitsa</p>

      <a href="https://rs.school/courses/reactjs" target="_blank" rel="noreferrer">
        RS School
      </a>
    </section>
  );
}
