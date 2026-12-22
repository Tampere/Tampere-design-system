import type { SVGProps } from 'react';

export const LogoutIcon = ({ width = 24, ...props }: SVGProps<SVGSVGElement>) => {
  return (
    <svg
      width={width}
      viewBox="0 0 24 24"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path d="M10.8342 3.8301L1.9699 2.3315V21.6675L10.8246 20.1689V16.0493H12.7944V21.8339L0 24V0L12.8041 2.1661V7.9102H10.8342V3.8301Z" />
      <path d="M23.0613 12L16.4552 18.6059L15.0625 17.2132L20.2757 12L15.0625 6.7868L16.4552 5.394L23.0613 12Z" />
      <path d="M21.6685 11.0151V12.9849H4.9247V11.0151H21.6685Z" />
    </svg>
  );
};
