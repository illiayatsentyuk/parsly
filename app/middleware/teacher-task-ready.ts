/** Settings and QR pages need split lines; without them the teacher starts in the editor. */
export default defineNuxtRouteMiddleware(() => {
  const { hasLines } = useTeacherTask();
  if (!hasLines.value) {
    return navigateTo("/teacher", { replace: true });
  }
});
