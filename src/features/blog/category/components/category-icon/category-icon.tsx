import Image from 'next/image';

type CategoryIconProps = {
  src: string;
  size: number;
};

export const CategoryIcon = ({ src, size }: CategoryIconProps) => {
  return <Image src={src} width={size} height={size} alt='' />;
};
