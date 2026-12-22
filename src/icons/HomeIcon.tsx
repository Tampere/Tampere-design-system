import type { SVGProps } from 'react';

export const HomeIcon = ({ width = 24, ...props }: SVGProps<SVGSVGElement>) => {
  return (
    <svg
      width={width}
      viewBox="0 0 24 24"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path d="M24 9.6207L22.7794 11.1798L12 2.743L1.2206 11.1798L0 9.6207L12 0.2292L24 9.6207Z" />
      <path d="M20.9137 7.9242V23.7708H13.8716V18.1649C13.8715 16.7245 12.9029 15.8282 12 15.8282C11.0989 15.8282 10.1285 16.7323 10.1285 18.1649V23.7708H3.0863V7.9242H5.0671V21.79H8.1477V18.1649C8.1477 15.9331 9.7319 13.8474 12 13.8474C14.2665 13.8474 15.8523 15.9212 15.8524 18.1649V21.79H18.9329V7.9242H20.9137Z" />
    </svg>
  );
};
