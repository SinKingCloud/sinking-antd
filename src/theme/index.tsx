import React, {createContext, useCallback, useContext, useEffect, useInsertionEffect, useMemo, useRef, useState} from "react";
import {flushSync} from "react-dom";
import {StyleProvider as AntdStyleProvider, ThemeProvider, type ThemeMode} from "antd-style";
import {theme} from "antd";
import Antd from "../antd";
import {appearanceFade, createPreset, insertStyle, pauseTransitions, useProviderTheme} from "./style";

export interface ThemeContextType {
    themes: any; // 当前主题配置对象
    setColor: (color: string) => void; // 设置主题颜色
    setRadius: (radius: number) => void; // 设置主题圆角
    setThemes: (theme: any) => void; // 设置完整主题配置
    setDefaultTheme: () => void; // 设置默认主题（非紧凑）
    setCompactTheme: () => void; // 设置紧凑主题
    appearance: any; // 当前外观（亮色/暗色）
    setAppearance: (appearance: any) => void; // 设置外观
    mode: ThemeMode; // 当前主题模式
    getModeName: (mode: ThemeMode) => string; // 获取模式名称
    lightMode: ThemeMode; // 亮色模式常量
    darkMode: ThemeMode; // 暗色模式常量
    autoMode: ThemeMode; // 自动模式常量
    setLightMode: () => void; // 切换到亮色模式
    setDarkMode: () => void; // 切换到暗色模式
    setAutoMode: () => void; // 切换到跟随系统模式
    isLightMode: () => boolean; // 判断是否为亮色模式
    isDarkMode: () => boolean; // 判断是否为暗色模式
    isAutoMode: () => boolean; // 判断是否为跟随系统模式
    isLightTheme: () => boolean; // 判断当前是否为亮色主题
    isDarkTheme: () => boolean; // 判断当前是否为暗色主题
    isCompactTheme: () => boolean; // 判断当前是否为紧凑主题
    toggle: () => void; // 切换主题模式（自动 -> 亮色 -> 暗色 -> 自动）
}

export type ThemeProps = {
    styleProvider?: boolean; // 默认共享极速样式；外部原生 StyleProvider 配置时设为 false
    theme?: any; // 自定义主题配置对象（可选，覆盖默认主题）
    mode?: ThemeMode; // 自定义主题模式（可选，覆盖默认模式）
    appearance?: any; // 自定义外观（可选，控制亮色/暗色）
    onAppearanceChange?: (appearance: any) => void; // 外观变化回调函数（可选）
    children?: React.ReactNode; // 子组件
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);
export const useTheme = () => useContext(ThemeContext);

// Theme、Layout 和 Body 共用最外层的样式配置，包括显式禁用的情况。
const StyleProviderContext = createContext(false);

export const StyleProvider = ({enabled = true, children}: React.PropsWithChildren<{enabled?: boolean}>) => {
    const inherited = useContext(StyleProviderContext);
    if (inherited) return children;

    return <StyleProviderContext.Provider value={true}>
        {enabled ? <AntdStyleProvider prefix="sinking-antd" speedy>{children}</AntdStyleProvider> : children}
    </StyleProviderContext.Provider>;
};

const useThemeConfig = (initialTheme: ThemeProps["theme"]) => {
    const [themes, setThemes] = useState(() => initialTheme || createPreset());

    const actions = useMemo(() => {
        const setPreset = (compact: boolean) => setThemes((current: any) => {
            const {token, algorithm} = current ?? {};
            const preset = createPreset(token ?? {}, compact);
            const sameAlgorithm = compact
                ? Array.isArray(algorithm) && algorithm.length === 1 && algorithm[0] === theme.compactAlgorithm
                : algorithm === undefined;
            if (!sameAlgorithm || !token || Object.keys(current).length !== Object.keys(preset).length) return preset;

            const keys = Object.keys(preset.token) as (keyof typeof preset.token)[];
            const sameToken = Object.keys(token).length === keys.length &&
                keys.every(key => Object.prototype.hasOwnProperty.call(token, key) && Object.is(token[key], preset.token[key]));
            return sameToken ? current : preset;
        });

        return {
            setThemes,
            setDefaultTheme: () => setPreset(false),
            setCompactTheme: () => setPreset(true),
            setColor: (color: string) => setThemes((current: any) => {
                const token = current?.token;
                if (token?.colorPrimary === color && token?.colorInfo === color) return current;
                return {...current, token: {...token, colorPrimary: color, colorInfo: color}};
            }),
            setRadius: (radius: number) => setThemes((current: any) => {
                if (Object.is(current?.token?.borderRadius, radius)) return current;
                return {...current, token: {...current?.token, borderRadius: radius}};
            }),
        };
    }, []);

    return useMemo(() => ({
        themes,
        ...actions,
        isCompactTheme: () => Array.isArray(themes?.algorithm) && themes.algorithm.includes(theme.compactAlgorithm),
    }), [themes, actions]);
};

// 亮暗模式与整页过渡
const getMode = (): ThemeMode => {
    const mode = typeof localStorage === "undefined" ? null : localStorage.getItem("theme");
    return mode === "light" || mode === "dark" ? mode : "auto";
};

const modeCycle = {auto: "light", light: "dark", dark: "auto"} as const;
const modeNames = {auto: "跟随系统", light: "亮色风格", dark: "暗色风格"};
const getModeName = (mode: ThemeMode) => modeNames[mode] ?? modeNames.auto;

const resolveAppearance = (mode: ThemeMode, system?: MediaQueryList) => {
    if (mode !== "auto") return mode;
    return system?.matches ? "dark" : "light";
};

const isColorSwitch = (from: unknown, to: unknown) =>
    (from === "light" && to === "dark") || (from === "dark" && to === "light");

const useAppearanceTransition = (appearance: unknown) => {
    const previous = useRef(appearance);
    const active = useRef<ViewTransition | null>(null);

    useInsertionEffect(() => {
        const from = previous.current;
        previous.current = appearance;
        if (!isColorSwitch(from, appearance)) return;

        // 暂停控件过渡到新主题首次绘制完成，避免文字和 SVG 继承颜色后再次过渡。
        const restore = insertStyle(pauseTransitions);
        let frame = requestAnimationFrame(() => {
            frame = requestAnimationFrame(restore);
        });
        return () => {
            cancelAnimationFrame(frame);
            restore();
        };
    }, [appearance]);

    const cancel = useCallback(() => {
        active.current?.skipTransition();
        active.current = null;
    }, []);
    useEffect(() => cancel, [cancel]);

    return useCallback((next: "light" | "dark", apply: () => void) => {
        cancel();
        if (!isColorSwitch(previous.current, next) || typeof document === "undefined" ||
            !document.startViewTransition || document.hidden || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
            return apply();
        }

        const transition = document.startViewTransition(() => {
            // 快速切换时，浏览器仍可能调用已跳过的更新。
            if (active.current === transition) flushSync(apply);
        });
        active.current = transition;
        const remove = insertStyle(appearanceFade);
        const finish = () => {
            remove();
            if (active.current === transition) active.current = null;
        };
        void transition.ready.catch(() => {});
        void transition.finished.then(finish, finish);
    }, [cancel]);
};

const useThemeMode = ({mode: customMode, appearance: customAppearance, onAppearanceChange}: ThemeProps) => {
    const [system] = useState(() =>
        typeof window === "undefined" ? undefined : window.matchMedia?.("(prefers-color-scheme: dark)"));
    const [mode, setMode] = useState<ThemeMode>(() => customMode ?? getMode());
    const [appearance, setAppearanceState] = useState<any>(() => customAppearance ?? resolveAppearance(mode, system));
    const requestedMode = useRef(mode);
    const lastAppearance = useRef(customAppearance);
    const onChange = useRef(onAppearanceChange);
    const transition = useAppearanceTransition(appearance);

    const lightMode: ThemeMode = "light";
    const darkMode: ThemeMode = "dark";
    const autoMode: ThemeMode = "auto";

    // antd-style 的系统监听会保留初次注册的回调。
    useEffect(() => {
        onChange.current = onAppearanceChange;
    }, [onAppearanceChange]);

    const setAppearance = useCallback((next: any) => {
        lastAppearance.current = next;
        setAppearanceState(next);
    }, []);

    const handleAppearanceChange = useCallback((next: any) => {
        // 忽略 antd-style 延迟送达的旧模式回调和重复通知。
        if (requestedMode.current !== autoMode && requestedMode.current !== next) return;
        if (Object.is(lastAppearance.current, next)) return;
        setAppearance(next);
        onChange.current?.(next);
    }, [setAppearance]);

    useEffect(() => {
        const sync = () => {
            if (requestedMode.current === mode) handleAppearanceChange(resolveAppearance(mode, system));
        };
        sync();
        // antd-style 可能漏报系统切回初始配色的事件。
        if (mode !== autoMode || !system) return;
        system.addEventListener("change", sync);
        return () => system.removeEventListener("change", sync);
    }, [mode, system, handleAppearanceChange]);

    // 先记录用户的选择，连续切换时按最后一次请求提交。
    const changeMode = useCallback((next: ThemeMode) => {
        requestedMode.current = next;
        transition(resolveAppearance(next, system), () => {
            if (typeof localStorage !== "undefined") localStorage.setItem("theme", next);
            setMode(next);
            if (next === autoMode) handleAppearanceChange(resolveAppearance(next, system));
            else setAppearance(next);
        });
    }, [system, transition, handleAppearanceChange, setAppearance]);

    const actions = useMemo(() => ({
        setLightMode: () => changeMode(lightMode),
        setDarkMode: () => changeMode(darkMode),
        setAutoMode: () => changeMode(autoMode),
        toggle: () => changeMode(modeCycle[requestedMode.current]),
    }), [changeMode]);

    const state = useMemo(() => ({
        mode, lightMode, darkMode, autoMode, getModeName,
        isLightMode: () => mode === lightMode,
        isDarkMode: () => mode === darkMode,
        isAutoMode: () => mode === autoMode,
    }), [mode]);

    const appearanceState = useMemo(() => ({
        appearance, setAppearance,
        isLightTheme: () => appearance === lightMode,
        isDarkTheme: () => appearance === darkMode,
    }), [appearance, setAppearance]);

    return {state, actions, appearanceState, handleAppearanceChange};
};

const ThemeProviderInner: React.FC<ThemeProps> = (props) => {
    const config = useThemeConfig(props.theme);
    const providerTheme = useProviderTheme(config.themes);
    const {state, actions, appearanceState, handleAppearanceChange} = useThemeMode(props);
    const value = useMemo<ThemeContextType>(() => ({
        ...config, ...state, ...actions, ...appearanceState,
    }), [config, state, actions, appearanceState]);

    return (
        <ThemeContext.Provider value={value}>
            <ThemeProvider theme={providerTheme} themeMode={value.mode} appearance={value.appearance}
                           onAppearanceChange={handleAppearanceChange}>
                <Antd/>
                {props.children}
            </ThemeProvider>
        </ThemeContext.Provider>
    );
};

const Theme: React.FC<ThemeProps> = (props) => {
    const {children, styleProvider, theme, mode, appearance, onAppearanceChange} = props;
    const existingContext = useContext(ThemeContext);
    if (existingContext && !theme && !mode && !appearance && !onAppearanceChange) return children;

    return <StyleProvider enabled={styleProvider}>
        <ThemeProviderInner {...props}/>
    </StyleProvider>;
};

export default Theme;
