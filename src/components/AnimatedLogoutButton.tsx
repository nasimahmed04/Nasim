import React, { useEffect, useRef, useState } from 'react';

export type AnimatedLogoutSize = 'header' | 'sidebar' | 'menu' | 'full';

interface AnimatedLogoutButtonProps {
  onLogout: () => void;
  size?: AnimatedLogoutSize;
  label?: string;
  title?: string;
  className?: string;
}

export const AnimatedLogoutButton: React.FC<AnimatedLogoutButtonProps> = ({
  onLogout,
  size = 'header',
  label = 'Log Out',
  title = 'Log Out',
  className = '',
}) => {
  const [isRunning, setIsRunning] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [isEnter, setIsEnter] = useState(false);
  const [isFade, setIsFade] = useState(false);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, []);

  const handleClick = () => {
    if (isRunning) return;
    setIsRunning(true);
    setIsOpen(true);

    const t1 = window.setTimeout(() => setIsEnter(true), 600);
    const t2 = window.setTimeout(() => setIsFade(true), 1500);
    const t3 = window.setTimeout(() => setIsOpen(false), 2500);
    const t4 = window.setTimeout(() => {
      onLogout();
    }, 3100);
    const t5 = window.setTimeout(() => {
      setIsEnter(false);
      setIsFade(false);
      setIsRunning(false);
    }, 3500);

    timersRef.current = [t1, t2, t3, t4, t5];
  };

  const sizeClass =
    size === 'sidebar'
      ? 'tctt-logout-btn--sidebar'
      : size === 'menu'
        ? 'tctt-logout-btn--menu'
        : size === 'full'
          ? 'tctt-logout-btn--full'
          : 'tctt-logout-btn--header';

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={isRunning}
      title={title}
      aria-label={title}
      className={[
        'tctt-logout-btn',
        sizeClass,
        isOpen ? 'is-open' : '',
        isEnter ? 'is-enter' : '',
        isFade ? 'is-fade' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <div className="tctt-logout-group">
        <span className="tctt-logout-text">{label}</span>
        <div className="tctt-logout-person" aria-hidden="true">
          <svg viewBox="0 0 30 50">
            <circle cx="15" cy="7" r="6" fill="white" />
            <path
              d="M15 14 L15 27 M15 18 L5 25 M15 18 L24 12 M15 27 L6 40 M15 27 L24 40"
              stroke="white"
              strokeWidth="4"
              strokeLinecap="round"
              fill="none"
            />
          </svg>
        </div>
      </div>

      <div className="tctt-logout-door-area" aria-hidden="true">
        <div className="tctt-logout-room" />
        <div className="tctt-logout-door">
          <div className="tctt-logout-handle" />
        </div>
      </div>
    </button>
  );
};
