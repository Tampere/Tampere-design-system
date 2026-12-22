import type { SVGProps } from 'react';

export const EditIcon = ({ width = 24, ...props }: SVGProps<SVGSVGElement>) => {
  return (
    <svg
      width={width}
      viewBox="0 0 24 24"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path d="M24 4.915L11.1125 17.8025L4.5445 19.4555L6.1956 12.8769L6.3886 12.6849L19.0725 0.0009L24 4.915ZM7.9696 13.883L7.2506 16.7466L10.1046 16.0285L21.2171 4.9159L19.0735 2.7791L7.9696 13.883Z" />
      <path d="M11.1153 16.3832L10.4203 17.0792L9.7243 17.7742L6.0582 14.1071L7.4482 12.7171L11.1153 16.3832Z" />
      <path d="M20.6888 6.808L19.2997 8.2L15.6336 4.5435L17.0218 3.1515L20.6888 6.808Z" />
      <path d="M11.796 1.39V3.356H1.966V22.0331H20.643V12.203H22.6091V23.9991H0V1.39H11.796Z" />
    </svg>
  );
};
