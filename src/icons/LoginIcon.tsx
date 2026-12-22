import type { SVGProps } from 'react';

export const LoginIcon = ({ width = 24, ...props }: SVGProps<SVGSVGElement>) => {
  return (
    <svg
      width={width}
      viewBox="0 0 24 24"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path d="M6.0909 2.8526L22.8334 0V24L6.0909 21.1475V16.0895H8.0606V19.4845L20.8637 21.6668V2.3323L8.0606 4.5145V7.951H6.0909V2.8526Z" />
      <path d="M19.3018 12L12.6963 18.6055L11.3037 17.2128L16.5164 12L11.3037 6.7872L12.6963 5.3946L19.3018 12Z" />
      <path d="M17.9091 11.0152V12.9849H1.1666V11.0152H17.9091Z" />
    </svg>
  );
};
