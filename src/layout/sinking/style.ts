import {createStyles, css} from "antd-style";

export const menuWidth = {collapsed: 60, expanded: 220};

export const watermark = {
    gap: [200, 200] as [number, number],
    darkFont: {color: "rgba(255, 255, 255, 0.03)"},
    lightFont: {color: "rgba(0, 0, 0, 0.07)"},
};

/**
 * Loading 加载样式
 */
export const useLoadingStyles = createStyles({
    body: css({
        width: "100%",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        height: "80vh",
    }),
});

export const useLayoutStyles = createStyles(({isDarkMode, token, css, responsive}) => {
    return {
        container: {
            display: "flex",
            flexDirection: "row",
        },
        sider: {
            zIndex: 2,
            boxShadow: "2px 0 8px 0 rgba(29,35,41,.05)",
            background: "none !important",
            height: '100vh',
            overflowY: "auto",
            position: "sticky",
            left: 0,
            top: 0,
            bottom: 0,
            transition: "all 0.3s,background 0s,height 0s",
            ".ant-layout-header": {
                backgroundColor: token?.colorBgContainer
            },
        },
        menuBtn: {
            width: "55px !important",
            height: "55px",
            lineHeight: "55px",
            fontSize: "15px !important",
            cursor: "pointer",
            float: "left",
            ":hover": {
                background: "none !important",
            }
        },
        drawMenu: {
            padding: "0px !important",
        },
        body: css`
            transition: margin-left 0.3s !important;
            background-color: ${isDarkMode ? "black" : "transparent"};
            display: flex;
            flex-direction: column;
            min-height: 100vh;
        `,
        sticky: {
            position: "sticky",
            top: 0,
            left: 0,
        },
        header: css`
            padding: 0;
            height: 55px;
            line-height: 55px;
            width: 100%;
            z-index: 3;
            box-shadow: 0 2px 8px 0 ${isDarkMode ? "rgba(0, 0, 0, 0.25)" : "rgba(29, 35, 41, 0.05)"};
            user-select: none;
            background: ${token?.colorBgContainer} !important;
            flex-shrink: 0;

            .ant-menu-item-icon {
                color: ${isDarkMode ? "rgb(255,255,255,0.85)" : ""};
            }
        `,
        content: css`
            width: 100%;
            flex: 1 0 auto;
        `,
        flowContent: css`
            .ant-layout-body {
                width: 80%;
                margin-left: 10%;
            }

            ${responsive.md} {
                .ant-layout-body {
                    width: 100%;
                    margin-left: 0;
                }
            }
        `,
        footer: css`
            text-align: center;
            flex-shrink: 0;
        `,
        flow: {
            display: "flex",
            justifyContent: "space-between",
            height: "55px",
        },
        logo: {
            display: "inline-flex",
            justifyContent: "center",
            alignItems: "center",
            flex: "none",
            whiteSpace: "nowrap",
            height: "55px",
        },
        flowRight: {
            flex: "none",
            whiteSpace: "nowrap",
        },
        darkColor: {
            backgroundColor: "#001529 !important"
        },
        layoutNormal: css`
            min-height: 100vh;
            display: flex;
            flex-direction: column;
        `,
    };
});
