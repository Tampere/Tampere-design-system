const fills = {
  colored: { tampere: '#EB5E58', finland: '#39A7D7' },
  light: { tampere: 'white', finland: 'white' },
} as const;

export function TampereLogo({
  className,
  variant = 'colored',
  'aria-label': ariaLabel = 'Tampere Finland',
  ...props
}: { className?: string; variant?: keyof typeof fills } & React.AriaAttributes) {
  const fill = fills[variant];

  // The viewBox is cropped to the ink instead of starting at `0 0` because the
  // paths keep their original Figma coordinates. A 0-origin re-adds 11 units of
  // blank space above and below, rendering the logo at 58% of any CSS height.
  return (
    <svg
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      width="219"
      height="50"
      viewBox="0.600098 11 131.4 30"
      fill="none"
      role="img"
      aria-label={ariaLabel}
      {...props}
    >
      <g>
        <path
          d="M100.923 11.0229V26.8086H110.95V24.1095H104.456V20.1631H110.254V17.3537H104.456V13.7657H110.95V11.0229H100.923Z"
          fill={fill.tampere}
        />
        <path
          d="M0.600098 11V14.4755H4.97438V26.8086H8.50674V14.4755H12.9715V11H0.600098Z"
          fill={fill.tampere}
        />
        <path
          d="M21.3396 16.6692L23.7355 21.8193H18.9136L21.3396 16.6692ZM20.609 11.0229L13.1709 26.8086H16.5873L17.5962 24.6309H25.0506L26.0827 26.8086H29.5223L22.0192 11.0229H20.609Z"
          fill={fill.tampere}
        />
        <path
          d="M47.4671 11.0229L40.4534 17.3537L33.4165 11.0229H32.0342V26.8086H35.5897V17.7259L40.4511 22.0766L45.2939 17.696V26.8086H48.8471V11.0229H47.4671Z"
          fill={fill.tampere}
        />
        <path
          d="M57.0136 19.4877H60.1934C61.8007 19.4877 63.0601 18.2496 63.0601 16.6715C63.0601 15.0934 61.7729 13.8323 60.1934 13.8323H57.0136V19.4877ZM53.4835 26.8086V11.0229H60.1284C63.2967 11.0229 65.8758 13.5773 65.8758 16.7151C65.8758 19.853 63.3384 22.3867 60.2166 22.3867H57.0136V26.8086H53.4812H53.4835Z"
          fill={fill.tampere}
        />
        <path
          d="M69.1274 11.0229V26.8086H79.154V24.1095H72.6598V20.1631H78.4582V17.3537H72.6598V13.7657H79.154V11.0229H69.1274Z"
          fill={fill.tampere}
        />
        <path
          d="M87.4015 19.4877H90.5836C92.1909 19.4877 93.4503 18.2496 93.4503 16.6715C93.4503 15.0934 92.1654 13.8323 90.5836 13.8323H87.4015V19.4877ZM93.4388 26.8086L90.8364 22.3867H87.4015V26.8086H83.8691V11.0229H90.5141C93.6823 11.0229 96.2614 13.5773 96.2614 16.7151C96.2614 18.2818 95.5865 19.8001 94.4059 20.8821L94.1438 21.121L97.4999 26.8086H93.4364H93.4388Z"
          fill={fill.tampere}
        />
        <path
          d="M69.1274 33.1853V41H70.9783V37.7037H73.8566V36.3139H70.9783V34.5199H74.2393V33.1853H69.1274Z"
          fill={fill.finland}
        />
        <path d="M79.7476 33.1853H77.8967V41H79.7476V33.1853Z" fill={fill.finland} />
        <path
          d="M89.338 33.1853V37.4142L84.7411 33.1853H84.145V41H85.9935V36.755L90.5789 41H91.1889V33.1853H89.338Z"
          fill={fill.finland}
        />
        <path d="M95.5703 33.1853V41H100.647V39.268H97.4211V33.1853H95.5703Z" fill={fill.finland} />
        <path
          d="M107.269 35.9487L108.563 38.5421H105.959L107.269 35.9487ZM106.891 33.1853L102.939 41H104.725L105.263 39.9204H109.252L109.802 41H111.601L107.615 33.1853H106.889H106.891Z"
          fill={fill.finland}
        />
        <path
          d="M126.543 39.3117H127.786C129.096 39.3117 130.163 38.3308 130.163 37.1248C130.163 35.9189 129.099 34.9495 127.786 34.9495H126.543V39.3117ZM124.703 41V33.1876H127.772C130.103 33.1876 131.998 34.9403 131.998 37.095C131.998 39.2496 130.1 41.0023 127.772 41.0023H124.703V41Z"
          fill={fill.finland}
        />
        <path
          d="M118.894 33.2657V37.3867L114.721 33.2657H114.13V41H115.883V36.8629L120.046 41H120.647V33.2657H118.894Z"
          fill={fill.finland}
        />
        <path
          d="M114.916 24.6309C114.916 23.2527 115.981 22.2121 117.388 22.2121C118.796 22.2121 119.861 23.2527 119.861 24.6309C119.861 26.0092 118.796 27.1095 117.388 27.1095C115.981 27.1095 114.916 26.0069 114.916 24.6309Z"
          fill={fill.finland}
        />
      </g>
    </svg>
  );
}
