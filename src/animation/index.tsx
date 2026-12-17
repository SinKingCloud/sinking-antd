import React from "react";
import useStyles from "./style";

export type AnimationProps = {
    animate?: string;
    style?: React.CSSProperties;
    children?: React.ReactNode;
};

export const Animate = {
    None: "",
    FadeUp: "fadeInUp",
    FadeDown: "fadeInDown",
} as const;

const Animation: React.FC<AnimationProps> = React.memo(({animate, style, children}) => {
    const {styles} = useStyles();
    return <div className={animate ? styles[animate] : undefined} style={style}>{children}</div>;
});

export default Animation;
