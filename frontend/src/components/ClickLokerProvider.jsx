import { useClickLoker } from '../hooks/useClickLoker';

export function ClickLokerProvider({ children }) {
  useClickLoker();
  return children;
}
