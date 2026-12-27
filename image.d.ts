declare module "*.png" {
    const value: any;
    export default value;
}
declare module "*.jpg" {
    const value: any;
    export default value;
}
declare module "*.jpeg" {
    const value: any;
    export default value;
}
declare module "*.webp" {
    const value: any;
    export default value;
}
declare module "*.svg" {
    import React from "react";
    import { SvgProps } from "react-native-svg";
    const content: React.FC<SvgProps & { className?: string; size?: number }>;
    export default content;
}
declare module "*.gif" {
    const value: any;
    export default value;
}
declare module "*.mp3" {
    const value: number;
    export default value;
}
