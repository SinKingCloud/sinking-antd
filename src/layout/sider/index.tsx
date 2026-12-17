import React, {useEffect, useState, useMemo, useCallback} from 'react';
import {ConfigProvider, Menu, Layout} from 'antd';
import {useResponsive} from "antd-style";
import {Icon} from "../../icon";
import {useStyles, useMenuConfig} from "./style";

/**
 * 侧边栏菜单组件属性
 */
export type SiderProps = {
    collapsed?: boolean; // 菜单是否折叠
    menus?: any; // 菜单列表数据
    classNames?: any; // 菜单自定义样式类名
    headerClassNames?: any; // 菜单头部自定义样式类名
    pathname?: string; // 当前路由路径
    matchedRoutes?: string[]; // 匹配的路由路径列表
    onNavigate?: (path: string) => void; // 路由导航回调函数
    onMenuClick?: (item: any) => void; // 菜单项点击回调函数
    onLogoClick?: () => void; // Logo 点击回调函数
    collapsedLogo?(isLight: boolean | undefined): any; // 菜单折叠时的 Logo 渲染函数
    unCollapsedLogo?(isLight: boolean | undefined): any; // 菜单展开时的 Logo 渲染函数
    menuBottomBtnIcon?: string; // 菜单底部按钮图标
    menuBottomBtnText?: any; // 菜单底部按钮文字
    onMenuBottomBtnClick?: () => void; // 菜单底部按钮点击回调函数
    layout?: string; // 布局模式：'inline' | 'horizontal'
    theme?: string; // 菜单主题：'light' | 'dark'
};

const SiderContent = ({ownerProps: props, styleResult}: {
    ownerProps: SiderProps;
    styleResult: ReturnType<typeof useStyles>;
}) => {
    const {
        collapsed,
        pathname,
        matchedRoutes,
        onNavigate,
        onMenuClick,
        menus,
        onLogoClick,
        collapsedLogo,
        unCollapsedLogo,
        menuBottomBtnIcon = null,
        menuBottomBtnText = null,
        onMenuBottomBtnClick,
        classNames,
        headerClassNames,
        layout = "inline",
        theme = "light"
    } = props;
    const {mobile} = useResponsive();
    const {styles, cx, theme: token} = styleResult;
    const menuConfig = useMenuConfig(token);
    const [selectedKeys, setSelectedKeys] = useState<any[]>(() => pathname ? [pathname] : []);
    const [stateOpenKeys, setStateOpenKeys] = useState<any[]>(() => pathname ? matchedRoutes ?? [] : []);

    useEffect(() => {
        if (!pathname) return;
        const next = matchedRoutes ?? [];
        setSelectedKeys((current) => current.length === 1 && current[0] === pathname ? current : [pathname]);
        setStateOpenKeys((current) => current.length === next.length && current.every((key, index) => key === next[index]) ? current : next);
    }, [pathname, matchedRoutes]);

    /**
     * 只展开一个子集
     */
    const levelKeys = useMemo(() => {
        const levels: Record<string, number> = {};
        const visit = (items: any[], level: number) => {
            items.forEach((item) => {
                if (item?.key) levels[item.key] = level;
                if (item?.children) visit(item.children, level + 1);
            });
        };
        if (menus) visit(menus, 1);
        return levels;
    }, [menus]);

    const onOpenChange = useCallback((openKeys: any[]) => {
        setStateOpenKeys((current) => {
            const currentOpenKey = openKeys.find((key) => current.indexOf(key) === -1);
            let next = openKeys;
            if (currentOpenKey !== undefined) {
                const level = levelKeys[currentOpenKey];
                const repeatIndex = openKeys.filter((key) => key !== currentOpenKey).findIndex((key) => levelKeys[key] === level);
                next = openKeys.filter((key, index) => index !== repeatIndex && levelKeys[key] <= level);
            }
            return current.length === next.length && current.every((key, index) => key === next[index]) ? current : next;
        });
    }, [levelKeys]);

    const handleMenuClick = useCallback((item: any) => {
        onNavigate?.(item?.key);
        setSelectedKeys((current) => current.length === 1 && current[0] === item?.key ? current : [item?.key]);
        onMenuClick?.(item);
    }, [onNavigate, onMenuClick]);
    const handleLogoClick = useCallback(() => onLogoClick?.(), [onLogoClick]);

    const inline = layout === "inline";
    const darkMenu = !token?.isDarkMode && theme === "dark";
    const menu = (
        <ConfigProvider theme={menuConfig}>
            <Menu
                mode={inline ? "inline" : "horizontal"}
                theme={darkMenu ? "dark" : "light"}
                className={cx(inline ? styles.menu : styles.horizontalMenu, classNames)}
                items={menus}
                selectedKeys={selectedKeys}
                openKeys={inline && !collapsed ? stateOpenKeys : undefined}
                onOpenChange={inline ? onOpenChange : undefined}
                onClick={handleMenuClick}
            />
        </ConfigProvider>
    );
    if (!inline) return menu;

    const expanded = mobile || !collapsed;
    const background = darkMenu && styles.darkColor;
    return (
        <Layout className={cx(styles.left, background, headerClassNames)}>
            <Layout.Header className={cx(styles.menuTop, background)} onClick={handleLogoClick}>
                {expanded ? unCollapsedLogo?.(!token?.isDarkMode) : collapsedLogo?.(token?.isDarkMode)}
            </Layout.Header>
            <Layout.Content className={cx(styles.content, background)}>{menu}</Layout.Content>
            {(menuBottomBtnIcon || menuBottomBtnText) && (
                <Layout.Footer className={cx(styles.menuBottom, background, darkMenu && styles.darkBorderTop)}
                               onClick={onMenuBottomBtnClick}>
                    {menuBottomBtnIcon && (typeof menuBottomBtnIcon === "string" ?
                        <Icon type={menuBottomBtnIcon}/> : menuBottomBtnIcon)}
                    {expanded && menuBottomBtnText}
                </Layout.Footer>
            )}
        </Layout>
    );
};

// 选中和展开菜单时复用样式，主题变化仍由样式 hook 同步。
const Sider: React.FC<SiderProps> = React.memo((props) => {
    const styleResult = useStyles();
    return <SiderContent ownerProps={props} styleResult={styleResult}/>;
});

export default Sider;
