import { Image, type ImageProps } from "expo-image";
import { styled } from "nativewind";
import { icons } from "@/constants/icons";

export const StyledImage = styled(Image);

type LogoProps = Pick<ImageProps, "style" | "accessibilityLabel" | "onLoadEnd"> & {
    className?: string;
};

export function HospitalLogo(props: LogoProps) {
    return (
        <StyledImage
            {...props}
            source={icons.logo}
            contentFit="contain"
            cachePolicy="memory"
            priority="high"
            transition={0}
        />
    );
}
