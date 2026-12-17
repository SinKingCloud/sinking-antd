import {createStaticStyles} from "antd-style";

// 图标颜色继承自父元素，静态布局无需逐个订阅主题。
const styles = createStaticStyles(({css}) => ({
    iconWrapper: css`
        display: inline-flex;
        align-items: center;
        justify-content: center;
    `
}));

export default styles;
