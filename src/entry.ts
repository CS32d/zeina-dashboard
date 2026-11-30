async function bootstrap() {
  if (
    import.meta.env.DEV &&
    import.meta.env.MODE === "mock"
  ) {
    const { worker } = await import("./mocks/browser");

    await worker.start({
      onUnhandledRequest(request, print) {
        const path = new URL(request.url).pathname;

        if (path === "/api" || path.startsWith("/api/")) {
          print.error();
        }
      },
    });
  }

  await import("./main");
}

bootstrap().catch((error: unknown) => {
  console.error("Application startup failed", error);
  document.body.textContent = "Application startup failed.";
});
