export function ConfigErrorScreen({ message }: { message: string }) {
  return (
    <main role="alert">
      <h1>Configuration error</h1>
      <p>{message}</p>
      <p>Check public/config.json and reload the page.</p>
    </main>
  );
}
