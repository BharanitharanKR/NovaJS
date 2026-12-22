import { useNavigate } from "@novajs/router";

export default function NotFound() {
  useNavigate()("/", { replace: true });
  return null;
}
