import { useContext } from 'react';
import { ModalContext, IModalContextValue } from './ModalContext';

export default function useModal(): IModalContextValue {
  return useContext(ModalContext);
}
