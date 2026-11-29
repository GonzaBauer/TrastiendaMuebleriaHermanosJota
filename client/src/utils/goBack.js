export default function goBack(navigate, fallback) {
  if (window.history.state?.idx > 0) {
    navigate(-1);
  } else {
    navigate(fallback, { replace: true });
  }
}
