import React, {useMemo} from 'react';
import useStyles from "./style";
import {useTheme} from "../theme";

/**
 * 标题条位置类型
 */
export type TitlePlacement = 'left' | 'right';

/**
 * 标题条大小类型
 */
export type TitleSize = 'small' | 'normal' | 'larger';

/**
 * 标题条组件属性
 */
export type TitleProps = {
    children?: any; // 子内容（标题文本）
    placement?: TitlePlacement; // 标题条位置：'left' | 'right'（默认 'left'）
    size?: TitleSize; // 标题条大小：'small' | 'normal' | 'larger'（默认 'normal'）
    open?: boolean; // 是否显示标题条（默认 true）
    width?: number; // 标题条宽度（默认 5）
    height?: number; // 标题条高度（默认根据 size 自动计算）
    radius?: number; // 标题条圆角（默认 -1，跟随主题圆角设置）
    space?: number; // 标题条与文本的间距（默认 7）
};

const Title: React.FC<TitleProps> = ({
    children, placement = "left", open = true, size, width, height, radius, space,
}) => {
    const isCompact = useTheme()?.isCompactTheme() ?? false;
    const params = useMemo(() => ({isCompact, width, height, size, radius, space}),
        [isCompact, width, height, size, radius, space]);
    const {styles} = useStyles(params);

    return <div className={styles.center}>
        {open && placement === "left" && <span className={styles.leftBar}/>}
        {children}
        {open && placement === "right" && <span className={styles.rightBar}/>}
    </div>;
};

export default Title;
