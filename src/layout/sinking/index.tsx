import Footer from "../footer";
import Header from "../header";
import Sider from "../sider";
import BreadCrumb from "../../breadcrumb";
import {useResponsive} from "antd-style";
import React, {forwardRef, useCallback, useImperativeHandle, useRef, useState} from "react";
import {MenuFoldOutlined, MenuUnfoldOutlined} from "@ant-design/icons";
import {App, Button, Drawer, Layout, Watermark, Spin} from "antd";
import {menuWidth, watermark, useLayoutStyles, useLoadingStyles} from "./style";

/**
 * Loading 加载组件
 */
const Loading: React.FC = () => {
    const {styles: {body}} = useLoadingStyles();
    return <Spin size="large" className={body}/>;
};

/**
 * 面包屑项目类型
 */
export type BreadCrumbItem = {
    title: string; // 面包屑项标题
    path?: string; // 路径（可选）
    onClick?: () => void; // 点击回调函数
};

/**
 * 布局组件属性
 */
export type LayoutProps = {
    styleProvider?: boolean; // 默认共享极速样式；外部原生 StyleProvider 配置时设为 false
    ref?: React.Ref<SinKingRef>; // 组件引用
    rootClassName?: string; // 根元素自定义样式类名
    loading?: boolean; // 是否显示加载状态
    breadCrumb?: boolean; // 是否启用面包屑
    breadCrumbItems?: BreadCrumbItem[]; // 面包屑项目列表
    hideBreadCrumb?: boolean; // 是否隐藏面包屑
    menuCollapsedWidth?: number; // 菜单折叠时的宽度（默认60）
    menuUnCollapsedWidth?: number; // 菜单展开时的宽度（默认220）
    menus?: any; // 菜单列表数据
    menuClassNames?: any; // 菜单自定义样式类名
    menuHeaderClassNames?: any; // 菜单头部自定义样式类名
    pathname?: string; // 当前路由路径
    matchedRoutes?: any; // 匹配的路由列表（可以是 string[] 或完整的路由对象数组）
    onNavigate?: (path: string) => void; // 路由导航回调函数
    onMenuClick?: (item: any) => void; // 菜单项点击回调函数
    onMenuBtnClick?: (state: boolean) => void; // 菜单折叠/展开按钮点击回调函数
    footer?: any; // 页脚内容
    headerRight?: any; // Header 右侧内容
    headerLeft?: any; // Header 左侧内容
    headerHidden?: boolean; // 是否隐藏 Header
    headerFixed?: boolean; // Header 是否固定定位
    onLogoClick?: () => void; // Logo 点击回调函数
    collapsedLogo?: (isLight: boolean) => any; // 菜单折叠时的 Logo 渲染函数
    unCollapsedLogo?: (isLight: boolean) => any; // 菜单展开时的 Logo 渲染函数
    menuBottomBtnIcon?: any; // 菜单底部按钮图标
    menuBottomBtnText?: any; // 菜单底部按钮文字
    onMenuBottomBtnClick?: () => void; // 菜单底部按钮点击回调函数
    layout?: string; // 布局模式：'inline'（左右布局）| 'horizontal'（上下布局）
    flowLayout?: boolean; // 是否使用流式布局（内容居中）
    menuTheme?: string; // 菜单主题：'light' | 'dark'
    waterMark?: any; // 水印内容
    children?: React.ReactNode; // 子组件内容
};

/**
 * 布局组件引用接口
 * 用于父组件通过 ref 调用布局组件的方法
 */
export interface SinKingRef {
    collapsedMenu?: () => void; // 折叠菜单
    unCollapsedMenu?: () => void; // 展开菜单
    toggleCollapsedMenu?: () => void; // 切换菜单折叠/展开状态
}

const LayoutContent = ({ownerProps: props, layoutRef: ref, styleResult}: {
    ownerProps: LayoutProps;
    layoutRef: React.ForwardedRef<SinKingRef>;
    styleResult: ReturnType<typeof useLayoutStyles>;
}) => {
    const {
        loading = false,
        rootClassName,
        breadCrumb = true,
        breadCrumbItems,
        hideBreadCrumb = false,
        menus,
        menuClassNames,
        menuHeaderClassNames,
        pathname,
        matchedRoutes,
        onNavigate,
        onMenuClick,
        onMenuBtnClick,
        onLogoClick,
        collapsedLogo,
        unCollapsedLogo,
        headerRight,
        headerLeft,
        headerFixed,
        headerHidden = false,
        menuCollapsedWidth = menuWidth.collapsed,
        menuUnCollapsedWidth = menuWidth.expanded,
        menuBottomBtnIcon,
        menuBottomBtnText,
        onMenuBottomBtnClick,
        layout = 'inline',
        flowLayout = false,
        menuTheme = "light",
        waterMark,
        footer,
        children
    } = props;
    const [collapsed, setCollapsed] = useState(false);
    const [open, setOpen] = useState(false);
    const {styles, cx, theme: systemTheme} = styleResult;
    const {mobile, md} = useResponsive();
    const horizontal = layout === "horizontal";
    const showTopMenu = horizontal && md;
    const drawerMode = horizontal ? !md : mobile;

    // 每次读取路由内容，兼容调用方原地更新；路径相同时复用结果引用。
    const nextRoutePaths: any[] = Array.isArray(matchedRoutes)
        ? (typeof matchedRoutes[0] === 'string'
            ? [...matchedRoutes]
            : matchedRoutes.map((route: any) => route?.pathname || route))
        : [];
    const routePathsRef = useRef<any[]>([]);
    if (routePathsRef.current.length !== nextRoutePaths.length ||
        nextRoutePaths.some((path, index) => path !== routePathsRef.current[index])) {
        routePathsRef.current = nextRoutePaths;
    }
    const routePaths = routePathsRef.current;
    const handleMenuClick = useCallback((item: any) => {
        setOpen(false);
        onMenuClick?.(item);
    }, [onMenuClick]);
    const menuBtnOnClick = () => {
        const toggleDrawer = drawerMode && (horizontal || layout === "inline");
        const status = toggleDrawer ? !open : !collapsed;
        if (toggleDrawer) {
            setCollapsed(false);
            setOpen(status);
        } else {
            setCollapsed(status);
        }
        onMenuBtnClick?.(status);
    };

    /**
     * 方法挂载
     */
    useImperativeHandle(ref, () => ({
        collapsedMenu: () => {
            setCollapsed(true);
            setOpen(false);
        },
        unCollapsedMenu: () => {
            setCollapsed(false);
            setOpen(false);
        },
        toggleCollapsedMenu: () => {
            const status = !collapsed;
            setCollapsed(status);
            setOpen(false);
            onMenuBtnClick?.(status);
        }
    }), [collapsed, onMenuBtnClick]);

    if (loading) return <App rootClassName={rootClassName}><Loading/></App>;

    const menu = <Sider
        layout={showTopMenu ? "horizontal" : "inline"}
        theme={menuTheme}
        classNames={menuClassNames}
        headerClassNames={menuHeaderClassNames}
        collapsed={collapsed}
        menus={menus}
        pathname={pathname}
        matchedRoutes={routePaths}
        onNavigate={onNavigate}
        onMenuClick={handleMenuClick}
        onLogoClick={onLogoClick}
        collapsedLogo={collapsedLogo}
        unCollapsedLogo={unCollapsedLogo}
        menuBottomBtnIcon={menuBottomBtnIcon}
        menuBottomBtnText={menuBottomBtnText}
        onMenuBottomBtnClick={onMenuBottomBtnClick}
    />;
    const drawer = drawerMode && (
        <Drawer placement="left" closable={false} open={open} size={menuUnCollapsedWidth}
                classNames={{body: styles.drawMenu}} onClose={() => setOpen(false)}>
            {menu}
        </Drawer>
    );

    const dark = systemTheme?.isDarkMode;
    const header = (horizontal || !headerHidden) && (
        <Layout.Header className={cx(styles.header, headerFixed && styles.sticky)}>
            {showTopMenu ? (
                <div className={cx(styles.flow, !dark && menuTheme === "dark" && styles.darkColor)}>
                    <div className={styles.logo}>{unCollapsedLogo?.(!dark)}</div>
                    {menu}
                    <div className={styles.flowRight}>{headerRight}</div>
                </div>
            ) : (
                <Header left={<div>
                    <Button type="text" size="large" icon={collapsed ? <MenuUnfoldOutlined/> : <MenuFoldOutlined/>}
                            onClick={menuBtnOnClick} className={styles.menuBtn}/>
                    {headerLeft}
                </div>} right={headerRight}/>
            )}
            {horizontal && drawer}
        </Layout.Header>
    );

    const page = <>
        {header}
        <Layout.Content className={cx(styles.content, flowLayout && styles.flowContent)}>
            <BreadCrumb enabled={breadCrumb} items={breadCrumbItems} hideBreadCrumb={hideBreadCrumb}/>
            <Watermark gap={watermark.gap} content={waterMark} font={dark ? watermark.darkFont : watermark.lightFont}>
                {children}
            </Watermark>
        </Layout.Content>
        {footer && <Layout.Footer className={styles.footer}>
            <Footer> {footer}</Footer>
        </Layout.Footer>}
    </>;

    return (
        <App rootClassName={rootClassName}>
            {horizontal ? <Layout className={styles.layoutNormal}>{page}</Layout> : (
                <Layout className={styles.container}>
                    {drawer}
                    <Layout.Sider className={styles.sider} trigger={null} collapsible collapsed={collapsed}
                                  width={menuUnCollapsedWidth} collapsedWidth={menuCollapsedWidth} hidden={mobile}>
                        {menu}
                    </Layout.Sider>
                    <Layout className={styles.body}>{page}</Layout>
                </Layout>
            )}
        </App>
    );
};

// 折叠菜单、抽屉和断点更新不重复计算布局样式。
const SinKing: React.FC<LayoutProps> = forwardRef<SinKingRef, LayoutProps>((props, ref) => {
    const styleResult = useLayoutStyles();
    return <LayoutContent ownerProps={props} layoutRef={ref} styleResult={styleResult}/>;
});

export default SinKing;
