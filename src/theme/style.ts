import {theme, type ThemeConfig} from "antd";

// 主题预设只保留主色和圆角，切换时清除额外配置。
export const createPreset = (
    {colorPrimary, borderRadius}: ThemeConfig["token"] = {colorPrimary: "#1890ff", borderRadius: 6},
    compact = false,
) => ({
    token: {colorPrimary, colorInfo: colorPrimary, borderRadius},
    ...(compact ? {algorithm: [theme.compactAlgorithm]} : {}),
});

export const pauseTransitions = `
    @layer sinking-antd-appearance {
        :root, :root *, :root *::before, :root *::after {
            transition-duration: 0s !important;
            transition-delay: 0s !important;
        }
    }
`;

export const appearanceFade = `
    ::view-transition-group(root), ::view-transition-old(root), ::view-transition-new(root) {
        animation-duration: 180ms;
        animation-timing-function: ease;
    }
`;

export const insertStyle = (css: string) => {
    const style = document.createElement("style");
    style.textContent = css;
    document.head.prepend(style);
    return () => style.remove();
};
