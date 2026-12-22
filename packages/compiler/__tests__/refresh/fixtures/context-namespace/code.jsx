import * as nova from 'nova-js';
import { createContext } from 'nova-js/web';

export const A = nova.createContext(0);
export const B = createContext({ deep: [1, 2] });
function shadow() {
  const createContext = () => 1;
  return createContext();
}
const NotTop = () => {
  const Inner = createContext(1);
  return Inner;
};
export { shadow, NotTop };
