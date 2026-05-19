import clsx from 'clsx';
import { useEffect } from 'react';
import { createPortal } from 'react-dom';

export const Toast = ({ message, type = 'info', onClose }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const toast = (
    <div
      style={{
        position: 'fixed',
        top: '16px',
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 99999,
      }}
    >
      <div className={clsx(
        "px-6 py-3 rounded-full shadow-xl text-white font-bold animate-bounce text-center whitespace-nowrap",
        type === 'success' ? 'bg-green-600' : type === 'error' ? 'bg-red-600' : 'bg-cny-dark'
      )}>
        {message}
      </div>
    </div>
  );

  return createPortal(toast, document.body);
};
