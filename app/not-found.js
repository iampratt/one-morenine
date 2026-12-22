export const metadata = { title: 'Page not found' };
export default function NotFound() {
  return (
    <main style={{ maxWidth: 560, margin: '15vh auto', padding: '0 24px' }}>
      <h1>Page not found</h1>
      <p>This address does not exist. Open <a href="/">the course</a> or <a href="/practice">Practice</a>.</p>
    </main>
  );
}
