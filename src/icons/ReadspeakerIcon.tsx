import type { SVGProps } from 'react';

export const ReadspeakerIcon = ({ width = 24, ...props }: SVGProps<SVGSVGElement>) => {
  return (
    <svg
      width={width}
      viewBox="0 0 24 24"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path d="M21.4912 12.4326C24.4097 14.9592 24.5368 19.0779 21.6611 21.5674L20.6787 20.4326C22.8145 18.5837 22.7862 15.539 20.5088 13.5674L21.4912 12.4326Z" />
      <path d="M16.5 24H1V0H19V7L17 8.5V2H3V22H14L16.5 24Z" />
      <path d="M10 10V12H5V10H10Z" />
      <path d="M15 7V9H5V7H15Z" />
      <path d="M15 4V6H5V4H15Z" />
      <path d="M18.9965 9.0033L13 14H10V19H13L19 24V9L18.9965 9.0033Z" />
      <path d="M20.4902 14.4326C22.1105 15.833 22.1984 18.1644 20.5752 19.5674L19.5947 18.4326C20.4768 17.6702 20.4876 16.4126 19.5098 15.5674L20.4902 14.4326Z" />
    </svg>
  );
};
