import { useNavigate } from "@nova_js/router";

export default function NotFound() {
  useNavigate()("/", { replace: true });
  return null;
}
