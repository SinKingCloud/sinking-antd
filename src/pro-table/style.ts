import {createStyles} from "antd-style";

export const inlineStyles = {
    field: {width: "100%"},
    visible: {display: "block"},
    hidden: {display: "none"},
    refresh: {fontSize: "15px", opacity: "0.7"},
    table: {whiteSpace: "nowrap"},
} as const;

const useStyles = createStyles(({token, isDarkMode}) => {
    const fontColor = isDarkMode ? "rgba(255,255,255,0.65)" : "rgba(0,0,0,0.65)";
    const backgroundColor = isDarkMode ? "rgba(255, 255, 255, 0.1) !important" : "rgba(0, 0, 0, 0.05) !important";
    const fontSize = 12;
    const tableBorder = `${token?.lineWidth}px ${token?.lineType} ${token?.colorBorderSecondary}`;
    const tableRadius = token?.borderRadius + "px !important";
    const pagination = {
        color: fontColor,
        fontSize: fontSize,
        ".ant-pagination-item-active": {
            backgroundColor: "transparent !important"
        },
        ".ant-pagination-item": {
            backgroundColor: "transparent !important",
            "a": {
                color: fontColor,
            }
        },
        ".ant-pagination-options": {
            display: "block",
            ".ant-select": {
                lineHeight: "calc(var(--ant-pagination-item-size-actual) - 2px)",
                height: "var(--ant-pagination-item-size-actual)",
                ".ant-select-content": {
                    fontSize: fontSize,
                    transition: "background-color 0.3s ease",
                    color: fontColor,
                    borderColor: "transparent !important",
                    borderRadius: token?.borderRadius + "px !important",
                },
            },
            ".ant-pagination-options-quick-jumper": {
                "input": {
                    fontSize: fontSize,
                    color: fontColor,
                    borderColor: "transparent",
                    borderRadius: token?.borderRadius + "px !important",
                    backgroundColor: backgroundColor,
                },
            }
        },
    }
    const btn = {
        fontSize: fontSize + "px",
        height: "auto",
        padding: "5px 10px",
        borderRadius: token?.borderRadius + "px",
    }
    return {
        formItem: {
            marginBottom: "0 !important",
        },
        formItemLabel: {
            ".ant-form-item-label": {
                flex: "0 0 80px",
            }
        },
        formItemBtn: {
            ".ant-space-item>div": {
                display: "flex",
                alignItems: "center",
                gap: "8px",
            },
            ".ant-space-item>a": {
                textDecoration: "none",
            },
        },
        formButton: {
            display: "flex",
            justifyContent: "end",
            alignItems: "end",
        },
        filter: {
            boxShadow: "0 0px 10px 4px rgba(0, 0, 0, 0.05) !important",
            backgroundColor: isDarkMode ? "rgba(255, 255, 255, 0.05)" : "rgba(255, 255, 255, 0.6)",
            backdropFilter: "blur(8px)",
        },
        pageCard: {
            ".ant-card-body": {
                padding: 15,
            },
            ".ant-pagination ": pagination,
        },
        toolCard: {
            fontSize: token?.fontSizeSM,
            color: fontColor,
            ".ant-card-body": {
                padding: "12px 17px",
                ".ant-col": {
                    fontSize: fontSize,
                    "a": {
                        opacity: isDarkMode ? "1" : "0.8"
                    }
                }
            },
            "button": btn
        },
        tableCard: {
            ".ant-card-head": {
                padding: "10px 15px 0 15px",
                minHeight: "42px",
                borderBottom: "none",
                ".ant-card-extra": {
                    "button": btn,
                }
            },
            ".ant-card-body": {
                padding: "10px"
            }
        },
        table: {
            ".ant-table": {
                borderRadius: tableRadius,
            },
            ".ant-table:not(.ant-table-bordered) > .ant-table-container": {
                borderInline: tableBorder,
            },
            ".ant-table-container, .ant-table-content": {
                borderRadius: tableRadius,
            },
            ".ant-table-thead": {
                ".ant-table-cell": {
                    padding: "10px !important",
                    fontSize: token?.fontSize,
                    color: fontColor
                },
            },
            ".ant-table-tbody": {
                ".ant-table-cell": {
                    padding: "10px !important",
                    fontSize: token?.fontSizeSM + 1,
                    color: fontColor,
                    ".ant-btn": {
                        height: "25px",
                        padding: "10px ",
                        fontSize: token?.fontSizeSM,
                    }
                },
                ".ant-typography": {
                    fontSize: token?.fontSizeSM + 1,
                    color: fontColor
                },
            },
            ".ant-pagination ": {
                ...pagination, ...{
                    margin: "15px 15px 5px 15px !important"
                }
            },
        }
    };
});

export default useStyles;
