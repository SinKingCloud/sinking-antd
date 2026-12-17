import {theme, type ThemeConfig} from "antd";
import type {GetAntdTheme} from "antd-style";
import {useCallback, useId} from "react";

// 挂起的组件可能保留旧主题的 CSS 变量，按主题实例和实际亮暗外观隔离作用域。
export const useProviderTheme = (config: ThemeConfig | GetAntdTheme) => {
    const id = useId();
    return useCallback<GetAntdTheme>((appearance) => {
        const current = typeof config === "function" ? config(appearance) : config;
        if (current?.cssVar?.key) return current;

        const key = `css-var-sinking-${id.replace(/:/g, "")}-${appearance === "dark" ? "dark" : "light"}`;
        return {...current, cssVar: {...current?.cssVar, key}};
    }, [config, id]);
};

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
