import {createStyles} from "antd-style";
import type {TitleProps} from "./index";

type StyleProps = Pick<TitleProps, "size" | "width" | "height" | "radius" | "space"> & {isCompact: boolean};

const useStyles = createStyles(({token}, {
    isCompact, size = "normal", width = 5, height = 0, radius = -1, space = 7,
}: StyleProps) => {
    const resolvedHeight = height > 0 ? height : size === 'small' ? 15 : size === 'larger' ? 25 : 20;
    const barRadius = radius < 0 ? (token?.borderRadius > 3 ? token?.borderRadius : 0) : radius;
    const barHeight = isCompact ? resolvedHeight - 5 : (barRadius > 0 ? resolvedHeight : resolvedHeight - 3);
    const barWidth = isCompact || barRadius <= 0 ? width - 1 : width;
    return {
        center: {
            display: "flex",
            alignItems: "center",
            justifyContent: "start"
        },
        leftBar: {
            width: barWidth,
            height: barHeight,
            borderTopRightRadius: barRadius,
            borderBottomRightRadius: barRadius,
            marginRight: space,
            backgroundColor: token?.colorPrimary,
        },
        rightBar: {
            width: barWidth,
            height: barHeight,
            borderTopLeftRadius: barRadius,
            borderBottomLeftRadius: barRadius,
            marginLeft: space,
            backgroundColor: token?.colorPrimary,
        }
    };
});

export default useStyles;
