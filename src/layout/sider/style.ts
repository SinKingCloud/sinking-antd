import {useMemo} from "react";
import {createStyles} from "antd-style";

export const useStyles = createStyles(({token, isDarkMode}) => {
    return {
        left: {
            position: "relative",
            background: token?.colorBgContainer,
            height: "100%",
            display: "flex",
            flexDirection: "column",
        },
        content: {
            flex: 1,
            overflowY: "auto"
        },
        menu: {
            zIndex: 1,
            overflow: "auto",
            overflowX: "hidden",
            borderRight: "none !important",
            fontWeight: "600",
            userSelect: "none",
            ":focus-visible": {
                outline: "none !important"
            },
            "::-webkit-scrollbar": {
                width: 0
            },
            ".ant-menu-item-selected::after": {
                borderRadius: (token?.borderRadius || 0) > 3 ? `${token.borderRadius}px 0 0 ${token.borderRadius}px` : "0",
                borderRightWidth: "4px !important",
                ...(token?.borderRadius > 3 && {
                    right: "5px !important",
                    top: "19% !important",
                    height: "60% !important"
                })
            },
            ".ant-menu-item,.ant-menu-submenu-title": {
                transition: "border-color 0.3s,background 0.3s !important"
            },
        },
        menuTop: {
            zIndex: 2,
            userSelect: "none",
            height: "100px",
            lineHeight: "100px !important",
            width: "100%",
            padding: "10px !important",
            overflow: "hidden",
            cursor: "pointer",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            background: token?.colorBgContainer + " !important",
        },
        menuBottom: {
            background: token?.colorBgContainer,
            userSelect: "none",
            padding: "0px !important",
            borderRadius: "0px",
            height: "50px",
            lineHeight: "50px !important",
            borderTop: "0.5px solid " + token?.colorBorder + " !important",
            fontWeight: "bolder",
            fontSize: 14,
            color: isDarkMode ? "rgb(255,255,255,0.65)" : "rgba(122,122,122)",
            cursor: "pointer",
            overflow: "hidden",
            width: "100%",
            zIndex: 2,
            transition: "background 0.3s !important",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            flexWrap: "nowrap",
            whiteSpace: "nowrap",
        },
        horizontalMenu: {
            fontWeight: "bolder",
            userSelect: "none",
            fontSize: "13px",
            flex: "1 1 0%",
            minWidth: 0,
            height: "55px",
            borderBottom: "none !important",
        },
        darkColor: {
            background: "#001529 !important",
            backgroundColor: "#001529 !important",
        },
        darkBorderTop: {
            borderTop: '0.5px solid #202020 !important',
            color: "white"
        }
    };
});

export const useMenuConfig = (token: ReturnType<typeof useStyles>["theme"]) => useMemo(() => ({
    components: {
        Menu: {
            itemSelectedColor: token?.colorPrimaryText || "",
            itemColor: token?.colorTextSecondary || "",
            itemHoverColor: token?.colorTextSecondary || "",
            fontSize: 13,
            iconMarginInlineEnd: 10,
            itemMarginBlock: 0,
            itemMarginInline: 0,
            itemBorderRadius: 0,
            subMenuItemBorderRadius: 0,
            activeBarWidth: 4,
            itemHeight: 45,
            subMenuItemBg: "rgba(255, 255, 255, 0)",
        }
    }
}), [token?.colorPrimaryText, token?.colorTextSecondary]);
