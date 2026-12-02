import React from 'react';

interface LogoProps {
  customUrl?: string;
  className?: string;
}

export const DEFAULT_INSTITUTE_LOGO = `${import.meta.env.BASE_URL}assets/aistudio/image_029399fe.png`;

export const AlJahidLogo: React.FC<LogoProps> = ({ customUrl, className = 'w-16 h-16' }) => {
  return (
    <img
      src={customUrl || DEFAULT_INSTITUTE_LOGO}
      alt="AL JAHID TECHNICAL TRAINING CENTER Logo"
      referrerPolicy="no-referrer"
      className={`${className} object-contain`}
    />
  );
};

export const DEFAULT_BTEB_LOGO = `${import.meta.env.BASE_URL}assets/aistudio/image_59a603d4.png`;

export const BtebLogo: React.FC<LogoProps> = ({ customUrl, className = 'w-16 h-16' }) => {
  return (
    <img
      src={customUrl || DEFAULT_BTEB_LOGO}
      alt="বাংলাদেশ কারিগরি শিক্ষা বোর্ডের লোগো"
      referrerPolicy="no-referrer"
      className={`${className} object-contain`}
    />
  );
};
