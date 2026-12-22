import type { AriaAttributes, PropsWithChildren } from 'react';
import { ActionIcon, type ActionIconProps, createPolymorphicComponent } from '@mantine/core';
import { mergeClassNames } from '../../utils';
import { iconWrapper, iconRoot } from './IconButton.css.ts';

type IconButtonVariant = 'default' | 'inverted';
type IconButtonSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

export interface Props extends ActionIconProps, PropsWithChildren {
  variant?: IconButtonVariant;
  size: IconButtonSize;
  classNames?: {
    root?: string;
    icon?: string;
  };
}

function IconButtonComponent({
  variant = 'default',
  size,
  classNames,
  attributes,
  ...props
}: Props & AriaAttributes) {
  // Without a label the children are the button's only name, so they must stay exposed.
  const isLabelled = !!(props['aria-label'] || props['aria-labelledby']);

  const defaultClassNames = {
    root: iconRoot[variant],
    icon: iconWrapper,
  };

  return (
    <ActionIcon
      size={size}
      unstyled
      {...props}
      variant={variant}
      classNames={mergeClassNames(defaultClassNames, classNames)}
      attributes={{
        ...attributes,
        icon: { 'aria-hidden': isLabelled || undefined, ...attributes?.icon },
      }}
    />
  );
}

export const IconButton = createPolymorphicComponent<'button', Props>(IconButtonComponent);
